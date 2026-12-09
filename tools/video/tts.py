import json, wave, subprocess, os, re, numpy as np, sys
from piper import PiperVoice
from piper.config import SynthesisConfig
V = PiperVoice.load('../voices/tr_TR-dfki-medium.onnx')
D = json.load(open('lines.json'))
os.makedirs('raw', exist_ok=True); os.makedirs('vo', exist_ok=True)
# karakter sesleri: (pitch oranı, formant kaydır?, konuşma hızı length_scale)
VOX = {
 'narr': (0.93, False, 1.04), 'salim': (1.24, True, 0.94), 'mustafa': (1.17, True, 1.0),
 'kazim': (1.27, True, 0.93), 'hikmet': (1.26, True, 0.95), 'serhat': (1.22, True, 0.97),
 'nazim': (1.25, True, 0.95), 'turgut': (1.21, True, 0.98), 'hasan': (1.25, True, 0.95),
 'mustafa2': (1.24, True, 0.97), 'sinem': (1.31, True, 0.94), 'arzu': (1.32, True, 0.94),
 'gonca': (1.33, True, 0.93), 'kids': (1.38, True, 0.95), 'anne': (1.04, False, 1.0),
 'baba': (0.76, True, 1.02),
}
def clean(s):
    s = re.sub(r'["“”«»]', '', s); s = s.replace('...', ', ').replace('–', ', ').replace('—', ', ')
    s = re.sub(r'!+', '!', s); return s
def synth(text, who, name, rate=1.0):
    pitch, fsh, ls = VOX.get(who, VOX['narr'])
    raw = f'raw/{name}.wav'
    cfg = SynthesisConfig(length_scale=ls / rate, noise_scale=0.75, noise_w_scale=0.9)
    with wave.open(raw, 'wb') as w: V.synthesize_wav(clean(text), w, syn_config=cfg)
    out = f'vo/{name}.wav'
    af = f"rubberband=pitch={pitch}:formant={'shifted' if fsh else 'preserved'}:pitchq=quality"
    if who == 'kids':  # koro: üç farklı ses
        af = (f"asplit=3[a][b][c];[a]rubberband=pitch=1.20:formant=shifted[a1];[b]rubberband=pitch=1.29:formant=shifted,adelay=60[b1];"
              f"[c]rubberband=pitch=1.36:formant=shifted,adelay=110[c1];[a1][b1][c1]amix=inputs=3:normalize=0,volume=0.8")
    af += ",silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,aresample=44100"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-filter_complex' if who == 'kids' else '-af', af, '-ac', '1', out], check=True)
    with wave.open(out) as w:
        n = w.getnframes(); sr = w.getframerate(); a = np.frombuffer(w.readframes(n), np.int16).astype(np.float32) / 32768
    hop = sr // 50; env = [float(np.sqrt(np.mean(a[i:i + hop] ** 2))) for i in range(0, len(a), hop)]
    m = max(env) or 1; env = [round(min(1, e / (m * 0.6)), 2) for e in env]
    return {'f': out, 'dur': n / sr, 'env': env}
res = {'lines': [], 'quiz': {}}
for l in D['lines']:
    r = synth(l['say'], l['who'], f"L{l['i']:03d}", l['rate']); res['lines'].append(r); print(l['i'], l['who'], round(r['dur'], 2), flush=True)
for k, q in D['quiz'].items():
    qa = synth(q['q'] + ' ' + '. '.join('ABC'[i] + ': ' + o for i, o in enumerate(q['o'])) + '.', 'narr', f'Q_{k}')
    fb = synth('Doğru cevap: ' + q['o'][q['a']] + '! ' + q['exp'], 'narr', f'F_{k}')
    res['quiz'][k] = {'q': qa, 'fb': fb}
json.dump(res, open('vo.json', 'w'))
print('total line sec', sum(x['dur'] for x in res['lines']))
