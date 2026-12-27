/* Zombie Survival: Last Night
   Sections: data · save · audio · level setup · update · draw · input · menus
   To add a level: add an entry to LEVELS. To add a zombie or weapon: add to ZOMBIES / WEAPONS. */
'use strict';

/* ================= DATA ================= */
const TILE = 40;

const CHARACTERS = {
  alex:  { name: 'Alex',  note: 'Balanced. 100 HP',           hp: 100, speed: 1,    acc: 1,    cost: 0,   color: '#4a8fd1' },
  sarah: { name: 'Sarah', note: '+15% movement speed',        hp: 100, speed: 1.15, acc: 1,    cost: 300, color: '#c2569b' },
  jack:  { name: 'Jack',  note: 'Higher health. 125 HP',      hp: 125, speed: 1,    acc: 1,    cost: 500, color: '#5f8f4e' },
  emma:  { name: 'Emma',  note: '+15% accuracy',              hp: 100, speed: 1,    acc: 0.85, cost: 700, color: '#d08a32' },
};

// interval = seconds between shots, spread = radians, pickup = reserve ammo per ammo box
const WEAPONS = {
  pistol:   { name: 'Pistol',        dmg: 20,  mag: 12, interval: .30, reload: 1.1, spread: .035, pellets: 1, pierce: 1, speed: 800,  reserve: 60, pickup: 24, level: 1, cost: 1 },
  shotgun:  { name: 'Shotgun',       dmg: 10,  mag: 6,  interval: .80, reload: 1.8, spread: .22,  pellets: 6, pierce: 1, speed: 720,  reserve: 24, pickup: 12, level: 2, cost: 1.3 },
  rifle:    { name: 'Assault Rifle', dmg: 30,  mag: 30, interval: .14, reload: 1.7, spread: .065, pellets: 1, pierce: 1, speed: 880,  reserve: 90, pickup: 45, level: 3, cost: 1.6 },
  sniper:   { name: 'Sniper Rifle',  dmg: 100, mag: 5,  interval: 1.1, reload: 2.2, spread: .004, pellets: 1, pierce: 3, speed: 1400, reserve: 20, pickup: 8,  level: 4, cost: 1.8 },
  crossbow: { name: 'Crossbow',      dmg: 75,  mag: 1,  interval: .30, reload: .9,  spread: .01,  pellets: 1, pierce: 2, speed: 700,  reserve: 20, pickup: 8,  level: 5, cost: 2 },
};
const UPGRADE_COSTS = [150, 300, 500]; // multiplied by weapon cost factor

const ZOMBIES = {
  walker:  { name: 'Walker',  hp: 50,   dmg: 10, speed: 52,  r: 15, color: '#7a9a62', coins: 6 },
  runner:  { name: 'Runner',  hp: 35,   dmg: 15, speed: 128, r: 13, color: '#b4a45a', coins: 7 },
  brute:   { name: 'Brute',   hp: 150,  dmg: 25, speed: 48,  r: 24, color: '#8a5b4c', coins: 15 },
  toxic:   { name: 'Toxic',   hp: 80,   dmg: 15, speed: 82,  r: 16, color: '#8fe04a', coins: 10 },
  crawler: { name: 'Crawler', hp: 40,   dmg: 12, speed: 78,  r: 11, color: '#6f7f74', coins: 7 },
  boss:    { name: 'Mutant Boss', hp: 1000, dmg: 30, speed: 80, r: 38, color: '#8c3f6d', coins: 100 },
};

// Obstacles and positions are in tiles: [x, y, width, height]
const LEVELS = [
  {
    name: 'Abandoned Hospital', diff: 'Easy', w: 28, h: 24, start: [4, 12],
    floor: '#3a4447', floor2: '#404b4e', wall: '#9aa7a4', deco: 'tiles',
    story: 'You wake on a ward with a pistol, a handful of bullets and no memory of the last three days. The radio crackles.',
    radio: 'Survivors, this is the emergency rescue team. We are waiting at the military evacuation centre. Reach the location before sunrise. This is your last chance.',
    walls: [[8,0,1,9],[8,14,1,10],[14,6,6,1],[14,17,6,1],[19,7,1,3],[19,14,1,3],[3,5,3,2],[3,17,3,2],[12,11,2,2],[23,4,1,6],[23,14,1,6]],
    spawns: [[26,2],[26,21],[26,12],[12,2],[12,21],[2,2],[2,21]],
    waves: [{walker:3},{walker:3},{walker:4}],
    items: [['medkit',17,12],['ammo',11,19],['ammo',21,3]],
    exit: [26,12],
    objectives: ['move','reload','kill','medkit','exit'],
  },
  {
    name: 'Dead City', diff: 'Easy', w: 34, h: 28, start: [17, 14],
    floor: '#2f3237', floor2: '#34373d', wall: '#7b6458', deco: 'road',
    story: 'The streets are silent except for dragging feet. Find an emergency radio and tell the rescue team you are alive.',
    radio: 'We read you. The north road is gone. Cut through the Silent Forest. And be careful: some of them can run.',
    walls: [[4,4,7,5],[23,4,7,5],[4,19,7,5],[23,19,7,5],[14,5,3,3],[18,20,3,3],[13,12,2,1],[20,15,2,1],[0,13,3,2],[31,13,3,2]],
    spawns: [[1,1],[32,1],[1,26],[32,26],[17,1],[17,26],[1,10],[32,18]],
    waves: [{walker:5},{walker:5,runner:2},{walker:5,runner:3}],
    items: [['ammo',2,17],['ammo',31,9],['medkit',12,25],['coin',21,2],['coin',2,6],['coin',31,22],['coin',12,6]],
    zone: { x: 17, y: 10, label: 'RADIO' },
    objectives: ['kill','ammo','coins','radio'],
  },
  {
    name: 'Silent Forest', diff: 'Medium', w: 36, h: 30, start: [18, 15],
    floor: '#1f3024', floor2: '#233628', wall: '#355c38', deco: 'forest',
    story: 'No birds. No wind. Three supply crates were air-dropped somewhere among the trees. Thorn patches will cut you, so watch your step.',
    radio: 'A torn field report: "VX-09 subjects in wooded areas show increased speed. Containment at the Laboratory has failed."',
    walls: [[5,4,2,2],[11,2,2,2],[17,5,2,2],[25,3,2,2],[30,7,2,2],[8,9,2,2],[22,9,2,2],[3,14,2,2],[12,15,2,2],[27,13,2,2],[32,17,2,2],[7,21,2,2],[16,21,2,2],[23,19,2,2],[29,24,2,2],[12,26,2,2],[20,26,2,2],[2,26,2,2],[14,10,1,1],[21,15,1,1]],
    thorns: [[9,5,3,2],[26,9,3,2],[5,17,2,3],[18,24,3,1],[30,20,2,3],[19,12,2,1]],
    spawns: [[1,1],[34,1],[1,28],[34,28],[18,1],[18,28],[1,12],[34,12]],
    waves: [{walker:6,runner:2},{walker:5,runner:2,crawler:3},{walker:3,runner:9}],
    items: [['supply',3,3],['supply',33,27],['supply',33,3],['ammo',10,24],['ammo',24,6],['medkit',6,12],['medkit',26,22]],
    objectives: ['kill','supplies','runners'],
  },
  {
    name: 'Military Base', diff: 'Hard', w: 36, h: 30, start: [6, 15],
    floor: '#3b3a30', floor2: '#403f34', wall: '#6d7355', deco: 'base',
    story: 'The evacuation centre was overrun. A sergeant is still calling from inside the locked armoury. Find the keycard.',
    radio: 'Sergeant Reyes: "The convoy left for the laboratory. They did this. VX-09 did not leak by accident."',
    walls: [[27,10,8,1],[27,19,8,1],[34,11,1,8],[27,11,1,3],[27,16,1,3],[10,5,4,3],[10,22,4,3],[18,9,3,3],[18,18,3,3],[3,3,3,2],[3,24,3,2],[22,2,1,5],[22,23,1,5],[15,14,2,2]],
    door: [27,14,1,2],
    spawns: [[1,1],[34,1],[1,28],[34,28],[17,1],[17,28],[25,15],[1,9]],
    waves: [{walker:8,runner:2},{crawler:4,runner:4,toxic:2},{walker:8,runner:4,toxic:2},{brute:1,runner:3,walker:2}],
    items: [['keycard',20,27],['armor',31,12],['ammo',30,17],['ammo',32,13],['medkitL',32,17],['survivor',32,15],['ammo',8,3],['ammo',24,25],['medkit',24,4],['medkit',8,27]],
    objectives: ['kill','keycard','armoury','brute'],
    bonus: 'rescue',
  },
  {
    name: 'Secret Laboratory', diff: 'Very Hard', w: 38, h: 30, start: [4, 15],
    floor: '#242c3a', floor2: '#293242', wall: '#5f7896', deco: 'lab',
    story: 'This is where VX-09 was made. Recover the research, take over the control system and end whatever is waiting below.',
    radio: '',
    walls: [[8,0,1,11],[8,19,1,11],[14,6,5,2],[14,22,5,2],[23,6,5,2],[23,22,5,2],[18,13,2,4],[31,0,1,9],[31,21,1,9],[12,13,1,4],[26,13,1,4]],
    spawns: [[36,2],[36,27],[36,15],[20,1],[20,28],[2,2],[2,27],[11,1],[11,28]],
    waves: [{walker:6,runner:4,toxic:2},{crawler:6,runner:4,brute:2},{walker:8,toxic:5,runner:3},{boss:1,runner:4,toxic:2,crawler:3}],
    items: [['doc',12,2],['doc',29,27],['doc',34,3],['armor',11,15],['ammo',4,4],['ammo',4,25],['ammo',21,10],['ammo',21,20],['ammo',34,25],['medkit',16,3],['medkit',16,26],['medkitL',29,15]],
    zone: { x: 34, y: 15, label: 'CONTROL', needs: 'docs' },
    objectives: ['kill','docs','control','boss'],
  },
];

