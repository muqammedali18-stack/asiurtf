import json, wave, numpy as np
P = json.load(open('plan.json')); VO = json.load(open('vo.json')); SR = 44100
N = int((P['total'] + 2) * SR); vo = np.zeros(N, np.float32)
def put(f, t):
    with wave.open(f) as w: a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    s = int(t * SR); vo[s:s + len(a)] += a[:N - s]
for l in P['lines']: put(VO['lines'][l['i']]['f'], l['o'] + 0.03)
for q in P['quizzes']:
    v = VO['quiz'][q['q']]; put(v['q']['f'], q['o0'] + 0.5); put(v['fb']['f'], q['o0'] + q['ans'] + 0.5)
pk = np.abs(vo).max(); vo = vo / pk * 0.9
with wave.open('vo_track.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((vo * 32767).astype(np.int16).tobytes())
print('ok', pk)
