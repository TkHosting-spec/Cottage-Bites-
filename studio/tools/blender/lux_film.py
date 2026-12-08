"""LUXURY FILM 01: photoreal hero shots in Cycles (client, 8 Dec 2026: "genuinely premium, luxurious, visually striking,
like a world-class luxury brand"). House palette only: obsidian black, platinum/silver, Electric Blue (#397DFF) as sapphire,
blued steel and rim light. No people.

usage: /opt/bpyenv/bin/python tools/blender/lux_film.py <shot> <outdir> <W> <H> <spp> [f0 f1] [--still]
shots: movement · coin · stacks · card · hourglass · plinth
Frames are written as <outdir>/<shot>/#####.jpg (30 fps). Remotion composites type, light sweeps, flares and grain on top.
"""
import math
import os
import random
import sys

import bpy  # noqa: I001
import bmesh
from mathutils import Vector

SHOT, OUT, W, H, SPP = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
F0 = int(sys.argv[6]) if len(sys.argv) > 6 and not sys.argv[6].startswith('--') else None
F1 = int(sys.argv[7]) if len(sys.argv) > 7 and not sys.argv[7].startswith('--') else None
STILL = '--still' in sys.argv
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FPS = 24
BLUE = (0.10, 0.30, 1.0)
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = SPP
sc.cycles.use_adaptive_sampling = True
sc.cycles.adaptive_threshold = 0.03
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 8
sc.cycles.glossy_bounces = 4
sc.cycles.transmission_bounces = 8
sc.cycles.diffuse_bounces = 2
sc.cycles.caustics_reflective = False
sc.cycles.caustics_refractive = False
sc.cycles.blur_glossy = 1.0
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.render.fps = FPS
sc.render.use_persistent_data = True
sc.render.use_motion_blur = True
sc.render.motion_blur_shutter = 0.45
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - High Contrast'
sc.render.image_settings.file_format = 'JPEG'
sc.render.image_settings.quality = 94
wd = bpy.data.worlds.new('w')
sc.world = wd
wd.use_nodes = True
wd.node_tree.nodes['Background'].inputs['Color'].default_value = (0.0, 0.0, 0.0, 1)
wd.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.0


# ------------------------------------------------------------------ materials
def principled(name, base, metallic=0.0, rough=0.2, **kw):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*base, 1)
    p.inputs['Metallic'].default_value = metallic
    p.inputs['Roughness'].default_value = rough
    for k, v in kw.items():
        p.inputs[k].default_value = (*v, 1) if isinstance(v, tuple) and len(v) == 3 else v
    return m


def add_bump(m, kind, scale, strength, distance=0.02, stretch=None, voronoi_feature='F1'):
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    if stretch:
        mp.inputs['Scale'].default_value = stretch
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    if kind == 'noise':
        tx = nt.nodes.new('ShaderNodeTexNoise')
        tx.inputs['Scale'].default_value = scale
        tx.inputs['Detail'].default_value = 6.0
        out = tx.outputs['Fac']
    elif kind == 'voronoi':  # perlage: overlapping circular graining
        tx = nt.nodes.new('ShaderNodeTexVoronoi')
        tx.inputs['Scale'].default_value = scale
        tx.feature = voronoi_feature
        out = tx.outputs['Distance']
    elif kind == 'rings':  # guilloché: fine concentric rings
        tx = nt.nodes.new('ShaderNodeTexWave')
        tx.wave_type = 'RINGS'
        tx.inputs['Scale'].default_value = scale
        tx.inputs['Distortion'].default_value = 0.0
        out = tx.outputs['Fac']
    else:  # 'bands' Côtes de Genève
        tx = nt.nodes.new('ShaderNodeTexWave')
        tx.wave_type = 'BANDS'
        tx.bands_direction = 'X'
        tx.inputs['Scale'].default_value = scale
        out = tx.outputs['Fac']
    nt.links.new(mp.outputs['Vector'], tx.inputs['Vector'])
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value = strength
    bp.inputs['Distance'].default_value = distance
    nt.links.new(out, bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], p.inputs['Normal'])
    return m


PLAT = principled('platinum', (0.86, 0.88, 0.92), 1.0, 0.07, **{'Anisotropic': 0.6})
def sunburst(name, base, rough, aniso=0.85):
    m = principled(name, base, 1.0, rough, **{'Anisotropic': aniso})
    nt = m.node_tree
    tg = nt.nodes.new('ShaderNodeTangent')
    tg.direction_type = 'RADIAL'
    tg.axis = 'Z'
    nt.links.new(tg.outputs['Tangent'], nt.nodes['Principled BSDF'].inputs['Tangent'])
    return m


