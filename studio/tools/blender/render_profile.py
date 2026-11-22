"""Profile picture: the crown in a cinematic studio. Cycles.

usage: /opt/bpyenv/bin/python tools/blender/render_profile.py <out.png> <size> <samples>
"""
import math
import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from crown import build_crown  # noqa: E402

out, size, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = spp
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 12
sc.cycles.transmission_bounces = 12
sc.cycles.glossy_bounces = 8
sc.render.resolution_x = sc.render.resolution_y = size
sc.render.film_transparent = '--transparent' in sys.argv
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'
sc.view_settings.exposure = 0.0

crown = build_crown(imperial='--imperial' in sys.argv, spire_k=1.0 if '--imperial' in sys.argv else 1.45)
crown.rotation_euler = (0, 0, 0)

# world: near-black with a whisper of indigo, for reflections
world = bpy.data.worlds.new('w')
sc.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0.004, 0.005, 0.012, 1)
world.node_tree.nodes['Background'].inputs[1].default_value = 1.0


def area(name, loc, target, size_xy, energy, color, shape='RECTANGLE'):
    l = bpy.data.lights.new(name, 'AREA')
    l.shape = shape
    l.size, l.size_y = size_xy
    l.energy = energy
    l.color = color
    o = bpy.data.objects.new(name, l)
    sc.collection.objects.link(o)
    o.location = loc
    d = Vector(target) - Vector(loc)
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return o


# key: warm champagne softbox high left (the complementary warm tone); cool fill; two electric-blue rims behind
area('key', (-3.2, -3.4, 4.2), (0, 0, 0.7), (2.2, 3.4), 1100, (1.0, 0.86, 0.7))
area('top', (0.0, -0.6, 5.2), (0, 0, 0.6), (3.0, 1.0), 700, (0.92, 0.95, 1.0))
area('fill', (3.6, -3.0, 1.4), (0, 0, 0.6), (1.2, 3.0), 220, (0.75, 0.82, 1.0))
area('rimL', (-2.8, 2.6, 2.4), (0, 0, 0.8), (0.4, 3.0), 900, (0.22, 0.45, 1.0))
area('rimR', (2.8, 2.6, 2.4), (0, 0, 0.8), (0.4, 3.0), 900, (0.22, 0.45, 1.0))
area('front', (0.0, -9.0, 2.6), (0, 0, 0.7), (5.0, 2.4), 420, (0.96, 0.95, 0.93))
area('kick', (0.0, -6.0, -1.2), (0, 0, 0.3), (5.0, 1.2), 650, (1.0, 0.9, 0.78))

# backdrop: a deep sapphire-to-black radial gradient with a soft warm horizon, so the crown sits in light, not void
bpy.ops.mesh.primitive_plane_add(size=1)
bd = bpy.context.object
bd.scale = (14, 14, 1)
bd.location = (0, 6, 0.6)
bd.rotation_euler = (math.radians(90), 0, 0)
mat = bpy.data.materials.new('backdrop')
mat.use_nodes = True
nt = mat.node_tree
nt.nodes.clear()
outn = nt.nodes.new('ShaderNodeOutputMaterial')
em = nt.nodes.new('ShaderNodeEmission')
tc = nt.nodes.new('ShaderNodeTexCoord')
mp = nt.nodes.new('ShaderNodeMapping')
mp.inputs['Location'].default_value = (-0.5, -0.56, 0)
grad = nt.nodes.new('ShaderNodeTexGradient')
grad.gradient_type = 'SPHERICAL'
mp.inputs['Scale'].default_value = (1.5, 1.5, 1.5)
ramp = nt.nodes.new('ShaderNodeValToRGB')
cr = ramp.color_ramp
cr.elements[0].position = 0.0
cr.elements[0].color = (0.0, 0.0, 0.0, 1)
cr.elements[1].position = 0.92
cr.elements[1].color = (0.016, 0.03, 0.11, 1)
mid = cr.elements.new(0.6)
mid.color = (0.004, 0.007, 0.025, 1)
nt.links.new(tc.outputs['UV'], mp.inputs['Vector'])
nt.links.new(mp.outputs['Vector'], grad.inputs['Vector'])
nt.links.new(grad.outputs['Fac'], ramp.inputs['Fac'])
nt.links.new(ramp.outputs['Color'], em.inputs['Color'])
em.inputs['Strength'].default_value = 1.0
nt.links.new(em.outputs['Emission'], outn.inputs['Surface'])
bd.data.materials.append(mat)
bd.visible_glossy = False
bd.visible_camera = '--transparent' not in sys.argv  # keep the backdrop out of the metal so the studio lights read crisply

# camera: slightly below eye level, looking up a touch, so the crown feels monumental
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
sc.collection.objects.link(cam)
sc.camera = cam
cam.data.lens = 85
cam.location = (0, -7.4, 2.05 if '--imperial' in sys.argv else 1.25)
cam.rotation_euler = (Vector((0, 0, 0.5)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam.data.dof.use_dof = True
cam.data.dof.focus_distance = 7.4
cam.data.dof.aperture_fstop = 8

sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print('wrote', out)
