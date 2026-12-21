// The Clockwork Conservatory — a one-room escape game.
// Three locks in a chain: a brass key in the fern opens the desk drawer
// (Lock I) for the crank; gilded book spines and the stopped clock agree
// on 2-7-4-1, the keypad safe (Lock II) holding the iron key; the door
// (Lock III) wants the crank fitted, its three dials set to the stained
// glass — Moon, Leaf, Star — and the iron key turned. Every clue sits in
// plain sight in the single frame, and the tray below keeps what you find.

import { drawRoom, drawSymbol, SPOTS, SYMBOLS, SYMBOL_NAMES, W, H, rr, grad, text } from './art.js';
import { sound } from './audio.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');

const ITEMS = {
  brassKey: { name: 'Brass key', glyph: 'key', col: '#ffd970' },
  note:     { name: 'Book note', glyph: 'leaf', col: '#e9dfc6' },
  crank:    { name: 'Crank', glyph: 'sun', col: '#d9b36a' },
  ironKey:  { name: 'Iron key', glyph: 'key', col: '#cfd8e2' },
};
const SAFE_CODE = '2741';
const DIAL_ANSWER = [0, 1, 2]; // Moon, Leaf, Star — as the window shows.

function freshState() {
  return {
    started: false, won: false, paused: false, help: false,
    items: new Set(), selected: null, noteTaken: false,
    drawerOpen: false, safeOpen: false, doorOpen: false,
    crankAttached: false, keypad: '', dial: [3, 4, 5], dialTurn: [0, 0, 0],
    panel: null, message: 'Locked in at midnight. Three locks between you and dawn.',
    hints: 0, clicks: 0, seconds: 0, lastTick: 0,
  };
}
let state = freshState();
let hover = null;
let focusSpot = 'shelf';
let buttons = []; // rebuilt every frame: {id, x, y, w, h, label, run}

const locksDone = () =>
  (state.drawerOpen ? 1 : 0) + (state.safeOpen ? 1 : 0) + (state.doorOpen ? 1 : 0);

function say(message) { state.message = message; }

function give(item, message) {
  state.items.add(item);
  state.selected = item;
  sound.pickup();
  say(message);
}

// ---- hotspot actions -------------------------------------------------------

function activate(spot) {
  if (!state.started || state.won || state.paused) return;
  state.clicks++;
  if (spot === 'shelf') {
    if (!state.noteTaken) {
      state.noteTaken = true;
      give('note', 'Four gilded spines, top shelf to bottom: 2 · 7 · 4 · 1. You note the order.');
      sound.paper();
    } else say('The gilded spines still read 2 · 7 · 4 · 1, top to bottom.');
  } else if (spot === 'plant') {
    if (!state.items.has('brassKey')) {
      sound.leaves();
      give('brassKey', 'Buried in the fern’s soil: a small brass key, still warm from the lamp.');
    } else say('Just damp soil and fern fronds now.');
  } else if (spot === 'drawer') {
    if (state.drawerOpen) {
      if (!state.items.has('crank')) {
        sound.drawer();
        give('crank', 'Inside the drawer: a crank handle, and a card — “the window remembers”.');
      } else say('The drawer holds only dust and the card: “the window remembers”.');
    } else if (state.items.has('brassKey')) {
      state.drawerOpen = true;
      sound.keyTurn();
      setTimeout(() => sound.drawer(), 220);
      say('Lock I clicks open. Something brass-handled rests inside — take it.');
    } else {
      sound.error();
      say('Lock I: the desk drawer is locked. Its keyhole is small and brass.');
    }
  } else if (spot === 'window') {
    sound.click();
    say('Stained glass, left to right: Moon, Leaf, Star. A clue hiding in plain sight.');
  } else if (spot === 'clock') {
    sound.tick();
    say('The clock stopped at 2:47 — two, seven, four, one if you read it kindly.');
  } else if (spot === 'safe') {
    if (state.safeOpen) {
      if (!state.items.has('ironKey')) {
        give('ironKey', 'From the safe: a heavy iron key, cold as the steel it slept in.');
      } else say('The safe is empty but for a smell of machine oil.');
    } else {
      state.panel = 'keypad';
      sound.click();
      say('Lock II: a four-digit keypad. Somewhere in this room, the number is written.');
    }
  } else if (spot === 'door') {
    if (state.doorOpen) return;
    state.panel = 'dial';
    sound.click();
    say(state.crankAttached
      ? 'Lock III: three symbol dials, and an iron keyhole beside them.'
      : 'Lock III: three symbol dials that will not turn — the crank socket is empty.');
  }
}

