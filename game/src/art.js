// Canvas art for The Clockwork Conservatory.
// One room, drawn whole in a single frame: bookshelf, desk, stained-glass
// window, safe and the dial-locked door, with the inventory tray below.
// Everything is vector drawing on the 2D context — no image assets at all.

export const W = 1280;
export const H = 720;

// Hotspot rectangles shared by drawing, mouse hit-testing and keyboard focus.
export const SPOTS = {
  shelf:  { x: 44,   y: 118, w: 252, h: 372, label: 'Bookshelf — four gilded spines' },
  plant:  { x: 318,  y: 372, w: 118, h: 212, label: 'Fern in a clay pot' },
  drawer: { x: 462,  y: 398, w: 268, h: 168, label: 'Desk drawer — Lock I' },
  window: { x: 562,  y: 92,  w: 236, h: 268, label: 'Stained-glass window' },
  clock:  { x: 834,  y: 104, w: 104, h: 168, label: 'Stopped clock' },
  safe:   { x: 846,  y: 322, w: 178, h: 196, label: 'Steel safe — Lock II, keypad' },
  door:   { x: 1062, y: 104, w: 184, h: 480, label: 'Conservatory door — Lock III, dials' },
};

export const SYMBOLS = ['moon', 'leaf', 'star', 'sun', 'wave', 'key'];
export const SYMBOL_NAMES = { moon: 'Moon', leaf: 'Leaf', star: 'Star', sun: 'Sun', wave: 'Wave', key: 'Key' };

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}

function text(c, s, x, y, { size = 16, col = '#e8dcc0', align = 'center', font = 'Georgia, serif', weight = '' } = {}) {
  c.fillStyle = col;
  c.font = `${weight} ${size}px ${font}`.trim();
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(s, x, y);
}

// Small vector glyphs used on the window panes and the door dials alike,
// so the clue and the lock speak exactly the same visual language.
export function drawSymbol(c, kind, x, y, r, col) {
  c.save();
  c.strokeStyle = col;
  c.fillStyle = col;
  c.lineWidth = Math.max(2, r * 0.16);
  c.lineCap = 'round';
  if (kind === 'moon') {
    c.beginPath(); c.arc(x, y, r * 0.82, Math.PI * 0.35, Math.PI * 1.65); c.stroke();
    c.beginPath(); c.arc(x + r * 0.42, y, r * 0.66, Math.PI * 0.42, Math.PI * 1.58); c.stroke();
  } else if (kind === 'leaf') {
    c.beginPath();
    c.moveTo(x - r * 0.7, y + r * 0.7);
    c.quadraticCurveTo(x - r * 0.75, y - r * 0.7, x + r * 0.75, y - r * 0.75);
    c.quadraticCurveTo(x + r * 0.7, y + r * 0.7, x - r * 0.7, y + r * 0.7);
    c.stroke();
    c.beginPath(); c.moveTo(x - r * 0.7, y + r * 0.7); c.lineTo(x + r * 0.55, y - r * 0.55); c.stroke();
  } else if (kind === 'star') {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 ? r * 0.45 : r * 0.9;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fill();
  } else if (kind === 'sun') {
    c.beginPath(); c.arc(x, y, r * 0.42, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      c.beginPath();
      c.moveTo(x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58);
      c.lineTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92);
      c.stroke();
    }
  } else if (kind === 'wave') {
    for (const dy of [-0.35, 0.25]) {
      c.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = x - r * 0.85 + (i / 24) * r * 1.7;
        const py = y + dy * r + Math.sin(i / 3.8) * r * 0.22;
        i ? c.lineTo(px, py) : c.moveTo(px, py);
      }
      c.stroke();
    }
  } else { // key
    c.beginPath(); c.arc(x - r * 0.42, y, r * 0.4, 0, Math.PI * 2); c.stroke();
    c.beginPath();
    c.moveTo(x - r * 0.05, y); c.lineTo(x + r * 0.85, y);
    c.moveTo(x + r * 0.55, y); c.lineTo(x + r * 0.55, y + r * 0.45);
    c.moveTo(x + r * 0.85, y); c.lineTo(x + r * 0.85, y + r * 0.6);
    c.stroke();
  }
  c.restore();
}

