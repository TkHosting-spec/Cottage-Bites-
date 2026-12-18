"""Millionaire Habits OS app: photoreal hero objects (Cycles, transparent background, soft contact shadow).
House palette only: platinum, obsidian / brushed graphite, Electric Blue sapphire light.

usage: /opt/bpyenv/bin/python tools/blender/app_objects.py <object> <out.png> [size] [spp]
objects: core · coins · lock · star · dial · card · bars
"""
import math
import sys

import bpy  # noqa: I001
import bmesh
from mathutils import Vector

OBJ, OUT = sys.argv[1], sys.argv[2]
S = int(sys.argv[3]) if len(sys.argv) > 3 else 1024
SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 96
BLUE = (0.10, 0.30, 1.0)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = SPP
sc.cycles.use_adaptive_sampling = True
sc.cycles.adaptive_threshold = 0.02
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 10
sc.cycles.glossy_bounces = 6
sc.cycles.transmission_bounces = 10
sc.cycles.diffuse_bounces = 2
sc.cycles.caustics_reflective = False
sc.cycles.caustics_refractive = False
sc.cycles.blur_glossy = 0.8
sc.render.resolution_x = sc.render.resolution_y = S
sc.render.film_transparent = True
sc.cycles.film_transparent_glass = True
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGBA'
sc.render.image_settings.compression = 90
wd = bpy.data.worlds.new('w')
sc.world = wd
wd.use_nodes = True
bg = wd.node_tree.nodes['Background']
bg.inputs['Color'].default_value = (0.006, 0.008, 0.014, 1)
bg.inputs['Strength'].default_value = 1.0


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


def add_bump(m, kind, scale, strength, distance=0.02, stretch=None):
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
    elif kind == 'rings':
        tx = nt.nodes.new('ShaderNodeTexWave')
        tx.wave_type = 'RINGS'
        tx.inputs['Scale'].default_value = scale
        tx.inputs['Distortion'].default_value = 0.0
        out = tx.outputs['Fac']
    else:  # knurl / bands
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


def sunburst(name, base, rough, aniso=0.85):
    m = principled(name, base, 1.0, rough, **{'Anisotropic': aniso})
    nt = m.node_tree
    tg = nt.nodes.new('ShaderNodeTangent')
    tg.direction_type = 'RADIAL'
    tg.axis = 'Z'
    nt.links.new(tg.outputs['Tangent'], nt.nodes['Principled BSDF'].inputs['Tangent'])
    return m


PLAT = principled('platinum', (0.86, 0.88, 0.92), 1.0, 0.07, **{'Anisotropic': 0.5})
MIRROR = principled('mirror', (0.92, 0.94, 0.97), 1.0, 0.025)
GRAPH = add_bump(principled('brushed graphite', (0.035, 0.04, 0.052), 1.0, 0.3, **{'Anisotropic': 0.8}), 'noise', 2.0, 0.2, 0.004, stretch=(1, 220, 1))
CRYSTAL = principled('sapphire', (0.015, 0.11, 0.95), 0.0, 0.06, **{'Coat Weight': 1.0, 'Coat Roughness': 0.02, 'Specular IOR Level': 0.8,
                     'Emission Color': (0.02, 0.14, 1.0), 'Emission Strength': 0.9})
GLASS = principled('glass', (0.9, 0.94, 1.0), 0.0, 0.02, **{'Transmission Weight': 1.0, 'IOR': 1.5})
GLOW = principled('glow', (0.03, 0.17, 0.85), 0.0, 0.2, **{'Emission Color': (0.04, 0.22, 1.0), 'Emission Strength': 4.0})
GUIL = add_bump(principled('guilloche', (0.82, 0.84, 0.88), 1.0, 0.16), 'rings', 38.0, 0.08, 0.002)


# ------------------------------------------------------------------ geometry
def finish(o, m=None, bevel=0.0, seg=3, smooth_all=False):
    if o.name not in sc.collection.objects:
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
        poly.use_smooth = smooth_all or abs(poly.normal.z) < 0.5
    return o