/* ================= SAVE ================= */
const SAVE_KEY = 'zs-lastnight-v1';
const save = { coins: 0, unlocked: 1, chars: ['alex'], char: 'alex', upgrades: {}, sound: true, aim: true, endings: [] };
try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) {}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }

function weaponStats(id) {
  const w = WEAPONS[id], l = save.upgrades[id] || 0;
  return { ...w, dmg: w.dmg * (1 + .15 * l), mag: Math.ceil(w.mag * (1 + .2 * l)), reload: w.reload * (1 - .12 * l),
    spread: w.spread * (1 - .15 * l), interval: w.interval * (1 - .08 * l) };
}

/* ================= AUDIO ================= */
let ac;
function tone(freq, dur, type = 'square', vol = .05, slide = 0) {
  if (!save.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
  } catch (e) {}
}
const sfx = {
  shot: id => id === 'shotgun' || id === 'sniper' ? tone(140, .18, 'sawtooth', .09, -100) : id === 'crossbow' ? tone(500, .08, 'triangle', .07, -300) : tone(230, .07, 'square', .045, -170),
  hit: () => tone(90, .06, 'sawtooth', .04),
  hurt: () => tone(150, .2, 'sawtooth', .09, -90),
  pick: () => tone(660, .1, 'triangle', .06, 440),
  reload: () => tone(320, .05, 'square', .03),
  wave: () => tone(110, .6, 'sawtooth', .07, 90),
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, .2, 'triangle', .07), i * 120)),
};

/* ================= LEVEL SETUP ================= */
let G = null; // current run
let state = 'menu';
const rand = (a, b) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const toPx = t => (t + .5) * TILE;
const rectPx = ([x, y, w, h]) => ({ x: x * TILE, y: y * TILE, w: w * TILE, h: h * TILE });

function startLevel(index) {
  const L = LEVELS[index], ch = CHARACTERS[save.char];
  const weapons = Object.keys(WEAPONS).filter(id => WEAPONS[id].level <= index + 1).map(id => {
    const s = weaponStats(id);
    return { id, ammo: s.mag, reserve: s.reserve };
  });
  G = {
    index, L, W: L.w * TILE, H: L.h * TILE,
    walls: L.walls.map(rectPx), thorns: (L.thorns || []).map(rectPx),
    door: L.door ? rectPx(L.door) : null,
    p: { x: toPx(L.start[0]), y: toPx(L.start[1]), r: 14, hp: ch.hp, max: ch.hp, armor: 0, angle: 0,
         speed: 150 * ch.speed, acc: ch.acc, cool: 0, reloading: 0, stamina: 1, sprint: false, flash: 0 },
    weapons, cur: 0, meds: [], zombies: [], bullets: [], drops: [], parts: [], clouds: [],
    items: L.items.map(([type, x, y]) => ({ type, x: toPx(x), y: toPx(y) })),
    wave: -1, queue: [], spawnT: 0, waveT: 2.5,
    total: L.waves.reduce((n, w) => n + Object.values(w).reduce((a, b) => a + b, 0), 0),
    kills: 0, coins: 0, moved: 0, reloads: 0, flags: {}, supplies: 0, docs: 0, zoneT: 0,
    time: 0, ammoT: 0, flow: null, flowT: 0, shake: 0, endT: 0, cam: { x: 0, y: 0 },
  };
  if (L.exit) G.exit = { x: toPx(L.exit[0]), y: toPx(L.exit[1]) };
  if (L.zone) G.zone = { x: toPx(L.zone.x), y: toPx(L.zone.y), label: L.zone.label, needs: L.zone.needs };
  state = 'play';
  resetInput();
  $('screen').classList.add('hidden');
  $('hud').classList.remove('hidden');
  banner(`Level ${index + 1}: ${L.name}`);
  if (index === 0) setTimeout(() => G && G.index === 0 && state === 'play' && banner(isTouch ? 'Left thumb moves. Right thumb aims and fires.' : 'WASD moves. Mouse aims and fires.'), 1800);
}

/* ================= COLLISION & PATHFINDING ================= */
function solids() { return G.door ? [...G.walls, G.door] : G.walls; }
function pushOut(e) {
  for (const r of solids()) {
    const cx = clamp(e.x, r.x, r.x + r.w), cy = clamp(e.y, r.y, r.y + r.h);
    const dx = e.x - cx, dy = e.y - cy, d = Math.hypot(dx, dy);
    if (d >= e.r) continue;
    if (d > 0) { e.x = cx + dx / d * e.r; e.y = cy + dy / d * e.r; }
    else { // centre inside the wall: leave by the nearest side
      const s = [[e.x - r.x, -1, 0], [r.x + r.w - e.x, 1, 0], [e.y - r.y, 0, -1], [r.y + r.h - e.y, 0, 1]].sort((a, b) => a[0] - b[0])[0];
      e.x += s[1] * (s[0] + e.r); e.y += s[2] * (s[0] + e.r);
    }
  }
  e.x = clamp(e.x, e.r, G.W - e.r); e.y = clamp(e.y, e.r, G.H - e.r);
}
const inRect = (x, y, r, pad = 0) => x > r.x - pad && x < r.x + r.w + pad && y > r.y - pad && y < r.y + r.h + pad;
const blocked = (x, y, pad = 0) => solids().some(r => inRect(x, y, r, pad));
function clearLine(a, b, pad) {
  const n = Math.ceil(dist(a, b) / 12);
  for (let i = 1; i < n; i++) if (blocked(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, pad)) return false;
  return true;
}
// Breadth-first distance map from the player, so zombies walk around walls.
function buildFlow() {
  const { w, h } = G.L, f = new Int16Array(w * h).fill(-1);
  const sx = clamp(G.p.x / TILE | 0, 0, w - 1), sy = clamp(G.p.y / TILE | 0, 0, h - 1);
  const q = [sy * w + sx]; f[q[0]] = 0;
  for (let i = 0; i < q.length; i++) {
    const c = q[i], x = c % w, y = c / w | 0;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy, n = ny * w + nx;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || f[n] >= 0 || blocked(toPx(nx), toPx(ny))) continue;
      f[n] = f[c] + 1; q.push(n);
    }
  }
  G.flow = f;
}
function flowDir(e) {
  const { w, h } = G.L, x = clamp(e.x / TILE | 0, 0, w - 1), y = clamp(e.y / TILE | 0, 0, h - 1);
  let best = G.flow[y * w + x], tx = null, ty = null;
  if (best < 0) best = 1e9;
  for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
    const v = G.flow[ny * w + nx];
    if (v >= 0 && v < best) { best = v; tx = toPx(nx); ty = toPx(ny); }
  }
  return tx === null ? Math.atan2(G.p.y - e.y, G.p.x - e.x) : Math.atan2(ty - e.y, tx - e.x);
}