WHEEL = sunburst('wheel', (0.82, 0.84, 0.88), 0.2)
PLAT_MIRROR = principled('platinum mirror', (0.9, 0.92, 0.95), 1.0, 0.03)
BRUSH = add_bump(principled('brushed steel', (0.42, 0.44, 0.48), 1.0, 0.22, **{'Anisotropic': 0.8}), 'bands', 2.2, 0.06)
PERLAGE = add_bump(principled('perlage plate', (0.045, 0.05, 0.06), 1.0, 0.36), 'voronoi', 9.0, 0.12)
BLUED = principled('blued steel', (0.05, 0.2, 0.95), 1.0, 0.12)
SAPPHIRE = principled('sapphire', (0.12, 0.35, 1.0), 0.0, 0.0, **{'Transmission Weight': 1.0, 'IOR': 1.77})
GLASS = principled('glass', (1, 1, 1), 0.0, 0.0, **{'Transmission Weight': 1.0, 'IOR': 1.5})
CARD = add_bump(principled('black brushed metal', (0.085, 0.088, 0.1), 1.0, 0.22), 'noise', 2.0, 0.25, 0.004, stretch=(1, 260, 1))
SAND = add_bump(principled('silver sand', (0.8, 0.82, 0.88), 0.7, 0.35), 'noise', 300.0, 0.4, 0.003)


def marble(name='black marble'):
    m = principled(name, (0.01, 0.011, 0.014), 0.0, 0.06, **{'Coat Weight': 1.0, 'Coat Roughness': 0.03})
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 0.35
    nz.inputs['Detail'].default_value = 10.0
    nz.inputs['Distortion'].default_value = 4.0
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    wv = nt.nodes.new('ShaderNodeTexWave')
    wv.inputs['Scale'].default_value = 0.9
    wv.inputs['Distortion'].default_value = 14.0
    wv.inputs['Detail'].default_value = 8.0
    nt.links.new(nz.outputs['Color'], wv.inputs['Vector'])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = 0.0, (0.008, 0.009, 0.012, 1)
    e[1].position, e[1].color = 0.035, (0.008, 0.009, 0.012, 1)
    e2 = e.new(0.012)
    e2.color = (0.32, 0.34, 0.4, 1)
    nt.links.new(wv.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], p.inputs['Base Color'])
    return m


MARBLE = marble()
FLOOR = principled('black lacquer', (0.004, 0.0045, 0.006), 0.0, 0.35, **{'Coat Weight': 0.7, 'Coat Roughness': 0.16})
SATIN = principled('satin platinum', (0.86, 0.88, 0.92), 1.0, 0.26)


def light_only(lights, objs):
    if os.environ.get("NOLINK"):
        return None
    """light linking: these lights/reflectors touch only objs (so the floor never shows a flat white reflection)"""
    coll = bpy.data.collections.new('recv_' + lights[0].name)
    for o in objs:
        coll.objects.link(o)
    for L in lights:
        L.light_linking.receiver_collection = coll
    return coll


def heroes(exclude=()):
    return [o for o in sc.objects if o.type in ('MESH', 'CURVE', 'FONT') and o.name not in exclude and not o.name.startswith(('marble', 'floor'))]


# ------------------------------------------------------------------ helpers
def link(o, m=None, bevel=0.0, seg=3):
    sc.collection.objects.link(o)
    if m is not None:
        o.data.materials.append(m)
    if bevel:
        b = o.modifiers.new('bevel', 'BEVEL')
        b.width = bevel
        b.segments = seg
        b.limit_method = 'ANGLE'
        b.harden_normals = True
        o.modifiers.new('wn', 'WEIGHTED_NORMAL').keep_sharp = True
    for poly in getattr(o.data, 'polygons', []):
        poly.use_smooth = abs(poly.normal.z) < 0.5
    return o