// ---- panels: keypad and dials ----------------------------------------------

function keypadPress(key) {
  if (key === 'C') { state.keypad = ''; sound.click(); return; }
  if (key === '✓') {
    if (state.keypad === SAFE_CODE) {
      state.safeOpen = true;
      state.panel = null;
      state.keypad = '';
      sound.unlock();
      say('Lock II springs open. Take the iron key from the safe.');
    } else {
      state.keypad = '';
      sound.error();
      say('The keypad buzzes, unimpressed. Four digits — the room itself knows them.');
    }
    return;
  }
  if (state.keypad.length < 4) {
    state.keypad += key;
    sound.keypad(Number(key));
  }
}

function dialPress(ring) {
  if (!state.crankAttached) {
    if (state.items.has('crank')) {
      state.crankAttached = true;
      sound.keyTurn();
      say('The crank seats into its socket with a satisfying clunk. Now the dials turn.');
    } else {
      sound.error();
      say('The dials are seized. They want a crank handle fitted first.');
    }
    return;
  }
  state.dial[ring] = (state.dial[ring] + 1) % SYMBOLS.length;
  state.dialTurn[ring] += Math.PI / 3;
  sound.dialStep();
  say(`Dials read ${state.dial.map((s) => SYMBOL_NAMES[SYMBOLS[s]]).join(' · ')}. The window remembers the order.`);
}

function tryUnlockDoor() {
  const dialsRight = state.dial.every((s, i) => s === DIAL_ANSWER[i]);
  if (!state.crankAttached) { dialPress(0); return; }
  if (!dialsRight) {
    sound.error();
    say('The mechanism grinds and refuses. Moon, Leaf, Star — as the window shows.');
    return;
  }
  if (!state.items.has('ironKey')) {
    sound.error();
    say('The dials align and something deep in the door relaxes — but the iron keyhole is still empty.');
    return;
  }
  state.doorOpen = true;
  state.won = true;
  state.panel = null;
  sound.creak();
  setTimeout(() => sound.win(), 450);
  say('Lock III turns. Dawn, garden air, and freedom — you escaped the Clockwork Conservatory!');
}

function hint() {
  if (!state.started || state.won) return;
  state.hints++;
  sound.paper();
  if (!state.items.has('brassKey')) say('Hint: something glints in the fern’s soil, left of the desk.');
  else if (!state.drawerOpen) say('Hint: the brass key fits the desk drawer — Lock I.');
  else if (!state.items.has('crank')) say('Hint: take the crank handle from the open drawer.');
  else if (!state.noteTaken) say('Hint: four book spines are gilded. Read them top to bottom.');
  else if (!state.safeOpen) say('Hint: the safe wants 2-7-4-1 — the books and the stopped clock agree.');
  else if (!state.items.has('ironKey')) say('Hint: take the iron key from the open safe.');
  else if (!state.crankAttached) say('Hint: click the door, then fit the crank into its socket.');
  else say('Hint: set the dials to Moon · Leaf · Star, then turn the iron key.');
}

function restart() {
  const keepStarted = true;
  state = freshState();
  state.started = keepStarted;
  hover = null;
  sound.click();
  say('Midnight again. Three locks between you and dawn.');
}

// ---- drawing: HUD, tray, panels, overlays ----------------------------------

function addButton(id, x, y, w, h, label, run, opts = {}) {
  buttons.push({ id, x, y, w, h, label, run });
  c.fillStyle = opts.fill || 'rgba(38,44,54,.92)';
  rr(c, x, y, w, h, 8); c.fill();
  c.strokeStyle = opts.stroke || '#c8a15c'; c.lineWidth = 1.6; rr(c, x, y, w, h, 8); c.stroke();
  text(c, label, x + w / 2, y + h / 2 + 1, { size: opts.size || 15, col: opts.col || '#f0e4c4', weight: opts.weight || '' });
}