/* ================= UPDATE ================= */
function startWave() {
  G.wave++;
  const def = G.L.waves[G.wave];
  G.queue = Object.entries(def).flatMap(([t, n]) => Array(n).fill(t)).sort(() => Math.random() - .5);
  G.queue.sort((a, b) => (a === 'boss') - (b === 'boss')); // boss arrives last
  G.spawnT = 0;
  banner(def.boss ? 'Final wave: the Mutant awakens' : def.brute && G.index === 3 ? 'Something big is coming…'
    : G.index === 2 && G.wave === 2 ? 'Runners! Keep moving!' : `Wave ${G.wave + 1} of ${G.L.waves.length}`);
  sfx.wave();
}

function spawnZombie(type) {
  const pts = G.L.spawns.map(([x, y]) => ({ x: toPx(x), y: toPx(y) }));
  let far = pts.filter(s => dist(s, G.p) > 420);
  if (!far.length) far = pts.sort((a, b) => dist(b, G.p) - dist(a, G.p)).slice(0, 2);
  const s = far[Math.random() * far.length | 0], d = ZOMBIES[type];
  G.zombies.push({ type, x: s.x + rand(-8, 8), y: s.y + rand(-8, 8), r: d.r, hp: d.hp, max: d.hp, atk: .4, angle: 0, hurt: 0, aggro: false, phase: rand(0, 6), charge: 0, chargeCd: 5 });
  burst(s.x, s.y, '#5a2a2a', 10);
}

function damagePlayer(amount) {
  const p = G.p;
  if (state !== 'play') return;
  if (p.armor > 0) { const soak = Math.min(p.armor, amount * .4); p.armor -= soak; amount -= soak; }
  p.hp -= amount; p.flash = .3; G.shake = 7; sfx.hurt();
  navigator.vibrate && save.sound && navigator.userActivation?.hasBeenActive && navigator.vibrate(40);
  if (p.hp <= 0) { p.hp = 0; gameOver(); }
}

function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) G.parts.push({ x, y, vx: rand(-110, 110), vy: rand(-110, 110), life: rand(.2, .55), color, r: rand(1.5, 3.5) });
}
function floatText(x, y, text, color) { G.parts.push({ x, y, vx: 0, vy: -35, life: .8, text, color }); }

function curWeapon() { const w = G.weapons[G.cur]; return { w, s: weaponStats(w.id) }; }
function startReload() {
  const { w, s } = curWeapon();
  if (G.p.reloading > 0 || w.ammo >= s.mag || w.reserve <= 0) return;
  G.p.reloading = s.reload; G.reloadTotal = s.reload; G.reloads++; sfx.reload();
}
function switchWeapon(i) {
  if (state !== 'play' || G.weapons.length < 2) return;
  G.cur = i === undefined ? (G.cur + 1) % G.weapons.length : i % G.weapons.length;
  G.p.reloading = 0; G.p.cool = .25; sfx.reload();
}
const MED = { medkitS: 15, medkit: 40, medkitL: 75 };
function useMed() {
  if (state !== 'play') return;
  const p = G.p, missing = p.max - p.hp;
  if (!G.meds.length) return banner('No medical kits');
  if (missing < 1) return banner('Health is full');
  // smallest kit that covers the damage, otherwise the biggest one
  const sorted = G.meds.map((m, i) => [MED[m], i]).sort((a, b) => a[0] - b[0]);
  const [heal, i] = sorted.find(k => k[0] >= missing) || sorted[sorted.length - 1];
  G.meds.splice(i, 1); p.hp = Math.min(p.max, p.hp + heal); sfx.pick();
  floatText(p.x, p.y - 20, `+${heal} HP`, '#9be15d');
}

function shoot() {
  const p = G.p, { w, s } = curWeapon();
  if (p.reloading > 0 || p.cool > 0) return;
  if (w.ammo <= 0) {
    if (w.reserve > 0) return startReload();
    const other = G.weapons.findIndex(o => o.ammo + o.reserve > 0);
    if (other >= 0) { switchWeapon(other); banner('Out of ammo: switched weapon'); } else { banner('Out of ammo! Find an ammo box'); p.cool = 1; }
    return;
  }
  w.ammo--; p.cool = s.interval;
  for (let i = 0; i < s.pellets; i++) {
    const a = p.angle + rand(-s.spread, s.spread) * p.acc;
    G.bullets.push({ x: p.x, y: p.y, vx: Math.cos(a) * s.speed, vy: Math.sin(a) * s.speed, dmg: s.dmg, pierce: s.pierce, hit: new Set(),
      life: w.id === 'shotgun' ? .32 : .9, bolt: w.id === 'crossbow' });
  }
  G.parts.push({ x: p.x + Math.cos(p.angle) * 24, y: p.y + Math.sin(p.angle) * 24, vx: 0, vy: 0, life: .05, color: '#ffd27a', r: 8 });
  G.shake = Math.max(G.shake, w.id === 'shotgun' || w.id === 'sniper' ? 4 : 1.5);
  sfx.shot(w.id);
  if (w.ammo === 0) startReload();
}

function killZombie(z) {
  const d = ZOMBIES[z.type];
  G.kills++;
  if (z.type === 'brute') G.flags.brute = true;
  if (z.type === 'boss') { G.flags.boss = true; G.shake = 14; banner('The Mutant is down!'); }
  burst(z.x, z.y, '#7d1f1f', z.type === 'boss' ? 70 : 16);
  for (let i = 0, n = Math.min(5, Math.ceil(d.coins / 4)); i < n; i++)
    G.drops.push({ type: 'coin', value: Math.ceil(d.coins / n), x: z.x + rand(-14, 14), y: z.y + rand(-14, 14) });
  const roll = Math.random();
  if (roll < .2) G.drops.push({ type: 'ammo', x: z.x, y: z.y });
  else if (roll < .28) G.drops.push({ type: 'medkitS', x: z.x, y: z.y });
  if (z.type === 'toxic') G.clouds.push({ x: z.x, y: z.y, r: 55, life: 3.5, tick: .4 });
}

// Returns true if the item was taken.
function collect(it) {
  const p = G.p;
  switch (it.type) {
    case 'coin': { const v = it.value || 10; G.coins += v; tone(880, .05, 'triangle', .03, 300); return true; }
    case 'ammo': case 'supply':
      for (const w of G.weapons) w.reserve += WEAPONS[w.id].pickup * (it.type === 'supply' ? 2 : 1);
      G.flags.ammo = true; floatText(p.x, p.y - 20, '+Ammo', '#ffd27a');
      if (it.type === 'supply') { G.supplies++; G.meds.push('medkit'); banner(`Hidden supplies ${G.supplies}/3`); }
      break;
    case 'medkitS': case 'medkit': case 'medkitL':
      if (G.meds.length >= 5) return false;
      G.meds.push(it.type); G.flags.medkit = true; floatText(p.x, p.y - 20, '+Medkit', '#9be15d'); break;
    case 'armor': p.armor = 100; banner('Armour equipped'); break;
    case 'keycard': G.flags.keycard = true; banner('Keycard found. Get to the armoury'); break;
    case 'doc': G.docs++; banner(['', 'File 1: VX-09 was built as a weapon', 'File 2: The release was scheduled', 'File 3: Signed by the lab director'][G.docs]); break;
    case 'survivor': G.flags.rescue = true; G.coins += 100; banner('Survivor rescued! +100 coins'); break;
  }
  sfx.pick();
  return true;
}

function objectiveList() {
  const L = G.L, out = [];
  for (const o of L.objectives) {
    const add = (label, done) => out.push({ id: o, label, done });
    if (o === 'move') add('Move around', G.moved > 120);
    if (o === 'reload') add('Reload a weapon', G.reloads > 0);
    if (o === 'kill') add(`Defeat zombies ${G.kills}/${G.total}`, G.kills >= G.total);
    if (o === 'medkit') add('Collect a medical kit', !!G.flags.medkit);
    if (o === 'exit') add('Reach the exit', !!G.flags.exit);
    if (o === 'ammo') add('Find ammunition', !!G.flags.ammo);
    if (o === 'coins') add(`Collect coins ${Math.min(G.coins, 100)}/100`, G.coins >= 100);
    if (o === 'radio') add('Activate the radio', !!G.flags.zone);
    if (o === 'supplies') add(`Hidden supplies ${G.supplies}/3`, G.supplies >= 3);
    if (o === 'runners') add('Survive the Runner attack', G.wave === 2 && !G.queue.length && !G.zombies.length);
    if (o === 'keycard') add('Find the keycard', !!G.flags.keycard);
    if (o === 'armoury') add('Unlock the armoury', !!G.flags.armoury);
    if (o === 'brute') add('Defeat the Brute', !!G.flags.brute);
    if (o === 'docs') add(`Research documents ${G.docs}/3`, G.docs >= 3);
    if (o === 'control') add('Activate lab controls', !!G.flags.zone);
    if (o === 'boss') add('Defeat the Mutant Boss', !!G.flags.boss);
  }
  if (L.bonus === 'rescue') out.push({ id: 'rescue', label: 'Bonus: rescue survivor', done: !!G.flags.rescue, optional: true });
  return out;
}