function drawShell(c, t) {
  // Back wall with panel moulding and a glass conservatory vault above.
  c.fillStyle = grad(c, 0, 54, 0, 590, [[0, '#31413c'], [0.55, '#27352f'], [1, '#1d2925']]);
  c.fillRect(0, 54, W, 536);
  c.strokeStyle = 'rgba(216,190,130,.16)';
  c.lineWidth = 2;
  for (let x = 28; x < W; x += 156) { rr(c, x, 84, 128, 430, 8); c.stroke(); }
  // Vault ribs and night sky through the glass.
  c.fillStyle = grad(c, 0, 54, 0, 150, [[0, '#101a30'], [1, 'rgba(16,26,48,0)']]);
  c.fillRect(0, 54, W, 110);
  c.strokeStyle = 'rgba(170,200,220,.35)';
  for (let i = 0; i < 9; i++) {
    c.beginPath();
    c.moveTo(i * 160, 140);
    c.quadraticCurveTo(i * 160 + 80, 40, i * 160 + 160, 140);
    c.stroke();
  }
  // Deterministic stars and drifting dust motes in the lamplight.
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = 60 + ((i * 61) % 78);
    c.fillStyle = `rgba(230,238,255,${0.25 + 0.5 * Math.abs(Math.sin(t * 0.7 + i))})`;
    c.fillRect(x, y, 2, 2);
  }
  for (let i = 0; i < 42; i++) {
    const x = ((i * 211 + t * 9) % W), y = 150 + ((i * 97) % 400) + Math.sin(t + i) * 5;
    c.fillStyle = 'rgba(255,226,160,.20)';
    c.beginPath(); c.arc(x, y, 1.6, 0, Math.PI * 2); c.fill();
  }
  // Wainscot, skirting and the boarded floor in shallow perspective.
  c.fillStyle = '#3a2c1e'; c.fillRect(0, 512, W, 80);
  c.fillStyle = '#54402a'; c.fillRect(0, 512, W, 8);
  c.fillStyle = grad(c, 0, 590, 0, 648, [[0, '#5b4128'], [1, '#3c2a18']]);
  c.fillRect(0, 590, W, 58);
  c.strokeStyle = 'rgba(20,12,6,.55)';
  for (let i = 0; i < 14; i++) {
    c.beginPath(); c.moveTo(i * 104 - 60, 648); c.lineTo(i * 92 + 30, 590); c.stroke();
  }
  c.beginPath(); c.moveTo(0, 618); c.lineTo(W, 618); c.stroke();
  // Patterned rug under the desk.
  c.fillStyle = '#5d2f33'; rr(c, 392, 596, 520, 46, 8); c.fill();
  c.strokeStyle = '#c8a15c'; c.lineWidth = 2; rr(c, 404, 602, 496, 34, 6); c.stroke();
  c.strokeStyle = 'rgba(200,161,92,.5)';
  for (let x = 436; x < 900; x += 46) {
    c.beginPath(); c.moveTo(x, 619); c.lineTo(x + 14, 608); c.lineTo(x + 28, 619); c.lineTo(x + 14, 630); c.closePath(); c.stroke();
  }
}

function drawShelf(c, state) {
  const { x, y, w, h } = SPOTS.shelf;
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x + 8, y + 10, w, h, 6); c.fill();
  c.fillStyle = grad(c, x, y, x + w, y, [[0, '#4a3420'], [0.5, '#65482c'], [1, '#3e2b19']]);
  rr(c, x, y, w, h, 6); c.fill();
  c.fillStyle = '#2c1e12'; rr(c, x + 14, y + 14, w - 28, h - 28, 4); c.fill();
  // Four shelves of books; the gilded spines spell the safe code in order.
  const palette = ['#7a3b3b', '#39586e', '#4c6440', '#77603a', '#5d466e', '#87552f', '#33565a'];
  const gilded = { '0:2': '2', '1:4': '7', '2:1': '4', '3:5': '1' };
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + 24 + shelf * 90;
    let bx = x + 24;
    for (let i = 0; i < 8; i++) {
      const bw = 20 + ((shelf * 7 + i * 11) % 9);
      const bh = 58 + ((shelf * 13 + i * 7) % 14);
      const code = gilded[`${shelf}:${i}`];
      c.fillStyle = code ? '#8a6a24' : palette[(shelf * 3 + i) % palette.length];
      rr(c, bx, sy + 72 - bh, bw, bh, 2); c.fill();
      c.fillStyle = 'rgba(255,240,200,.28)';
      c.fillRect(bx + 3, sy + 72 - bh + 6, bw - 6, 2);
      c.fillRect(bx + 3, sy + 72 - 12, bw - 6, 2);
      if (code) text(c, code, bx + bw / 2, sy + 72 - bh / 2, { size: 24, col: '#ffe9a8', weight: 'bold' });
      bx += bw + 5;
    }
    c.fillStyle = '#543c24'; c.fillRect(x + 16, sy + 72, w - 32, 9);
  }
  text(c, state.noteTaken ? 'gilded spines: 2 · 7 · 4 · 1' : 'four spines are gilded…',
    x + w / 2, y + h + 18, { size: 15, col: '#d9c48f' });
}

