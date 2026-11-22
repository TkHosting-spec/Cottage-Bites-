"""Photoreal render of the minimal Ascent crown (src/brand/seam.json) in Cycles, transparent background.

Polished silver with crisp bevels, an Electric Blue enamel seam, a studio of soft strip lights for clean
reflections. usage: /opt/bpyenv/bin/python tools/blender/render_seam.py <out.png> <size> <samples>
"""
import json
import math
import os
import sys

import bpy  # noqa: I001  (bpy must load before bmesh)
import bmesh
from mathutils import Vector

out, size, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
G = json.load(open(os.path.join(ROOT, 'src', 'brand', 'seam.json')))
x0, y0, x1, y1 = G['bounds']
SW = x1 - x0
K = 2.0 / SW  # crown is 2 units wide

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = spp
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 10
sc.cycles.glossy_bounces = 8
sc.render.resolution_x = sc.render.resolution_y = size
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
        p.inputs[k].default_value = (*v, 1) if isinstance(v, tuple) and len(v) == 3 else v
    return m


silver = mat('Polished silver', (0.93, 0.95, 0.98), 1.0, 0.12, **{'Coat Weight': 0.3, 'Coat Roughness': 0.04})
enamel = mat('Blue enamel', (0.03, 0.17, 0.85), 0.0, 0.18, **{'Emission Color': (0.04, 0.2, 1.0), 'Emission Strength': 0.35})


def solid(name, rings, depth, bevel, m):
    bm = bmesh.new()
    for r in rings:
        pts = r['outer'][:-1]
        vs = [bm.verts.new(((x - (x0 + x1) / 2) * K, 0.0, -(y - (y0 + y1) / 2) * K)) for x, y in pts]
        f = bm.faces.new(vs)
        if f.normal.y > 0:
            f.normal_flip()
    ext = bmesh.ops.extrude_face_region(bm, geom=list(bm.faces))
    bmesh.ops.translate(bm, vec=(0, depth, 0), verts=[e for e in ext['geom'] if isinstance(e, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    sc.collection.objects.link(o)
    o.data.materials.append(m)
    if bevel:
        b = o.modifiers.new('bevel', 'BEVEL')
        b.width = bevel
        b.segments = 4
        b.limit_method = 'ANGLE'
        b.harden_normals = True
        o.modifiers.new('wn', 'WEIGHTED_NORMAL').keep_sharp = True
    return o


solid('crown', G['body'], 0.16, 0.012, silver)
seam = solid('seam', G['seam'], 0.1, 0.0, enamel)
seam.location.y = 0.02


def area(name, loc, target, sx, sy, energy, color=(1, 1, 1)):
    l = bpy.data.lights.new(name, 'AREA')
    l.shape = 'RECTANGLE'
    l.size, l.size_y = sx, sy
    l.energy = energy
    l.color = color
    o = bpy.data.objects.new(name, l)
    sc.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


# studio: big soft top-front box (the even sheen), two hard vertical strips (crisp edge highlights), a cool rim behind
area('top', (0, -2.2, 3.6), (0, 0, 0.2), 4.0, 1.4, 160, (1.0, 0.98, 0.96))
area('stripL', (-2.6, -2.4, 0.6), (0, 0, 0), 0.25, 4.0, 260)
area('stripR', (2.6, -2.4, 0.6), (0, 0, 0), 0.25, 4.0, 160, (0.92, 0.95, 1.0))

area('rim', (0, 2.5, 2.0), (0, 0, 0.3), 3.0, 0.4, 300, (0.4, 0.6, 1.0))

# graded softbox wall behind the camera (stacked area lights, bright at the top, fading down): flat silver faces
# reflect a smooth top-to-bottom sheen instead of black
for i in range(7):
    z = 5.5 - i * 1.1
    area(f'wall{i}', (0, -15, z), (0, 0, z * 0.25), 18, 1.1, 2600 * (1 - i / 7) ** 1.5 + 120, (0.97, 0.98, 1.0))

w = bpy.data.worlds.new('w')
sc.world = w
w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.004, 0.006, 0.014, 1)

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
sc.collection.objects.link(cam)
sc.camera = cam
cam.data.lens = 100
cam.location = (0, -9.2, 1.45)
cam.rotation_euler = (Vector((0, 0, 0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print('wrote', out)
