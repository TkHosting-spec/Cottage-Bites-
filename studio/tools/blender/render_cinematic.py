"""Cinematic spotlight scene: the Compound Crown standing alone on a dark textured floor, one overhead spotlight
cutting through haze, deep shadow everywhere else. Cycles.

usage: /opt/bpyenv/bin/python tools/blender/render_cinematic.py <profile|banner|x> <out.png> <W> <H> <samples>
"""
import json
import math
import os
import sys

import bpy  # noqa: I001
import bmesh
from mathutils import Vector

kind, out, W, H, spp = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
G = json.load(open(os.path.join(ROOT, 'src', 'brand', 'seam.json')))
x0, y0, x1, y1 = G['bounds']
K = 2.0 / (x1 - x0)  # crown 2 units wide
CH = (y1 - y0) * K

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = spp
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 8
sc.cycles.volume_bounces = 1
sc.cycles.volume_step_rate = 2.0
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - High Contrast'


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


silver = mat('Polished silver', (0.93, 0.95, 0.98), 1.0, 0.1, **{'Coat Weight': 0.3, 'Coat Roughness': 0.04})
enamel = mat('Blue enamel', (0.03, 0.17, 0.85), 0.0, 0.18, **{'Emission Color': (0.04, 0.2, 1.0), 'Emission Strength': 0.9})


def solid(name, rings, depth, bevel, m, z0):
    bm = bmesh.new()
    for r in rings:
        vs = [bm.verts.new(((x - (x0 + x1) / 2) * K, 0.0, -(y - y1) * K + z0)) for x, y in r['outer'][:-1]]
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


# the crown stands on the floor, its base at z = 0 (a real round crown, minimal)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ring_crown import build_ring_crown  # noqa: E402
build_ring_crown()
CH = 1.04

# floor: dark, worn, finely textured concrete-stone with a soft sheen (catches the pool of light)
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, 0))
fl = bpy.context.object
fm = bpy.data.materials.new('floor')
fm.use_nodes = True
nt = fm.node_tree
p = nt.nodes['Principled BSDF']
p.inputs['Metallic'].default_value = 0.0
tc = nt.nodes.new('ShaderNodeTexCoord')
nz = nt.nodes.new('ShaderNodeTexNoise')
nz.inputs['Scale'].default_value = 1.6
nz.inputs['Detail'].default_value = 12.0
nz.inputs['Roughness'].default_value = 0.65
nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
ramp = nt.nodes.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].position = 0.35
ramp.color_ramp.elements[0].color = (0.004, 0.005, 0.009, 1)
ramp.color_ramp.elements[1].position = 0.75
ramp.color_ramp.elements[1].color = (0.010, 0.012, 0.020, 1)
nt.links.new(nz.outputs['Fac'], ramp.inputs['Fac'])
nt.links.new(ramp.outputs['Color'], p.inputs['Base Color'])
rr = nt.nodes.new('ShaderNodeMapRange')
rr.inputs['To Min'].default_value = 0.16
rr.inputs['To Max'].default_value = 0.3
nt.links.new(nz.outputs['Fac'], rr.inputs['Value'])
nt.links.new(rr.outputs['Result'], p.inputs['Roughness'])
bump = nt.nodes.new('ShaderNodeBump')
bump.inputs['Strength'].default_value = 0.02
nz2 = nt.nodes.new('ShaderNodeTexNoise')
nz2.inputs['Scale'].default_value = 60.0
nz2.inputs['Detail'].default_value = 8.0
nt.links.new(tc.outputs['Object'], nz2.inputs['Vector'])
nt.links.new(nz2.outputs['Fac'], bump.inputs['Height'])
nt.links.new(bump.outputs['Normal'], p.inputs['Normal'])
fl.data.materials.append(fm)

# haze: a finite volume so the beam becomes visible
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 4, 6))
hz = bpy.context.object
hz.scale = (40, 40, 12)
hm = bpy.data.materials.new('haze')
hm.use_nodes = True
ht = hm.node_tree
ht.nodes.clear()
v = ht.nodes.new('ShaderNodeVolumePrincipled')
v.inputs['Color'].default_value = (0.76, 0.84, 1.0, 1)
v.inputs['Density'].default_value = 0.024
v.inputs['Anisotropy'].default_value = 0.55
ho = ht.nodes.new('ShaderNodeOutputMaterial')
ht.links.new(v.outputs[0], ho.inputs['Volume'])
hz.data.materials.append(hm)
hz.visible_shadow = False