function update(dt) {
  const p = G.p, L = G.L;
  G.time += dt; G.shake = Math.max(0, G.shake - 30 * dt); p.flash = Math.max(0, p.flash - dt);
  p.cool = Math.max(0, p.cool - dt);

  // movement
  let { x: mx, y: my } = moveVector();
  const mag = Math.hypot(mx, my);
  if (mag > 1) { mx /= mag; my /= mag; }
  const sprinting = p.sprint && p.stamina > 0 && mag > .1;
  p.stamina = clamp(p.stamina + (sprinting ? -dt / 2.5 : dt / 6), 0, 1);
  if (p.stamina <= 0) p.sprint = false;
  let speed = p.speed * (sprinting ? 1.6 : 1);
  if (G.thorns.some(r => inRect(p.x, p.y, r))) { speed *= .6; G.thornT = (G.thornT || 0) - dt; if (G.thornT <= 0) { G.thornT = .8; damagePlayer(4); } }
  const ox = p.x, oy = p.y;
  p.x += mx * speed * dt; p.y += my * speed * dt; pushOut(p);
  G.moved += Math.hypot(p.x - ox, p.y - oy);
  if (mag > .1) p.angle = Math.atan2(my, mx);

  // aim and fire
  const aim = aimInput();
  if (aim) {
    p.angle = aim.auto ? nearestAngle(p.angle) : save.aim ? assist(aim.angle) : aim.angle;
    if (aim.fire) shoot();
  }
  if (p.reloading > 0) {
    p.reloading -= dt;
    if (p.reloading <= 0) {
      const { w, s } = curWeapon(), n = Math.min(s.mag - w.ammo, w.reserve);
      w.ammo += n; w.reserve -= n; sfx.reload();
    }
  }

  // waves
  if (!G.queue.length && !G.zombies.length && G.wave < L.waves.length - 1) {
    if (G.waveT === 0) { G.waveT = 4; if (G.wave >= 0) banner('Wave cleared'); }
    G.waveT -= dt;
    if (G.waveT <= 0) { G.waveT = 0; startWave(); }
  }
  if (G.queue.length) {
    G.spawnT -= dt;
    if (G.spawnT <= 0) { spawnZombie(G.queue.shift()); G.spawnT = Math.max(.6, 1.5 - G.index * .2); }
  }

  // emergency ammo so a level can never be locked by running dry
  G.ammoT -= dt;
  if (G.ammoT <= 0 && G.weapons.reduce((n, w) => n + (w.ammo + w.reserve) * weaponStats(w.id).dmg * WEAPONS[w.id].pellets, 0) < 600
      && ![...G.drops, ...G.items].some(i => i.type === 'ammo' && dist(i, p) < 350)) {
    G.ammoT = 10;
    for (let tries = 0; tries < 60; tries++) {
      const x = p.x + rand(-200, 200), y = p.y + rand(-200, 200);
      if (x > 30 && y > 30 && x < G.W - 30 && y < G.H - 30 && !blocked(x, y, 16) && clearLine(p, { x, y }, 14)) {
        G.drops.push({ type: 'ammo', x, y }); banner('Ammo box nearby'); break;
      }
    }
  }

  // zombies
  G.flowT -= dt;
  if (G.flowT <= 0 || !G.flow) { buildFlow(); G.flowT = .35; }
  for (const z of G.zombies) {
    const d = ZOMBIES[z.type], gap = dist(z, p) - z.r - p.r;
    z.hurt = Math.max(0, z.hurt - dt); z.atk = Math.max(0, z.atk - dt);
    if (!z.aggro && (dist(z, p) < 430 || z.hurt > 0)) z.aggro = true;
    let sp = d.speed * (z.aggro ? 1 : .65);
    if (z.type === 'boss') { // periodic charge
      z.chargeCd -= dt;
      if (z.chargeCd <= 0) { z.chargeCd = z.hp < z.max / 2 ? 4 : 6; z.charge = 1.1; sfx.wave(); }
      if (z.charge > 0) { z.charge -= dt; sp = z.charge > .6 ? 0 : 200; }
    }
    if (gap > 2) {
      const direct = clearLine(z, p, z.r * .7);
      const a = direct ? Math.atan2(p.y - z.y, p.x - z.x) : flowDir(z);
      z.angle = a;
      z.x += Math.cos(a) * sp * dt; z.y += Math.sin(a) * sp * dt;
    } else z.angle = Math.atan2(p.y - z.y, p.x - z.x);
    if (gap <= 6 && z.atk <= 0) { z.atk = 1; damagePlayer(d.dmg); }
    pushOut(z);
  }
  for (let i = 0; i < G.zombies.length; i++) for (let j = i + 1; j < G.zombies.length; j++) {
    const a = G.zombies[i], b = G.zombies[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, o = a.r + b.r - d;
    if (o > 0) { const k = o / d / 2; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; }
  }

  // bullets, moved in small steps so they cannot skip through targets
  for (const b of G.bullets) {
    const steps = Math.ceil(Math.hypot(b.vx, b.vy) * dt / 8);
    b.life -= dt;
    for (let s = 0; s < steps && b.life > 0; s++) {
      b.x += b.vx * dt / steps; b.y += b.vy * dt / steps;
      if (blocked(b.x, b.y) || b.x < 0 || b.y < 0 || b.x > G.W || b.y > G.H) { b.life = 0; burst(b.x, b.y, '#aaa', 3); break; }
      for (const z of G.zombies) {
        if (z.hp <= 0 || b.hit.has(z) || Math.hypot(z.x - b.x, z.y - b.y) > z.r + 3) continue;
        // headshot: the bullet's path passes very close to the centre of the zombie
        const off = Math.abs((z.x - b.x) * b.vy - (z.y - b.y) * b.vx) / Math.hypot(b.vx, b.vy);
        const head = off < z.r * .18, dmg = b.dmg * (head ? 1.5 : 1);
        z.hp -= dmg; z.hurt = .12; z.aggro = true; b.hit.add(z);
        if (z.type !== 'boss' && z.type !== 'brute') { z.x += b.vx * .006; z.y += b.vy * .006; pushOut(z); }
        burst(b.x, b.y, '#8b2323', 4); sfx.hit();
        if (head) floatText(z.x, z.y - z.r, 'HEADSHOT', '#ffd27a');
        if (z.hp <= 0) killZombie(z);
        if (--b.pierce <= 0) b.life = 0;
        break;
      }
    }
  }
  G.bullets = G.bullets.filter(b => b.life > 0);
  G.zombies = G.zombies.filter(z => z.hp > 0);
  if (state !== 'play') return;

  // toxic clouds
  for (const c of G.clouds) {
    c.life -= dt; c.tick -= dt;
    if (c.tick <= 0 && dist(c, p) < c.r) { c.tick = .7; damagePlayer(5); }
  }
  G.clouds = G.clouds.filter(c => c.life > 0);

  // pickups
  const cleared = !G.queue.length && !G.zombies.length;
  G.drops = G.drops.filter(it => {
    const d = dist(it, p);
    if (it.type === 'coin' && (d < 90 || cleared)) { const s = Math.min(d, 420 * dt) / (d || 1); it.x += (p.x - it.x) * s; it.y += (p.y - it.y) * s; }
    return !(dist(it, p) < p.r + 12 && collect(it));
  });
  G.items = G.items.filter(it => !(dist(it, p) < p.r + 16 && collect(it)));

  // armoury door
  if (G.door && G.flags.keycard) {
    const c = { x: G.door.x + G.door.w / 2, y: G.door.y + G.door.h / 2 };
    if (dist(c, p) < 80) { G.door = null; G.flags.armoury = true; banner('Armoury unlocked'); sfx.pick(); }
  }

  // radio / control system: stand inside for 3 seconds
  if (G.zone && !G.flags.zone) {
    const inside = dist(G.zone, p) < 46, ready = G.zone.needs !== 'docs' || G.docs >= 3;
    if (inside && ready) {
      G.zoneT += dt;
      if (G.zoneT >= 3) { G.flags.zone = true; sfx.win(); banner(G.zone.label === 'RADIO' ? 'Radio online' : 'Lab controls activated'); }
    } else {
      G.zoneT = Math.max(0, G.zoneT - dt);
      if (inside && !G.hinted) { G.hinted = true; banner('Find all 3 documents first'); }
      if (!inside) G.hinted = false;
    }
  }

  // completion
  if (state !== 'play') return;
  const objs = objectiveList().filter(o => !o.optional);
  G.exitOpen = G.exit && objs.every(o => o.done || o.id === 'exit');
  if (G.exitOpen && dist(G.exit, p) < 36) G.flags.exit = true;
  if (objectiveList().filter(o => !o.optional).every(o => o.done)) {
    G.endT += dt;
    if (G.endT > 1.4) levelComplete();
  }

  for (const q of G.parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; }
  G.parts = G.parts.filter(q => q.life > 0).slice(-350);
  updateHud();
}

function nearestAngle(fallback) {
  const p = G.p;
  let best = null, bd = 520;
  for (const z of G.zombies) { const d = dist(z, p); if (d < bd && clearLine(p, z, 2)) { bd = d; best = z; } }
  return best ? Math.atan2(best.y - p.y, best.x - p.x) : fallback;
}
function assist(angle) {
  let out = angle, best = .2;
  for (const z of G.zombies) {
    const a = Math.atan2(z.y - G.p.y, z.x - G.p.x), diff = Math.abs(Math.atan2(Math.sin(a - angle), Math.cos(a - angle)));
    if (diff < best && dist(z, G.p) < 500) { best = diff; out = a; }
  }
  return out;
}

/* ================= DRAW ================= */
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
let VW = 0, VH = 0, scale = 1, dpr = 1;
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  VW = innerWidth; VH = innerHeight;
  cv.width = VW * dpr; cv.height = VH * dpr;
  scale = clamp(Math.min(VW, VH) / 500, .65, 1.6);
}
addEventListener('resize', resize); resize();