def prism(name, pts, depth, m, bevel=0.0, z0=0.0):
    """extrude a closed 2D outline (list of (x, y)) upward by depth"""
    bm = bmesh.new()
    vs = [bm.verts.new((x, y, z0)) for x, y in pts]
    f = bm.faces.new(vs)
    if f.normal.z > 0:
        f.normal_flip()
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, 0, depth), verts=[e for e in ext['geom'] if isinstance(e, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return link(bpy.data.objects.new(name, me), m, bevel)


def cyl(name, r, depth, m, loc=(0, 0, 0), verts=96, bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc)
    o = bpy.context.object
    o.name = name
    o.data.materials.append(m)
    for poly in o.data.polygons:
        poly.use_smooth = abs(poly.normal.z) < 0.5  # round sides smooth, flat caps stay flat
    if bevel:
        b = o.modifiers.new('bevel', 'BEVEL')
        b.width = bevel
        b.segments = 3
        b.limit_method = 'ANGLE'
        b.harden_normals = True
        o.modifiers.new('wn', 'WEIGHTED_NORMAL').keep_sharp = True
    return o


def cutter_union(objs):
    for o in objs[1:]:
        o.parent = objs[0]
    return objs


def boolean_cut(target, cutters):
    bpy.context.view_layer.update()
    for c in cutters:
        c.parent = target  # the cut travels with the part
        c.matrix_parent_inverse = target.matrix_world.inverted()
        md = target.modifiers.new('cut', 'BOOLEAN')
        md.operation = 'DIFFERENCE'
        md.solver = 'EXACT'
        md.object = c
        c.hide_render = True
        c.hide_viewport = True
    # keep bevel last
    for md in list(target.modifiers):
        if md.type in ('BEVEL', 'WEIGHTED_NORMAL'):
            bpy.context.view_layer.objects.active = target
            bpy.ops.object.modifier_move_to_index(modifier=md.name, index=len(target.modifiers) - 1)


def bake(objs=None):
    """freeze modifiers into plain meshes (exact booleans are far too slow to re-evaluate every frame) and drop the cutters"""
    dg = bpy.context.evaluated_depsgraph_get()
    objs = objs if objs is not None else [o for o in sc.objects if o.type == 'MESH' and o.modifiers and not o.hide_render]
    cutters = []
    for o in objs:
        if o.type != 'MESH' or not o.modifiers:
            continue
        cutters += [md.object for md in o.modifiers if md.type == 'BOOLEAN' and md.object]
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
        o.modifiers.clear()
        o.data = me
    for c in cutters:
        for ch in list(c.children):
            ch.parent = None
        bpy.data.objects.remove(c, do_unlink=True)


def gear(name, teeth, module, depth, m, z=0.0, spokes=5, hub=0.18):
    """involute-ish spur gear: pitch radius = module * teeth / 2; spoked with bevelled edges and a sapphire jewel"""
    r = module * teeth / 2
    ra, rf = r + module, r - 1.25 * module
    pts = []
    step = 2 * math.pi / teeth
    for i in range(teeth):
        a = i * step
        for frac, rad in ((0.0, rf), (0.12, rf), (0.22, r * 0.995), (0.3, ra), (0.45, ra), (0.53, r * 0.995), (0.63, rf)):
            pts.append((rad * math.cos(a + frac * step), rad * math.sin(a + frac * step)))
    g = prism(name, pts, depth, m, bevel=min(0.016, module * 0.32), z0=z)
    if spokes and r > 0.45:
        cuts = []
        ri, ro = r * 0.32, r * 0.78
        for s in range(spokes):
            a0 = s * 2 * math.pi / spokes + 0.22
            a1 = (s + 1) * 2 * math.pi / spokes - 0.22
            arc = [(ri * math.cos(a0 + (a1 - a0) * u / 16), ri * math.sin(a0 + (a1 - a0) * u / 16)) for u in range(17)]
            arc += [(ro * math.cos(a1 - (a1 - a0) * u / 16), ro * math.sin(a1 - (a1 - a0) * u / 16)) for u in range(17)]
            c = prism(name + f'_cut{s}', arc, depth + 0.2, m, z0=z - 0.1)
            cuts.append(c)
        boolean_cut(g, cuts)
    # hub + sapphire jewel
    h = cyl(name + '_hub', max(hub, r * 0.16), depth * 1.6, PLAT, loc=(0, 0, z + depth * 0.8), verts=64, bevel=0.01)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=max(hub, r * 0.16) * 0.55, location=(0, 0, z + depth * 1.6))
    j = bpy.context.object
    j.scale.z = 0.45
    j.data.materials.append(SAPPHIRE)
    for poly in j.data.polygons:
        poly.use_smooth = True
    bake([g, h])
    h.parent = g
    j.parent = g
    return g, r


def key_rot_z(o, fn, f0, f1):
    for f in range(f0, f1 + 1):
        o.rotation_euler.z = fn(f)
        o.keyframe_insert('rotation_euler', index=2, frame=f)
    linear(o)


def linear(o):
    ad = o.animation_data
    if ad and ad.action:
        for layer in getattr(ad.action, 'layers', []):
            for strip in layer.strips:
                for cb in strip.channelbags:
                    for fc in cb.fcurves:
                        for kp in fc.keyframe_points:
                            kp.interpolation = 'LINEAR'
        for fc in getattr(ad.action, 'fcurves', []):
            for kp in fc.keyframe_points:
                kp.interpolation = 'LINEAR'


def area(name, energy, size, size_y, loc, rot, color=(1, 1, 1), visible=True):
    L = bpy.data.lights.new(name, 'AREA')
    L.shape = 'RECTANGLE'
    L.size, L.size_y = size, size_y
    L.energy = energy
    L.color = color
    o = bpy.data.objects.new(name, L)
    o.location = loc
    o.rotation_euler = rot
    o.visible_camera = False
    o.visible_glossy = visible
    sc.collection.objects.link(o)
    return o


def soft(name, energy, sx, sy, loc, target, color=(1, 1, 1)):
    """a softbox aimed at target: it shows up as a long clean reflection in polished metal"""
    o = area(name, energy, sx, sy, loc, (0, 0, 0), color)
    look_at(o, target)
    return o


def reflector(name, strength, sx, sy, loc, target, color=(0.94, 0.96, 1.0), px=1.6, py=0.6):
    """an emissive card seen only in reflections: bright in the middle, falling off to the edges, so polished metal shows a
    graded highlight instead of a flat white shape"""
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = (sx, sy, 1)
    look_at(o, target)
    o.rotation_euler.rotate_axis('X', math.pi)  # plane normal (+Z) faces the target
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sp = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Generated'], sp.inputs[0])

    def band(sock, power):
        a = nt.nodes.new('ShaderNodeMath'); a.operation = 'SUBTRACT'; a.inputs[1].default_value = 0.5
        nt.links.new(sock, a.inputs[0])
        b = nt.nodes.new('ShaderNodeMath'); b.operation = 'ABSOLUTE'; nt.links.new(a.outputs[0], b.inputs[0])
        c = nt.nodes.new('ShaderNodeMath'); c.operation = 'MULTIPLY_ADD'; c.inputs[1].default_value = -2.0; c.inputs[2].default_value = 1.0
        nt.links.new(b.outputs[0], c.inputs[0])
        d = nt.nodes.new('ShaderNodeMath'); d.operation = 'POWER'; d.inputs[1].default_value = power; d.use_clamp = True
        nt.links.new(c.outputs[0], d.inputs[0])
        return d.outputs[0]
    mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'MULTIPLY'
    nt.links.new(band(sp.outputs[0], px), mx.inputs[0])
    nt.links.new(band(sp.outputs[1], py), mx.inputs[1])
    st = nt.nodes.new('ShaderNodeMath'); st.operation = 'MULTIPLY'; st.inputs[1].default_value = strength
    nt.links.new(mx.outputs[0], st.inputs[0])
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = (*color, 1)
    nt.links.new(st.outputs[0], em.inputs['Strength'])
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    o.data.materials.append(m)
    o.visible_camera = False
    o.visible_shadow = False
    return o


def look_at(o, target):
    d = Vector(target) - o.location
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def camera(lens=85, fstop=1.4):
    cd = bpy.data.cameras.new('cam')
    cd.lens = lens
    cd.sensor_width = 36
    cd.dof.use_dof = True
    cd.dof.aperture_fstop = fstop
    cd.dof.aperture_blades = 9
    c = bpy.data.objects.new('cam', cd)
    sc.collection.objects.link(c)
    sc.camera = c
    return c


def key_cam(c, f, loc, target, focus):
    c.location = loc
    look_at(c, target)
    c.data.dof.focus_distance = focus
    c.keyframe_insert('location', frame=f)
    c.keyframe_insert('rotation_euler', frame=f)
    c.data.keyframe_insert('dof.focus_distance', frame=f)


def orbit(target, yaw, pitch, dist):
    t = Vector(target)
    return tuple(t + Vector((math.sin(math.radians(yaw)) * math.cos(math.radians(pitch)), -math.cos(math.radians(yaw)) * math.cos(math.radians(pitch)), math.sin(math.radians(pitch)))) * dist)


def smooth(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)


def path_cam(c, f0, f1, a, b, ta, tb, fa, fb, ease=smooth):
    for f in range(f0, f1 + 1):
        u = ease((f - f0) / max(1, f1 - f0))
        L = Vector(a).lerp(Vector(b), u)
        T = Vector(ta).lerp(Vector(tb), u)
        key_cam(c, f, L, T, fa + (fb - fa) * u)


# ------------------------------------------------------------------ coin
def coin(name, m=PLAT, r=1.0, t=0.15, loc=(0, 0, 0)):
    """a heavy platinum coin: reeded edge, raised rim, guilloché field, a four-point star in relief"""
    n = 400
    pts = [((r if i % 2 == 0 else r * 0.993) * math.cos(2 * math.pi * i / n), (r if i % 2 == 0 else r * 0.993) * math.sin(2 * math.pi * i / n)) for i in range(n)]
    body = prism(name, pts, t, m, bevel=0.02)
    rim = cyl(name + '_rim', r * 0.93, t * 0.16, m, loc=(0, 0, t + t * 0.06), verts=160, bevel=0.004)
    inner = cyl(name + '_cutrim', r * 0.86, t * 0.4, m, loc=(0, 0, t + t * 0.06), verts=160)
    boolean_cut(rim, [inner])
    rim2 = cyl(name + '_rimb', r * 0.93, t * 0.16, m, loc=(0, 0, -t * 0.06), verts=160, bevel=0.004)
    inner2 = cyl(name + '_cutrimb', r * 0.86, t * 0.4, m, loc=(0, 0, -t * 0.06), verts=160)
    boolean_cut(rim2, [inner2])
    field = cyl(name + '_field', r * 0.86, 0.004, add_bump(principled(name + 'guil', (0.82, 0.84, 0.88), 1.0, 0.16), 'rings', 38.0, 0.08, 0.002), loc=(0, 0, t + 0.002), verts=128)
    s = r * 0.42
    star = [(0, s), (s * 0.16, s * 0.16), (s, 0), (s * 0.16, -s * 0.16), (0, -s), (-s * 0.16, -s * 0.16), (-s, 0), (-s * 0.16, s * 0.16)]
    st = prism(name + '_star', star, t * 0.14, PLAT_MIRROR, bevel=0.01, z0=t)
    bake([body, rim, rim2, field, st])
    for o in (rim, rim2, field, st):
        o.parent = body
    body.location = loc
    return body


# ================================================================== SHOTS
def shot_movement():
    """macro: a watch movement. Platinum gear train with sapphire jewels on a perlage plate, blued screws, a balance wheel
    breathing; the camera glides from the gear teeth to the balance wheel with a slow focus pull."""
    N = 150
    plate = cyl('plate', 6.0, 0.3, PERLAGE, loc=(0, 0, -0.15), verts=192)
    MOD = 0.05
    g1, r1 = gear('g1', 60, MOD, 0.12, WHEEL, z=0.05)
    g1.location = (-1.8, -1.2, 0)
    g2, r2 = gear('g2', 14, MOD, 0.2, WHEEL, z=0.05, spokes=0)
    g2.location = (-1.8 + r1 + r2, -1.2, 0)
    g3, r3 = gear('g3', 48, MOD, 0.1, WHEEL, z=0.28)
    g3.location = g2.location.copy()
    g4, r4 = gear('g4', 12, MOD, 0.18, WHEEL, z=0.28, spokes=0)
    g4.location = (g3.location.x + (r3 + r4) * 0.8, g3.location.y + (r3 + r4) * 0.6, 0)
    g5, r5 = gear('g5', 36, MOD, 0.08, WHEEL, z=0.48)
    g5.location = g4.location.copy()
    w1 = 2 * math.pi / (FPS * 18)
    key_rot_z(g1, lambda f: w1 * f, 1, N)
    key_rot_z(g2, lambda f: -w1 * f * 60 / 14 + math.pi / 14, 1, N)
    key_rot_z(g3, lambda f: -w1 * f * 60 / 14, 1, N)
    key_rot_z(g4, lambda f: w1 * f * 60 / 14 * 48 / 12 + math.pi / 12, 1, N)
    key_rot_z(g5, lambda f: w1 * f * 60 / 14 * 48 / 12, 1, N)
    # balance wheel with blued screws and a blued hairspring
    bx, by = 2.0, 1.4
    ring = cyl('balance', 1.0, 0.12, PLAT, loc=(0, 0, 0), verts=160, bevel=0.01)
    hole = cyl('bal_hole', 0.88, 0.5, PLAT, loc=(0, 0, 0), verts=160)
    boolean_cut(ring, [hole])
    arm = prism('bal_arm', [(-0.9, -0.05), (0.9, -0.05), (0.9, 0.05), (-0.9, 0.05)], 0.08, PLAT, bevel=0.01, z0=-0.04)
    arm.parent = ring
    for i in range(12):
        a = i * math.pi / 6
        sw = cyl(f'screw{i}', 0.055, 0.1, BLUED, loc=(math.cos(a) * 1.04, math.sin(a) * 1.04, 0), verts=32, bevel=0.008)
        sw.rotation_euler = (0, math.pi / 2, a)
        sw.parent = ring
    cv = bpy.data.curves.new('hairspring', 'CURVE')
    cv.dimensions = '3D'
    cv.bevel_depth = 0.008
    sp = cv.splines.new('POLY')
    K = 420
    sp.points.add(K - 1)
    for i in range(K):
        a = i / K * 2 * math.pi * 11
        rr = 0.12 + 0.62 * i / K
        sp.points[i].co = (rr * math.cos(a), rr * math.sin(a), 0.08, 1)
    hs = link(bpy.data.objects.new('hairspring', cv), BLUED)
    hs.parent = ring
    stud = cyl('bal_staff', 0.06, 0.6, PLAT, loc=(0, 0, 0), verts=32)
    stud.parent = ring
    ring.location = (bx, by, 0.9)
    for f in range(1, N + 1):
        ring.rotation_euler.z = math.radians(130) * math.sin(2 * math.pi * 0.9 * f / FPS)
        ring.keyframe_insert('rotation_euler', index=2, frame=f)
    hs.rotation_euler.z = 0
    # screws on the plate
    for i, (x, y) in enumerate([(-3.4, 0.4), (-0.6, 0.6), (3.6, -0.4), (3.8, 2.4), (-3.6, -2.6), (0.6, 2.9)]):
        s = cyl(f'pscrew{i}', 0.16, 0.08, BLUED, loc=(x, y, 0.04), verts=48, bevel=0.012)
        slot = prism(f'slot{i}', [(-0.2, -0.025), (0.2, -0.025), (0.2, 0.025), (-0.2, 0.025)], 0.1, BLUED, z0=s.location.z + 0.01)
        slot.location = (x, y, 0)
        slot.rotation_euler.z = i * 0.7
        boolean_cut(s, [slot])
    # lights: two long strip softboxes for clean specular lines, a cool key, a blue rim from behind
    reflector('top_ref', 1.5, 12.0, 5.0, (0.5, 5.2, 5.4), (0.5, 0, 0.4))
    soft('strip_l', 160, 0.3, 9.0, (-4.8, 0.5, 4.0), (0, 0, 0.3), (0.95, 0.97, 1.0))
    soft('strip_r', 90, 0.3, 9.0, (5.2, -1.0, 3.8), (0.5, 0.5, 0.3), (0.9, 0.94, 1.0))
    soft('rim', 120, 9.0, 0.35, (0.5, 7.5, 0.9), (0.5, 0, 0.3), BLUE)
    c = camera(lens=70, fstop=2.2)
    ta, tb = (-0.9, -1.25, 0.15), (1.9, 1.3, 0.9)
    path_cam(c, 1, N, orbit(ta, -28, 38, 5.6), orbit(tb, 8, 46, 6.4), ta, tb, 5.6, 6.4)
    return N


def shot_coin():
    """ONE SMALL ACT: a single platinum coin tumbles down in slow motion and settles on its stack"""
    N = 90
    cyl('floor', 40, 0.2, FLOOR, loc=(0, 0, -0.1), verts=64)
    top = 0
    for i in range(6):
        cc = coin(f'c{i}', loc=((random.random() - 0.5) * 0.12, (random.random() - 0.5) * 0.12, i * 0.165))
        cc.rotation_euler.z = random.random() * 6.28
        top = (i + 1) * 0.165
    fc = coin('falling')
    land = 64
    for f in range(1, N + 1):
        if f < land:
            u = f / land
            fc.location = (0.05 * (1 - u), 0, top + 3.6 * (1 - u) ** 1.5)
            fc.rotation_euler = (2.6 * math.pi * (1 - u) ** 1.25, 0.35 * (1 - u), math.radians(40) + 1.2 * (1 - u))
        else:
            k = (f - land) / (N - land)
            fc.location = (0, 0, top + 0.012 * math.exp(-k * 7) * abs(math.sin(k * 20)))
            fc.rotation_euler = (math.radians(1.5) * math.exp(-k * 6) * math.cos(k * 24), math.radians(1.0) * math.exp(-k * 6) * math.sin(k * 24), math.radians(40))
        fc.keyframe_insert('location', frame=f)
        fc.keyframe_insert('rotation_euler', frame=f)
    L = [reflector('face_ref', 1.8, 14.0, 4.0, (0, 9, 3.2), (0, 0, 0.8)),
         soft('strip_l', 160, 0.25, 6.0, (-4.5, -1.0, 2.2), (0, 0, 1.0), (0.95, 0.97, 1.0)),
         soft('strip_r', 100, 0.25, 6.0, (4.5, -1.5, 2.8), (0, 0, 1.0), (0.9, 0.94, 1.0))]
    light_only(L, heroes())
    soft('rim', 140, 10.0, 0.3, (0, 7.0, 0.5), (0, 0, 0.6), BLUE)
    c = camera(lens=65, fstop=2.0)
    ta, tb = (0, 0, 1.25), (0, 0, 1.0)
    path_cam(c, 1, N, orbit(ta, -10, 13, 9.4), orbit(tb, 5, 17, 8.6), ta, tb, 9.4, 8.6)
    return N


def shot_stacks():
    """REPEATED, FOR YEARS: a row of coin stacks that keep doubling, 1 to 32; the camera rises along them into blue light"""
    N = 90
    cyl('floor', 80, 0.2, FLOOR, loc=(0, 0, -0.1), verts=64)
    base = coin('base')
    base.hide_render = True
    for ch in base.children:
        ch.hide_render = True
    heights = [1, 2, 4, 8, 16, 32]
    for si, hgt in enumerate(heights):
        x, y = 2.4 * si, 0.0
        for i in range(hgt):
            o = base.copy()
            o.location = (x + (random.random() - 0.5) * 0.07, y + (random.random() - 0.5) * 0.07, i * 0.165)
            o.rotation_euler.z = random.random() * 6.28
            o.hide_render = False
            sc.collection.objects.link(o)
            for ch in base.children:
                cc = ch.copy()
                cc.parent = o
                cc.hide_render = False
                sc.collection.objects.link(cc)
    L = [reflector('top_ref', 1.6, 34.0, 8.0, (6, 13, 9), (6, 0, 1.0)),
         soft('strip_l', 240, 0.3, 18.0, (-6, -4, 6), (6, 0, 2.0), (0.95, 0.97, 1.0)),
         soft('strip_r', 140, 0.3, 18.0, (18, -5, 4), (6, 0, 2.0), (0.9, 0.94, 1.0))]
    light_only(L, heroes())
    soft('rim', 360, 34.0, 0.5, (6, 9, 0.7), (6, 0, 1.0), BLUE)
    soft('glow', 420, 4.0, 4.0, (13.5, 7, 8.0), (12, 0, 4.0), BLUE)
    c = camera(lens=35, fstop=2.8)
    path_cam(c, 1, N, (-0.6, -7.0, 0.7), (12.2, -7.4, 4.7), (0.7, 0, 0.4), (12.0, 0, 4.1), 7.0, 7.6)
    return N


def shot_card():
    """THE RAREST LUXURY: a vertical black brushed-metal card. A strip of light sweeps across it and the engraved
    DISCIPLINE flashes silver."""
    N = 90
    w, h, t = 2.125, 3.37, 0.035
    rr = 0.16
    pts = []
    for cx, cy, a0 in ((w / 2 - rr, h / 2 - rr, 0), (-w / 2 + rr, h / 2 - rr, 90), (-w / 2 + rr, -h / 2 + rr, 180), (w / 2 - rr, -h / 2 + rr, 270)):
        for k in range(9):
            a = math.radians(a0 + k * 90 / 8)
            pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    card = prism('card', pts, t, CARD, bevel=0.008, z0=-t / 2)
    font = bpy.data.fonts.load(os.path.join(ROOT, 'tools', 'fonts-ttf', 'bodoni-moda-latin-500-normal.ttf'))
    DIM = principled('silver dim', (0.62, 0.64, 0.68), 1.0, 0.18)

    def engrave(txt, size, x, y, spacing=1.0, m=PLAT, align='CENTER'):
        cu = bpy.data.curves.new(txt, 'FONT')
        cu.body = txt
        cu.font = font
        cu.size = size
        cu.space_character = spacing
        cu.align_x = align
        cu.align_y = 'CENTER'
        cu.extrude = 0.003
        o = bpy.data.objects.new(txt, cu)
        o.location = (x, y, t / 2 + 0.002)
        sc.collection.objects.link(o)
        o.data.materials.append(m)
        o.parent = card
        return o
    engrave('MILLIONAIRE HABITS OS', 0.062, 0, 1.36, 2.0, DIM)
    engrave('DISCIPLINE', 0.2, 0, -0.98, 1.55, SATIN)
    engrave('MEMBER SINCE DAY ONE', 0.052, 0, -1.3, 2.2, DIM)
    line = prism('inlay', [(-0.62, -1.16), (0.62, -1.16), (0.62, -1.152), (-0.62, -1.152)], 0.002, PLAT, z0=t / 2)
    line.parent = card
    s = 0.15
    star = [(0, s), (s * 0.16, s * 0.16), (s, 0), (s * 0.16, -s * 0.16), (0, -s), (-s * 0.16, -s * 0.16), (-s, 0), (-s * 0.16, s * 0.16)]
    st = prism('star', star, 0.006, SAPPHIRE, bevel=0.002, z0=t / 2)
    st.location = (0, 0.2, 0)
    st.parent = card
    for f in range(1, N + 1):
        u = f / N
        card.rotation_euler = (math.radians(90 - 3 * smooth(u)), math.radians(2 - 4 * u), math.radians(-16 + 24 * smooth(u)))
        card.location = (0, 0, 0.03 * math.sin(u * 3.1))
        card.keyframe_insert('rotation_euler', frame=f)
        card.keyframe_insert('location', frame=f)
    reflector('sweep', 6.0, 0.8, 10.0, (-1.2, -5.0, 0.0), (0, 0, 0), px=1.2, py=0.4)
    reflector('soft_top', 1.1, 8.0, 3.0, (-1.0, -6.0, 3.6), (0, 0, 0))
    reflector('fill', 0.45, 12.0, 8.0, (0.0, -13.0, 0.5), (0, 0, 0), px=0.8, py=0.8)
    soft('rim_l', 120, 0.25, 6.0, (-3.2, 2.5, 0), (0, 0, 0), BLUE)
    soft('rim_r', 80, 0.25, 6.0, (3.2, 2.5, 0.5), (0, 0, 0), (0.9, 0.94, 1.0))
    c = camera(lens=85, fstop=2.4)
    path_cam(c, 1, N, (0.0, -9.6, 0.35), (0.0, -8.9, 0.15), (0, 0, 0.05), (0, 0, 0.0), 9.6, 8.9)
    return N


def shot_hourglass():
    """a glass-and-platinum hourglass; silver sand runs; the light catches the glass from behind"""
    N = 120
    fl = cyl('marble', 30, 0.2, MARBLE, loc=(0, 0, -0.1), verts=64)
    # glass: a lathe profile
    prof = [(0.03, 0.0), (0.55, 0.05), (0.78, 0.35), (0.8, 0.7), (0.62, 1.1), (0.22, 1.42), (0.07, 1.55), (0.07, 1.65), (0.22, 1.78), (0.62, 2.1), (0.8, 2.5), (0.78, 2.85), (0.55, 3.15), (0.03, 3.2)]
    bm = bmesh.new()
    seg = 96
    rings = []
    for (rr, z) in prof:
        rings.append([bm.verts.new((rr * math.cos(2 * math.pi * k / seg), rr * math.sin(2 * math.pi * k / seg), z + 0.25)) for k in range(seg)])
    for a, b in zip(rings[:-1], rings[1:]):
        for k in range(seg):
            bm.faces.new((a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]))
    me = bpy.data.meshes.new('glass')
    bm.to_mesh(me)
    bm.free()
    gl = link(bpy.data.objects.new('glass', me), GLASS)
    sol = gl.modifiers.new('sol', 'SOLIDIFY')
    sol.thickness = 0.025
    sub = gl.modifiers.new('sub', 'SUBSURF')
    sub.levels = sub.render_levels = 2
    for z in (0.12, 3.53):
        d = cyl(f'cap{z}', 1.0, 0.24, PLAT, loc=(0, 0, z), verts=128, bevel=0.03)
    for i in range(3):
        a = i * 2 * math.pi / 3 + 0.5
        cyl(f'pillar{i}', 0.05, 3.2, PLAT, loc=(math.cos(a) * 0.9, math.sin(a) * 0.9, 1.83), verts=32, bevel=0.01)
    # sand: lower cone grows, upper cone shrinks, a thin stream between
    lo = bpy.data.objects.new('lo', bpy.data.meshes.new('lo'))
    up = bpy.data.objects.new('up', bpy.data.meshes.new('up'))
    for o in (lo, up):
        sc.collection.objects.link(o)
        o.data.materials.append(SAND)
    stream = cyl('stream', 0.018, 1.0, SAND, loc=(0, 0, 1.2), verts=16)

    def cone_mesh(me, r0, z0, hgt, apex_up):
        bm2 = bmesh.new()
        k = 64
        base = [bm2.verts.new((r0 * math.cos(2 * math.pi * i / k), r0 * math.sin(2 * math.pi * i / k), z0)) for i in range(k)]
        ap = bm2.verts.new((0, 0, z0 + (hgt if apex_up else -hgt)))
        for i in range(k):
            bm2.faces.new((base[i], base[(i + 1) % k], ap))
        bm2.faces.new(base[::-1])
        bmesh.ops.recalc_face_normals(bm2, faces=list(bm2.faces))
        bm2.to_mesh(me)
        bm2.free()
        for p in me.polygons:
            p.use_smooth = True
    # sand is animated with shape keys: basis small, key full
    cone_mesh(lo.data, 0.7, 0.33, 0.55, True)
    cone_mesh(up.data, 0.7, 2.95, 0.6, False)
    lo.scale = (0.4, 0.4, 0.35)
    for f in range(1, N + 1):
        u = f / N
        g = 0.55 + 0.35 * u
        lo.scale = (g, g, g * 0.95)
        lo.keyframe_insert('scale', frame=f)
        ug = 0.95 - 0.3 * u
        up.scale = (ug, ug, ug)
        up.location = (0, 0, 2.95 * (1 - ug) + 0.0)
        up.keyframe_insert('scale', frame=f)
        up.keyframe_insert('location', frame=f)
    stream.scale = (1, 1, 1.25)
    stream.location = (0, 0, 1.55)
    area('back_blue', 2200, 1.4, 6.0, (0, 3.0, 2.0), (math.radians(-90), 0, 0), BLUE)
    area('strip_l', 700, 0.3, 6.0, (-2.8, -1.0, 2.2), (math.radians(90), math.radians(-70), 0), (0.95, 0.97, 1.0))
    area('strip_r', 500, 0.3, 6.0, (2.8, -1.0, 2.2), (math.radians(90), math.radians(70), 0), (0.9, 0.94, 1.0))
    area('top', 300, 2, 2, (0, 0, 6), (0, 0, 0))
    c = camera(lens=80, fstop=2.4)
    path_cam(c, 1, N, (-0.9, -9.0, 1.2), (0.9, -8.4, 2.2), (0, 0, 1.6), (0, 0, 1.9), 9.0, 8.5)
    return N


