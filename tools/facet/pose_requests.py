"""Write the PixelLab skeleton requests for the round 4 poses (D-22, D-24).

Every pose starts from the master on the cast canvas (104 x 124, master at
(6, 11), requests/cast-03/first.png) and the master's estimated skeleton.
Joints are moved in canvas px here, so each request is reproducible.

  wave-01   the left (casting) hand rises to the side and waves: frames 0-2
            raise, 3-6 are one wave cycle (ping-pong 3..6), 7 is half lowered.
  sit-01    sits down on a ledge at hip height: the hips stay put, the thighs
            swing forward over the edge, the shins hang, the torso leans in
            and slumps, the front hand rests on the thigh, the back hand on
            the ledge. Frames 0-6 sit, 7 settles.
  seat-01   (needs sit-01's normalised last frame) the seated rest loop: the
            legs swing in turn, the shoulders breathe, the head bobs.

Usage: python tools/facet/pose_requests.py
"""
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent
REQ = HERE / 'requests'
W, H = 104, 124
SEED = 2740586551
DESCRIPTION = (
    'hooded spellblade with no visible face (dark void under a purple hood), long purple scarf with two tails, '
    'teal-grey coat, opalescent crystal pauldron on the right shoulder, brown leather satchel, purple gloves and '
    'boots, holding a glowing cyan, violet and amber crystal sword in the right hand'
)


def load_master_kp():
    kp = json.loads((REQ / 'cast-03' / 'request.json').read_text())['first_frame_keypoints']
    return {k['label']: (k['x'] * W, k['y'] * H, k['z_index']) for k in kp}


def to_json(pose):
    return [{'x': round(x / W, 5), 'y': round(y / H, 5), 'label': lab, 'z_index': z} for lab, (x, y, z) in pose.items()]


def lerp_pose(a, b, t):
    return {k: (a[k][0] + (b[k][0] - a[k][0]) * t, a[k][1] + (b[k][1] - a[k][1]) * t, a[k][2]) for k in a}


def ease(t):
    return 1 - (1 - t) ** 2


def polar(o, length, deg):
    r = math.radians(deg)
    return o[0] + length * math.cos(r), o[1] + length * math.sin(r)


def arm(pose, side, upper_deg, fore_deg):
    """Set an arm by its segment angles (degrees, 0 = right, -90 = up)."""
    s = pose[f'{side} SHOULDER']
    e0 = pose[f'{side} ELBOW']
    h0 = pose[f'{side} ARM']
    lu = math.dist(s[:2], e0[:2])
    lf = math.dist(e0[:2], h0[:2])
    e = polar(s, lu, upper_deg)
    h = polar(e, lf, fore_deg)
    pose[f'{side} ELBOW'] = (*e, e0[2])
    pose[f'{side} ARM'] = (*h, h0[2])


def seg_deg(a, b):
    return math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))


HEAD = ('NOSE', 'LEFT EYE', 'RIGHT EYE', 'LEFT EAR', 'RIGHT EAR')


def face_viewer(p, amount):
    """Turn the head toward the viewer by `amount` (0 to 1), round 5: the
    nose to the middle of the ears, the eyes either side of it, the ears
    spread evenly. The pose's own head sets the centre and the size."""
    le, re_ = p['LEFT EAR'], p['RIGHT EAR']
    cx = (le[0] + re_[0]) / 2
    half = abs(le[0] - re_[0]) / 2 + 0.6
    eye_y = (p['LEFT EYE'][1] + p['RIGHT EYE'][1]) / 2
    ear_y = (le[1] + re_[1]) / 2
    target = {
        'NOSE': (cx, p['NOSE'][1]),
        'LEFT EYE': (cx + 3.0, eye_y),
        'RIGHT EYE': (cx - 3.0, eye_y),
        'LEFT EAR': (cx + half, ear_y),
        'RIGHT EAR': (cx - half, ear_y),
    }
    for k in HEAD:
        x, y, z = p[k]
        tx, ty = target[k]
        p[k] = (x + (tx - x) * amount, y + (ty - y) * amount, z)