function drawPlant(c, state, t) {
  const { x, y } = SPOTS.plant;
  const sway = Math.sin(t * 0.8) * 3;
  // Fern fronds arching from the pot.
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + (i - 5) * 0.24;
    const len = 128 - Math.abs(i - 5) * 9;
    const ex = x + 59 + Math.cos(a) * len + sway, ey = y + 108 + Math.sin(a) * len;
    c.strokeStyle = i % 2 ? '#3f7a4a' : '#2f6239';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(x + 59, y + 112);
    c.quadraticCurveTo(x + 59 + Math.cos(a) * len * 0.5, y + 108 + Math.sin(a) * len * 0.72, ex, ey);
    c.stroke();
    c.fillStyle = '#4c8a57';
    for (let j = 1; j <= 4; j++) {
      const px = x + 59 + Math.cos(a) * len * (j / 5), py = y + 108 + Math.sin(a) * len * (j / 5) - j * 2;
      c.beginPath(); c.ellipse(px, py, 9 - j, 3.4, a + 0.7, 0, Math.PI * 2); c.fill();
    }
  }
  // Clay pot with a brass glint in the soil until the key is taken.
  c.fillStyle = grad(c, x + 18, y + 104, x + 100, y + 104, [[0, '#9a5a3c'], [0.5, '#b8734e'], [1, '#7c452c']]);
  c.beginPath();
  c.moveTo(x + 22, y + 108); c.lineTo(x + 96, y + 108); c.lineTo(x + 86, y + 196); c.lineTo(x + 32, y + 196);
  c.closePath(); c.fill();
  c.fillStyle = '#c07f57'; rr(c, x + 16, y + 96, 86, 18, 5); c.fill();
  c.fillStyle = '#33241a'; c.beginPath(); c.ellipse(x + 59, y + 98, 38, 7, 0, 0, Math.PI * 2); c.fill();
  if (!state.items.has('brassKey')) {
    const pulse = 0.65 + 0.35 * Math.sin(t * 3.2);
    c.save();
    c.globalAlpha = pulse;
    drawSymbol(c, 'key', x + 62, y + 92, 17, '#ffd970');
    c.restore();
    text(c, 'something glints', x + 59, y + 222, { size: 15, col: '#e6cf96' });
  }
}

