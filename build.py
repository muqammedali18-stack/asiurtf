#!/usr/bin/env python3
"""Kaynak dosyaları tek bir bağımsız HTML dosyasında birleştirir."""
import pathlib
root = pathlib.Path(__file__).parent
src = root / 'src'
html = (src / 'shell.html').read_text(encoding='utf-8')
css = (src / 'style.css').read_text(encoding='utf-8')
js = '\n'.join((src / f).read_text(encoding='utf-8') for f in ['audio.js', 'draw.js', 'speech.js', 'bg.js', 'scenes.js', 'quiz.js', 'engine.js'])
js = '"use strict";\n' + js
out = html.replace('/*CSS*/', css).replace('/*JS*/', js)
(root / 'bu-iste-bir-oyun-var.html').write_text(out, encoding='utf-8')
print('OK', len(out), 'bytes')