def wave_frames(rest, face):
    """The wave on any pose: frames 0 rest, 1-2 raise, 3-6 one swing cycle,
    7 half lowered. With `face`, the head turns to the viewer as the hand
    rises and back as it lowers (round 5)."""
    up0 = seg_deg(rest['LEFT SHOULDER'], rest['LEFT ELBOW'])
    fo0 = seg_deg(rest['LEFT ELBOW'], rest['LEFT ARM'])
    UP, swing = -20, [-105, -85, -65, -85]
    frames = []
    for t in (0, 0.45, 0.8):
        p = dict(rest)
        tt = ease(t)
        arm(p, 'LEFT', up0 + (UP - up0) * tt, fo0 + (swing[0] - fo0) * tt)
        if face:
            face_viewer(p, tt)
        frames.append(p)
    for i, f in enumerate(swing):
        p = dict(rest)
        arm(p, 'LEFT', UP + (1 if i % 2 else 0), f)
        if face:
            face_viewer(p, 1)
        for k in HEAD:  # a small friendly bob with each swing
            x, y, z = p[k]
            p[k] = (x + (0 if face else 0.8), y + (0.6 if i % 2 else 0), z)
        frames.append(p)
    p = dict(rest)
    arm(p, 'LEFT', up0 + (UP - up0) * 0.5, fo0 + (swing[0] - fo0) * 0.5)
    if face:
        face_viewer(p, 0.5)
    frames.append(p)
    return frames


# Round 5: on the ledge the sword is sheathed (Tristan's note), so the seated
# requests must not ask for it in the hand.
DESCRIPTION_SHEATHED = DESCRIPTION.replace(
    'holding a glowing cyan, violet and amber crystal sword in the right hand',
    'the crystal sword sheathed in a slim dark plum scabbard at the hip, the right hand empty')


def write(name, action, first, first_kp, frames, seed=SEED, description=DESCRIPTION):
    d = REQ / name
    d.mkdir(parents=True, exist_ok=True)
    req = {
        'description': description,
        'action': action,
        'direction': 'south-east',
        'view': 'side',
        'first_frame': {'$png': first},
        'first_frame_keypoints': to_json(first_kp),
        'keypoints': [to_json(f) for f in frames],
        'seed': seed,
        'no_background': True,
    }
    (d / 'request.json').write_text(json.dumps(req, indent=1) + '\n', newline='\n')
    print(f'{name}: {len(frames)} frames')


def wave(m):
    s = m['LEFT SHOULDER']
    up0 = seg_deg(s, m['LEFT ELBOW'])
    fo0 = seg_deg(m['LEFT ELBOW'], m['LEFT ARM'])
    # Raised: the upper arm out to the side just above level, the forearm up.
    # The wave swings the forearm about vertical (-90).
    UP, swing = -20, [-105, -85, -65, -85]
    frames = []
    for t in (0, 0.45, 0.8):
        p = dict(m)
        tt = ease(t)
        arm(p, 'LEFT', up0 + (UP - up0) * tt, fo0 + (swing[0] - fo0) * tt)
        frames.append(p)
    for i, f in enumerate(swing):
        p = dict(m)
        arm(p, 'LEFT', UP + (1 if i % 2 else 0), f)
        # a small friendly bob of the head with each swing
        for k in ('NOSE', 'LEFT EYE', 'RIGHT EYE', 'LEFT EAR', 'RIGHT EAR'):
            x, y, z = p[k]
            p[k] = (x + 0.8, y + (0.6 if i % 2 else 0), z)
        frames.append(p)
    p = dict(m)
    arm(p, 'LEFT', up0 + (UP - up0) * 0.5, fo0 + (swing[0] - fo0) * 0.5)
    frames.append(p)
    write('wave-01', 'raise the left hand to the side and wave hello to the viewer', '../cast-03/first.png', m, frames)