function circle(x, y, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function hash(x, y) { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); }

function drawMap(x0, y0, x1, y1) {
  const L = G.L;
  for (let y = Math.max(0, y0 / TILE | 0); y < Math.min(L.h, y1 / TILE + 1); y++)
    for (let x = Math.max(0, x0 / TILE | 0); x < Math.min(L.w, x1 / TILE + 1); x++) {
      const h = hash(x, y), px = x * TILE, py = y * TILE;
      ctx.fillStyle = (L.deco === 'tiles' || L.deco === 'lab' ? (x + y) % 2 : h > .6) ? L.floor2 : L.floor;
      ctx.fillRect(px, py, TILE + 1, TILE + 1);
      if (L.deco === 'road') {
        if (Math.abs(y - L.h / 2) < 2 || Math.abs(x - L.w / 2) < 2) { ctx.fillStyle = '#26282c'; ctx.fillRect(px, py, TILE + 1, TILE + 1); }
        ctx.fillStyle = '#b79b45';
        if (y === L.h / 2 && x % 2) ctx.fillRect(px + 6, py - 2, 26, 4);
        if (x === L.w >> 1 && y % 2) ctx.fillRect(px - 2, py + 6, 4, 26);
      }
      if (L.deco === 'forest' && h > .72) { ctx.strokeStyle = '#335a38'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px + h * 30, py + 24); ctx.lineTo(px + h * 30 - 4, py + 14); ctx.moveTo(px + h * 30, py + 24); ctx.lineTo(px + h * 30 + 5, py + 16); ctx.stroke(); }
      if (h < .045) circle(px + h * 600, py + 20, 7 + h * 150, 'rgba(110,20,20,.35)');
      if (L.deco === 'base' && h > .93) { ctx.fillStyle = '#56533f'; ctx.fillRect(px + 8, py + 18, 14, 5); }
    }
  if (L.deco === 'lab') {
    ctx.strokeStyle = 'rgba(90,200,220,.18)'; ctx.lineWidth = 3;
    ctx.strokeRect(9.5 * TILE, 9.5 * TILE, (L.w - 17) * TILE, (L.h - 19) * TILE);
  }
  for (const r of G.thorns) {
    ctx.fillStyle = 'rgba(80,45,30,.55)'; ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = '#a0704a'; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = r.x + 10; x < r.x + r.w; x += 18) for (let y = r.y + 10; y < r.y + r.h; y += 18) { ctx.moveTo(x - 5, y - 5); ctx.lineTo(x + 5, y + 5); ctx.moveTo(x + 5, y - 5); ctx.lineTo(x - 5, y + 5); }
    ctx.stroke();
  }
  for (const r of G.walls) {
    if (L.deco === 'forest') {
      const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
      ctx.fillStyle = '#17241a'; ctx.fillRect(r.x, r.y, r.w, r.h);
      circle(cx, cy, r.w * .6, '#2c5130'); circle(cx - 8, cy - 8, r.w * .34, '#3d6c40');
    } else {
      ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(r.x + 8, r.y + 10, r.w, r.h);
      ctx.fillStyle = L.wall; ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(r.x + 5, r.y + 5, r.w - 10, r.h - 10);
    }
  }
  if (G.door) {
    const r = G.door;
    ctx.fillStyle = '#c9962f'; ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = G.flags.keycard ? '#7dff7a' : '#d9413b'; ctx.fillRect(r.x + 14, r.y + r.h / 2 - 8, 12, 16);
  }
}

function label(text, x, y, color = '#fff', size = 11) {
  ctx.font = `800 ${size}px system-ui,sans-serif`; ctx.textAlign = 'center';
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}

function drawItem(it) {
  const { x, y } = it, bob = Math.sin(G.time * 4 + x) * 2;
  if (it.type === 'coin') { circle(x, y, 6, '#ffb545'); circle(x, y, 3, '#ffe08a'); return; }
  circle(x, y, 15, 'rgba(255,255,255,.14)');
  ctx.save(); ctx.translate(x, y + bob);
  const box = (c, w, h) => { ctx.fillStyle = c; ctx.fillRect(-w / 2, -h / 2, w, h); };
  if (it.type.startsWith('medkit')) { const s = it.type === 'medkitS' ? 13 : it.type === 'medkit' ? 17 : 21; box('#eee', s, s); box('#d9413b', s * .7, 4); box('#d9413b', 4, s * .7); }
  else if (it.type === 'ammo') { box('#6b6a2d', 18, 14); ctx.fillStyle = '#ffd27a'; for (let i = -5; i <= 5; i += 5) ctx.fillRect(i - 1.5, -4, 3, 8); }
  else if (it.type === 'supply') { box('#9a6b35', 22, 22); ctx.strokeStyle = '#4a3218'; ctx.lineWidth = 2; ctx.strokeRect(-11, -11, 22, 22); ctx.beginPath(); ctx.moveTo(-11, -11); ctx.lineTo(11, 11); ctx.stroke(); }
  else if (it.type === 'armor') { ctx.fillStyle = '#6db3e8'; ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(10, -10); ctx.lineTo(8, 4); ctx.lineTo(0, 12); ctx.lineTo(-8, 4); ctx.fill(); }
  else if (it.type === 'keycard') { box('#4ad9e0', 20, 13); box('#14363a', 12, 3); }
  else if (it.type === 'doc') { box('#f3f0e2', 14, 18); ctx.fillStyle = '#555'; for (let i = -5; i < 7; i += 4) ctx.fillRect(-4, i, 8, 1.5); }
  else if (it.type === 'survivor') { circle(0, 0, 12, '#e7e05a'); circle(0, 0, 6, '#c99574'); label('HELP!', 0, -18); }
  ctx.restore();
}