def prism(name, pts, depth, m, bevel=0.0, z0=0.0):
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
    return finish(bpy.data.objects.new(name, me), m, bevel)


def cyl(name, r, depth, m, loc=(0, 0, 0), verts=128, bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc)
    o = bpy.context.object
    o.name = name
    return finish(o, m, bevel)


def torus(name, R, r, m, loc=(0, 0, 0), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=256, minor_segments=24, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    return finish(o, m, smooth_all=True)


def sphere(name, r, m, loc):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=64, ring_count=32)
    o = bpy.context.object
    o.name = name
    return finish(o, m, smooth_all=True)


def rrect(w, h, rr, n=10):
    pts = []
    for cx, cy, a0 in ((w / 2 - rr, h / 2 - rr, 0), (-w / 2 + rr, h / 2 - rr, 90), (-w / 2 + rr, -h / 2 + rr, 180), (w / 2 - rr, -h / 2 + rr, 270)):
        for k in range(n):
            a = math.radians(a0 + k * 90 / (n - 1))
            pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return pts


def star_pts(s, waist=0.16):
    return [(0, s), (s * waist, s * waist), (s, 0), (s * waist, -s * waist), (0, -s), (-s * waist, -s * waist), (-s, 0), (-s * waist, s * waist)]


def star_gem(m, R=0.5, depth=0.42, stretch=1.35):
    """the brand's four-point star as a cut crystal, standing upright (faces the camera along -Y)"""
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
    return finish(bpy.data.objects.new('Gem', me), m)


def boolean_cut(target, cutter):
    md = target.modifiers.new('cut', 'BOOLEAN')
    md.operation = 'DIFFERENCE'
    md.solver = 'EXACT'
    md.object = cutter
    cutter.hide_render = True
    cutter.hide_viewport = True
    for md2 in list(target.modifiers):
        if md2.type in ('BEVEL', 'WEIGHTED_NORMAL'):
            bpy.context.view_layer.objects.active = target
            bpy.ops.object.modifier_move_to_index(modifier=md2.name, index=len(target.modifiers) - 1)


def point(name, energy, loc, color=(0.06, 0.25, 1.0), size=0.15):
    L = bpy.data.lights.new(name, 'POINT')
    L.energy = energy
    L.color = color
    L.shadow_soft_size = size
    o = bpy.data.objects.new(name, L)
    o.location = loc
    sc.collection.objects.link(o)
    return o


def look_at(o, target):
    d = Vector(target) - o.location
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def soft(name, energy, sx, sy, loc, target, color=(1, 1, 1)):
    L = bpy.data.lights.new(name, 'AREA')
    L.shape = 'RECTANGLE'
    L.size, L.size_y = sx, sy
    L.energy = energy
    L.color = color
    o = bpy.data.objects.new(name, L)
    o.location = loc
    sc.collection.objects.link(o)
    look_at(o, target)
    o.visible_camera = False
    return o


def reflector(name, strength, sx, sy, loc, target, color=(0.94, 0.96, 1.0)):
    """emissive card seen only in reflections, graded from the centre, so metal shows a rich highlight"""
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = (sx, sy, 1)
    look_at(o, target)
    o.rotation_euler.rotate_axis('X', math.pi)
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    tc = nt.nodes.new('ShaderNodeTexCoord')
    gr = nt.nodes.new('ShaderNodeTexGradient')
    gr.gradient_type = 'SPHERICAL'
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Location'].default_value = (0.5, 0.5, 0)
    mp.inputs['Scale'].default_value = (2, 2, 1)
    nt.links.new(tc.outputs['Generated'], mp.inputs['Vector'])
    sub = nt.nodes.new('ShaderNodeVectorMath')
    sub.operation = 'SUBTRACT'
    sub.inputs[1].default_value = (1, 1, 0)
    nt.links.new(mp.outputs['Vector'], sub.inputs[0])
    nt.links.new(sub.outputs['Vector'], gr.inputs['Vector'])
    st = nt.nodes.new('ShaderNodeMath')
    st.operation = 'MULTIPLY'
    st.inputs[1].default_value = strength
    nt.links.new(gr.outputs['Fac'], st.inputs[0])
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = (*color, 1)
    nt.links.new(st.outputs[0], em.inputs['Strength'])
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    o.data.materials.append(m)
    o.visible_camera = False
    o.visible_shadow = False
    return o