def seated(m):
    s = dict(m)
    # The torso leans in and slumps a little: shoulders forward and down.
    for k, (dx, dy) in {
        'LEFT SHOULDER': (3.2, 3.2), 'RIGHT SHOULDER': (3.2, 3.4), 'NECK': (3.2, 3.2),
        'NOSE': (4.2, 4.2), 'LEFT EYE': (4.0, 4.2), 'RIGHT EYE': (4.2, 4.3), 'LEFT EAR': (3.9, 4.2), 'RIGHT EAR': (4.1, 4.1),
    }.items():
        x, y, z = s[k]
        s[k] = (x + dx, y + dy, z)
    hl, hr = s['LEFT HIP'], s['RIGHT HIP']
    # Thighs forward over the edge, a touch down; shins hang, the back one kicked forward a little.
    s['LEFT KNEE'] = (hl[0] + 15.5, hl[1] + 2.5, s['LEFT KNEE'][2])
    s['RIGHT KNEE'] = (hr[0] + 15.0, hr[1] + 3.5, s['RIGHT KNEE'][2])
    s['LEFT LEG'] = (s['LEFT KNEE'][0] + 1.0, s['LEFT KNEE'][1] + 18.5, s['LEFT LEG'][2])
    s['RIGHT LEG'] = (s['RIGHT KNEE'][0] + 3.5, s['RIGHT KNEE'][1] + 18.0, s['RIGHT LEG'][2])
    # Front hand rests on the thigh; back hand on the ledge behind the hip.
    s['LEFT ELBOW'] = (hl[0] + 8.5, hl[1] - 10.0, s['LEFT ELBOW'][2])
    s['LEFT ARM'] = (hl[0] + 13.0, hl[1] - 2.5, s['LEFT ARM'][2])
    s['RIGHT ELBOW'] = (hr[0] - 8.0, hr[1] - 12.0, s['RIGHT ELBOW'][2])
    s['RIGHT ARM'] = (hr[0] - 8.5, hr[1] + 0.5, s['RIGHT ARM'][2])
    return s


def sit(m):
    s = seated(m)
    frames = [lerp_pose(m, s, ease(t)) for t in (0, 0.25, 0.5, 0.7, 0.85, 0.95, 1.0)]
    # settle: a slight extra slump, as weight lands
    p = dict(s)
    for k in ('NOSE', 'LEFT EYE', 'RIGHT EYE', 'LEFT EAR', 'RIGHT EAR', 'NECK', 'LEFT SHOULDER', 'RIGHT SHOULDER'):
        x, y, z = p[k]
        p[k] = (x + 0.3, y + 0.8, z)
    frames.append(p)
    write('sit-01', 'sit down on the edge of a high ledge, legs dangling over the edge, relaxed slouch, '
                    'the free hand resting on the thigh', '../cast-03/first.png', m, frames)
    return s


def seat_loop(m):
    first = REQ / 'seat-01' / 'first.png'
    est = REQ / 'seat-01' / 'first-keypoints.json'
    # PixelLab seats the body lower than sit-01 asked, so the loop starts from
    # the skeleton estimated on the seated frame itself, when there is one.
    if est.exists():
        kp = json.loads(est.read_text())['keypoints']
        s = {k['label']: (k['x'] * W, k['y'] * H, int(k['z_index'])) for k in kp}
    else:
        s = seated(m)
    frames = []
    n = 8
    for i in range(n):
        ph = 2 * math.pi * i / n
        p = dict(s)
        # the legs swing in turn, the shins about their knees
        for side, off in (('LEFT', 0), ('RIGHT', math.pi)):
            kx, ky, _ = p[f'{side} KNEE']
            lx, ly, lz = p[f'{side} LEG']
            a = seg_deg((kx, ky), (lx, ly)) + 14 * math.sin(ph + off)
            L = math.dist((kx, ky), (lx, ly))
            p[f'{side} LEG'] = (*polar((kx, ky), L, a), lz)
        b = 0.6 * (1 - math.cos(ph)) / 2
        for k in ('NOSE', 'LEFT EYE', 'RIGHT EYE', 'LEFT EAR', 'RIGHT EAR', 'NECK', 'LEFT SHOULDER', 'RIGHT SHOULDER'):
            x, y, z = p[k]
            p[k] = (x, y + b, z)
        frames.append(p)
    if not first.exists():
        print('seat-01: run sit-01 and normalise it first, then copy its last frame to requests/seat-01/first.png')
        return
    write('seat-01', 'sitting on the edge of a high ledge, gently swinging the dangling legs, relaxed',
          'first.png', s, frames)