function drawPlayer() {
  const p = G.p, ch = CHARACTERS[save.char], id = G.weapons[G.cur].id;
  circle(p.x + 3, p.y + 5, p.r + 1, 'rgba(0,0,0,.4)');
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle);
  const len = { pistol: 13, shotgun: 22, rifle: 24, sniper: 31, crossbow: 20 }[id];
  ctx.fillStyle = '#111'; ctx.fillRect(9, -3, len, id === 'shotgun' ? 7 : 5);
  if (id === 'crossbow') { ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(18, 0, 11, -1.2, 1.2); ctx.stroke(); }
  circle(11, -5, 4.5, '#d9a983'); circle(12, 5, 4.5, '#d9a983');
  circle(0, 0, p.r, p.flash > 0 ? '#ff6b64' : ch.color);
  circle(-1, 0, 8, '#4a3426');
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 4, 0, 7); ctx.globalAlpha = .35; ctx.stroke(); ctx.globalAlpha = 1;
  if (p.reloading > 0) { ctx.strokeStyle = '#ffb545'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 7, -1.57, -1.57 + 6.28 * (1 - p.reloading / G.reloadTotal)); ctx.stroke(); }
  if (p.stamina < .99) { ctx.fillStyle = '#000a'; ctx.fillRect(p.x - 16, p.y + 24, 32, 4); ctx.fillStyle = '#6de0e8'; ctx.fillRect(p.x - 16, p.y + 24, 32 * p.stamina, 4); }
}

function drawZombie(z) {
  const d = ZOMBIES[z.type], r = z.r, sway = Math.sin(G.time * (z.type === 'runner' ? 14 : 7) + z.phase);
  circle(z.x + 3, z.y + 5, r, 'rgba(0,0,0,.4)');
  if (z.type === 'toxic') circle(z.x, z.y, r + 7 + sway * 2, 'rgba(155,225,93,.2)');
  ctx.save(); ctx.translate(z.x, z.y); ctx.rotate(z.angle + sway * .08);
  const skin = z.hurt > 0 ? '#fff' : d.color;
  ctx.strokeStyle = skin; ctx.lineCap = 'round'; ctx.lineWidth = r * .36;
  ctx.beginPath(); // arms
  ctx.moveTo(0, -r * .75); ctx.lineTo(r * 1.25 + sway * 3, -r * .55);
  ctx.moveTo(0, r * .75); ctx.lineTo(r * 1.25 - sway * 3, r * .55);
  if (z.type === 'crawler') { ctx.moveTo(-r * .5, -r * .6); ctx.lineTo(-r * 1.8, -r * .5 + sway * 3); ctx.moveTo(-r * .5, r * .6); ctx.lineTo(-r * 1.8, r * .5 - sway * 3); }
  ctx.stroke();
  circle(0, 0, r, skin);
  circle(r * .15, 0, r * .55, 'rgba(0,0,0,.22)');
  circle(r * .55, -r * .28, Math.max(2, r * .13), '#ff4136'); circle(r * .55, r * .28, Math.max(2, r * .13), '#ff4136');
  if (z.type === 'boss') { ctx.fillStyle = '#3b1a30'; for (let a = 1.6; a < 4.8; a += .8) { ctx.beginPath(); ctx.arc(Math.cos(a) * r * .75, Math.sin(a) * r * .75, 8, 0, 7); ctx.fill(); } }
  if (z.type === 'brute') { ctx.fillStyle = '#4a2f27'; ctx.fillRect(-r * .6, -r * .8, r * .5, r * 1.6); }
  ctx.restore();
  if (z.type === 'boss' && z.charge > .6) { ctx.strokeStyle = '#ff4136'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(z.x, z.y, r + 14, 0, 7); ctx.stroke(); }
  if (z.hp < z.max) { const w = r * 2; ctx.fillStyle = '#000b'; ctx.fillRect(z.x - r, z.y - r - 10, w, 4); ctx.fillStyle = '#ff5a52'; ctx.fillRect(z.x - r, z.y - r - 10, w * z.hp / z.max, 4); }
}

function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#05070a'; ctx.fillRect(0, 0, VW, VH);
  if (!G) return;
  const p = G.p, vw = VW / scale, vh = VH / scale, m = 60;
  // follow the player, allowing a margin past the map edge so HUD never hides them
  const cx = G.W + m * 2 <= vw ? (G.W - vw) / 2 : clamp(p.x - vw / 2, -m, G.W + m - vw);
  const cy = G.H + m * 2 <= vh ? (G.H - vh) / 2 : clamp(p.y - vh / 2, -m * 2, G.H + m * 2 - vh);
  G.cam.x = cx; G.cam.y = cy;
  ctx.save();
  ctx.scale(scale, scale);
  ctx.translate(-cx + rand(-G.shake, G.shake), -cy + rand(-G.shake, G.shake));
  drawMap(cx, cy, cx + vw, cy + vh);

  if (G.exit) {
    ctx.fillStyle = G.exitOpen ? 'rgba(120,255,130,.45)' : 'rgba(255,255,255,.08)'; ctx.fillRect(G.exit.x - 30, G.exit.y - 40, 60, 80);
    label(G.exitOpen ? 'EXIT' : 'EXIT (locked)', G.exit.x, G.exit.y - 48, G.exitOpen ? '#9be15d' : '#aaa');
  }
  if (G.zone) {
    const done = G.flags.zone, col = done ? '#9be15d' : '#ffb545';
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.arc(G.zone.x, G.zone.y, 46, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#222'; ctx.fillRect(G.zone.x - 14, G.zone.y - 10, 28, 20); circle(G.zone.x + 6, G.zone.y, 4, col);
    if (G.zoneT > 0 && !done) { ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(G.zone.x, G.zone.y, 38, -1.57, -1.57 + 6.28 * G.zoneT / 3); ctx.stroke(); }
    label(G.zone.label, G.zone.x, G.zone.y - 54, col);
  }
  for (const c of G.clouds) circle(c.x, c.y, c.r, `rgba(140,220,70,${Math.min(.35, c.life * .18)})`);
  for (const it of G.items) drawItem(it);
  for (const it of G.drops) drawItem(it);
  for (const z of G.zombies) drawZombie(z);
  drawPlayer();
  for (const b of G.bullets) {
    ctx.strokeStyle = b.bolt ? '#d8b27a' : '#ffe7a3'; ctx.lineWidth = b.bolt ? 4 : 3;
    ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * .018, b.y - b.vy * .018); ctx.stroke();
  }
  for (const q of G.parts) q.text ? label(q.text, q.x, q.y, q.color) : circle(q.x, q.y, q.r, q.color);
  ctx.restore();

  // night: darkness around the player that lifts toward dawn
  const dawn = G.L.waves.length > 1 ? clamp(G.wave / (G.L.waves.length - 1), 0, 1) : 0;
  const sx = (p.x - cx) * scale, sy = (p.y - cy) * scale, R = Math.max(VW, VH);
  const g = ctx.createRadialGradient(sx, sy, 110 * scale, sx, sy, R * .8);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(${Math.round(70 * dawn)},${Math.round(20 * dawn)},12,${.68 - .25 * dawn})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  if (p.flash > 0 || p.hp < p.max * .25) { ctx.fillStyle = `rgba(200,30,20,${p.flash > 0 ? p.flash : .08 + Math.sin(G.time * 5) * .05})`; ctx.fillRect(0, 0, VW, VH); }

  // arrows to off-screen zombies (red) and the next target (amber)
  const arrow = (t, color) => {
    const x = (t.x - cx) * scale, y = (t.y - cy) * scale;
    if (x > 0 && x < VW && y > 0 && y < VH) return;
    const a = Math.atan2(y - VH / 2, x - VW / 2), k = Math.min((VW / 2 - 22) / Math.abs(Math.cos(a)), (VH / 2 - 90) / Math.abs(Math.sin(a)));
    ctx.save(); ctx.translate(VW / 2 + Math.cos(a) * k, VH / 2 + Math.sin(a) * k); ctx.rotate(a);
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -8); ctx.lineTo(-6, 8); ctx.fill(); ctx.restore();
  };
  for (const z of G.zombies) arrow(z, '#ff5a52');
  const goal = nextGoal(); if (goal) arrow(goal, '#ffb545');
  drawSticks();
}

function nextGoal() {
  const find = t => G.items.find(i => i.type === t);
  if (G.zombies.length > 2) return null;
  if (G.index === 0 && !G.flags.medkit) return find('medkit') || find('medkitS');
  if (G.index === 2) return find('supply');
  if (G.index === 3) { if (!G.flags.keycard) return find('keycard'); if (G.door) return { x: G.door.x, y: G.door.y }; }
  if (G.index === 4 && G.docs < 3) return find('doc');
  if (G.zone && !G.flags.zone) return G.zone;
  if (G.exitOpen) return G.exit;
  return null;
}

/* ================= INPUT ================= */
const $ = id => document.getElementById(id);
const isTouch = matchMedia('(pointer: coarse)').matches;
const keys = new Set();
const sticks = { move: null, aim: null };
const mouse = { x: 0, y: 0, down: false, used: false };
const STICK = 52;