function drawDesk(c, state, t) {
  const { x, y, w } = SPOTS.drawer;
  // Lamp glow first, so it washes over desk and wall.
  const glow = c.createRadialGradient(x + 216, y + 6, 8, x + 216, y + 6, 190);
  glow.addColorStop(0, 'rgba(255,205,120,.42)');
  glow.addColorStop(1, 'rgba(255,205,120,0)');
  c.fillStyle = glow; c.fillRect(x + 20, y - 180, 400, 380);
  // Desk body, legs and top.
  c.fillStyle = '#4c3620'; c.fillRect(x + 14, y + 66, 16, 96); c.fillRect(x + w - 30, y + 66, 16, 96);
  c.fillStyle = grad(c, x, y + 44, x, y + 74, [[0, '#7a5836'], [1, '#553c22']]);
  rr(c, x, y + 42, w, 30, 5); c.fill();
  c.fillStyle = '#5d4429'; rr(c, x + 24, y + 72, w - 48, 78, 5); c.fill();
  // Papers, an inkwell and the green-shaded lamp on top.
  c.save(); c.translate(x + 76, y + 34); c.rotate(-0.06);
  c.fillStyle = '#e9dfc6'; c.fillRect(-42, -12, 84, 24);
  c.strokeStyle = 'rgba(90,70,50,.7)';
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-34, -5 + i * 6); c.lineTo(30 - i * 9, -5 + i * 6); c.stroke(); }
  c.restore();
  c.fillStyle = '#22262e'; rr(c, x + 138, y + 24, 18, 20, 3); c.fill();
  c.strokeStyle = '#2e2a22'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(x + 216, y + 44); c.lineTo(x + 216, y - 2); c.stroke();
  c.fillStyle = '#2f6e52';
  c.beginPath(); c.moveTo(x + 188, y + 4); c.lineTo(x + 244, y + 4); c.lineTo(x + 232, y - 26); c.lineTo(x + 200, y - 26); c.closePath(); c.fill();
  c.fillStyle = `rgba(255,224,150,${0.85 + 0.1 * Math.sin(t * 7)})`;
  c.beginPath(); c.ellipse(x + 216, y + 5, 24, 5, 0, 0, Math.PI * 2); c.fill();
  // The drawer itself: Lock I. Open, it shows the crank until taken.
  const dx = x + 52, dy = y + 84, dw = w - 104, dh = 54;
  if (state.drawerOpen) {
    c.fillStyle = '#241809'; rr(c, dx, dy - 8, dw, dh + 10, 5); c.fill();
    c.fillStyle = '#6e4f2d'; rr(c, dx - 8, dy + 26, dw + 16, dh - 12, 5); c.fill();
    if (!state.items.has('crank')) {
      c.strokeStyle = '#d9b36a'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(dx + dw / 2 - 34, dy + 16); c.lineTo(dx + dw / 2 + 12, dy + 16);
      c.lineTo(dx + dw / 2 + 12, dy + 36); c.lineTo(dx + dw / 2 + 38, dy + 36);
      c.stroke();
      c.fillStyle = '#8a5a34'; rr(c, dx + dw / 2 + 28, dy + 28, 26, 15, 7); c.fill();
    }
    text(c, 'Lock I — open', x + w / 2, y + 168, { size: 15, col: '#a9d6a4' });
  } else {
    c.fillStyle = grad(c, dx, dy, dx, dy + dh, [[0, '#77552f'], [1, '#543a1f']]);
    rr(c, dx, dy, dw, dh, 5); c.fill();
    c.strokeStyle = '#c8a15c'; c.lineWidth = 2; rr(c, dx + 8, dy + 8, dw - 16, dh - 16, 4); c.stroke();
    // Brass escutcheon and keyhole.
    c.fillStyle = '#c9a24e'; c.beginPath(); c.arc(x + w / 2, dy + dh / 2, 14, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2a1c0c';
    c.beginPath(); c.arc(x + w / 2, dy + dh / 2 - 3, 4.5, 0, Math.PI * 2); c.fill();
    c.fillRect(x + w / 2 - 2.5, dy + dh / 2, 5, 10);
    text(c, 'Lock I — brass keyhole', x + w / 2, y + 168, { size: 15, col: '#d9c48f' });
  }
}

function drawWindow(c, state, t) {
  const { x, y, w, h } = SPOTS.window;
  // Arched stained glass: three symbol panes in plain sight, left to right.
  const arch = () => {
    c.beginPath();
    c.moveTo(x, y + h); c.lineTo(x, y + 92);
    c.quadraticCurveTo(x, y, x + w / 2, y);
    c.quadraticCurveTo(x + w, y, x + w, y + 92);
    c.lineTo(x + w, y + h); c.closePath();
  };
  c.save(); arch(); c.clip();
  c.fillStyle = grad(c, x, y, x, y + h, [[0, '#1d2c52'], [0.6, '#274067'], [1, '#3c5a78']]);
  c.fillRect(x, y, w, h);
  const panes = [
    { kind: 'moon', col: '#f2d98c', bg: 'rgba(70,84,150,.55)' },
    { kind: 'leaf', col: '#b7e3a8', bg: 'rgba(46,110,80,.55)' },
    { kind: 'star', col: '#ffe9a8', bg: 'rgba(128,74,110,.5)' },
  ];
  panes.forEach((p, i) => {
    const px = x + 12 + i * ((w - 24) / 3);
    c.fillStyle = p.bg;
    rr(c, px, y + 78, (w - 36) / 3, 118, 10); c.fill();
    const glow = 0.75 + 0.25 * Math.sin(t * 1.4 + i * 2);
    c.save(); c.globalAlpha = glow;
    drawSymbol(c, p.kind, px + (w - 36) / 6, y + 137, 30, p.col);
    c.restore();
    text(c, SYMBOL_NAMES[p.kind], px + (w - 36) / 6, y + 216, { size: 16, col: '#f0e4c4' });
  });
  // Rose pane above and diamond lattice below.
  drawSymbol(c, 'sun', x + w / 2, y + 42, 22, 'rgba(255,205,120,.9)');
  c.strokeStyle = 'rgba(220,230,240,.28)'; c.lineWidth = 2;
  for (let i = -4; i < 9; i++) {
    c.beginPath(); c.moveTo(x + i * 36, y + h); c.lineTo(x + i * 36 + 70, y + 232); c.stroke();
    c.beginPath(); c.moveTo(x + i * 36, y + 232); c.lineTo(x + i * 36 + 70, y + h); c.stroke();
  }
  c.restore();
  arch(); c.strokeStyle = '#6e5636'; c.lineWidth = 8; c.stroke();
  c.strokeStyle = '#3c2c1a'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(x - 8, y + h); c.lineTo(x + w + 8, y + h); c.stroke();
  text(c, 'Moon · Leaf · Star', x + w / 2, y + h - 16, { size: 15, col: '#f0e4c4', weight: 'bold' });
}

