"""Millionaire Habits OS crown: procedural model + materials for Blender/Cycles (bpy 5.x).

The crown is built entirely in code so it stays editable and exact:
  band (hollow platinum tube, bevelled) · beaded rims · 16 set stones (sapphires + diamonds) · a large front sapphire ·
  8 faceted spires alternating tall/short with pearls · two imperial arches with pearl beading · sapphire velvet cap ·
  an orb and four-point star finial (the brand's guiding star) at the summit.

import from a scene script:  from crown import build_crown, M
"""
import math

import bmesh
import bpy
from mathutils import Matrix, Vector

# ------------------------------------------------------------------ materials
def _bsdf(name, base, metallic=0.0, rough=0.3, **kw):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*base, 1)
    p.inputs['Metallic'].default_value = metallic
    p.inputs['Roughness'].default_value = rough
    for k, v in kw.items():
        if k in p.inputs:
            p.inputs[k].default_value = v if not isinstance(v, tuple) else (*v, 1) if len(v) == 3 else v
    return m


class M:
    platinum = brushed = sapphire = diamond = pearl = velvet = blue_star = None


def make_materials():
    M.platinum = _bsdf('Platinum', (0.83, 0.86, 0.91), 1.0, 0.11, **{'Coat Weight': 0.25, 'Coat Roughness': 0.05})
    M.brushed = _bsdf('Brushed platinum', (0.74, 0.77, 0.83), 1.0, 0.3)
    M.sapphire = _bsdf('Sapphire', (0.10, 0.33, 1.0), 0.0, 0.0, **{'Transmission Weight': 1.0, 'IOR': 1.77, 'Coat Weight': 0.0})
    M.diamond = _bsdf('Diamond', (1.0, 1.0, 1.0), 0.0, 0.0, **{'Transmission Weight': 1.0, 'IOR': 2.42})
    M.pearl = _bsdf('Pearl', (0.92, 0.93, 0.96), 0.0, 0.18, **{'Coat Weight': 1.0, 'Coat Roughness': 0.08, 'Sheen Weight': 0.4, 'Subsurface Weight': 0.15})
    M.velvet = _bsdf('Sapphire velvet', (0.0012, 0.002, 0.008), 0.0, 0.95, **{'Sheen Weight': 0.09, 'Sheen Roughness': 0.5, 'Sheen Tint': (0.2, 0.32, 0.9), 'Specular IOR Level': 0.04})
    M.blue_star = _bsdf('Star sapphire', (0.06, 0.26, 1.0), 0.0, 0.03, **{'Transmission Weight': 0.35, 'IOR': 1.77, 'Emission Color': (0.12, 0.36, 1.0), 'Emission Strength': 0.9})


# ------------------------------------------------------------------ helpers
def _obj(name, mesh, mat, parent):
    o = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(o)
    if mat:
        o.data.materials.append(mat)
    o.parent = parent
    return o


def _smooth(mesh):
    for f in mesh.polygons:
        f.use_smooth = True


def _mod_bevel(o, w, seg=3):
    b = o.modifiers.new('bevel', 'BEVEL')
    b.width = w
    b.segments = seg
    b.limit_method = 'ANGLE'
    return b


def gem_mesh(name, r=1.0, depth=0.62, facets=16, table=0.55, crown_h=0.18):
    """A brilliant-cut stone: table, crown facets, girdle and pointed pavilion."""
    bm = bmesh.new()
    top = [bm.verts.new((math.cos(2 * math.pi * i / facets) * r * table, math.sin(2 * math.pi * i / facets) * r * table, crown_h * r)) for i in range(facets)]
    gir = [bm.verts.new((math.cos(2 * math.pi * (i + 0.5) / facets) * r, math.sin(2 * math.pi * (i + 0.5) / facets) * r, 0)) for i in range(facets)]
    cul = bm.verts.new((0, 0, -depth * r))
    bm.faces.new(top)
    for i in range(facets):
        j = (i + 1) % facets
        bm.faces.new([top[i], gir[i], top[j]])
        bm.faces.new([gir[i], gir[j], top[j]])
        bm.faces.new([gir[i], cul, gir[j]])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return me