function resetInput() { keys.clear(); sticks.move = sticks.aim = null; mouse.down = false; }
function moveVector() {
  let x = (keys.has('KeyD') || keys.has('ArrowRight')) - (keys.has('KeyA') || keys.has('ArrowLeft'));
  let y = (keys.has('KeyS') || keys.has('ArrowDown')) - (keys.has('KeyW') || keys.has('ArrowUp'));
  const s = sticks.move;
  if (s) { x = (s.x - s.ox) / STICK; y = (s.y - s.oy) / STICK; }
  return { x, y };
}
function aimInput() {
  const s = sticks.aim;
  if (s) {
    const dx = s.x - s.ox, dy = s.y - s.oy, d = Math.hypot(dx, dy);
    return d < 14 ? { auto: true, fire: true } : { angle: Math.atan2(dy, dx), fire: d > 22 };
  }
  if (keys.has('Space')) return { auto: true, fire: true };
  if (mouse.used) {
    const x = mouse.x / scale + G.cam.x, y = mouse.y / scale + G.cam.y;
    return { angle: Math.atan2(y - G.p.y, x - G.p.x), fire: mouse.down };
  }
  return null;
}
function drawSticks() {
  if (!isTouch || state !== 'play') return;
  for (const [key, hint, hx] of [['move', 'MOVE', .18], ['aim', 'AIM · FIRE', .82]]) {
    const s = sticks[key], ox = s ? s.ox : VW * hx, oy = s ? s.oy : VH - 105;
    ctx.globalAlpha = s ? .8 : .35;
    ctx.strokeStyle = key === 'aim' ? '#ff7a70' : '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ox, oy, STICK, 0, 7); ctx.stroke();
    circle(s ? s.x : ox, s ? s.y : oy, 22, key === 'aim' ? '#d9413b' : '#cfd8dd');
    if (!s) label(hint, ox, oy + STICK + 16);
    ctx.globalAlpha = 1;
  }
}

cv.addEventListener('pointerdown', e => {
  if (state !== 'play') return;
  e.preventDefault();
  if (e.pointerType === 'mouse') { if (e.button === 0) { mouse.down = mouse.used = true; mouse.x = e.clientX; mouse.y = e.clientY; } return; }
  const key = e.clientX < VW / 2 ? 'move' : 'aim';
  if (!sticks[key]) sticks[key] = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY };
  try { cv.setPointerCapture(e.pointerId); } catch (err) {}
});
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.used = true; return; }
  for (const s of Object.values(sticks)) if (s && s.id === e.pointerId) {
    let dx = e.clientX - s.ox, dy = e.clientY - s.oy; const d = Math.hypot(dx, dy);
    if (d > STICK) { dx *= STICK / d; dy *= STICK / d; }
    s.x = s.ox + dx; s.y = s.oy + dy;
  }
});
const release = e => {
  if (e.pointerType === 'mouse') mouse.down = false;
  for (const k of ['move', 'aim']) if (sticks[k] && sticks[k].id === e.pointerId) sticks[k] = null;
};
addEventListener('pointerup', release);
addEventListener('pointercancel', release);
addEventListener('contextmenu', e => e.preventDefault());

addEventListener('keydown', e => {
  if (e.code === 'Escape' || e.code === 'KeyP') { if (state === 'play') pause(); else if (state === 'pause') resume(); return; }
  if (state !== 'play') return;
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  keys.add(e.code);
  if (e.code === 'KeyR') startReload();
  if (e.code === 'KeyQ') switchWeapon();
  if (e.code === 'KeyE') useMed();
  if (e.code.startsWith('Digit')) { const n = +e.code.slice(5) - 1; if (n >= 0 && n < G.weapons.length) switchWeapon(n); }
  if (e.code.startsWith('Shift')) G.p.sprint = true;
});
addEventListener('keyup', e => { keys.delete(e.code); if (G && e.code.startsWith('Shift')) G.p.sprint = false; });
addEventListener('blur', resetInput);
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') pause(); });

const tap = (id, fn) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); if (state === 'play') fn(); });
tap('reloadBtn', startReload);
tap('medBtn', useMed);
tap('weaponBtn', () => switchWeapon());
tap('sprintBtn', () => { G.p.sprint = !G.p.sprint; });
$('pauseBtn').addEventListener('click', () => pause());

/* ================= HUD ================= */
let bannerT;
function banner(text) {
  const b = $('banner'); b.textContent = text; b.classList.add('show');
  clearTimeout(bannerT); bannerT = setTimeout(() => b.classList.remove('show'), 2200);
}
const hudCache = {};
function setHtml(id, html) { if (hudCache[id] !== html) { $(id).innerHTML = html; hudCache[id] = html; } }
function updateHud() {
  const p = G.p, { w, s } = curWeapon();
  $('hpFill').style.width = `${p.hp / p.max * 100}%`;
  $('armorFill').style.width = `${p.armor}%`;
  setHtml('hpText', `${Math.ceil(p.hp)} / ${p.max}`);
  setHtml('coinText', `● ${G.coins}`);
  setHtml('waveText', `Wave ${Math.max(1, G.wave + 1)}/${G.L.waves.length}`);
  setHtml('weaponName', s.name);
  setHtml('ammoText', p.reloading > 0 ? 'Reloading…' : `${w.ammo} / ${w.reserve}`);
  setHtml('medCount', String(G.meds.length));
  setHtml('objectives', objectiveList().map(o => `<li class="${o.done ? 'done' : ''}">${o.label}</li>`).join(''));
  $('sprintBtn').style.borderColor = p.sprint ? '#6de0e8' : '';
}

/* ================= MENUS ================= */
function show(html, clear) {
  const s = $('screen');
  s.innerHTML = `<div class="card">${html}</div>`;
  s.classList.remove('hidden'); s.classList.toggle('clear', !!clear); s.scrollTop = 0;
}
// Buttons declare data-do="action" and optional data-arg.
$('screen').addEventListener('click', e => {
  const b = e.target.closest('[data-do]');
  if (!b || b.disabled) return;
  tone(440, .04, 'triangle', .04);
  ACTIONS[b.dataset.do](b.dataset.arg);
});
const btn = (label, action, arg = '', cls = '') => `<button class="btn ${cls}" data-do="${action}" data-arg="${arg}">${label}</button>`;
const bankLine = () => `<p class="sub">Coins: <span class="coins">● ${save.coins}</span></p>`;