def seat_wave():
    """Round 5: the seated mascot waves back when the pointer is on it. From
    the sheathed seated frame and its estimated skeleton: the left (front)
    hand leaves the knee, rises to the side and waves, as in wave-01.
    Frames 0 rest, 1-2 raise, 3-6 one wave cycle (ping-pong 3..6), 7 half lowered."""
    d = REQ / 'seatwave-01'
    est = d / 'first-keypoints.json'
    if not est.exists():
        print('seatwave-01: estimate the skeleton of requests/seatwave-01/first.png first')
        return
    kp = json.loads(est.read_text())['keypoints']
    s = {k['label']: (k['x'] * W, k['y'] * H, int(k['z_index'])) for k in kp}
    sh = s['LEFT SHOULDER']
    up0 = seg_deg(sh, s['LEFT ELBOW'])
    fo0 = seg_deg(s['LEFT ELBOW'], s['LEFT ARM'])
    UP, swing = -20, [-105, -85, -65, -85]
    frames = [dict(s)]
    for t in (0.45, 0.8):
        p = dict(s)
        tt = ease(t)
        arm(p, 'LEFT', up0 + (UP - up0) * tt, fo0 + (swing[0] - fo0) * tt)
        frames.append(p)
    for i, f in enumerate(swing):
        p = dict(s)
        arm(p, 'LEFT', UP + (1 if i % 2 else 0), f)
        for k in ('NOSE', 'LEFT EYE', 'RIGHT EYE', 'LEFT EAR', 'RIGHT EAR'):
            x, y, z = p[k]
            p[k] = (x + 0.8, y + (0.6 if i % 2 else 0), z)
        frames.append(p)
    p = dict(s)
    arm(p, 'LEFT', up0 + (UP - up0) * 0.5, fo0 + (swing[0] - fo0) * 0.5)
    frames.append(p)
    write('seatwave-01', 'sitting on a ledge, raise the left hand to the side and wave hello to the viewer',
          'first.png', s, frames)


def faced_waves(m):
    """Round 5, Tristan: "while waving at the audience, the head should turn
    to face them as well". The same waves, with the head turned to the
    viewer: wave-02 on the ground, seatwave-02 on the ledge."""
    write('wave-02', 'raise the left hand to the side and wave hello to the viewer, '
                     'turning the head to face the viewer while waving',
          '../cast-03/first.png', m, wave_frames(m, True))
    d = REQ / 'seatwave-02'
    est = REQ / 'seatwave-01' / 'first-keypoints.json'
    if not est.exists():
        return
    kp = json.loads(est.read_text())['keypoints']
    s = {k['label']: (k['x'] * W, k['y'] * H, int(k['z_index'])) for k in kp}
    d.mkdir(parents=True, exist_ok=True)
    write('seatwave-02', 'sitting on a ledge, raise the left hand to the side and wave hello to the viewer, '
                         'turning the head to face the viewer while waving',
          '../seatwave-01/first.png', s, wave_frames(s, True), description=DESCRIPTION_SHEATHED)


if __name__ == '__main__':
    m = load_master_kp()
    wave(m)
    sit(m)
    seat_loop(m)
    seat_wave()
    faced_waves(m)