def star_mesh(name, R=1.0, r_ratio=0.2, depth=0.22, stretch=1.25):
    """Four-point star, bevelled into a faceted solid (front and back pyramids)."""
    bm = bmesh.new()
    rim = []
    for i in range(8):
        a = i * math.pi / 4 + math.pi / 2
        rad = R * (stretch if i % 4 == 0 else 1.0) if i % 2 == 0 else R * r_ratio
        rim.append(bm.verts.new((math.cos(a) * rad, 0, math.sin(a) * rad)))
    f = bm.verts.new((0, -depth * R, 0))
    b = bm.verts.new((0, depth * R, 0))
    for i in range(8):
        j = (i + 1) % 8
        bm.faces.new([rim[i], rim[j], f])
        bm.faces.new([rim[j], rim[i], b])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return me


def spire_mesh(name, w=0.2, h=0.7, t=0.09):
    """A faceted blade spire: diamond cross-section, concave flanks, sharp tip."""
    bm = bmesh.new()
    rings = []
    N = 14
    for k in range(N + 1):
        z = h * k / N
        s = (1 - k / N) ** 0.8 * (1 + 0.25 * math.sin(math.pi * k / N))
        s = max(s, 0.0)
        rw, rt = w / 2 * s, t / 2 * s
        rings.append([bm.verts.new(v) for v in ((rw, 0, z), (0, rt, z), (-rw, 0, z), (0, -rt, z))])
    for k in range(N):
        for i in range(4):
            j = (i + 1) % 4
            bm.faces.new([rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]])
    bm.faces.new(list(reversed(rings[0])))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return me


