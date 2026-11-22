"""Banner world: an immersive, exaggerated-perspective hall of polished obsidian monoliths receding into a navy
haze, a stepped plinth, the crown and its floating star under a single shaft of light, starlight through the
open ceiling. The type is added later as a separate layer (crisp at any size)."""
import math

import bpy  # noqa: I001
from mathutils import Vector


def build_world(kind, sc, light, haze, camera, reflection_wall, CM, ROOT):
    obs = CM.mat('Obsidian monolith', (0.012, 0.015, 0.024), 0.2, 0.12, **{'Coat Weight': 1.0, 'Coat Roughness': 0.04})
    edge = CM.mat('Silver edge', (0.85, 0.88, 0.94), 1.0, 0.18)
    graph = CM.mat('Graphite step', (0.05, 0.06, 0.085), 0.8, 0.3)
    glow = CM.mat('Blue edge glow', (0.02, 0.12, 0.6), 0.0, 0.3, **{'Emission Color': (0.08, 0.3, 1.0), 'Emission Strength': 3.0})

    def box(loc, size, m, rot=(0, 0, 0)):
        bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
        o = bpy.context.object
        o.scale = size
        o.data.materials.append(m)
        b = o.modifiers.new('bevel', 'BEVEL')
        b.width = 0.03
        b.segments = 2
        return o

    # crown on a stepped plinth (three graphite steps, thin silver lips, a blue light line in the top riser)
    for i, (r, h) in enumerate(((3.4, 0.22), (2.6, 0.22), (1.9, 0.22))):
        z = 0.11 + i * 0.22
        bpy.ops.mesh.primitive_cylinder_add(vertices=128, radius=r, depth=h, location=(0, 0, z))
        st = bpy.context.object
        st.data.materials.append(graph)
        for f in st.data.polygons:
            f.use_smooth = True
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=0.018, major_segments=256, minor_segments=8, location=(0, 0, z + h / 2))
        t = bpy.context.object
        t.data.materials.append(glow if i == 2 else edge)
    for o in bpy.data.objects:
        if o.name.startswith(('crown', 'Gem', 'gemlight', 'Torus')) and o.type in ('MESH', 'LIGHT') and o.location.z < 3:
            pass
    # lift the crown onto the plinth
    lift = 0.66
    for o in list(bpy.data.objects):
        if o.name.startswith(('crown', 'Gem', 'gemlight')) or (o.name.startswith('Torus') and o.location.z < 0.5 and abs(o.location.x) < 0.01 and o.data.materials and o.data.materials[0].name in ('Silver', 'Blue inlay')):
            o.location.z += lift

    # monolith colonnade: two rows of tall, slightly tapered obsidian slabs, receding fast (exaggerated perspective)
    for side in (-1, 1):
        for k in range(9):
            y = 2.5 + k * 3.6
            x = side * (5.2 + k * 0.25)
            h = 9 + k * 1.4
            box((x, y, h / 2), (1.1, 1.4, h), obs)
            box((x - side * 0.56, y - 0.71, h / 2), (0.03, 0.03, h), edge)  # silver edge catching the light
    # the far wall: a monumental slab with a tall slot of light behind the crown
    box((0, 36, 15), (30, 1.0, 30), obs)
    # side rims: thin vertical light strips behind the outer monoliths, catching their silver edges
    for sx in (-1, 1):
        box((sx * 9.0, 18, 15), (1.0, 40, 30), CM.mat('Matte graphite wall', (0.012, 0.014, 0.02), 0.0, 0.9))
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 35.4, 9))
    slot = bpy.context.object
    slot.scale = (0.18, 1, 18)
    slot.rotation_euler = (math.radians(90), 0, 0)
    sm = CM.mat('Slot light', (0.4, 0.6, 1.0), 0.0, 1.0, **{'Emission Color': (0.35, 0.55, 1.0), 'Emission Strength': 4.0})
    slot.data.materials.append(sm)
    slot.hide_render = True  # the far blue glow comes from the area light alone

    haze((0, 16, 12), (40, 44, 24), 0.005)
    # crown-only lighting via light linking: the studio strips and keys light/reflect in the crown only
    crown_coll = bpy.data.collections.new('CrownOnly')
    sc.collection.children.link(crown_coll)
    for o in list(bpy.data.objects):
        if o.type == 'MESH' and (o.name.startswith(('crown', 'Gem')) or (o.name.startswith('Torus') and o.data.materials and o.data.materials[0].name in ('Silver', 'Blue inlay'))):
            crown_coll.objects.link(o)
    before = set(bpy.data.objects)
    reflection_wall(k=4.0)
    light('AREA', (-2.5, -4.0, 4.0), (0, 0, 1.4), 2200, (0.95, 0.97, 1.0), size=1.4, vol=False)
    light('AREA', (2.5, -4.0, 3.0), (0, 0, 1.4), 1000, (0.9, 0.94, 1.0), size=1.4, vol=False)
    for o in set(bpy.data.objects) - before:
        if o.type == 'LIGHT':
            o.light_linking.receiver_collection = crown_coll
    # one shaft of cool light from above onto the crown; soft blue fill from the slot; faint silver rims on the monoliths
    light('SPOT', (0, -1.5, 22), (0, 0.3, 0.8), 30000, (0.88, 0.92, 1.0), size=0.6, spot=(math.radians(16), 0.5))
    far = light('AREA', (0, 33, 6), (0, 0, 2), 2000, (0.3, 0.5, 1.0), size=6, vol=True)
    far.visible_glossy = False  # otherwise its panel mirrors in every monolith face
    # (wide overhead fill removed: it mirrored in the monoliths as bright rectangles)

    if kind == 'banner':
        camera((0, -21.0, 2.4), (0, 6, -0.35), 32, 7.0, 21.1)
    else:
        camera((0, -12.5, 2.2), (0, 6, 0.75), 24, 6.0, 12.6)
