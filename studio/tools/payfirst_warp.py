"""Map the original 73 s animation timeline onto Manus' natural-pace voiceover (Charon, en-GB).
orig animation time -> new time. new = VO_OFFSET + vo_time / TEMPO. Writes src/payfirst/warp.json."""
import json
T = 1.06
OFF = 2.0
vo_end = 84.689
K = [  # (orig animation time, voiceover time)
    (2.0, 0.0), (5.6, 2.9), (8.4, 7.5), (9.0, 7.97), (10.4, 10.27), (11.6, 12.47), (13.0, 14.6), (14.3, 18.4),
    (16.0, 20.0), (16.4, 20.6), (20.7, 25.6), (21.0, 26.6), (23.0, 29.4), (25.4, 32.2), (29.6, 39.6), (30.4, 40.4),
    (32.6, 42.6), (34.4, 45.5), (38.6, 49.4), (40.6, 51.5), (42.2, 53.4), (46.6, 57.9), (47.4, 58.44), (51.8, 63.0),
    (53.5, 65.5), (63.6, 76.6), (64.0, 77.2), (65.4, 82.6),
]
knots = [(0.0, 0.0)] + [(o, round(OFF + v / T, 3)) for o, v in K]
end_vo = OFF + vo_end / T
knots += [(69.6, round(end_vo + 2.2, 3)), (73.0, round(end_vo + 5.6, 3))]
for a, b in zip(knots, knots[1:]):
    assert b[0] > a[0] and b[1] > a[1], (a, b)
json.dump({'tempo': T, 'vo_offset': OFF, 'duration': knots[-1][1], 'knots': knots}, open('src/payfirst/warp.json', 'w'), indent=1)
print('duration', knots[-1][1])