def shot_plinth():
    """THE RESOLVE: a polished black-marble floor gliding toward a thin horizon of blue light (the crown is set in Remotion)"""
    N = 168
    cyl('marble_floor', 80, 0.2, MARBLE, loc=(0, 0, -0.1), verts=96)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 40, 0.0), rotation=(math.radians(90), 0, 0))
    wall = bpy.context.object
    wall.scale = (160, 26, 1)
    wm = bpy.data.materials.new('horizon')
    wm.use_nodes = True
    nt = wm.node_tree
    nt.nodes.clear()
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sp = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Generated'], sp.inputs[0])
    # a thin band just above the floor line that fades upward, brightest in the middle
    fy = nt.nodes.new('ShaderNodeFloatCurve')
    cm = fy.mapping
    cm.curves[0].points[0].location = (0.0, 0.0)
    cm.curves[0].points[1].location = (1.0, 0.0)
    cm.curves[0].points.new(0.5, 1.0)
    cm.curves[0].points.new(0.53, 0.22)
    cm.curves[0].points.new(0.62, 0.02)
    cm.update()
    nt.links.new(sp.outputs[1], fy.inputs['Value'])
    fx = nt.nodes.new('ShaderNodeFloatCurve')
    cx = fx.mapping
    cx.curves[0].points[0].location = (0.0, 0.0)
    cx.curves[0].points[1].location = (1.0, 0.0)
    cx.curves[0].points.new(0.5, 1.0)
    cx.curves[0].points.new(0.38, 0.25)
    cx.curves[0].points.new(0.62, 0.25)
    cx.update()
    nt.links.new(sp.outputs[0], fx.inputs['Value'])
    mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'
    nt.links.new(fy.outputs[0], mul.inputs[0]); nt.links.new(fx.outputs[0], mul.inputs[1])
    st = nt.nodes.new('ShaderNodeMath'); st.operation = 'MULTIPLY'; st.inputs[1].default_value = 6.0
    nt.links.new(mul.outputs[0], st.inputs[0])
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = (0.12, 0.32, 1.0, 1)
    nt.links.new(st.outputs[0], em.inputs['Strength'])
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    wall.data.materials.append(wm)
    wall.location = (0, 40, 0)  # its middle (the bright band) sits on the floor line
    reflector('floor_ref', 0.6, 30.0, 4.0, (0, 18, 4.0), (0, 0, 0), color=(0.75, 0.82, 1.0))
    c = camera(lens=40, fstop=4.0)
    path_cam(c, 1, N, (0, -6.0, 0.55), (0, 0.5, 0.9), (0, 30, 2.6), (0, 30, 3.2), 14.0, 14.0, ease=lambda u: 1 - (1 - u) ** 2)
    return N


N0 = {'movement': shot_movement, 'coin': shot_coin, 'stacks': shot_stacks, 'card': shot_card, 'hourglass': shot_hourglass, 'plinth': shot_plinth}[SHOT]
N = N0()
bake()
sc.frame_start = F0 or 1
sc.frame_end = F1 or N
od = os.path.join(OUT, SHOT)
os.makedirs(od, exist_ok=True)
if STILL:
    sc.frame_set(F0 or 1)
    sc.render.filepath = os.path.join(od, f'still_{F0 or 1:05d}.jpg')
    bpy.ops.render.render(write_still=True)
else:
    sc.render.filepath = os.path.join(od, '#####')
    sc.render.use_overwrite = False
    sc.render.use_placeholder = True
    bpy.ops.render.render(animation=True)
print('DONE', SHOT, N)