# the one light: an overhead spotlight, cool silver, soft edge, slightly behind so the crown is rim-lit and the pool spreads toward us
sp = bpy.data.lights.new('spot', 'SPOT')
sp.energy = 9000
sp.color = (0.86, 0.9, 1.0)
sp.spot_size = math.radians(30)
sp.spot_blend = 0.55
sp.shadow_soft_size = 0.6
spo = bpy.data.objects.new('spot', sp)
sc.collection.objects.link(spo)
spo.location = (0, 1.0, 11.5)
spo.rotation_euler = (Vector((0, -0.4, 0)) - spo.location).to_track_quat('-Z', 'Y').to_euler()
# reflection wall behind the camera: graded strips (bright top -> dark) that the polished faces mirror; they sit far
# back and low-power, so they barely touch the floor or the haze
for i in range(4):
    z = 6.5 - i * 1.1
    l = bpy.data.lights.new(f'wall{i}', 'AREA')
    l.shape = 'RECTANGLE'
    l.size, l.size_y = 14, 1.2
    l.energy = 1000 * (1 - i / 5) ** 1.4
    l.color = (0.9, 0.93, 1.0)
    lo = bpy.data.objects.new(f'wall{i}', l)
    sc.collection.objects.link(lo)
    lo.location = (0, -22, z)
    lo.rotation_euler = (Vector((0, 0, 0.8)) - lo.location).to_track_quat('-Z', 'Y').to_euler()
    lo.visible_volume_scatter = False
    lo.visible_diffuse = False  # mirrored by the silver only; does not light the floor
    l.use_shadow = False
# navy rim from behind: separates the crown from the dark and tints the haze around it
rim = bpy.data.lights.new('rim', 'AREA')
rim.energy = 70
rim.size = 1.6
rim.color = (0.25, 0.45, 1.0)
ro = bpy.data.objects.new('rim', rim)
sc.collection.objects.link(ro)
ro.location = (0, 4.5, 2.2)
ro.rotation_euler = (Vector((0, 0, 0.6)) - ro.location).to_track_quat('-Z', 'Y').to_euler()
ro.visible_camera = False
ro.visible_volume_scatter = False
# a very faint front fill so the silver face isn't pure black, and a soft blue bounce from the seam onto the floor
fill = bpy.data.lights.new('fill', 'AREA')
fill.energy = 25
fill.size = 6
fill.color = (0.8, 0.86, 1.0)
fo = bpy.data.objects.new('fill', fill)
sc.collection.objects.link(fo)
fo.location = (0, -9, 3)
fo.rotation_euler = (Vector((0, 0, 1)) - fo.location).to_track_quat('-Z', 'Y').to_euler()
bl = bpy.data.lights.new('seamglow', 'POINT')
bl.energy = 0.0
bl.color = (0.22, 0.45, 1.0)
bl.shadow_soft_size = 0.3
blo = bpy.data.objects.new('seamglow', bl)
sc.collection.objects.link(blo)
blo.location = (0, -0.6, 0.05)

w = bpy.data.worlds.new('w')
sc.world = w
w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.0008, 0.0016, 0.006, 1)

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
sc.collection.objects.link(cam)
sc.camera = cam
cam.data.dof.use_dof = True
cam.data.dof.aperture_fstop = 4.0
if kind == 'profile':
    cam.data.lens = 42
    cam.location = (0, -7.0, 1.55)
    tgt = (0, 0, 1.35)
elif kind == 'banner':
    cam.data.lens = 36
    cam.location = (0, -20, 1.6)
    tgt = (0, 0, 0.45)
else:  # x header: very wide crop, crown centred
    cam.data.lens = 36
    cam.location = (0, -20, 1.6)
    tgt = (0, 0, 0.3)
cam.rotation_euler = (Vector(tgt) - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam.data.dof.focus_distance = (Vector((0, 0, CH / 2)) - cam.location).length
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print('wrote', out, 'crown height', round(CH, 3))
