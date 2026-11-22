"""Banner concepts, rendered in Cycles: cinematic environments built in code.

usage: /opt/bpyenv/bin/python tools/blender/banner_scenes.py <concept> <out.png> <width> <height> <samples>
concepts: hall · citadel · portal
"""
import math
import os
import random
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from crown import build_crown, M  # noqa: E402

concept, out, W, H, spp = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = spp
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 8
sc.cycles.volume_bounces = 1
sc.cycles.volume_step_rate = 4.0
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'


# ------------------------------------------------------------------ helpers
def mat(name, base, metallic=0.0, rough=0.5, **kw):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*base, 1)
    p.inputs['Metallic'].default_value = metallic
    p.inputs['Roughness'].default_value = rough
    for k, v in kw.items():
        p.inputs[k].default_value = (*v, 1) if isinstance(v, tuple) and len(v) == 3 else v
    return m


def emit(name, color, strength):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission')
    e.inputs[0].default_value = (*color, 1)
    e.inputs[1].default_value = strength
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(e.outputs[0], o.inputs[0])
    return m


def box(loc, size, m, name='box', rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = size
    o.data.materials.append(m)
    return o


def cyl(loc, r, h, m, verts=48, name='cyl'):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc)
    o = bpy.context.object
    o.name = name
    o.data.materials.append(m)
    for f in o.data.polygons:
        f.use_smooth = True
    return o


def light(kind, loc, target, energy, color, size=1.0, angle=None, spot=None):
    l = bpy.data.lights.new(kind, kind)
    l.energy = energy
    l.color = color
    if kind == 'AREA':
        l.size = size
    if kind == 'SUN' and angle is not None:
        l.angle = angle
    if kind == 'SPOT' and spot:
        l.spot_size, l.spot_blend = spot
    o = bpy.data.objects.new(kind, l)
    sc.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


