"""Masterpiece scenes (Cycles).
usage: /opt/bpyenv/bin/python tools/blender/render_masterpiece.py <profile|banner|x> <variant> <out.png> <W> <H> <spp>

profile - the crown alone: dark navy studio, sculptural key + rim lighting, reflective floor, haze, low hero angle
banner  - an immersive hall of obsidian monoliths receding into haze under a starlit opening, the crown on a
          stepped plinth in a shaft of light, MILLIONAIRE HABITS OS as dimensional chrome lettering on the floor plane
"""
import math
import os
import sys

import bpy  # noqa: I001
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import crown_masterpiece as CM  # noqa: E402

kind, variant, out, W, H, spp = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6])
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = spp
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 10
sc.cycles.transmission_bounces = 10
sc.cycles.volume_bounces = 1
sc.cycles.volume_step_rate = 2.0
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'


def light(kind_, loc, tgt, energy, color, size=1.0, spot=None, cam=False, vol=True):
    l = bpy.data.lights.new(kind_, kind_)
    l.energy = energy
    l.color = color
    if kind_ == 'AREA':
        l.size = size
    if kind_ == 'SPOT':
        l.spot_size, l.spot_blend = spot
        l.shadow_soft_size = size
    o = bpy.data.objects.new(kind_, l)
    sc.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = cam
    o.visible_volume_scatter = vol
    o.visible_glossy = kind_ != 'AREA' or not vol is False
    return o


def haze(loc, size, density, color=(0.72, 0.82, 1.0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    hz = bpy.context.object
    hz.scale = size
    m = bpy.data.materials.new('haze')
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    v = t.nodes.new('ShaderNodeVolumePrincipled')
    v.inputs['Color'].default_value = (*color, 1)
    v.inputs['Density'].default_value = density
    v.inputs['Anisotropy'].default_value = 0.6
    o = t.nodes.new('ShaderNodeOutputMaterial')
    t.links.new(v.outputs[0], o.inputs['Volume'])
    hz.data.materials.append(m)
    hz.visible_shadow = False


def floor(color=(0.006, 0.008, 0.014), rough=0.16):
    bpy.ops.mesh.primitive_plane_add(size=400)
    f = bpy.context.object
    f.data.materials.append(CM.mat('Obsidian floor', color, 0.0, rough, **{'Coat Weight': 0.6, 'Coat Roughness': 0.05}))
    return f


def world(c=(0.0008, 0.0016, 0.006), refl=1.0):
    """Camera sees near-black navy; glossy rays see a studio sky (bright overhead, cool, falling to dark at the
    horizon) so the silver is sculpted by light from every angle."""
    w = bpy.data.worlds.new('w')
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes['Background']
    bg.inputs[0].default_value = (*c, 1)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.42
    ramp.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1)
    ramp.color_ramp.elements[1].position = 0.92
    ramp.color_ramp.elements[1].color = (0.85, 0.9, 1.0, 1)
    studio = nt.nodes.new('ShaderNodeBackground')
    studio.inputs[1].default_value = refl
    lp = nt.nodes.new('ShaderNodeLightPath')
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    nt.links.new(sep.outputs['Z'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], studio.inputs[0])
    nt.links.new(lp.outputs['Is Glossy Ray'], mix.inputs[0])
    nt.links.new(bg.outputs[0], mix.inputs[1])
    nt.links.new(studio.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], nt.nodes['World Output'].inputs['Surface'])


def camera(loc, tgt, lens, fstop=None, focus=None):
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    sc.collection.objects.link(c)
    sc.camera = c
    c.location = loc
    c.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    c.data.lens = lens
    c.data.clip_end = 1000
    if fstop:
        c.data.dof.use_dof = True
        c.data.dof.aperture_fstop = fstop
        c.data.dof.focus_distance = focus
    return c


def reflection_wall(y=-22, k=1.0):
    """Graded strips behind the camera, seen only in reflections: they give the silver its sculpted sheen."""
    for i in range(5):
        z = 7 - i * 1.3
        o = light('AREA', (0, y, z), (0, 0, 0.9), 1100 * k * (1 - i / 6) ** 1.4, (0.92, 0.95, 1.0), size=16)
        o.data.shape = 'RECTANGLE'
        o.data.size, o.data.size_y = 16, 1.3
        o.visible_diffuse = False
        o.visible_volume_scatter = False
        o.data.use_shadow = False


world(refl=1.4 if kind == 'profile' else 0.0)
floor()
CM.build(variant)

if kind == 'profile':
    haze((0, 3, 5), (30, 30, 10), 0.018)
    reflection_wall(k=2.6)
    light('AREA', (0, -1.5, 5.5), (0, 0, 1.0), 300, (0.95, 0.97, 1.0), size=3, vol=False)
    # key: a high spot slightly behind (sculpts the peaks, pools light on the floor); twin rims carve the silhouette
    light('SPOT', (0.0, 1.2, 9.0), (0, -0.3, 0.6), 5200, (0.88, 0.92, 1.0), size=0.5, spot=(math.radians(32), 0.6))
    light('AREA', (-3.2, 2.6, 2.4), (0, 0, 0.9), 260, (0.35, 0.55, 1.0), size=0.6, vol=False)
    light('AREA', (3.2, 2.6, 2.4), (0, 0, 0.9), 260, (0.35, 0.55, 1.0), size=0.6, vol=False)
    light('AREA', (0, -8, 1.6), (0, 0, 0.8), 40, (0.9, 0.93, 1.0), size=6, vol=False)
    camera((0, -6.6, 2.35), (0, 0, 1.0), 44, 3.5, 6.9)
else:
    from banner_world import build_world  # noqa: E402
    build_world(kind, sc, light, haze, camera, reflection_wall, CM, ROOT)

sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print('wrote', out)
