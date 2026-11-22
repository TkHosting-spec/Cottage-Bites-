"""Sculptural crown builder (Cycles). Bold, dimensional, stylised rather than photoreal.

build(variant) builds the crown at the origin standing on z = 0 and returns the floating gem object.
variants:
  swept    - five peaks of alternating height whose tips sweep outward like petals (organic), polished silver,
             brushed-graphite interior, a floating Electric Blue four-point crystal above the centre
  faceted  - the same silhouette cut as a crystal: flat facets, hard edges, polished silver + blue crystal core
  crest    - double crown: an outer silver crown and an inner graphite crown offset by half a peak, for depth
"""
import math

import bpy  # noqa: I001
import bmesh


def mat(name, base, metallic, rough, **kw):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*base, 1)
    p.inputs['Metallic'].default_value = metallic
    p.inputs['Roughness'].default_value = rough
    for k, v in kw.items():
        p.inputs[k].default_value = (*v, 1) if isinstance(v, tuple) and len(v) == 3 else v
    return m


def materials():
    return {
        'silver': mat('Silver', (0.94, 0.96, 0.99), 1.0, 0.08, **{'Coat Weight': 0.4, 'Coat Roughness': 0.03}),
        'graphite': mat('Brushed graphite', (0.09, 0.11, 0.16), 1.0, 0.32),
        'crystal': mat('Blue crystal', (0.16, 0.42, 1.0), 0.0, 0.0, **{'Transmission Weight': 1.0, 'IOR': 1.75, 'Emission Color': (0.08, 0.3, 1.0), 'Emission Strength': 0.9}),
        'inlay': mat('Blue inlay', (0.03, 0.17, 0.85), 0.0, 0.15, **{'Emission Color': (0.05, 0.25, 1.0), 'Emission Strength': 2.0}),
    }


def crown_shell(name, m_out, m_in, points=5, R=1.0, band=0.44, peaks=(0.95, 0.62), sharp=2.6, flare=0.18, sweep=0.22,
                thick=0.07, seg_per_peak=96, rows=22, flat=False, phase=0.0, front=-math.pi / 2):
    seg = points * seg_per_peak

    def frac(a):
        ph = ((a - front) * points / (2 * math.pi) + phase) % 1.0
        return ph, int(((a - front) * points / (2 * math.pi) + phase + 0.5) // 1) % points

    def top(a):
        ph, idx = frac(a)
        d = min(ph, 1 - ph) * 2  # 0 at a peak, 1 midway
        pk = peaks[idx % len(peaks)]
        return band + pk * (1 - d) ** sharp, d

    tot = band + max(peaks)
    bm = bmesh.new()
    O, I = [], []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        ht, d = top(a)
        oc, ic = [], []
        for k in range(rows + 1):
            z = ht * k / rows
            u = z / tot
            # body flares gently; near the tips the metal sweeps outward like a petal
            r = R + flare * u + sweep * max(0.0, (z - band) / (tot - band)) ** 2.2 * (1 - d)
            oc.append(bm.verts.new((math.cos(a) * r, math.sin(a) * r, z)))
            ic.append(bm.verts.new((math.cos(a) * (r - thick), math.sin(a) * (r - thick), z)))
        O.append(oc)
        I.append(ic)
    fo, fi = [], []
    for i in range(seg):
        j = (i + 1) % seg
        for k in range(rows):
            fo.append(bm.faces.new([O[i][k], O[j][k], O[j][k + 1], O[i][k + 1]]))
            fi.append(bm.faces.new([I[i][k + 1], I[j][k + 1], I[j][k], I[i][k]]))
        fo.append(bm.faces.new([O[i][rows], O[j][rows], I[j][rows], I[i][rows]]))
        fo.append(bm.faces.new([I[i][0], I[j][0], O[j][0], O[i][0]]))
    for f in fi:
        f.material_index = 1
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for f in me.polygons:
        f.use_smooth = not flat
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(m_out)
    o.data.materials.append(m_in)
    if not flat:
        b = o.modifiers.new('bevel', 'BEVEL')
        b.width = 0.01
        b.segments = 3
        b.limit_method = 'ANGLE'
    return o


def ring(z, r, minor, m):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=minor, major_segments=320, minor_segments=16, location=(0, 0, z))
    t = bpy.context.object
    t.data.materials.append(m)
    for f in t.data.polygons:
        f.use_smooth = True
    return t


def star_gem(m, R=0.24, depth=0.42, stretch=1.35):
    bm = bmesh.new()
    rim = []
    for i in range(8):
        a = i * math.pi / 4 + math.pi / 2
        rad = (R * (stretch if i % 4 == 0 else 1.0)) if i % 2 == 0 else R * 0.24
        rim.append(bm.verts.new((math.cos(a) * rad, 0, math.sin(a) * rad)))
    f = bm.verts.new((0, -depth * R, 0))
    b = bm.verts.new((0, depth * R, 0))
    for i in range(8):
        j = (i + 1) % 8
        bm.faces.new([rim[i], rim[j], f])
        bm.faces.new([rim[j], rim[i], b])
    me = bpy.data.meshes.new('gem')
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('Gem', me)
    bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(m)
    return o


def build(variant='swept'):
    """The gem floats above the crown: the guiding star."""
    M = materials()
    if variant == 'faceted':
        crown_shell('crown', M['silver'], M['graphite'], seg_per_peak=8, rows=4, flat=True, sharp=1.6, sweep=0.16)
        top_z = 0.36 + 0.95
    elif variant == 'crest':
        crown_shell('crown_in', M['graphite'], M['graphite'], R=0.86, band=0.3, peaks=(0.78, 0.5), phase=0.5, flare=0.1, sweep=0.1, thick=0.05)
        crown_shell('crown', M['silver'], M['graphite'])
        top_z = 0.36 + 0.95
    else:
        crown_shell('crown', M['silver'], M['graphite'])
        top_z = 0.44 + 0.95
    # band detail: a polished rim top and bottom, and one glowing blue inlay line
    ring(0.018, 1.0 + 0.004, 0.022, M['silver'])
    ring(0.44 * 0.97, 1.0 + 0.18 * 0.44 / 1.39 + 0.004, 0.02, M['silver'])
    ring(0.22, 1.0 + 0.18 * 0.22 / 1.39 + 0.006, 0.012, M['inlay'])
    g = star_gem(M['crystal'])
    g.location = (0, 0, top_z + 0.42)
    g.rotation_euler = (0, 0, math.radians(-18))
    # light inside the gem so it glows from within and throws blue onto the inner walls
    l = bpy.data.lights.new('gemlight', 'POINT')
    l.energy = 10
    l.color = (0.25, 0.5, 1.0)
    l.shadow_soft_size = 0.15
    lo = bpy.data.objects.new('gemlight', l)
    bpy.context.scene.collection.objects.link(lo)
    lo.location = g.location
    return g
