const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file:///home/user/asiurtf/bu-iste-bir-oyun-var.html');
  const data = await p.evaluate(() => ({
    lines: LINES.map((l, i) => ({ i, who: l.who, text: l.text, say: l.say || l.text, rate: l.rate || 1, ex: l.ex || null })),
    quiz: QUIZ, ch: Object.fromEntries(Object.entries(CH).map(([k, v]) => [k, { name: v.name, pitch: v.pitch, rate: v.rate, voice: v.voice, adult: !!v.adult }])),
  }));
  fs.writeFileSync('lines.json', JSON.stringify(data, null, 1));
  console.log(data.lines.length, Object.keys(data.quiz).length);
  const whos = {}; data.lines.forEach(l => whos[l.who] = (whos[l.who] || 0) + 1); console.log(whos);
  await b.close();
})();