def catcher(z=0.0, size=30):
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, z))
    o = bpy.context.object
    o.name = 'floor_catcher'
    o.is_shadow_catcher = True
    return o


def camera(loc, target, lens=85, fstop=4.0):
    cd = bpy.data.cameras.new('cam')
    cd.lens = lens
    cd.sensor_width = 36
    cd.dof.use_dof = True
    cd.dof.aperture_fstop = fstop
    cd.dof.aperture_blades = 9
    c = bpy.data.objects.new('cam', cd)
    sc.collection.objects.link(c)
    sc.camera = c
    c.location = loc
    look_at(c, target)
    cd.dof.focus_distance = (Vector(loc) - Vector(target)).length
    return c


def studio(target=(0, 0, 0.6), key=1.0):
    """one key from upper left in front, a long strip reflector, a cool fill, an Electric Blue rim from behind"""
    soft('key', 900 * key, 2.5, 2.5, (-3.5, -4.0, 5.0), target)
    reflector('strip', 9.0, 1.2, 7.0, (-2.6, -4.6, 2.4), target)
    reflector('top', 4.0, 6.0, 3.0, (0.5, -2.0, 6.0), target)
    soft('fill', 160 * key, 6.0, 4.0, (4.5, -5.5, 1.5), target, (0.85, 0.9, 1.0))
    soft('rim_l', 700 * key, 0.4, 5.0, (-3.2, 3.2, 1.6), target, BLUE)
    soft('rim_r', 450 * key, 0.4, 5.0, (3.2, 3.0, 1.8), target, (0.75, 0.85, 1.0))


# ------------------------------------------------------------------ objects
def coin(name, r=1.0, t=0.14, loc=(0, 0, 0), rot=(0, 0, 0)):
    n = 360
    pts = [((r if i % 2 == 0 else r * 0.992) * math.cos(2 * math.pi * i / n), (r if i % 2 == 0 else r * 0.992) * math.sin(2 * math.pi * i / n)) for i in range(n)]
    body = prism(name, pts, t, PLAT, bevel=0.018)
    rim = cyl(name + '_rim', r * 0.93, t * 0.2, PLAT, loc=(0, 0, t + 0.012), bevel=0.004)
    inner = cyl(name + '_cut', r * 0.86, t * 0.6, PLAT, loc=(0, 0, t + 0.012))
    boolean_cut(rim, inner)
    field = cyl(name + '_field', r * 0.86, 0.004, GUIL, loc=(0, 0, t + 0.002))
    st = prism(name + '_star', star_pts(r * 0.42), t * 0.16, MIRROR, bevel=0.01, z0=t)
    for o in (rim, field, st):
        o.parent = body
    body.location = loc
    body.rotation_euler = rot
    return body


def build_core():
    """your sky's core: a sapphire star suspended in a platinum gyroscope of two tilted rings"""
    g = star_gem(CRYSTAL, R=0.62)
    g.location = (0, 0, 1.75)
    point('gemlight', 14, (0, 0, 1.75))
    torus('ring_a', 1.25, 0.035, MIRROR, loc=(0, 0, 1.75), rot=(math.radians(74), math.radians(18), 0))
    torus('ring_b', 1.05, 0.028, PLAT, loc=(0, 0, 1.75), rot=(math.radians(-62), math.radians(-30), 0))
    torus('ring_c', 1.45, 0.012, GLOW, loc=(0, 0, 1.75), rot=(math.radians(88), 0, math.radians(8)))
    for i, (x, z) in enumerate(((-1.05, 2.45), (1.2, 1.2), (0.4, 2.85))):
        sphere(f'moon{i}', 0.055 - i * 0.01, MIRROR, (x, -0.2, z))
    catcher(0.0)
    studio((0, 0, 1.75))
    camera((0, -8.2, 2.0), (0, 0, 1.75), lens=70)