function drawHud() {
  c.fillStyle = grad(c, 0, 0, 0, 54, [[0, '#20242e'], [1, '#161a21']]);
  c.fillRect(0, 0, W, 54);
  c.fillStyle = '#c8a15c'; c.fillRect(0, 53, W, 1.5);
  text(c, 'THE CLOCKWORK CONSERVATORY', 22, 28, { size: 19, col: '#f2d98c', align: 'left', weight: 'bold' });
  const mm = String(Math.floor(state.seconds / 60)).padStart(2, '0');
  const ss = String(Math.floor(state.seconds % 60)).padStart(2, '0');
  text(c, `Locks ${locksDone()} / 3    ${mm}:${ss}    hints ${state.hints}`,
    520, 28, { size: 16, col: '#d9c48f' });
  const labels = [
    ['hint', 'Hint (H)', hint],
    ['help', 'Help (?)', () => { state.help = !state.help; sound.click(); }],
    ['sound', sound.muted ? 'Sound off' : 'Sound on', () => { sound.toggleMute(); }],
    ['pause', state.paused ? 'Resume' : 'Pause', () => { state.paused = !state.paused; sound.click(); }],
    ['restart', 'Restart (R)', restart],
  ];
  labels.forEach(([id, label, run], i) => {
    addButton(id, 742 + i * 106, 10, 98, 34, label, run, { size: 14 });
  });
}

function drawTray() {
  c.fillStyle = grad(c, 0, 648, 0, H, [[0, '#232833'], [1, '#151920']]);
  c.fillRect(0, 648, W, H - 648);
  c.fillStyle = '#c8a15c'; c.fillRect(0, 648, W, 1.5);
  text(c, 'INVENTORY', 26, 672, { size: 15, col: '#d9b36a', align: 'left', weight: 'bold' });
  text(c, 'what you have found', 26, 696, { size: 13, col: '#9c8f70', align: 'left' });
  const owned = Object.keys(ITEMS).filter((k) => state.items.has(k));
  for (let i = 0; i < 6; i++) {
    const x = 196 + i * 118, y = 656, w = 106, h = 56;
    const item = owned[i];
    c.fillStyle = item && state.selected === item ? 'rgba(120,92,40,.55)' : 'rgba(255,255,255,.045)';
    rr(c, x, y, w, h, 9); c.fill();
    c.strokeStyle = item ? '#c8a15c' : 'rgba(200,161,92,.3)';
    c.lineWidth = item && state.selected === item ? 2.6 : 1.4;
    rr(c, x, y, w, h, 9); c.stroke();
    if (item) {
      drawSymbol(c, ITEMS[item].glyph, x + 26, y + h / 2, 15, ITEMS[item].col);
      text(c, ITEMS[item].name, x + 46, y + h / 2, { size: 14, col: '#f0e4c4', align: 'left' });
      buttons.push({
        id: `item-${item}`, x, y, w, h, label: ITEMS[item].name,
        run: () => {
          state.selected = item;
          sound.click();
          say(item === 'note'
            ? 'Your note: gilded spines, top to bottom — 2 · 7 · 4 · 1.'
            : `You hold the ${ITEMS[item].name.toLowerCase()} ready.`);
        },
      });
    }
  }
  text(c, 'Click the room · Tab + Enter · H hint · M mute · P pause',
    1254, 684, { size: 13.5, col: '#9c8f70', align: 'right' });
}

function drawMessage() {
  c.fillStyle = 'rgba(16,19,25,.88)';
  rr(c, 240, 602, 800, 40, 10); c.fill();
  c.strokeStyle = 'rgba(200,161,92,.75)'; c.lineWidth = 1.4; rr(c, 240, 602, 800, 40, 10); c.stroke();
  text(c, state.message, W / 2, 623, { size: 16.5, col: '#f4ead2' });
  if (hover && SPOTS[hover] && !state.panel) {
    text(c, SPOTS[hover].label, W / 2, 588, { size: 14, col: '#ffe9a8' });
  }
}