function drawClock(c, state, t) {
  const { x, y, w } = SPOTS.clock;
  c.fillStyle = '#4c3620'; rr(c, x, y, w, 168, 46); c.fill();
  c.fillStyle = '#e9dfc6'; c.beginPath(); c.arc(x + w / 2, y + 58, 40, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#8a6a3a'; c.lineWidth = 4; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    c.strokeStyle = '#4a3a22'; c.lineWidth = i % 3 ? 2 : 4;
    c.beginPath();
    c.moveTo(x + w / 2 + Math.cos(a) * 32, y + 58 + Math.sin(a) * 32);
    c.lineTo(x + w / 2 + Math.cos(a) * 38, y + 58 + Math.sin(a) * 38);
    c.stroke();
  }
  // Stopped at 2:47 — the gilded books agree with the clock, digit by digit.
  const hourA = ((2.78 / 12) * Math.PI * 2) - Math.PI / 2;
  const minA = ((47 / 60) * Math.PI * 2) - Math.PI / 2;
  c.strokeStyle = '#2c2114'; c.lineCap = 'round';
  c.lineWidth = 6; c.beginPath(); c.moveTo(x + w / 2, y + 58);
  c.lineTo(x + w / 2 + Math.cos(hourA) * 22, y + 58 + Math.sin(hourA) * 22); c.stroke();
  c.lineWidth = 4; c.beginPath(); c.moveTo(x + w / 2, y + 58);
  c.lineTo(x + w / 2 + Math.cos(minA) * 32, y + 58 + Math.sin(minA) * 32); c.stroke();
  c.fillStyle = '#8a6a3a'; c.beginPath(); c.arc(x + w / 2, y + 58, 5, 0, Math.PI * 2); c.fill();
  // Pendulum, still, behind glass.
  c.fillStyle = 'rgba(20,26,34,.75)'; rr(c, x + 24, y + 108, w - 48, 48, 8); c.fill();
  c.strokeStyle = '#c8a15c'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(x + w / 2, y + 110); c.lineTo(x + w / 2, y + 140); c.stroke();
  c.fillStyle = '#d9b36a'; c.beginPath(); c.arc(x + w / 2, y + 146, 9, 0, Math.PI * 2); c.fill();
  text(c, 'stopped at 2:47', x + w / 2, y + 186, { size: 15, col: '#d9c48f' });
}