def build_coins():
    """The Bill: a stack of heavy platinum coins, one more rolling in (the interest)"""
    for i in range(5):
        coin(f'c{i}', loc=((i % 2) * 0.03 - 0.015, (i % 3) * 0.02, i * 0.15), rot=(0, 0, math.radians(i * 23)))
    coin('lean', r=0.8, loc=(1.25, 0.55, 0.78), rot=(math.radians(72), 0, math.radians(-18)))
    catcher(0.0)
    studio((0.4, 0, 0.6))
    camera(((0.5, -7.6, 3.2)), (0.5, 0.1, 0.55), lens=70)


def build_lock():
    """Decide Once: a brushed graphite padlock, mirror platinum shackle, a keyhole that glows Electric Blue"""
    body = prism('lock_body', rrect(1.7, 1.45, 0.22), 0.62, GRAPH, bevel=0.05)
    body.rotation_euler = (math.radians(90), 0, 0)
    body.location = (0, 0.31, 0.725)
    trim = prism('lock_trim', rrect(1.74, 0.1, 0.045), 0.66, PLAT, bevel=0.02)
    trim.rotation_euler = (math.radians(90), 0, 0)
    trim.location = (0, 0.33, 1.2)
    for x in (-0.48, 0.48):
        cyl(f'leg{x}', 0.1, 0.5, MIRROR, loc=(x, 0, 1.68))
    torus('shackle', 0.48, 0.1, MIRROR, loc=(0, 0, 1.92), rot=(math.radians(90), 0, 0))
    cut = cyl('cut', 2.0, 2.0, MIRROR, loc=(0, 0, 0.92))
    sh = sc.objects['shackle']
    boolean_cut(sh, cut)
    hole = prism('keyhole', [(-0.07, -0.25), (0.07, -0.25), (0.05, 0.02), (-0.05, 0.02)], 0.04, GLOW)
    hole.rotation_euler = (math.radians(90), 0, 0)
    hole.location = (0, -0.33, 0.62)
    sphere('keyhole_top', 0.11, GLOW, (0, -0.31, 0.86))
    point('keylight', 6, (0, -0.7, 0.75))
    catcher(0.0)
    studio((0, 0, 1.0))
    camera((1.6, -6.2, 2.2), (0, 0, 1.0), lens=70)


def build_star():
    """The Reach: the brand star alone, a large cut crystal breathing light"""
    g = star_gem(CRYSTAL, R=0.95, depth=0.5)
    g.location = (0, 0, 1.7)
    g.rotation_euler = (0, 0, math.radians(-14))
    point('core', 20, (0, 0.05, 1.7))
    torus('halo', 1.55, 0.01, GLOW, loc=(0, 0.3, 1.7), rot=(math.radians(90), 0, 0))
    catcher(0.0)
    studio((0, 0, 1.7), key=0.8)
    camera((0, -7.8, 1.9), (0, 0, 1.7), lens=70)