def tube_mesh(name, pts, radius, sides=16):
    """Sweep a circle along a polyline (for arches and filigree)."""
    bm = bmesh.new()
    rings = []
    for k, p in enumerate(pts):
        p = Vector(p)
        tan = (Vector(pts[min(k + 1, len(pts) - 1)]) - Vector(pts[max(k - 1, 0)])).normalized()
        up = Vector((0, 0, 1)) if abs(tan.z) < 0.95 else Vector((1, 0, 0))
        n1 = tan.cross(up).normalized()
        n2 = tan.cross(n1).normalized()
        rings.append([bm.verts.new(p + (n1 * math.cos(2 * math.pi * i / sides) + n2 * math.sin(2 * math.pi * i / sides)) * radius) for i in range(sides)])
    for k in range(len(rings) - 1):
        for i in range(sides):
            j = (i + 1) % sides
            bm.faces.new([rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return me


# ------------------------------------------------------------------ the crown
def build_crown(front_angle=-math.pi / 2, imperial=True, spire_k=1.0):
    """Builds the crown under an empty named 'Crown'. Band radius 1, band height 0.34; overall height ≈ 1.75."""
    if M.platinum is None:
        make_materials()
    root = bpy.data.objects.new('Crown', None)
    bpy.context.collection.objects.link(root)
    R, H = 1.0, 0.34

    # band: a hollow tube with a recessed central channel for the stones
    bm = bmesh.new()
    seg = 160
    prof = [(R + 0.02, -H / 2), (R + 0.045, -H / 2 + 0.03), (R + 0.045, -0.09), (R + 0.02, -0.075), (R + 0.02, 0.075), (R + 0.045, 0.09), (R + 0.045, H / 2 - 0.03),
            (R + 0.02, H / 2), (R - 0.05, H / 2), (R - 0.05, -H / 2)]
    rings = []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        rings.append([bm.verts.new((math.cos(a) * pr, math.sin(a) * pr, z)) for pr, z in prof])
    for i in range(seg):
        j = (i + 1) % seg
        for k in range(len(prof)):
            l = (k + 1) % len(prof)
            bm.faces.new([rings[i][k], rings[j][k], rings[j][l], rings[i][l]])
    me = bpy.data.meshes.new('band')
    bm.to_mesh(me)
    bm.free()
    _smooth(me)
    band = _obj('Band', me, M.platinum, root)
    _mod_bevel(band, 0.006, 2)

    # beaded rims (pearl-like platinum beads) above and below
    bead = bpy.data.meshes.new('bead')
    bmb = bmesh.new()
    bmesh.ops.create_uvsphere(bmb, u_segments=16, v_segments=10, radius=0.021)
    bmb.to_mesh(bead)
    bmb.free()
    _smooth(bead)
    for z in (H / 2 + 0.012, -H / 2 - 0.012):
        n = 120
        for i in range(n):
            a = 2 * math.pi * i / n
            o = _obj('bead', bead, M.platinum, root)
            o.location = (math.cos(a) * (R + 0.03), math.sin(a) * (R + 0.03), z)

    # set stones in the channel: sapphires and diamonds alternating, in raised bezels
    sap = gem_mesh('sapphire', 1.0, 0.6, 16, 0.55, 0.2)
    dia = gem_mesh('diamond', 1.0, 0.62, 16, 0.5, 0.18)
    bez = bpy.data.meshes.new('bezel')
    bmz = bmesh.new()
    bmesh.ops.create_cone(bmz, cap_ends=True, segments=24, radius1=1.12, radius2=1.12, depth=0.35)
    bmz.to_mesh(bez)
    bmz.free()
    n = 16
    for i in range(n):
        a = front_angle + 2 * math.pi * i / n
        big = i == 0
        r = 0.085 if big else (0.06 if i % 2 == 0 else 0.04)
        out = Vector((math.cos(a), math.sin(a), 0))
        rot = Vector((0, 0, 1)).rotation_difference(out).to_matrix().to_4x4()
        loc = out * (R + 0.04)
        g = _obj('stone', sap if (i % 2 == 0) else dia, M.sapphire if (i % 2 == 0) else M.diamond, root)
        g.matrix_world = Matrix.Translation(loc + out * 0.012) @ rot @ Matrix.Scale(r, 4)
        bz = _obj('bezel', bez, M.platinum, root)
        bz.matrix_world = Matrix.Translation(loc - out * 0.004) @ rot @ Matrix.Scale(r, 4)
        if big:
            g.scale = (r * 1.25, r * 1.6, r)

    # pavé: a row of small diamonds along each lip of the channel
    for z in (0.118, -0.118):
        n = 72
        for i in range(n):
            a = front_angle + 2 * math.pi * (i + 0.5) / n
            out = Vector((math.cos(a), math.sin(a), 0))
            g = _obj('pave', dia, M.diamond, root)
            g.matrix_world = Matrix.Translation(out * (R + 0.05) + Vector((0, 0, z))) @ Vector((0, 0, 1)).rotation_difference(out).to_matrix().to_4x4() @ Matrix.Scale(0.017, 4)

    # spires: 8 around, alternating tall and short, each crowned with a pearl; front one carries the star
    sp_tall = spire_mesh('spire_tall', 0.3 * (1 + (spire_k - 1) * 0.3), 0.78 * spire_k, 0.11)
    sp_short = spire_mesh('spire_short', 0.24 * (1 + (spire_k - 1) * 0.3), 0.5 * spire_k, 0.1)
    sp_side = spire_mesh('spire_side', 0.16, 0.36 * spire_k, 0.08)
    _smooth(sp_tall)
    _smooth(sp_short)
    _smooth(sp_side)
    pearl = bpy.data.meshes.new('pearl')
    bmp = bmesh.new()
    bmesh.ops.create_uvsphere(bmp, u_segments=32, v_segments=20, radius=0.045)
    bmp.to_mesh(pearl)
    bmp.free()
    _smooth(pearl)
    for i in range(8):
        a = front_angle + 2 * math.pi * i / 8
        tall = i % 2 == 0
        o = _obj('spire', sp_tall if tall else sp_short, M.platinum, root)
        o.location = (math.cos(a) * (R + 0.01), math.sin(a) * (R + 0.01), H / 2 + 0.02)
        o.rotation_euler = (0, 0, a + math.pi / 2)
        if not tall:
            for side in (-1, 1):
                b = _obj('fleuron_blade', sp_side, M.platinum, root)
                b.location = (math.cos(a) * (R + 0.01), math.sin(a) * (R + 0.01), H / 2 + 0.02)
                b.rotation_euler = (0, side * math.radians(34), a + math.pi / 2)
                tip = Vector((0, 0, 0.36 * spire_k))
                tip.rotate(b.rotation_euler)
                pr2 = _obj('pearl', pearl, M.pearl, root)
                pr2.location = Vector(b.location) + tip * 1.08
                pr2.scale = (0.7, 0.7, 0.7)
        top = (sp_tall if tall else sp_short)
        h = (0.78 if tall else 0.5) * spire_k
        if tall:
            out = Vector((math.cos(a), math.sin(a), 0))
            gs = _obj('spire_stone', sap, M.sapphire, root)
            gs.matrix_world = Matrix.Translation(out * (R + 0.065) + Vector((0, 0, H / 2 + 0.2))) @ Vector((0, 0, 1)).rotation_difference(out).to_matrix().to_4x4() @ Matrix.Diagonal((0.04, 0.06, 0.04, 1))
        if i != 0:
            pr = _obj('pearl', pearl, M.pearl, root)
            pr.location = (math.cos(a) * (R + 0.01), math.sin(a) * (R + 0.01), H / 2 + 0.02 + h + 0.03)
        # small diamond at the foot of each spire
        d = _obj('foot', dia, M.diamond, root)
        out = Vector((math.cos(a), math.sin(a), 0))
        d.matrix_world = Matrix.Translation(out * (R + 0.05) + Vector((0, 0, H / 2 + 0.11))) @ Vector((0, 0, 1)).rotation_difference(out).to_matrix().to_4x4() @ Matrix.Scale(0.032, 4)
    # front spire finial: a small blue four-point star
    fa = front_angle
    fst = _obj('front_star', star_mesh('front_star', 0.075, 0.2, 0.22, 1.2), M.blue_star, root)
    fst.location = (math.cos(fa) * (R + 0.02), math.sin(fa) * (R + 0.02), H / 2 + 0.02 + 0.78 * spire_k + 0.09 * (1 if imperial else 2.1))
    if not imperial:
        fst.scale = (2.1, 2.1, 2.1)
    fst.rotation_euler = (0, 0, fa + math.pi / 2)

    if not imperial:
        return root

    # imperial arches: two crossing arches with the classic dip at the summit, beaded with pearls
    apex_z, dip = 1.18, 0.08
    for k in range(2):
        a0 = front_angle + math.pi / 4 + k * math.pi / 2
        pts = []
        for s in range(61):
            t = -1 + 2 * s / 60  # -1 … 1 across the crown
            ang = a0 if t < 0 else a0 + math.pi
            rad = R * 0.985 * math.sqrt(max(0.0, 1 - (t * t) ** 1.0)) if False else R * 0.985 * abs(t)
            z = H / 2 + (apex_z - H / 2) * math.sin(math.acos(min(1, abs(t)))) ** 0.75 - dip * math.exp(-(t * t) / 0.03)
            pts.append((math.cos(ang) * rad, math.sin(ang) * rad, z))
        arch = _obj('arch', tube_mesh('arch', pts, 0.045, 20), M.platinum, root)
        _smooth(arch.data)
        for s in range(4, 57, 4):
            if abs(s - 30) < 3:
                continue
            pr = _obj('arch_pearl', pearl, M.pearl, root)
            x, y, z = pts[s]
            pr.location = (x, y, z + 0.045)
            pr.scale = (0.62, 0.62, 0.62)

    # velvet cap
    cap = bpy.data.meshes.new('cap')
    bmc = bmesh.new()
    bmesh.ops.create_uvsphere(bmc, u_segments=64, v_segments=32, radius=1.0)
    bmesh.ops.delete(bmc, geom=[v for v in bmc.verts if v.co.z < -0.02], context='VERTS')
    bmc.to_mesh(cap)
    bmc.free()
    _smooth(cap)
    c = _obj('Cap', cap, M.velvet, root)
    c.scale = (R * 0.955, R * 0.955, (apex_z - dip - H / 2 - 0.04))
    c.location = (0, 0, H / 2 - 0.02)

    # summit: orb, collar and the guiding star
    orb = bpy.data.meshes.new('orb')
    bmo = bmesh.new()
    bmesh.ops.create_uvsphere(bmo, u_segments=48, v_segments=24, radius=0.11)
    bmo.to_mesh(orb)
    bmo.free()
    _smooth(orb)
    o = _obj('Orb', orb, M.platinum, root)
    o.location = (0, 0, apex_z - dip + 0.1)
    st = _obj('Star', star_mesh('star', 0.26, 0.2, 0.24, 1.25), M.blue_star, root)
    st.location = (0, 0, apex_z - dip + 0.1 + 0.11 + 0.25)
    st.rotation_euler = (0, 0, front_angle + math.pi / 2)
    _mod_bevel(st, 0.004, 1)
    return root