function drawSafe(c, state) {
  const { x, y, w, h } = SPOTS.safe;
  // Stand, then the steel box with rivets and a heavy door.
  c.fillStyle = '#3c2c1a'; c.fillRect(x + 12, y + h - 34, w - 24, 12);
  c.fillRect(x + 20, y + h - 22, 12, 22); c.fillRect(x + w - 32, y + h - 22, 12, 22);
  c.fillStyle = grad(c, x, y, x + w, y + h, [[0, '#46505c'], [0.5, '#333c46'], [1, '#232a32']]);
  rr(c, x, y, w, h - 30, 10); c.fill();
  c.strokeStyle = '#141a20'; c.lineWidth = 3; rr(c, x + 8, y + 8, w - 16, h - 46, 8); c.stroke();
  c.fillStyle = '#8b98a6';
  for (const [rx, ry] of [[16, 16], [w - 16, 16], [16, h - 46], [w - 16, h - 46]]) {
    c.beginPath(); c.arc(x + rx, y + ry, 4, 0, Math.PI * 2); c.fill();
  }
  if (state.safeOpen) {
    c.fillStyle = '#10151b'; rr(c, x + 18, y + 18, w - 70, h - 66, 6); c.fill();
    if (!state.items.has('ironKey')) drawSymbol(c, 'key', x + 62, y + 84, 30, '#cfd8e2');
    c.save(); c.translate(x + w - 34, y + 20); c.rotate(0.5);
    c.fillStyle = '#3a444f'; rr(c, -8, 0, 44, h - 70, 7); c.fill();
    c.restore();
    text(c, 'Lock II — open', x + w / 2, y + h + 16, { size: 15, col: '#a9d6a4' });
  } else {
    // Keypad: display strip plus a 3x4 grid of brass buttons.
    c.fillStyle = '#10151b'; rr(c, x + 26, y + 22, w - 52, 30, 5); c.fill();
    const shown = state.keypad.padEnd(4, '·').split('').join(' ');
    text(c, shown, x + w / 2, y + 38, { size: 21, col: '#9fe8b0', font: 'ui-monospace, monospace', weight: 'bold' });
    for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++) {
      const bx = x + 38 + col * 38, by = y + 66 + r * 27;
      c.fillStyle = '#c9a24e'; c.beginPath(); c.arc(bx, by, 11, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#3a2c10'; c.beginPath(); c.arc(bx, by, 8.5, 0, Math.PI * 2); c.fill();
      const label = r < 3 ? String(r * 3 + col + 1) : ['C', '0', '✓'][col];
      text(c, label, bx, by + 1, { size: 13, col: '#f2d98c', weight: 'bold' });
    }
    text(c, 'Lock II — keypad safe', x + w / 2, y + h + 16, { size: 15, col: '#d9c48f' });
  }
}