def build_dial():
    """Shutdown: a knurled platinum power dial on an obsidian plinth, ringed by Electric Blue ticks"""
    cyl('plinth', 1.5, 0.3, GRAPH, loc=(0, 0, 0.15), bevel=0.03)
    torus('plinth_trim', 1.5, 0.02, PLAT, loc=(0, 0, 0.3))
    knob = cyl('knob', 0.85, 0.7, add_bump(principled('knurl', (0.8, 0.82, 0.86), 1.0, 0.18), 'bands', 60.0, 0.35, 0.01, stretch=(1, 1, 1)), loc=(0, 0, 0.66), verts=180, bevel=0.03)
    knob.data.materials.clear()
    knob.data.materials.append(sunburst('top', (0.85, 0.87, 0.9), 0.14))
    side = cyl('knob_side', 0.851, 0.6, add_bump(principled('knurl2', (0.78, 0.8, 0.85), 1.0, 0.2), 'bands', 90.0, 0.5, 0.01), loc=(0, 0, 0.64), verts=180)
    # power symbol in glowing blue on the top face
    bpy.ops.mesh.primitive_torus_add(major_radius=0.34, minor_radius=0.035, major_segments=128, minor_segments=12, location=(0, 0, 1.015))
    arc = bpy.context.object
    arc.name = 'power_arc'
    finish(arc, GLOW, smooth_all=True)
    gap = cyl('gap', 0.16, 0.4, GLOW, loc=(0, 0.34, 1.0), verts=32)
    boolean_cut(arc, gap)
    bar = prism('power_bar', rrect(0.08, 0.42, 0.039), 0.04, GLOW, z0=1.0)
    bar.location = (0, 0.22, 0)
    for i in range(48):
        a = 2 * math.pi * i / 48
        L = 0.12 if i % 4 == 0 else 0.07
        t = prism(f'tick{i}', rrect(0.03, L * 1.4, 0.014, 4), 0.02, GLOW if i < 36 else PLAT, z0=0.31)
        t.location = (math.cos(a) * 1.22, math.sin(a) * 1.22, 0)
        t.rotation_euler = (0, 0, a - math.pi / 2)
    point('glow', 10, (0, -0.2, 1.3))
    catcher(0.0)
    studio((0, 0, 0.6))
    camera((0, -5.2, 5.0), (0, 0, 0.45), lens=60)


def build_card():
    """Pro: a black brushed-metal membership card with a sapphire star, tilted in the light"""
    w, h, t = 2.125, 3.37, 0.04
    card = prism('card', rrect(w, h, 0.16), t, GRAPH, bevel=0.012, z0=-t / 2)
    edge = prism('edge_star', star_pts(0.26), 0.01, CRYSTAL, bevel=0.003, z0=t / 2)
    edge.location = (0, 0.55, 0)
    edge.parent = card
    for y, wd in ((-0.95, 1.1), (-1.12, 0.7)):
        ln = prism(f'line{y}', rrect(wd, 0.035, 0.017, 4), 0.004, PLAT, z0=t / 2)
        ln.location = (0, y, 0)
        ln.parent = card
    chip = prism('chip', rrect(0.42, 0.32, 0.05), 0.01, MIRROR, bevel=0.004, z0=t / 2)
    chip.location = (-0.62, 1.2, 0)
    chip.parent = card
    card.rotation_euler = (math.radians(74), math.radians(4), math.radians(-22))
    card.location = (0, 0, 1.75)
    point('gem', 4, (0.1, -0.4, 2.3))
    catcher(0.0)
    studio((0, 0, 1.75))
    camera((0.2, -8.2, 2.1), (0, 0, 1.7), lens=70)


def build_bars():
    """Pattern report: seven glass columns on a graphite base, Wednesday glowing Electric Blue"""
    prism('base', rrect(3.9, 0.9, 0.2), 0.16, GRAPH, bevel=0.03)
    hs = (0.6, 0.85, 1.6, 0.95, 1.25, 0.7, 0.5)
    for i, hh in enumerate(hs):
        x = (i - 3) * 0.5
        m = CRYSTAL if i == 2 else GLASS
        b = prism(f'bar{i}', rrect(0.32, 0.32, 0.06), hh, m, bevel=0.02, z0=0.16)
        b.location = (x, 0, 0)
        if i == 2:
            point('wed', 10, (x, 0, 0.16 + hh * 0.6))
    catcher(0.0)
    studio((0, 0, 0.8))
    camera((1.4, -7.0, 3.0), (0, 0, 0.75), lens=70)


{'core': build_core, 'coins': build_coins, 'lock': build_lock, 'star': build_star, 'dial': build_dial,
 'card': build_card, 'bars': build_bars}[OBJ]()
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print('DONE', OBJ)
