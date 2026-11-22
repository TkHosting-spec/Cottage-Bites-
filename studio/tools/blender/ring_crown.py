"""A real, minimal 3D crown: a round band whose top edge rises into clean pointed peaks, gently flared,
polished silver, one thin Electric Blue inlay line around the band. Nothing else.

build_ring_crown(points=6) -> object; crown sits on z = 0, radius ~1.
"""
import math

import bpy  # noqa: I001
import bmesh


def _mat(name, base, metallic, rough, **kw):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*base, 1)
    p.inputs['Metallic'].default_value = metallic
    p.inputs['Roughness'].default_value = rough
    for k, v in kw.items():
        p.inputs[k].default_value = (*v, 1) if isinstance(v, tuple) and len(v) == 3 else v
    return m


def build_ring_crown(points=6, R=1.0, band=0.4, peak=0.72, thick=0.07, flare=0.12, seg=720, front=-math.pi / 2):
    silver = _mat('Crown silver', (0.93, 0.95, 0.98), 1.0, 0.1, **{'Coat Weight': 0.3, 'Coat Roughness': 0.04})
    enamel = _mat('Blue inlay', (0.03, 0.17, 0.85), 0.0, 0.15, **{'Emission Color': (0.04, 0.2, 1.0), 'Emission Strength': 1.2})

    def top(a):
        # a peak centred on the front; valleys are soft curves, tips are sharp
        ph = ((a - front) * points / (2 * math.pi)) % 1.0
        d = abs(ph - 0.5) * 2 if False else min(ph, 1 - ph) * 2  # 0 at a peak, 1 at a valley
        return band + peak * (1 - d) ** 3.2

    def rad(z):
        return R + flare * (z / (band + peak))

    bm = bmesh.new()
    rows = 14
    outer, inner = [], []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        ht = top(a)
        o_col, i_col = [], []
        for k in range(rows + 1):
            z = ht * k / rows
            r = rad(z)
            o_col.append(bm.verts.new((math.cos(a) * r, math.sin(a) * r, z)))
            i_col.append(bm.verts.new((math.cos(a) * (r - thick), math.sin(a) * (r - thick), z)))
        outer.append(o_col)
        inner.append(i_col)
    for i in range(seg):
        j = (i + 1) % seg
        for k in range(rows):
            bm.faces.new([outer[i][k], outer[j][k], outer[j][k + 1], outer[i][k + 1]])
            bm.faces.new([inner[i][k + 1], inner[j][k + 1], inner[j][k], inner[i][k]])
        bm.faces.new([outer[i][rows], outer[j][rows], inner[j][rows], inner[i][rows]])  # top rim
        bm.faces.new([inner[i][0], inner[j][0], outer[j][0], outer[i][0]])  # base
    me = bpy.data.meshes.new('crown')
    bm.to_mesh(me)
    bm.free()
    for f in me.polygons:
        f.use_smooth = True
    crown = bpy.data.objects.new('Crown', me)
    bpy.context.scene.collection.objects.link(crown)
    crown.data.materials.append(silver)
    b = crown.modifiers.new('bevel', 'BEVEL')
    b.width = 0.012
    b.segments = 3
    b.limit_method = 'ANGLE'

    # one thin blue inlay ring around the band, set slightly proud of the surface
    zc = band * 0.5
    bpy.ops.mesh.primitive_torus_add(major_radius=rad(zc) + 0.004, minor_radius=0.011, major_segments=256, minor_segments=12, location=(0, 0, zc))
    t = bpy.context.object
    t.data.materials.append(enamel)
    for f in t.data.polygons:
        f.use_smooth = True
    # two fine raised rims at the top and bottom of the band (the only other detail)
    for z in (0.02, band * 0.98):
        bpy.ops.mesh.primitive_torus_add(major_radius=rad(z) + 0.002, minor_radius=0.016, major_segments=256, minor_segments=12, location=(0, 0, z))
        r_ = bpy.context.object
        r_.data.materials.append(silver)
        for f in r_.data.polygons:
            f.use_smooth = True
    return crown