function drawDoor(c, state, t) {
  const { x, y, w, h } = SPOTS.door;
  // Stone frame; beyond the open door, dawn light and garden green.
  c.fillStyle = '#565049'; rr(c, x - 12, y - 12, w + 24, h + 24, 14); c.fill();
  if (state.doorOpen) {
    c.fillStyle = grad(c, x, y, x, y + h, [[0, '#ffe9b0'], [0.55, '#f7c873'], [1, '#7fae62']]);
    rr(c, x, y, w, h, 8); c.fill();
    drawSymbol(c, 'sun', x + w / 2, y + 96, 34, '#fff3c4');
    c.fillStyle = 'rgba(70,120,70,.8)';
    for (let i = 0; i < 7; i++) {
      c.beginPath();
      c.ellipse(x + 18 + i * 26, y + h - 26 - (i % 3) * 14, 26, 40, 0, 0, Math.PI * 2);
      c.fill();
    }
    // The door itself, swung wide against the wall.
    c.save(); c.translate(x - 6, y); c.transform(0.34, 0, -0.05, 1, 0, 0);
    c.fillStyle = '#4e3a22'; rr(c, -w, 0, w, h, 8); c.fill();
    c.restore();
    text(c, 'Lock III — open. Dawn!', x + w / 2, y + h + 22, { size: 16, col: '#ffe9a8', weight: 'bold' });
    return;
  }
  c.fillStyle = grad(c, x, y, x + w, y, [[0, '#5d4429'], [0.5, '#6e5233'], [1, '#46331d']]);
  rr(c, x, y, w, h, 8); c.fill();
  c.strokeStyle = 'rgba(30,20,10,.6)'; c.lineWidth = 2;
  for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + (w / 4) * i, y + 8); c.lineTo(x + (w / 4) * i, y + h - 8); c.stroke(); }
  rr(c, x + 18, y + 22, w - 36, 150, 8); c.stroke();
  rr(c, x + 18, y + h - 150, w - 36, 122, 8); c.stroke();
  // Round window in the door, night still outside.
  c.fillStyle = '#16233e'; c.beginPath(); c.arc(x + w / 2, y + 96, 44, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#c8a15c'; c.lineWidth = 5; c.stroke();
  drawSymbol(c, 'moon', x + w / 2 - 8, y + 92, 24, '#f2d98c');
  // Three symbol dials across the middle — Lock III.
  state.dial.forEach((sym, i) => {
    const cx = x + 38 + i * 54, cy = y + 238;
    c.fillStyle = '#2c2114'; c.beginPath(); c.arc(cx, cy, 24, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#d9b36a'; c.lineWidth = 4; c.stroke();
    c.strokeStyle = 'rgba(217,179,106,.55)'; c.lineWidth = 2;
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 + state.dialTurn[i];
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * 21, cy + Math.sin(a) * 21);
      c.lineTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26);
      c.stroke();
    }
    drawSymbol(c, SYMBOLS[sym], cx, cy, 15, '#ffe9a8');
    text(c, '▲', cx, cy - 38, { size: 13, col: '#d9b36a' });
  });
  text(c, state.dial.map((s) => SYMBOL_NAMES[SYMBOLS[s]]).join(' · '), x + w / 2, y + 286,
    { size: 13.5, col: '#e8dcc0' });
  // Crank socket below the dials, empty until the crank is fitted.
  const sx = x + w / 2 - 42, sy = y + 348;
  c.fillStyle = '#241809'; c.beginPath(); c.arc(sx, sy, 15, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#c8a15c'; c.lineWidth = 3; c.stroke();
  if (state.crankAttached) {
    c.strokeStyle = '#d9b36a'; c.lineWidth = 6; c.lineCap = 'round';
    const a = t * 0.6;
    c.beginPath(); c.moveTo(sx, sy);
    c.lineTo(sx + Math.cos(a) * 30, sy + Math.sin(a) * 30);
    c.lineTo(sx + Math.cos(a) * 30 + 16, sy + Math.sin(a) * 30);
    c.stroke();
    c.fillStyle = '#8a5a34'; rr(c, sx + Math.cos(a) * 30 + 10, sy + Math.sin(a) * 30 - 7, 24, 14, 7); c.fill();
  } else {
    text(c, 'crank socket', sx, sy + 30, { size: 13, col: '#cbb98d' });
  }
  // Iron keyhole and ring handle.
  c.fillStyle = '#39424d'; c.beginPath(); c.arc(x + w / 2 + 44, sy, 15, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#aeb9c6'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#141a20';
  c.beginPath(); c.arc(x + w / 2 + 44, sy - 3, 4.5, 0, Math.PI * 2); c.fill();
  c.fillRect(x + w / 2 + 41.5, sy, 5, 10);
  text(c, 'iron keyhole', x + w / 2 + 44, sy + 30, { size: 13, col: '#cbb98d' });
  c.strokeStyle = '#c8a15c'; c.lineWidth = 5;
  c.beginPath(); c.arc(x + w - 30, y + 316, 15, 0, Math.PI * 2); c.stroke();
  text(c, 'Lock III — symbol dials', x + w / 2, y + h + 22, { size: 15, col: '#d9c48f' });
}

// Draw the whole room for one frame. `hover` names the highlighted hotspot.
export function drawRoom(c, state, t, hover) {
  drawShell(c, t);
  drawShelf(c, state);
  drawWindow(c, state, t);
  drawClock(c, state, t);
  drawPlant(c, state, t);
  drawDesk(c, state, t);
  drawSafe(c, state);
  drawDoor(c, state, t);
  // Hanging plants soften the vault corners.
  for (const hx of [150, 640, 1130]) {
    c.strokeStyle = 'rgba(90,140,95,.8)'; c.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      c.beginPath(); c.moveTo(hx + (i - 2) * 14, 56);
      c.quadraticCurveTo(hx + (i - 2) * 22, 104, hx + (i - 2) * 18, 132 + (i % 2) * 22);
      c.stroke();
    }
  }
  if (hover && SPOTS[hover]) {
    const s = SPOTS[hover];
    c.save();
    c.strokeStyle = `rgba(255,217,112,${0.65 + 0.3 * Math.sin(t * 4)})`;
    c.lineWidth = 3;
    c.setLineDash([9, 6]);
    rr(c, s.x - 6, s.y - 6, s.w + 12, s.h + 12, 12);
    c.stroke();
    c.restore();
  }
}

export { rr, grad, text };
