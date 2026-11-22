"""Dimensional chrome typography, rendered with a transparent background for compositing.
usage: /opt/bpyenv/bin/python tools/blender/render_type3d.py <out.png> <W> <H> <spp>
Line 1: MILLIONAIRE HABITS OS (Outfit Medium, extruded chrome, bevelled); line 2: ENGINEER YOUR OWN GREATNESS.
(thin extruded silver). Orthographic camera, tilted slightly from below so the top faces and bevels catch light.
"""
import math
import os
import sys

import bpy  # noqa: I001
from mathutils import Vector

out, W, H, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = spp
sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.render.film_transparent = True
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'


def mat(name, base, metallic, rough, **kw):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*base, 1)
    p.inputs['Metallic'].default_value = metallic
    p.inputs['Roughness'].default_value = rough
    for k, v in kw.items():
        p.inputs[k].default_value = v
    return m


chrome = mat('Chrome', (0.95, 0.97, 1.0), 1.0, 0.14)
silver = mat('Silver', (0.85, 0.89, 0.95), 1.0, 0.22)


def text(body, font, size, depth, bevel, track, z, m):
    bpy.ops.object.text_add(location=(0, 0, z))
    t = bpy.context.object
    t.data.body = body
    t.data.font = bpy.data.fonts.load(font)
    t.data.size = size
    t.data.extrude = depth
    t.data.bevel_depth = bevel
    t.data.bevel_resolution = 3
    t.data.space_character = 1 + track
    t.data.align_x = 'CENTER'
    t.data.align_y = 'CENTER'
    t.rotation_euler = (math.radians(90), 0, 0)
    t.data.materials.append(m)
    return t


F = os.path.join(ROOT, 'public', 'fonts3d')
text('MILLIONAIRE HABITS OS', os.path.join(F, 'Outfit_500Medium.ttf'), 1.0, 0.09, 0.012, 0.32, 0.55, chrome)
text('ENGINEER YOUR OWN GREATNESS.', os.path.join(F, 'Outfit_500Medium.ttf'), 0.36, 0.03, 0.004, 0.75, -0.55, silver)

# reflections: a graded studio (bright from above, dark below) seen only by glossy rays; a cool key from top-left
w = bpy.data.worlds.new('w')
sc.world = w
w.use_nodes = True
nt = w.node_tree
tc = nt.nodes.new('ShaderNodeTexCoord')
sep = nt.nodes.new('ShaderNodeSeparateXYZ')
ramp = nt.nodes.new('ShaderNodeValToRGB')
# world Generated z is the ray direction (-1..1): horizon = 0 -> mid silver, overhead -> white, below -> dark
ramp.color_ramp.elements[0].position = 0.0
ramp.color_ramp.elements[0].color = (0.35, 0.4, 0.5, 1)
ramp.color_ramp.elements[1].position = 0.45
ramp.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1)
nt.links.new(tc.outputs['Generated'], sep.inputs[0])
nt.links.new(sep.outputs['Z'], ramp.inputs['Fac'])
nt.links.new(ramp.outputs['Color'], nt.nodes['Background'].inputs[0])
nt.nodes['Background'].inputs[1].default_value = 1.4
for loc, e in (((-6, -6, 5), 500),):
    l = bpy.data.lights.new('k', 'AREA')
    l.size = 4
    l.energy = e
    l.color = (0.92, 0.95, 1.0)
    o = bpy.data.objects.new('k', l)
    sc.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
sc.collection.objects.link(cam)
sc.camera = cam
cam.data.lens = 120
cam.location = (0, -48, 1.4)
cam.rotation_euler = (Vector((0, 0, 0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print('wrote', out)