function panelShell(title, sub) {
  const x = 452, y = 150, w = 376, h = 386;
  c.fillStyle = 'rgba(10,12,17,.45)'; c.fillRect(0, 54, W, 594);
  c.fillStyle = grad(c, x, y, x, y + h, [[0, '#2b313c'], [1, '#1c212a']]);
  rr(c, x, y, w, h, 14); c.fill();
  c.strokeStyle = '#c8a15c'; c.lineWidth = 2.2; rr(c, x, y, w, h, 14); c.stroke();
  text(c, title, x + w / 2, y + 34, { size: 22, col: '#f2d98c', weight: 'bold' });
  text(c, sub, x + w / 2, y + 64, { size: 14.5, col: '#cbb98d' });
  addButton('panel-close', x + w - 52, y + 14, 38, 34, '✕',
    () => { state.panel = null; sound.click(); }, { size: 16 });
  return { x, y, w, h };
}

function drawKeypadPanel() {
  const { x, y, w } = panelShell('Lock II — the keypad safe', 'Four digits. The room itself knows them.');
  c.fillStyle = '#10151b'; rr(c, x + 78, y + 88, w - 156, 48, 8); c.fill();
  c.strokeStyle = '#3d4a3a'; rr(c, x + 78, y + 88, w - 156, 48, 8); c.stroke();
  text(c, state.keypad.padEnd(4, '·').split('').join('  '), x + w / 2, y + 113,
    { size: 30, col: '#9fe8b0', font: 'ui-monospace, monospace', weight: 'bold' });
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓'];
  keys.forEach((key, i) => {
    const bx = x + 78 + (i % 3) * 76, by = y + 152 + Math.floor(i / 3) * 54;
    addButton(`key-${key}`, bx, by, 64, 44, key, () => keypadPress(key),
      { size: 20, weight: 'bold', fill: key === '✓' ? 'rgba(46,90,58,.95)' : 'rgba(38,44,54,.95)' });
  });
}

function drawDialPanel() {
  const { x, y, w } = panelShell('Lock III — the symbol dials',
    state.crankAttached ? 'Click a dial to turn it. The window remembers.' : 'The crank socket is empty.');
  state.dial.forEach((sym, i) => {
    const cx = x + 84 + i * 104, cy = y + 168;
    buttons.push({ id: `dial-${i}`, x: cx - 46, y: cy - 46, w: 92, h: 92, label: `dial ${i + 1}`, run: () => dialPress(i) });
    c.fillStyle = '#2c2114'; c.beginPath(); c.arc(cx, cy, 46, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#d9b36a'; c.lineWidth = 4; c.stroke();
    c.strokeStyle = 'rgba(217,179,106,.5)'; c.lineWidth = 2;
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 + state.dialTurn[i];
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * 36, cy + Math.sin(a) * 36);
      c.lineTo(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44);
      c.stroke();
    }
    drawSymbol(c, SYMBOLS[sym], cx, cy, 24, '#ffe9a8');
    text(c, '▲', cx, cy - 60, { size: 15, col: '#d9b36a' });
    text(c, SYMBOL_NAMES[SYMBOLS[sym]], cx, cy + 66, { size: 16, col: '#f0e4c4' });
  });
  if (!state.crankAttached) {
    addButton('fit-crank', x + 78, y + 262, w - 156, 46,
      state.items.has('crank') ? 'Fit the crank handle' : 'A crank handle is missing',
      () => dialPress(0), { size: 17 });
  } else {
    text(c, state.items.has('ironKey') ? 'The iron key is in your tray.' : 'The iron keyhole waits, empty.',
      x + w / 2, y + 282, { size: 15, col: '#cbb98d' });
  }
  addButton('unlock-door', x + 78, y + 318, w - 156, 48, 'Turn the iron key',
    tryUnlockDoor, { size: 18, weight: 'bold', fill: 'rgba(90,70,32,.95)' });
}