let shopTab = 'pistol';
const ACTIONS = {
  menu() {
    state = 'menu'; G = null;
    $('hud').classList.add('hidden');
    show(`<h1>Zombie Survival<em>Last Night</em></h1>
      <p class="tag">Survive the waves. Collect resources. Fight until dawn.</p>
      ${btn(save.unlocked > 1 ? 'Continue' : 'Play', 'brief', Math.min(save.unlocked, LEVELS.length) - 1, 'primary')}
      ${btn('Select level', 'levels')}
      <div class="row">${btn('Survivors', 'chars')}${btn('Weapons', 'shop')}</div>
      <div class="row">${btn('How to play', 'help')}${btn('Settings', 'settings')}</div>`, true);
  },
  levels() {
    show(`<h2>Select level</h2>${LEVELS.map((L, i) => `<button class="item" data-do="brief" data-arg="${i}" ${i >= save.unlocked ? 'disabled' : ''}>
      <span class="grow"><b>${i + 1}. ${L.name}</b><small>${L.waves.reduce((n, w) => n + Object.values(w).reduce((a, b) => a + b, 0), 0)} zombies · ${L.diff}</small></span>
      <span>${i >= save.unlocked ? '🔒' : '▶'}</span></button>`).join('')}${btn('Back', 'menu')}`);
  },
  brief(i) {
    i = +i; const L = LEVELS[i];
    state = 'menu';
    $('hud').classList.add('hidden');
    const fresh = Object.values(WEAPONS).find(w => w.level === i + 1 && i > 0);
    show(`<h2>Level ${i + 1}: ${L.name}</h2>
      ${i === 0 ? '<p class="sub">The year is 2042. A virus called VX-09 has escaped a secret laboratory and the city has fallen.</p>' : ''}
      <p>${L.story}</p>
      ${i === 0 ? `<p class="quote">"${L.radio}"</p>` : ''}
      ${fresh ? `<p class="quote">New weapon: ${fresh.name}</p>` : ''}
      <p class="sub">Survivor: ${CHARACTERS[save.char].name} · ${L.diff}</p>
      ${btn('Start mission', 'start', i, 'primary')}
      <div class="row">${btn('Survivors', 'chars')}${btn('Weapons', 'shop')}</div>
      ${btn('Main menu', 'menu')}`);
  },
  start(i) { startLevel(+i); },
  chars() {
    show(`<h2>Survivors</h2>${bankLine()}${Object.entries(CHARACTERS).map(([id, c]) => {
      const own = save.chars.includes(id);
      return `<button class="item ${save.char === id ? 'sel' : ''}" data-do="pickChar" data-arg="${id}" ${!own && save.coins < c.cost ? 'disabled' : ''}>
        <span style="width:26px;height:26px;border-radius:50%;background:${c.color}"></span>
        <span class="grow"><b>${c.name}</b><small>${c.note}</small></span>
        <span class="coins">${save.char === id ? 'Selected' : own ? 'Select' : '● ' + c.cost}</span></button>`;
    }).join('')}${btn('Back', 'menu')}`);
  },
  pickChar(id) {
    if (!save.chars.includes(id)) { save.coins -= CHARACTERS[id].cost; save.chars.push(id); }
    save.char = id; persist(); ACTIONS.chars();
  },
  shop() {
    const w = WEAPONS[shopTab], l = save.upgrades[shopTab] || 0, s = weaponStats(shopTab);
    const locked = w.level > save.unlocked;
    const cost = l < 3 ? Math.round(UPGRADE_COSTS[l] * w.cost) : 0;
    show(`<h2>Weapons</h2>${bankLine()}
      <div class="tabs">${Object.entries(WEAPONS).map(([id, x]) => `<button class="${id === shopTab ? 'sel' : ''}" data-do="tab" data-arg="${id}">${x.name}</button>`).join('')}</div>
      <div class="item"><span class="grow"><b>${w.name} <span class="pips">${'●'.repeat(l)}${'○'.repeat(3 - l)}</span></b>
        <small>Damage ${Math.round(s.dmg * s.pellets)} · Magazine ${s.mag}</small>
        <small>Reload ${s.reload.toFixed(1)}s · ${(1 / s.interval).toFixed(1)} shots/s · Spread ${(s.spread * 57.3).toFixed(1)}°</small>
        ${locked ? `<small>Unlocks at level ${w.level}</small>` : ''}</span></div>
      <p class="sub" style="margin-top:8px">Each upgrade level improves damage, magazine size, reload speed, accuracy and firing rate.</p>
      <button class="btn primary" data-do="upgrade" ${locked || l >= 3 || save.coins < cost ? 'disabled' : ''}>${locked ? 'Locked' : l >= 3 ? 'Fully upgraded' : `Upgrade to level ${l + 1} · ● ${cost}`}</button>
      ${btn('Back', 'menu')}`);
  },
  tab(id) { shopTab = id; ACTIONS.shop(); },
  upgrade() {
    const l = save.upgrades[shopTab] || 0, cost = Math.round(UPGRADE_COSTS[l] * WEAPONS[shopTab].cost);
    if (l < 3 && save.coins >= cost) { save.coins -= cost; save.upgrades[shopTab] = l + 1; persist(); sfx.pick(); }
    ACTIONS.shop();
  },
  help() {
    show(`<h2>How to play</h2>
      <p><b>Phone</b></p><ul class="plain"><li>Drag on the left half to move.</li><li>Drag on the right half to aim and fire.</li><li>Hold the right side without dragging to auto-aim at the nearest zombie.</li><li>Use the round buttons for medkit, reload and sprint. Tap the weapon name to switch.</li></ul>
      <p><b>Computer</b></p><ul class="plain"><li>WASD or arrows: move. Mouse: aim and fire. Space: auto-fire.</li><li>R reload · E medkit · Q or 1–5 switch · Shift sprint · Esc pause.</li></ul>
      <p><b>Tips</b></p><ul class="plain"><li>Shots through the centre of a zombie are headshots (+50% damage).</li><li>Armour absorbs part of each hit.</li><li>Red arrows point to zombies. Amber points to your next target.</li></ul>
      ${btn('Back', 'menu')}`);
  },
  settings() {
    show(`<h2>Settings</h2>
      ${btn('Sound: ' + (save.sound ? 'On' : 'Off'), 'toggle', 'sound')}
      ${btn('Aim assist: ' + (save.aim ? 'On' : 'Off'), 'toggle', 'aim')}
      ${btn('Reset all progress', 'confirmReset')}
      ${btn('Back', 'menu')}`);
  },
  toggle(k) { save[k] = !save[k]; persist(); ACTIONS.settings(); },
  confirmReset() { show(`<h2>Reset progress?</h2><p>Coins, unlocks and upgrades will be erased.</p>${btn('Yes, erase', 'reset', '', 'primary')}${btn('Keep my progress', 'settings')}`); },
  reset() { Object.assign(save, { coins: 0, unlocked: 1, chars: ['alex'], char: 'alex', upgrades: {}, endings: [] }); persist(); ACTIONS.menu(); },
  resume() { resume(); },
  quit() { bankCoins(); ACTIONS.menu(); },
  ending(which) {
    if (!save.endings.includes(which)) save.endings.push(which);
    persist();
    show(`<h2>${which === 'A' ? 'Ending A: Escape' : 'Ending B: The Truth'}</h2>
      <p>${which === 'A'
        ? 'You wipe the servers and set the laboratory alight. As the sun rises, the last helicopter lifts your team clear of the city. No one will ever weaponise VX-09 from those files again. No one will ever answer for it either.'
        : 'You hold the uplink open while the evidence streams out: orders, signatures, dates. By sunrise the whole world knows VX-09 was released on purpose. The rescue team waits longer than they should, and you make it aboard.'}</p>
      <p class="quote">You survived the last night.</p>
      <p class="sub">Endings found: ${save.endings.length} of 2. Replay level 5 to see the other.</p>
      ${btn('Main menu', 'menu', '', 'primary')}`, true);
  },
};

function pause() {
  if (state !== 'play') return;
  state = 'pause'; resetInput();
  show(`<h2>Paused</h2><ul class="plain">${objectiveList().map(o => `<li>${o.done ? '✔ ' : ''}${o.label}</li>`).join('')}</ul>
    ${btn('Resume', 'resume', '', 'primary')}${btn('Restart level', 'start', G.index)}${btn('Quit to menu', 'quit')}`);
}
function resume() { if (state !== 'pause') return; state = 'play'; $('screen').classList.add('hidden'); }

function bankCoins() { if (G && !G.banked) { save.coins += G.coins; G.banked = true; persist(); } }

function gameOver() {
  state = 'over'; bankCoins(); resetInput();
  const i = G.index;
  setTimeout(() => {
    $('hud').classList.add('hidden');
    show(`<h2>You did not see dawn</h2>
      <p>You defeated ${G.kills} of ${G.total} zombies and kept <span class="coins">● ${G.coins}</span>.</p>
      ${btn('Try again', 'start', i, 'primary')}
      <div class="row">${btn('Survivors', 'chars')}${btn('Weapons', 'shop')}</div>
      ${btn('Main menu', 'menu')}`, true);
  }, 700);
}

function levelComplete() {
  state = 'won'; resetInput();
  const i = G.index, bonus = 50 * (i + 1);
  G.coins += bonus; bankCoins(); sfx.win();
  save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, i + 2)); persist();
  $('hud').classList.add('hidden');
  if (i === LEVELS.length - 1) {
    return show(`<h2>The truth about VX-09</h2>
      <p>The Mutant is dead and the research is in your hands. The files are clear: <b>the virus was released deliberately.</b></p>
      <p class="sub" style="margin-top:8px">Dawn is minutes away. What do you do?</p>
      ${btn('Escape: destroy the data and leave with your team', 'ending', 'A')}
      ${btn('The truth: send the evidence to the world', 'ending', 'B')}`, true);
  }
  show(`<h2>Mission complete</h2>
    <p>${G.kills} zombies defeated. <span class="coins">● ${G.coins}</span> earned, including a ● ${bonus} clear bonus.</p>
    <p class="quote">${G.L.radio}</p>
    ${btn('Next level', 'brief', i + 1, 'primary')}
    <div class="row">${btn('Survivors', 'chars')}${btn('Weapons', 'shop')}</div>
    ${btn('Main menu', 'menu')}`, true);
}

/* ================= LOOP ================= */
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (state === 'play') update(dt);
  draw();
  requestAnimationFrame(frame);
}
ACTIONS.menu();
requestAnimationFrame(frame);