def fog_box(loc, size, color, density, aniso):
    """A finite volume (an infinite world volume would extinguish sunlight before it arrives)."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.scale = size
    m = bpy.data.materials.new('fog')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    v = nt.nodes.new('ShaderNodeVolumePrincipled')
    v.inputs['Color'].default_value = (*color, 1)
    v.inputs['Density'].default_value = density
    v.inputs['Anisotropy'].default_value = aniso
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(v.outputs[0], out.inputs['Volume'])
    o.data.materials.append(m)
    o.visible_shadow = False
    return o


def world_fog(color, density, aniso, bg=(0.0, 0.0, 0.0), bg_strength=1.0):
    w = bpy.data.worlds.new('w')
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes['Background'].inputs[0].default_value = (*bg, 1)
    nt.nodes['Background'].inputs[1].default_value = bg_strength
    v = nt.nodes.new('ShaderNodeVolumePrincipled')
    v.inputs['Color'].default_value = (*color, 1)
    v.inputs['Density'].default_value = density
    v.inputs['Anisotropy'].default_value = aniso
    nt.links.new(v.outputs[0], nt.nodes['World Output'].inputs['Volume'])
    return w


def camera(loc, target, lens, fstop=None, focus=None):
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    sc.collection.objects.link(c)
    sc.camera = c
    c.location = loc
    c.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    c.data.lens = lens
    c.data.clip_end = 2000
    if fstop:
        c.data.dof.use_dof = True
        c.data.dof.aperture_fstop = fstop
        c.data.dof.focus_distance = focus
    return c


marble = mat('Black marble', (0.012, 0.013, 0.016), 0.0, 0.07, **{'Coat Weight': 0.6, 'Coat Roughness': 0.03})
stone = mat('Graphite stone', (0.05, 0.055, 0.065), 0.0, 0.6)
silver = mat('Silver', (0.8, 0.83, 0.88), 1.0, 0.18)


# ------------------------------------------------------------------ 1. HALL OF ASCENT: a colossal colonnade, sun shafts cutting blue haze, the crown at the vanishing point
def hall():
    w = bpy.data.worlds.new('w')
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.004, 0.007, 0.02, 1)
    fog_box((0, 70, 18), (46, 150, 36), (0.62, 0.74, 1.0), 0.0055, 0.72)
    box((0, 70, -0.05), (160, 300, 0.1), marble, 'floor')
    column_stone = mat('Graphite column', (0.035, 0.038, 0.045), 0.0, 0.32, **{'Coat Weight': 0.3, 'Coat Roughness': 0.15})
    gilt = mat('Silver band', (0.75, 0.78, 0.84), 1.0, 0.22)
    for side in (-1, 1):
        for k in range(11):
            y = 10 + k * 11
            x = side * 15.0
            cyl((x, y, 16), 1.8, 32, column_stone, 40, 'column')
            box((x, y, 0.9), (4.6, 4.6, 1.8), column_stone, 'plinth')
            cyl((x, y, 1.95), 2.05, 0.3, gilt, 48, 'ring')
            box((x, y, 32.6), (4.8, 4.8, 1.2), column_stone, 'capital')
            cyl((x, y, 31.8), 2.0, 0.25, gilt, 48, 'ring')
        box((side * 15.0, 70, 34.4), (5.2, 150, 2.4), column_stone, 'entablature')
        # outer wall pierced by tall window slits, one between each pair of columns
        for k in range(12):
            y0 = 4.5 + k * 11
            box((side * 24.0, y0, 18), (1.0, 7.2, 38), column_stone, 'wall')
        box((side * 24.0, 70, 36.5), (1.0, 150, 3), column_stone, 'wall_top')
        box((side * 24.0, 70, 0.8), (1.0, 150, 1.6), column_stone, 'wall_foot')
    box((0, 70, 37.6), (50, 150, 1.0), column_stone, 'roof')
    # dais, pedestal, crown
    for i in range(6):
        box((0, 116 + i * 1.4, 0.3 + i * 0.6), (18 - i * 2.4, 8 - i * 0.6, 0.6), column_stone, 'step')
    box((0, 121.5, 5.1), (4.4, 4.4, 3.4), marble, 'pedestal')
    box((0, 121.5, 6.95), (5.4, 5.4, 0.3), gilt, 'pedestal_cap')
    c = build_crown(imperial=False, spire_k=1.45)
    c.location = (0, 121.5, 8.5)
    c.scale = (3.9, 3.9, 3.9)
    # the portal: a monumental opening of cold light framed in silver
    box((0, 134, 12.5), (15, 0.5, 25), emit('portal', (0.16, 0.34, 1.0), 0.55), 'portal')
    for sgn in (-1, 1):
        box((sgn * 8.7, 133.3, 13), (2.4, 2.0, 26), gilt, 'jamb')
    box((0, 133.3, 26.2), (19.8, 2.0, 2.4), gilt, 'lintel')
    box((0, 135, 25), (90, 1, 70), column_stone, 'endwall')
    # warm sun streaming low from the left between the columns: amber shafts and long shadows across the marble
    light('SUN', (-60, 110, 62), (0, 70, 0), 34.0, (1.0, 0.56, 0.26), angle=0.006)
    light('SUN', (70, 100, 40), (0, 70, 0), 4.0, (0.35, 0.55, 1.0), angle=0.05)
    light('SPOT', (0, 98, 13), (0, 121.5, 11), 60000, (1.0, 0.9, 0.76), spot=(0.32, 0.6))
    light('AREA', (-8, 110, 9), (0, 121.5, 10), 5000, (1.0, 0.85, 0.7), size=4)
    light('AREA', (9, 112, 11), (0, 121.5, 11), 3500, (0.85, 0.9, 1.0), size=5)
    light('AREA', (0, 129, 12), (0, 121.5, 7.6), 6000, (0.3, 0.52, 1.0), size=10)
    camera((0, -4, 7.5), (0, 121.5, 12.5), 36)


# ------------------------------------------------------------------ 2. CITADEL: monumental towers rising out of a sea of cloud at the edge of dawn
def citadel():
    w = bpy.data.worlds.new('w')
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    sky = nt.nodes.new('ShaderNodeTexSky')
    for t in ('MULTIPLE_SCATTERING', 'NISHITA', 'SINGLE_SCATTERING'):
        try:
            sky.sky_type = t
            break
        except TypeError:
            continue
    try:
        sky.sun_elevation = math.radians(1.5)
        sky.sun_rotation = math.radians(180)
        sky.altitude = 1200
    except AttributeError:
        pass
    nt.links.new(sky.outputs[0], nt.nodes['Background'].inputs[0])
    nt.nodes['Background'].inputs[1].default_value = 0.35
    # cloud sea: a slab of noise-driven volume
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 120, -6))
    cl = bpy.context.object
    cl.scale = (600, 600, 10)
    cm = bpy.data.materials.new('clouds')
    cm.use_nodes = True
    t = cm.node_tree
    t.nodes.clear()
    vol = t.nodes.new('ShaderNodeVolumePrincipled')
    vol.inputs['Color'].default_value = (0.75, 0.8, 0.95, 1)
    vol.inputs['Anisotropy'].default_value = 0.5
    nz = t.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 0.02
    nz.inputs['Detail'].default_value = 6
    tc = t.nodes.new('ShaderNodeTexCoord')
    t.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    ramp = t.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.5
    ramp.color_ramp.elements[1].position = 0.7
    grad = t.nodes.new('ShaderNodeSeparateXYZ')
    t.links.new(tc.outputs['Object'], grad.inputs[0])
    mul = t.nodes.new('ShaderNodeMath')
    mul.operation = 'MULTIPLY'
    t.links.new(nz.outputs['Fac'], ramp.inputs['Fac'])
    fall = t.nodes.new('ShaderNodeMapRange')
    fall.inputs['From Min'].default_value = 0.5
    fall.inputs['From Max'].default_value = -0.5
    t.links.new(grad.outputs['Z'], fall.inputs['Value'])
    t.links.new(ramp.outputs['Color'], mul.inputs[0])
    t.links.new(fall.outputs['Result'], mul.inputs[1])
    dm = t.nodes.new('ShaderNodeMath')
    dm.operation = 'MULTIPLY'
    dm.inputs[1].default_value = 0.6
    t.links.new(mul.outputs[0], dm.inputs[0])
    t.links.new(dm.outputs[0], vol.inputs['Density'])
    o = t.nodes.new('ShaderNodeOutputMaterial')
    t.links.new(vol.outputs[0], o.inputs['Volume'])
    cl.data.materials.append(cm)
    # towers: a crown-shaped skyline, tallest at the centre, glass-and-silver facades catching the dawn
    glass = mat('Facade', (0.55, 0.62, 0.75), 1.0, 0.12)
    random.seed(3)
    for i in range(70):
        ang = random.uniform(-0.9, 0.9)
        dist = random.uniform(120, 260)
        x = math.sin(ang) * dist
        y = math.cos(ang) * dist + 60
        h = (90 + 140 * math.exp(-(x / 70) ** 2)) * random.uniform(0.55, 1.0)
        wdt = random.uniform(5, 11)
        box((x, y, h / 2 - 8), (wdt, wdt, h), glass if random.random() < 0.7 else stone, 'tower')
        if random.random() < 0.5:
            bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=wdt * 0.7, depth=wdt * 3, location=(x, y, h - 8 + wdt * 1.5))
            bpy.context.object.data.materials.append(glass)
    # the central spire, crowned
    box((0, 200, 120), (14, 14, 260), glass, 'spire')
    c = build_crown()
    c.location = (0, 200, 252)
    c.scale = (9, 9, 9)
    sun = light('SUN', (0, 400, 4), (0, 0, 0), 4.0, (1.0, 0.62, 0.35), angle=0.02)
    light('SUN', (100, -100, 80), (0, 0, 0), 0.6, (0.4, 0.55, 1.0), angle=0.2)
    camera((0, -40, 12), (0, 200, 90), 32)


# ------------------------------------------------------------------ 3. PORTAL: a canyon of sheer monumental walls; a stair climbs to a portal of light
def portal():
    world_fog((0.7, 0.78, 1.0), 0.012, 0.6, bg=(0.004, 0.006, 0.015))
    box((0, 40, -0.5), (80, 200, 1), marble, 'floor')
    rock = mat('Cliff', (0.045, 0.05, 0.06), 0.0, 0.75)
    for side in (-1, 1):
        for k in range(10):
            y = k * 12
            d = random.uniform(0, 4)
            box((side * (16 + d + k * 0.3), y + 6, 30), (8 + random.uniform(0, 6), 12, 60 + random.uniform(-6, 20)), rock, 'cliff')
            # carved pilasters on the canyon faces
            box((side * (11.5 + k * 0.3), y + 6, 18), (0.9, 1.6, 36), stone, 'pilaster')
    # the far wall with the portal
    wall = box((0, 110, 35), (60, 6, 70), rock, 'farwall')
    # portal frame (light pours through an arched opening rendered as a glowing slab)
    box((0, 106.8, 16), (11, 0.3, 32), emit('portal light', (0.85, 0.9, 1.0), 9.0), 'portal')
    for s in (-1, 1):
        box((s * 6.6, 106.5, 17), (2.2, 2.2, 34), silver, 'jamb')
    box((0, 106.5, 34.5), (15.4, 2.2, 2.4), silver, 'lintel')
    # the stair
    for i in range(30):
        box((0, 60 + i * 1.5, 0.2 + i * 0.55), (12, 1.5, 0.55), stone, 'step')
    c = build_crown()
    c.location = (0, 105, 21)
    c.scale = (2.2, 2.2, 2.2)
    light('SUN', (30, -60, 70), (0, 60, 0), 3.0, (1.0, 0.7, 0.45), angle=0.01)
    light('AREA', (0, 104, 18), (0, 40, 2), 30000, (0.55, 0.7, 1.0), size=10)
    camera((0, -10, 4), (0, 100, 15), 30)


{'hall': hall, 'citadel': citadel, 'portal': portal}[concept]()
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print('wrote', out)
