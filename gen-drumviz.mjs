import { writeFileSync } from 'node:fs';

// One 4s cycle = two bars at 120bpm, sixteen 8th-note slots.
const SLOTS = 16;
const HITS = {
  'crash-left': [0],
  'hihat':      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  'kick':       [0, 4, 8, 11],
  'snare':      [2, 6, 10],
  'tom-high':   [12],
  'tom-mid':    [13],
  'tom-floor':  [14],
  'ride':       [15],
};
const DECAY = 4.5;

/* ---------- kit animation ---------- */
const keyframes = (hits) => {
  const stops = new Map([[0, 0], [100, 0]]);
  const put = (at, v) => {
    const k = Math.max(0, Math.min(100, Math.round(at * 100) / 100));
    if (!stops.has(k) || stops.get(k) < v) stops.set(k, v);
  };
  for (const s of hits) { const p = s * (100 / SLOTS); put(p - 0.01, 0); put(p, 1); put(p + DECAY, 0); }
  return [...stops.entries()].sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}%{opacity:${v}}`).join('');
};
const css = Object.entries(HITS)
  .map(([n, h]) => `@keyframes hit-${n}{${keyframes(h)}}.h-${n}{animation:hit-${n} 4s linear infinite;}`)
  .join('\n    ');
const layers = Object.keys(HITS)
  .map((n) => `          <img src="hit-${n}.png" alt="" class="h-${n}" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;">`)
  .join('\n');

/* ---------- notation band ---------- */
const W = 960, H = 168;
const L = [55, 71, 87, 103, 119];            // staff lines, top→bottom
const X = (i) => 120 + i * 52;               // slot → x
const Y = { 'crash-left': 39, 'hihat': 39, 'ride': 39, 'tom-high': 63, 'snare': 79, 'tom-mid': 79, 'tom-floor': 95, 'kick': 111 };
const CROSS = new Set(['hihat', 'crash-left', 'ride']);

let notes = '';
for (const [inst, slots] of Object.entries(HITS)) {
  for (const i of slots) {
    const x = X(i), y = Y[inst];
    if (CROSS.has(inst)) {
      notes += `<path d="M${x - 6} ${y - 6}L${x + 6} ${y + 6}M${x + 6} ${y - 6}L${x - 6} ${y + 6}" stroke="#F4F4F4" stroke-width="2.4" stroke-linecap="round"/>`;
      notes += `<line x1="${x + 6}" y1="${y}" x2="${x + 6}" y2="${y - 30}" stroke="#F4F4F4" stroke-width="2"/>`;
    } else if (inst === 'kick') {
      notes += `<ellipse cx="${x}" cy="${y}" rx="6.4" ry="5" fill="#F4F4F4" transform="rotate(-20 ${x} ${y})"/>`;
      notes += `<line x1="${x - 6}" y1="${y}" x2="${x - 6}" y2="${y + 30}" stroke="#F4F4F4" stroke-width="2"/>`;
    } else {
      notes += `<ellipse cx="${x}" cy="${y}" rx="6.4" ry="5" fill="#F4F4F4" transform="rotate(-20 ${x} ${y})"/>`;
      notes += `<line x1="${x + 6}" y1="${y}" x2="${x + 6}" y2="${y - 30}" stroke="#F4F4F4" stroke-width="2"/>`;
    }
  }
}
const staff = L.map((y) => `<line x1="40" y1="${y}" x2="930" y2="${y}" stroke="#3D3B3E" stroke-width="1.6"/>`).join('');
const bars = [40, X(7) + 26, 930].map((x) =>
  `<line x1="${x}" y1="55" x2="${x}" y2="119" stroke="#5A5559" stroke-width="2.4"/>`).join('');
const clef = `<rect x="58" y="71" width="7" height="32" fill="#8D8C8D"/><rect x="70" y="71" width="7" height="32" fill="#8D8C8D"/>`;

writeFileSync('DrumViz.dc.html', `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
  <style>
/*__FONTS__*/
    body { margin: 0; background: #171717; color: #FFFFFF; font-family: 'Hubot Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-weight: 400; -webkit-font-smoothing: antialiased; }
    a { color: #93B4FF; } a:hover { color: #C2D4FF; }
    ${css}
    @keyframes playhead { from { transform: translateX(0); } to { transform: translateX(800px); } }
    .playhead { animation: playhead 4s linear infinite; }
  </style>
</helmet>
<div style="width:1600px;height:1000px;box-sizing:border-box;padding:72px 80px;background-color:#171717;background-image:radial-gradient(circle, #171E43 1.5px, transparent 1.5px);background-size:43px 43px;display:flex;flex-direction:column;overflow:hidden;">
  <div style="display:flex;justify-content:space-between;align-items:center;">
    <div style="font-size:12px;font-weight:500;letter-spacing:1.6px;color:#8D8C8D;">03 &nbsp;/&nbsp; 11</div>
    <div style="font-size:12px;font-weight:500;letter-spacing:1.6px;color:#8D8C8D;">DUET</div>
  </div>

  <div style="margin-top:34px;display:flex;align-items:flex-end;gap:56px;">
    <div style="font-size:60px;line-height:1.14;letter-spacing:-0.8px;">Our drum visualiser</div>
    <div style="font-size:20px;line-height:1.6;color:#8D8C8D;padding-bottom:10px;max-width:640px;">GrooveSheet renders this to video today: the notation band on top, the kit below, both driven by the same transcription.</div>
  </div>

  <div style="margin-top:22px;flex-grow:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;">
    <div style="width:960px;background:#1A1A1A;border:1px solid rgba(255,255,255,0.1);border-radius:13px;overflow:hidden;">
      <svg viewBox="0 0 ${W} ${H}" width="100%" aria-label="Drum notation, two bars">
        <text x="40" y="30" font-family="Hubot Sans, sans-serif" font-size="13" font-weight="500" letter-spacing="1.6" fill="#8D8C8D">NOTATION</text>
        ${staff}${bars}${clef}${notes}
        <g class="playhead"><line x1="110" y1="30" x2="110" y2="145" stroke="#93B4FF" stroke-width="2.5"/></g>
      </svg>
    </div>
    <div style="position:relative;width:960px;">
      <div style="position:relative;width:100%;padding-top:46.83%;">
        <img src="drumkit-lg.png" alt="Electronic drum kit" style="position:absolute;inset:0;width:100%;height:100%;">
${layers}
      </div>
    </div>
  </div>

  <div style="margin-top:8px;font-size:20px;line-height:1.5;color:#8D8C8D;">
    Every pad is already a separate, timed layer. What is missing is a surface: right now they land on a screen, not on the kit.
  </div>
</div>
</x-dc>
</body>
</html>
`);
console.log('wrote DrumViz.dc.html');