function drawOverlays(t) {
  if (!state.started) {
    c.fillStyle = 'rgba(10,13,20,.62)'; c.fillRect(0, 54, W, 594);
    text(c, 'The Clockwork Conservatory', W / 2, 196, { size: 52, col: '#f6e3ae', weight: 'bold' });
    text(c, 'One room. Three locks. Every clue in plain sight.', W / 2, 244, { size: 21, col: '#e8dcc0' });
    const lines = [
      'Search the fern, the shelves, the desk — click what catches your eye.',
      'Lock I wants a brass key · Lock II a four-digit code · Lock III three symbols and an iron key.',
      'Keyboard: Tab + Enter to explore, digits on the keypad, Q / W / E turn the dials.',
    ];
    lines.forEach((line, i) => text(c, line, W / 2, 292 + i * 30, { size: 16.5, col: '#cbb98d' }));
    addButton('start', W / 2 - 130, 404, 260, 58, 'Begin at midnight',
      () => { state.started = true; sound.unlock(); say('Locked in at midnight. Three locks between you and dawn.'); },
      { size: 20, weight: 'bold', fill: 'rgba(90,70,32,.97)' });
  }
  if (state.help) {
    c.fillStyle = 'rgba(10,13,20,.78)'; c.fillRect(0, 54, W, 594);
    text(c, 'How to escape', W / 2, 170, { size: 34, col: '#f6e3ae', weight: 'bold' });
    const lines = [
      'Click the room to search and use what you find; the tray below keeps it.',
      'The chain: brass key → desk drawer (Lock I) → crank handle.',
      'Gilded book spines and the stopped clock agree on the safe code (Lock II).',
      'Fit the crank, set the dials as the stained glass shows, turn the iron key (Lock III).',
      'Keys: H hint · M mute · P pause · R restart · Esc closes a panel · Tab + Enter explores.',
    ];
    lines.forEach((line, i) => text(c, line, W / 2, 226 + i * 34, { size: 17, col: '#e8dcc0' }));
    addButton('help-close', W / 2 - 90, 430, 180, 48, 'Back to the room',
      () => { state.help = false; sound.click(); }, { size: 17 });
  }
  if (state.paused && state.started && !state.won) {
    c.fillStyle = 'rgba(10,13,20,.66)'; c.fillRect(0, 54, W, 594);
    text(c, 'Paused', W / 2, 300, { size: 44, col: '#f6e3ae', weight: 'bold' });
    text(c, 'The conservatory holds its breath.', W / 2, 344, { size: 18, col: '#cbb98d' });
    addButton('resume', W / 2 - 100, 386, 200, 50, 'Resume',
      () => { state.paused = false; sound.click(); }, { size: 18, weight: 'bold' });
  }
  if (state.won) {
    const mm = String(Math.floor(state.seconds / 60)).padStart(2, '0');
    const ss = String(Math.floor(state.seconds % 60)).padStart(2, '0');
    c.fillStyle = 'rgba(24,20,12,.82)';
    rr(c, 330, 128, 620, 196, 16); c.fill();
    c.strokeStyle = '#ffd970'; c.lineWidth = 2.4; rr(c, 330, 128, 620, 196, 16); c.stroke();
    text(c, 'You escaped at dawn!', W / 2, 172, { size: 38, col: '#ffe9a8', weight: 'bold' });
    text(c, `Three locks opened in ${mm}:${ss} · ${state.hints} hint${state.hints === 1 ? '' : 's'} · ${state.clicks} searches`,
      W / 2, 216, { size: 18, col: '#f0e4c4' });
    text(c, 'The fern keeps your secret. The clock, presumably, restarts.', W / 2, 248, { size: 16, col: '#cbb98d' });
    addButton('again', W / 2 - 130, 268, 260, 46, 'Play again (R)', restart,
      { size: 18, weight: 'bold', fill: 'rgba(90,70,32,.97)' });
  }
}

// ---- input -------------------------------------------------------------------

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}
const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

canvas.addEventListener('pointermove', (event) => {
  const p = toGame(event);
  hover = null;
  if (state.started && !state.panel && !state.won) {
    for (const [name, spot] of Object.entries(SPOTS)) {
      if (inside(p, spot)) { hover = name; break; }
    }
  }
  canvas.style.cursor = hover || buttons.some((b) => inside(p, b)) ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  const p = toGame(event);
  const button = [...buttons].reverse().find((b) => inside(p, b));
  if (button) { button.run(); return; }
  if (state.panel || !state.started || state.won || state.paused || state.help) return;
  for (const [name, spot] of Object.entries(SPOTS)) {
    if (inside(p, spot)) { focusSpot = name; activate(name); return; }
  }
});

const SPOT_ORDER = ['shelf', 'plant', 'drawer', 'window', 'clock', 'safe', 'door'];
window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'Tab') {
    event.preventDefault();
    const i = SPOT_ORDER.indexOf(focusSpot);
    focusSpot = SPOT_ORDER[(i + (event.shiftKey ? SPOT_ORDER.length - 1 : 1)) % SPOT_ORDER.length];
    hover = focusSpot;
    say(SPOTS[focusSpot].label + ' — Enter to examine.');
    return;
  }
  if (!state.started && (key === 'Enter' || key === ' ')) {
    state.started = true; sound.unlock(); return;
  }
  if (key === 'h' || key === 'H') hint();
  else if (key === 'm' || key === 'M') sound.toggleMute();
  else if (key === 'r' || key === 'R') restart();
  else if (key === '?') state.help = !state.help;
  else if (key === 'p' || key === 'P') state.paused = !state.paused;
  else if (key === 'Escape') {
    if (state.panel) state.panel = null;
    else if (state.help) state.help = false;
    else state.paused = !state.paused;
  } else if (state.panel === 'keypad' && /^[0-9]$/.test(key)) keypadPress(key);
  else if (state.panel === 'keypad' && key === 'Backspace') keypadPress('C');
  else if (state.panel === 'keypad' && key === 'Enter') keypadPress('✓');
  else if (state.panel === 'dial' && ['q', 'w', 'e'].includes(key.toLowerCase())) {
    dialPress('qwe'.indexOf(key.toLowerCase()));
  } else if (state.panel === 'dial' && key === 'Enter') tryUnlockDoor();
  else if ((key === 'Enter' || key === ' ') && state.started && !state.panel) {
    event.preventDefault();
    activate(focusSpot);
  }
});

// ---- screenshot staging (?shot=cover|keypad|dial|escape) ----------------------

function stage(shot) {
  state.started = true;
  state.seconds = 187;
  if (shot === 'cover') {
    state.items = new Set(['brassKey', 'note']);
    state.noteTaken = true; state.selected = 'brassKey';
    say('A brass key from the fern, and gilded spines reading 2 · 7 · 4 · 1.');
  } else if (shot === 'keypad') {
    state.items = new Set(['brassKey', 'note', 'crank']);
    state.noteTaken = true; state.drawerOpen = true; state.selected = 'crank';
    state.panel = 'keypad'; state.keypad = '274';
    say('Lock I is open and the crank is yours. Now the keypad safe — Lock II.');
  } else if (shot === 'dial') {
    state.items = new Set(['brassKey', 'note', 'crank', 'ironKey']);
    state.noteTaken = true; state.drawerOpen = true; state.safeOpen = true;
    state.crankAttached = true; state.dial = [0, 1, 3]; state.selected = 'ironKey';
    state.panel = 'dial';
    say('Moon and Leaf are set. One dial still disagrees with the window.');
  } else if (shot === 'escape') {
    state.items = new Set(['brassKey', 'note', 'crank', 'ironKey']);
    state.noteTaken = true; state.drawerOpen = true; state.safeOpen = true;
    state.crankAttached = true; state.dial = [...DIAL_ANSWER];
    state.doorOpen = true; state.won = true; state.seconds = 312; state.hints = 1; state.clicks = 14;
    say('Lock III turns. Dawn, garden air, and freedom!');
  }
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stage(shot);

// Read-only handle for automated play-tests.
window.__game = {
  get state() {
    return {
      started: state.started, won: state.won, paused: state.paused,
      items: [...state.items], drawerOpen: state.drawerOpen,
      safeOpen: state.safeOpen, doorOpen: state.doorOpen,
      crankAttached: state.crankAttached, panel: state.panel,
      keypad: state.keypad, dial: [...state.dial], message: state.message,
      hints: state.hints, muted: sound.muted,
    };
  },
  buttons: () => buttons.map(({ id, x, y, w, h, label }) => ({ id, x, y, w, h, label })),
  spots: SPOTS,
};

// ---- main loop -----------------------------------------------------------------

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (state.started && !state.won && !state.paused) state.seconds += dt;
  buttons = [];
  drawRoom(c, state, now / 1000, state.panel ? null : hover);
  drawHud();
  drawTray();
  drawMessage();
  if (state.panel === 'keypad') drawKeypadPanel();
  if (state.panel === 'dial') drawDialPanel();
  drawOverlays(now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
canvas.focus();
