// 格鬥關卡（Canvas 2D）。邏輯座標固定 450×800，地面在高度 80%。
(() => {
'use strict';
const A = window.ASSET_MANIFEST;
const F = A.fight;
const $ = (s) => document.querySelector(s);
const W = 450, H = 800, GROUND = H * 0.8;
const FONT = "'Noto Sans TC','Microsoft JhengHei',sans-serif";

const TYPES = {
  grunt: { hp: 30, speed: 72, range: 62, dmg: 6, windup: 0.4, attack: 'punch', height: 0.18 },
  baton: { hp: 40, speed: 66, range: 94, dmg: 9, windup: 0.5, attack: 'swing', height: 0.18 },
  brute: { hp: 80, speed: 44, range: 230, dmg: 12, windup: 0.6, attack: 'charge', height: 0.25 },
  yigen: { hp: 200, speed: 100, range: 86, dmg: 12, windup: 0.5, attack: 'spinkick', height: 0.2 },
};
const STAGES = {
  1: { bg: 'stage1', waves: [['grunt', 'grunt', 'grunt'], ['grunt', 'grunt', 'grunt', 'grunt'], ['grunt', 'grunt', 'brute', 'grunt', 'grunt']] },
  2: { bg: 'stage2', boss: true, waves: [['grunt', 'grunt', 'baton', 'grunt'], ['grunt', 'baton', 'grunt', 'brute', 'grunt'], ['grunt', 'grunt', 'grunt', 'brute', 'grunt', 'grunt']] },
};

let cv, ctx;
let G = null;                 // 目前的戰鬥
let raf = 0;
const held = { left: false, right: false };
const imgs = () => window.App.images;
const img = (p) => imgs().get(p);
const sfx = (n) => window.GameAudio.sfx(n);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easy = () => window.App.settings.easy;

// 依待機／走路圖的高度決定縮放，其他姿勢用同一比例（不拉變形）
function scaleOf(kind) {
  const h = kind === 'yurou' ? 0.18 : TYPES[kind].height;
  const ref = img(F[kind].idle || F[kind].walk);
  return (H * h) / ref.naturalHeight;
}

// ── 開始／結束 ──
function start(n, preBoss = []) {
  stop(null);
  if (window.App.autofight) {
    window.App.show('fight');
    return new Promise((res) => setTimeout(() => res({ score: 2 }), 300));
  }
  return new Promise((resolve) => {
    G = { n, preBoss, resolve, retried: false };
    window.App.show('fight');
    resize();
    reset();
    let last = performance.now();
    const loop = (now) => {
      if (!G) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!G.paused && !window.App.isPaused()) update(dt);
      if (G) { draw(); raf = requestAnimationFrame(loop); }
    };
    raf = requestAnimationFrame(loop);
  });
}

function stop(result = null) {
  cancelAnimationFrame(raf);
  const g = G;
  G = null;
  held.left = held.right = false;
  $('#fight-overlay').className = '';
  $('#fight-talk').className = '';
  if (g) g.resolve(result);
}

function reset() {
  const st = STAGES[G.n];
  Object.assign(G, {
    t: 0, mode: 'play', buffer: null, paused: false, bg: st.bg, waves: st.waves, wave: 0, queue: [], spawnT: 0, gap: 1.2, side: 0,
    enemies: [], items: [], knives: [], fx: [], texts: [], hitstop: 0, shake: 0, flash: 0, banner: null, ult: null, boss: null, endT: 0, ultCount: 0,
    hint: G.n === 1 ? 5 : 0,
    p: { x: W / 2, z: 0, vz: 0, face: 1, hp: 100, rage: 0, state: 'idle', st: 0, inv: 0, cd: { kick: 0, sweep: 0 }, hit: false, walk: 0 },
  });
  $('#fight-overlay').className = '';
  $('#fight-talk').className = '';
  window.GameAudio.play('fight_theme');
  nextWave();
}

function nextWave() {
  G.wave++;
  G.queue = G.waves[G.wave - 1].slice();
  G.spawnT = 0.5;
  G.banner = { text: `WAVE ${G.wave}/${G.waves.length}`, t: 1.6 };
  sfx('wave');
}

function makeEnemy(kind, side) {
  const t = TYPES[kind];
  return { kind, x: side < 0 ? -50 : W + 50, z: 0, face: -side, hp: t.hp, max: t.hp, state: 'walk', st: 0, cd: rand(0.5, 1.4), flash: 0, entered: false, walk: rand(0, 6), alpha: 1, offset: rand(-14, 14), speed: t.speed * rand(0.9, 1.1) };
}

// ── 玩家動作 ──
// 出招的時間（秒）。命中點之後就能接下一招、跳開或移動
const MOVE = { kick: { hit: 0.04, end: 0.2 } };
const BUFFER = 0.25;   // 按早了先記著，能出手時立刻出

function act(key) {
  if (!G || G.paused || window.App.isPaused() || G.mode !== 'play' || G.ult) return;
  if (!tryAct(key)) G.buffer = { key, t: BUFFER };
}

function tryAct(key) {
  const p = G.p;
  const move = MOVE[p.state];
  const locked = (move && !p.hit) || p.state === 'hurt';
  if (key === 'ult') {
    if (p.rage < 100) return true;           // 沒集滿就不用記
    if (p.z > 0) return false;
    startUlt();
    return !!G.ult;
  }
  if (locked) return false;
  if (key === 'jump') {
    if (p.z > 0) return false;
    p.vz = 660; p.z = 1; p.state = 'jump'; p.hit = false;
  } else if (key === 'kick') {
    if (p.cd.kick > 0) return false;
    p.cd.kick = p.z > 0 ? 0.35 : 0.26; p.hit = false; p.st = 0;
    p.state = p.z > 0 ? 'jumpkick' : 'kick';
    sfx('whiff');
  }
  return true;
}

const targets = () => G.enemies.filter((e) => e.state !== 'ko' && e.state !== 'flip' && e.x > -5 && e.x < W + 5);
function inFront(range) {
  const p = G.p;
  return targets().filter((e) => { const d = (e.x - p.x) * p.face; return d > -20 && d < range; })
    .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
}

function hitEnemy(e, dmg, type) {
  const p = G.p;
  if (e.kind === 'yigen' && (type === 'kick' || type === 'jumpkick') && Math.random() < 0.3 && e.state !== 'stun') {
    // 後空翻閃開
    e.state = 'flip'; e.st = 0;
    const away = e.x < W / 2 ? 1 : -1;
    e.from = e.x; e.to = clamp(e.x + away * 190, 50, W - 50);
    addText('閃！', e.x, GROUND - 180, '#cfe6ff');
    return;
  }
  e.hp -= dmg;
  e.flash = 0.12;
  addText(String(dmg), e.x + rand(-10, 10), GROUND - e.z - H * TYPES[e.kind].height - 6, '#FFE08A');
  burst(e.x - p.face * 14, GROUND - e.z - 70, '#fff', 7);
  G.hitstop = e.hp <= 0 ? 0.05 : 0.03;
  sfx('hit');
  p.rage = Math.min(100, p.rage + 10 * (easy() ? 2 : 1));
  if (e.hp <= 0) return kill(e);
  if (e.kind === 'yigen') {
    if (!['windupSpin', 'spin'].includes(e.state)) { e.state = 'hurt'; e.st = 0; e.hurtFor = 0.2; e.x = clamp(e.x + p.face * 12, 40, W - 40); }
    return;
  }
  e.push = p.face * (e.kind === 'brute' ? 90 : 240);   // 約滑出 8／22 px
  if (type === 'sweep' && e.kind !== 'brute') { e.state = 'down'; e.st = 0; }
  else if (e.kind === 'brute') {
    if (!['windup', 'charge'].includes(e.state)) { e.state = 'hurt'; e.st = 0; e.hurtFor = type === 'sweep' ? 0.5 : 0.18; }
  } else { e.state = 'hurt'; e.st = 0; e.hurtFor = 0.32; }
}

function kill(e) {
  e.hp = 0; e.state = 'ko'; e.st = 0; e.z = 0;
  sfx('ko');
  if (e.kind === 'brute') G.items.push({ x: clamp(e.x, 40, W - 40), t: 0 });
}

function hurtPlayer(dmg) {
  const p = G.p;
  if (p.inv > 0 || G.ult || G.mode !== 'play') return;
  if (easy()) dmg = Math.ceil(dmg / 2);
  p.hp = Math.max(0, p.hp - dmg);
  p.rage = Math.min(100, p.rage + 5 * (easy() ? 2 : 1));
  p.inv = 0.6; p.state = 'hurt'; p.st = 0; p.vz = Math.min(p.vz, 0);
  G.hitstop = 0.03; G.shake = 0.15;
  addText(String(dmg), p.x, GROUND - 160, '#ff8a9a');
  sfx('hurt');
  if (p.hp <= 0) { G.mode = 'dead'; G.endT = 0; p.state = 'ko'; p.z = 0; }
}

// ── 大招：過肩摔 ──
function startUlt() {
  const p = G.p;
  if (p.rage < 100 || p.z > 0) return;
  const list = targets();
  if (!list.length) return;
  const front = inFront(W);
  const e = front[0] || list.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
  p.face = e.x >= p.x ? 1 : -1;
  p.x = clamp(e.x - p.face * 46, 40, W - 40);
  p.rage = 0; p.state = 'throw'; p.st = 0;
  const finisher = e.kind === 'yigen' && e.hp <= 60;
  G.ult = { t: 0, e, x0: e.x, hold: finisher ? 1.2 : 0.8, size: finisher ? 1.3 : 1, slammed: false };
  G.ultCount++;
  e.state = 'grabbed'; e.st = 0;
  sfx('ult');
}

function updateUlt(dt) {
  const u = G.ult, p = G.p, e = u.e;
  u.t += dt;
  const slamAt = u.hold + 0.25;
  if (u.t >= slamAt && !u.slammed) {
    const k = Math.min(1, (u.t - slamAt) / 0.35);
    const to = clamp(p.x - p.face * 105, 36, W - 36);
    e.x = u.x0 + (to - u.x0) * k;
    e.z = Math.sin(Math.PI * k) * 190;
    e.spin = -p.face * k * Math.PI;
    if (k >= 1) {
      u.slammed = true; u.landT = u.t;
      e.z = 0; e.spin = 0;
      G.shake = 0.3; sfx('slam');
      for (let i = 0; i < 26; i++) G.fx.push({ x: e.x + rand(-40, 40), y: GROUND - rand(0, 12), vx: rand(-130, 130), vy: rand(-90, -10), r: rand(5, 13), t: 0, life: rand(0.35, 0.7), c: '#c9b8a6' });
      e.hp -= 60; e.flash = 0.2;
      addText('60', e.x, GROUND - 150, '#FFE08A', 34);
      if (e.hp <= 0) kill(e); else { e.state = 'down'; e.st = 0; }
      for (const o of targets()) if (o !== e) { o.state = 'stun'; o.st = 0; o.z = 0; }
    }
  }
  if (u.slammed && u.t - u.landT > 0.35) { G.ult = null; p.state = 'idle'; p.inv = 0.4; }
}

// ── 敵人 AI ──
function updateEnemy(e, dt) {
  const p = G.p, t = TYPES[e.kind];
  e.st += dt;
  e.flash = Math.max(0, e.flash - dt);
  if (e.state === 'ko') { if (e.st > 0.5) e.alpha = Math.max(0, 1 - (e.st - 0.5) / 0.6); return; }
  if (e.state === 'grabbed') { e.push = 0; return; }
  if (e.push) {
    e.x += e.push * dt;
    e.push *= Math.exp(-dt * 11);
    if (Math.abs(e.push) < 8) e.push = 0;
  }
  if (e.x > 30 && e.x < W - 30) e.entered = true;
  const dx = p.x - e.x, dist = Math.abs(dx);
  const haste = e.kind === 'yigen' && e.enraged ? 1.2 : 1;
  if (e.state === 'down') { if (e.st > 1) { e.state = 'walk'; e.st = 0; } return; }
  if (e.state === 'stun') { if (e.st > 1) { e.state = 'walk'; e.st = 0; } return; }
  if (e.state === 'hurt') { if (e.st > (e.hurtFor || 0.3)) { e.state = 'walk'; e.st = 0; } return; }
  if (e.kind === 'yigen') return updateBoss(e, dt, dx, dist, haste);

  e.cd -= dt;
  if (e.state === 'windup') {
    if (e.st >= t.windup) {
      e.state = e.kind === 'brute' ? 'charge' : 'attack'; e.st = 0; e.done = false;
      if (e.kind === 'brute') sfx('sweep'); else sfx('whiff');
    }
  } else if (e.state === 'attack') {
    if (!e.done && e.st > 0.08) { e.done = true; if (dx * e.face > -10 && dist < t.range + 14 && p.z < 70) hurtPlayer(t.dmg); }
    if (e.st > 0.35) { e.state = 'walk'; e.st = 0; e.cd = rand(1.2, 2.2); }
  } else if (e.state === 'charge') {
    e.x += e.face * 340 * dt;
    if (!e.done && Math.abs(p.x - e.x) < 46 && p.z < 55) { e.done = true; hurtPlayer(t.dmg); }
    if (e.st > 0.85 || (e.entered && (e.x < 34 || e.x > W - 34))) { e.state = 'walk'; e.st = 0; e.cd = rand(2.4, 3.4); }
  } else {
    e.face = dx >= 0 ? 1 : -1;
    const want = t.range * (e.kind === 'brute' ? 1 : 0.85) + Math.abs(e.offset);
    if (dist > want || !e.entered) { e.x += e.face * e.speed * dt; e.walk += dt; }
    else if (e.cd <= 0) { e.state = 'windup'; e.st = 0; }
    // 輕微散開，避免敵人完全重疊
    for (const o of G.enemies) if (o !== e && o.state !== 'ko' && Math.abs(o.x - e.x) < 34) e.x += (e.x >= o.x ? 1 : -1) * 26 * dt;
  }
  if (e.entered) e.x = clamp(e.x, 30, W - 30);
}

function updateBoss(e, dt, dx, dist, haste) {
  const p = G.p;
  e.cd -= dt * haste;
  e.tauntT = (e.tauntT ?? 4) - dt;
  if (e.tauntT <= 0) {
    e.bubble = { text: ['太慢了～', '這就是重案組？', '妳女朋友在看喔。'][Math.floor(Math.random() * 3)], t: 2 };
    e.tauntT = rand(6, 9);
  }
  if (e.state === 'flip') {
    const k = Math.min(1, e.st / 0.45);
    e.x = e.from + (e.to - e.from) * k;
    e.z = Math.sin(Math.PI * k) * 110;
    if (k >= 1) { e.state = 'walk'; e.st = 0; e.z = 0; }
    return;
  }
  if (e.state === 'windupSpin') {
    if (e.st >= 0.5 / haste) { e.state = 'spin'; e.st = 0; e.done = false; sfx('sweep'); }
  } else if (e.state === 'spin') {
    if (!e.done && e.st > 0.08) { e.done = true; if (dist < 105 && p.z < 70) hurtPlayer(12); }
    if (e.st > 0.4) { e.state = 'walk'; e.st = 0; e.cd = rand(1.3, 2); }
  } else if (e.state === 'windupKnife') {
    if (e.st >= 0.4 / haste) {
      e.state = 'knife'; e.st = 0; sfx('knife');
      G.knives.push({ x: e.x + e.face * 40, y: GROUND - 62, vx: e.face * 340 * haste });
    }
  } else if (e.state === 'knife') {
    if (e.st > 0.4) { e.state = 'walk'; e.st = 0; e.cd = rand(1.2, 1.9); }
  } else {
    e.face = dx >= 0 ? 1 : -1;
    if (e.cd <= 0 && e.entered) {
      if (dist < 110) { e.state = 'windupSpin'; e.st = 0; return; }
      if (dist > 160 && Math.random() < 0.65) { e.state = 'windupKnife'; e.st = 0; return; }
    }
    if (dist > 80) { e.x += e.face * e.speed * haste * dt; e.walk += dt; }
  }
  if (e.entered) e.x = clamp(e.x, 36, W - 36);
}

// ── 頭目登場 ──
function startBossIntro() {
  G.mode = 'intro';
  G.flash = 1;
  G.bg = 'boss';
  G.enemies = []; G.items = []; G.knives = []; G.fx = [];
  const b = makeEnemy('yigen', 1);
  b.x = W - 90; b.face = -1; b.state = 'walk'; b.entered = true; b.cd = 1.5;
  G.enemies.push(b); G.boss = b;
  G.p.x = 100; G.p.face = 1; G.p.state = 'idle'; G.p.z = 0; G.p.hp = Math.min(100, G.p.hp + 25);
  held.left = held.right = false;
  G.talk = { list: G.preBoss.slice(), i: -1, ready: 0.8 };
  window.GameAudio.fadeOut(1);
}
function nextTalk() {
  if (!G || G.mode !== 'intro' || G.talk.ready > 0 || window.App.isPaused() || G.paused) return;
  const k = G.talk;
  k.i++; k.ready = 0.25;
  const l = k.list[k.i];
  const box = $('#fight-talk');
  if (!l) {
    box.className = '';
    G.mode = 'play';
    G.banner = { text: 'BOSS　怡亘', t: 1.5 };
    window.GameAudio.play('boss_theme');
    sfx('card');
    return;
  }
  box.querySelector('.talk-name').textContent = l.who;
  box.querySelector('.talk-text').textContent = l.text;
  box.className = 'on';
  sfx('next');
}

// ── 每幀更新 ──
function update(dt) {
  const p = G.p;
  G.flash = Math.max(0, G.flash - dt * 1.8);
  G.shake = Math.max(0, G.shake - dt);
  if (G.banner && (G.banner.t -= dt) <= 0) G.banner = null;
  if (G.hitstop > 0) { G.hitstop -= dt; return; }
  const slow = G.ult && !G.ult.slammed ? 0.3 : G.mode === 'dead' ? 0.35 : 1;
  const wdt = dt * slow;
  G.t += wdt;
  updateParticles(wdt);

  if (G.mode === 'intro') {
    if (G.talk.ready > 0) G.talk.ready -= dt;
    else if (G.talk.i < 0) nextTalk();
    return;
  }
  if (G.mode === 'dead') {
    G.endT += dt;
    if (G.endT > 1.4 && !$('#fight-overlay').classList.contains('on')) showRetry();
    return;
  }
  if (G.mode === 'win') {
    G.endT += dt;
    for (const e of G.enemies) updateEnemy(e, dt);
    if (G.endT > 1.2 && !$('#fight-overlay').classList.contains('on')) showClear();
    return;
  }

  if (G.hint > 0) G.hint -= dt;
  p.inv = Math.max(0, p.inv - wdt);
  p.cd.kick = Math.max(0, p.cd.kick - dt);
  p.cd.sweep = Math.max(0, p.cd.sweep - dt);

  if (G.buffer) {
    G.buffer.t -= dt;
    if (G.buffer.t <= 0 || (!G.ult && tryAct(G.buffer.key))) G.buffer = null;
  }
  if (G.ult) updateUlt(dt);
  else {
    p.st += dt;
    const dir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    const move = MOVE[p.state];
    if (p.state !== 'hurt') {
      // 揮招還沒打到之前只能慢慢挪、不能轉身，打到之後就自由了
      const free = !move || p.hit;
      if (dir) {
        if (free) p.face = dir;
        p.x += dir * 225 * (free ? 1 : 0.45) * dt; p.walk += dt;
        if (move && p.hit && p.z === 0 && p.st > 0.1) p.state = 'walk';
      }
      if (p.z === 0 && !MOVE[p.state] && p.state !== 'jumpkick') p.state = dir ? 'walk' : 'idle';
    }
    if (p.z > 0 || p.vz > 0) {
      p.z += p.vz * dt; p.vz -= 1800 * dt;
      if (p.z <= 0) { p.z = 0; p.vz = 0; if (p.state !== 'hurt') p.state = 'idle'; }
    }
    if (p.state === 'kick') {
      if (!p.hit && p.st > MOVE.kick.hit) { p.hit = true; const e = inFront(100)[0]; if (e) hitEnemy(e, 10, 'kick'); }
      if (p.st > MOVE.kick.end) p.state = 'idle';
    } else if (p.state === 'jumpkick') {
      if (!p.hit) { const e = inFront(90)[0]; if (e) { p.hit = true; hitEnemy(e, 12, 'jumpkick'); } }
    } else if (p.state === 'hurt' && p.st > 0.14) p.state = p.z > 0 ? 'jump' : 'idle';
    p.x = clamp(p.x, 30, W - 30);
  }

  // 進場
  if (G.queue.length) {
    G.spawnT -= wdt;
    if (G.spawnT <= 0 && G.enemies.filter((e) => e.state !== 'ko').length < 4) {
      G.side = G.side === -1 ? 1 : -1;
      G.enemies.push(makeEnemy(G.queue.shift(), G.side));
      G.spawnT = 0.9;
    }
  }
  for (const e of G.enemies) {
    if (e.bubble && (e.bubble.t -= wdt) <= 0) e.bubble = null;
    if (!G.ult || e !== G.ult.e || G.ult.slammed) updateEnemy(e, wdt);
  }
  G.enemies = G.enemies.filter((e) => e.alpha > 0);

  const b = G.boss;
  if (b && !b.enraged && b.hp > 0 && b.hp < 100) {
    b.enraged = true;
    b.bubble = { text: '有點意思。', t: 2.4 };
    b.tauntT = 7;
    G.enemies.push(makeEnemy('grunt', -1), makeEnemy('grunt', 1));
  }

  for (const k of G.knives) {
    k.x += k.vx * wdt;
    if (!k.done && Math.abs(k.x - p.x) < 24 && p.z < 52) { k.done = true; hurtPlayer(8); }
  }
  G.knives = G.knives.filter((k) => !k.done && k.x > -60 && k.x < W + 60);
  for (const it of G.items) {
    it.t += wdt;
    if (it.t > 0.4 && Math.abs(it.x - p.x) < 36 && p.z < 60 && p.hp < 100) {
      it.done = true; p.hp = Math.min(100, p.hp + 25); addText('+25', p.x, GROUND - 170, '#9dff9d', 28); sfx('pickup');
    }
  }
  G.items = G.items.filter((i) => !i.done);

  // 波次與勝負
  if (b) {
    if (b.hp <= 0 && !G.ult) { for (const e of targets()) kill(e); G.knives = []; win(); }
  } else if (!G.queue.length && !G.enemies.some((e) => e.state !== 'ko') && !G.ult) {
    if (G.wave < G.waves.length) {
      G.gap -= wdt;
      if (G.gap <= 0) { G.gap = 1.5; nextWave(); }
    } else if (STAGES[G.n].boss) {
      G.gap -= wdt;
      if (G.gap <= 0) startBossIntro();
    } else if (!G.items.length || (G.gap -= wdt) < -2.5) win();
  }
}

function win() {
  G.mode = 'win'; G.endT = 0;
  G.p.state = 'idle'; G.p.z = 0;
  held.left = held.right = false;
  sfx('clear');
}

function updateParticles(dt) {
  for (const f of G.fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; }
  G.fx = G.fx.filter((f) => f.t < f.life);
  for (const t of G.texts) { t.t += dt; t.y -= 46 * dt; }
  G.texts = G.texts.filter((t) => t.t < 0.8);
}
function addText(text, x, y, color, size = 24) { G.texts.push({ text, x, y, color, size, t: 0 }); }
function burst(x, y, c, n) {
  for (let i = 0; i < n; i++) G.fx.push({ x, y, vx: rand(-220, 220), vy: rand(-220, 220), r: rand(2, 5), t: 0, life: 0.22, c });
}

// ── 結算 ──
function showRetry() {
  const o = $('#fight-overlay');
  o.innerHTML = '<h3>倒下了…</h3><p>玲玲還在等妳！</p><button class="btn primary" id="f-retry">再來一次！</button>';
  o.className = 'on';
  o.onclick = null;
  $('#f-retry').onclick = () => { sfx('press'); G.retried = true; reset(); };
}
function showClear() {
  const hp = Math.round(G.p.hp);
  const score = G.retried ? 1 : hp >= 50 ? 2 : 1;
  const o = $('#fight-overlay');
  o.innerHTML = `<h3>CLEAR!</h3><p>剩餘血量 ${hp}%<br>玲玲好感度 +${score}</p><p style="opacity:.8;font-size:16px">點一下回到劇情</p>`;
  o.className = 'on';
  const shown = performance.now();
  o.onclick = () => { if (performance.now() - shown > 700) stop({ score }); };
}

// ── 繪圖 ──
function resize() {
  const r = cv.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.max(1, Math.round((r.width || W) * dpr));
  cv.height = Math.max(1, Math.round((r.height || H) * dpr));
  // 瀏海高度（從右上角按鈕的位置反推），血條要往下讓開
  safeTop = Math.max(0, (parseFloat(getComputedStyle($('.fight-top')).top) || 10) - 10) * dpr;
}
let safeTop = 0;

// 腳底中心對齊 (x, footY)
function sprite(path, x, footY, scale, { face = 1, sx = 1, sy = 1, rot = 0, alpha = 1, tint = null, tintA = 0.85 } = {}) {
  const im = img(path);
  if (!im) return;
  const w = im.naturalWidth, h = im.naturalHeight;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, footY - (rot ? (h * scale) / 2 : 0));
  ctx.rotate(rot);
  ctx.scale(face * scale * sx, scale * sy);
  const dy = rot ? -h / 2 : -h;
  ctx.drawImage(im, -w / 2, dy);
  if (tint) { ctx.globalAlpha = alpha * tintA; ctx.drawImage(silhouette(path, tint), -w / 2, dy); }
  ctx.restore();
}
const silhouettes = new Map();
function silhouette(path, color) {
  const key = color + path;
  let c = silhouettes.get(key);
  if (!c) {
    const im = img(path);
    c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const g = c.getContext('2d');
    g.drawImage(im, 0, 0);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
    silhouettes.set(key, c);
  }
  return c;
}
function shadow(x, z, w) {
  ctx.fillStyle = `rgba(0,0,0,${Math.max(0.12, 0.38 - z / 500)})`;
  ctx.beginPath(); ctx.ellipse(x, GROUND, w * (1 - z / 600), 7, 0, 0, Math.PI * 2); ctx.fill();
}
function motion(state, walk, t, st) {
  if (state === 'walk') return { dy: -Math.abs(Math.sin(walk * 11)) * 6, rot: Math.sin(walk * 11) * 0.045 };
  if (state === 'idle') return { sy: 1 + Math.sin(t * 2.6) * 0.015, sx: 1 - Math.sin(t * 2.6) * 0.008 };
  if (['kick', 'sweep', 'attack', 'spin', 'knife'].includes(state)) {
    const k = st < 0.1 ? st / 0.1 : Math.max(0, 1 - (st - 0.1) / 0.18);
    return { dx: 12 * k, sx: 1 + 0.08 * k, sy: 1 - 0.07 * k };
  }
  return {};
}

// 語柔的圖實際上多數面朝左（只有掃堂腿、過肩摔落地朝右）；敵人的圖都面朝右
const YUROU_ART = { sweep: 1, throw_slam: 1 };

function drawPlayer() {
  const p = G.p, s = scaleOf('yurou');
  let pose = { idle: 'idle', walk: 'walk', jump: 'jump', kick: 'kick', jumpkick: 'jumpkick', sweep: 'sweep', hurt: 'hurt', ko: 'ko', throw: 'throw_grab' }[p.state];
  if (G.ult && G.ult.t > G.ult.hold + 0.25) pose = 'throw_slam';
  const m = motion(p.state, p.walk, G.t, p.st);
  const blink = p.inv > 0 && p.state !== 'hurt' && Math.floor(p.inv * 18) % 2 ? 0.35 : 1;
  shadow(p.x, p.z, 34);
  // 過肩摔落地是轉身往背後摔，所以跟出手時的方向相反
  const dir = pose === 'throw_slam' ? -p.face : p.face;
  sprite(F.yurou[pose], p.x + (m.dx || 0) * p.face, GROUND - p.z + (m.dy || 0), s,
    { face: dir * (YUROU_ART[pose] || -1), sx: m.sx, sy: m.sy, rot: m.rot, alpha: blink, tint: p.state === 'hurt' && p.st < 0.1 ? '#fff' : null });
}

function drawEnemy(e) {
  const set = F[e.kind], s = scaleOf(e.kind);
  const pose = {
    walk: e.kind === 'yigen' && e.st > 0 && Math.abs(G.p.x - e.x) <= 80 ? 'idle' : 'walk', windup: 'walk', attack: TYPES[e.kind].attack,
    charge: 'charge', hurt: 'hurt', stun: 'hurt', grabbed: 'hurt', down: 'ko', ko: 'ko', flip: 'backflip', windupSpin: 'idle', spin: 'spinkick', windupKnife: 'idle', knife: 'throwknife',
  }[e.state];
  const moving = e.state === 'walk' && pose === 'walk';
  const m = motion(moving ? 'walk' : e.state === 'walk' ? 'idle' : e.state, e.walk, G.t, e.st);
  let tint = null, tintA = 0.85, dx = m.dx || 0;
  if (e.flash > 0) tint = '#fff';
  else if (e.state === 'windup' && e.kind === 'brute') { tint = '#ff2030'; tintA = 0.3 + 0.35 * Math.abs(Math.sin(e.st * 16)); }
  else if (e.state === 'windup') { dx = -7; }
  else if (e.state === 'windupSpin') { tint = '#fff'; tintA = 0.35 + 0.45 * Math.abs(Math.sin(e.st * 18)); }
  if (e.state === 'walk' && e.kind === 'yigen' && pose === 'idle') dx = 0;
  shadow(e.x, e.z, e.kind === 'brute' ? 48 : 32);
  sprite(set[pose], e.x + dx * e.face, GROUND - e.z + (m.dy || 0), s,
    { face: e.face, sx: m.sx, sy: m.sy, rot: e.spin || m.rot, alpha: e.alpha, tint, tintA });
  const top = GROUND - e.z - H * TYPES[e.kind].height - 4;
  if (e.state === 'windup') label('!', e.x, top - 6, 30, '#ff3b4e', '#fff');
  if (e.state === 'stun') label('★ ★', e.x, top, 18, '#FFD35A', '#5a3b00');
  if (e.kind !== 'yigen' && e.state !== 'ko' && e.hp < e.max) bar(e.x - 24, top, 48, 5, e.hp / e.max, '#ff6b7d');
  if (e.bubble && e.state !== 'ko') {
    ctx.font = `700 19px ${FONT}`;
    const w = ctx.measureText(e.bubble.text).width + 24, x = clamp(e.x - w / 2, 8, W - w - 8), y = top - 44;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#D7263D'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y, w, 34, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4A3B36'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e.bubble.text, x + w / 2, y + 18);
  }
}

function bar(x, y, w, h, k, color) {
  ctx.fillStyle = 'rgba(20,10,16,.75)'; ctx.beginPath(); ctx.roundRect(x - 2, y - 2, w + 4, h + 4, h); ctx.fill();
  if (k > 0) { ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * clamp(k, 0, 1)), h, h / 2); ctx.fill(); }
}
function label(text, x, y, size, color, stroke, align = 'center') {
  ctx.font = `900 ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(4, size / 6); ctx.strokeStyle = stroke; ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}

function drawHud() {
  const p = G.p;
  const icon = img(F.icons.yurou);
  ctx.drawImage(icon, 10, 12, 56, 56);
  bar(76, 24, 220, 16, p.hp / 100, p.hp > 50 ? '#54d66a' : p.hp > 25 ? '#f5c542' : '#f0465a');
  label(String(Math.ceil(p.hp)), 84, 33, 13, '#fff', '#000', 'left');
  const full = p.rage >= 100;
  bar(76, 48, 180, 10, p.rage / 100, full && Math.floor(G.t * 8) % 2 ? '#fff' : '#ff8fbb');
  label(full ? '怒氣全滿！' : '怒氣', 264, 54, 14, full ? '#FFE08A' : '#ffd3e2', '#000', 'left');
  const b = G.boss;
  if (b) {
    ctx.drawImage(img(F.icons.yigen), 10, 84, 52, 52);
    label('怡亘', 74, 96, 18, '#fff', '#7a0f1f', 'left');
    bar(74, 112, 296, 14, b.hp / b.max, '#D7263D');
  }
  if (G.hint > 0 && G.mode === 'play') {
    const a = Math.min(1, G.hint);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(20,10,16,.78)'; ctx.beginPath(); ctx.roundRect(30, 236, W - 60, 46, 14); ctx.fill();
    label('集滿怒氣條後按【大招】施展過肩摔！', W / 2, 260, 20, '#FFE08A', '#000');
    ctx.globalAlpha = 1;
  }
  if (G.banner) label(G.banner.text, W / 2, 200, 44, '#fff', '#D7263D');
}

function drawUltCard() {
  const u = G.ult;
  if (!u || u.t > u.hold) return;
  const k = Math.min(1, u.t / 0.22);
  const s = (1.6 - 0.6 * (1 - (1 - k) ** 3)) * u.size;
  ctx.save();
  ctx.translate(W / 2, H * 0.3); ctx.rotate(-0.09); ctx.scale(s, s);
  ctx.font = `900 56px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const max = (W - 30) / Math.max(1, s);
  ctx.lineWidth = 18; ctx.strokeStyle = '#3a0610'; ctx.strokeText('把玲玲還來！', 0, 0, max);
  ctx.lineWidth = 11; ctx.strokeStyle = '#fff'; ctx.strokeText('把玲玲還來！', 0, 0, max);
  ctx.fillStyle = '#D7263D'; ctx.fillText('把玲玲還來！', 0, 0, max);
  ctx.restore();
}

function draw() {
  const k = cv.width / W;
  // 螢幕比 9:16 長時：地面維持在畫面八成高，背景等比例鋪滿
  const tall = cv.height / k > H * 1.03;
  const ky = tall ? k : cv.height / H;
  const oy = tall ? (cv.height - H * k) * 0.8 : 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (tall) {
    const bh = cv.height + 16 * k, bw = bh * W / H;
    ctx.drawImage(img(F.backgrounds[G.bg]), (cv.width - bw) / 2, -8 * k, bw, bh);
  }
  ctx.setTransform(k, 0, 0, ky, 0, oy);
  if (G.shake > 0) ctx.translate(rand(-7, 7), rand(-6, 6));
  if (!tall) ctx.drawImage(img(F.backgrounds[G.bg]), -8, -8, W + 16, H + 16);
  const u = G.ult;
  if (u && !u.slammed) {
    ctx.fillStyle = 'rgba(10,0,12,.55)'; ctx.fillRect(-8, -8 - oy / ky, W + 16, cv.height / ky + 16);
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * Math.PI * 2 + Math.sin(i * 7 + u.t * 30) * 0.06, r = 200 + ((i * 53) % 90);
      ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r * 1.4); ctx.lineTo(W / 2 + Math.cos(a) * 640, H / 2 + Math.sin(a) * 900); ctx.stroke();
    }
  }
  for (const it of G.items) {
    const im = img(F.items.riceball);
    ctx.drawImage(im, it.x - 23, GROUND - 46 - Math.abs(Math.sin(it.t * 4)) * 8, 46, 46 * im.naturalHeight / im.naturalWidth);
  }
  const front = u ? u.e : null;
  for (const e of G.enemies) if (e.state === 'ko' || e.state === 'down') drawEnemy(e);
  for (const e of G.enemies) if (e.state !== 'ko' && e.state !== 'down' && e !== front) drawEnemy(e);
  drawPlayer();
  if (front && front.state !== 'down' && front.state !== 'ko') drawEnemy(front);
  for (const kn of G.knives) {
    const im = img(F.items.knife);
    const h = 48 * im.naturalHeight / im.naturalWidth;
    ctx.save(); ctx.translate(kn.x, kn.y);
    ctx.rotate(kn.vx > 0 ? -Math.PI * 0.78 : Math.PI * 0.22);   // 原圖刀尖朝左下，轉成指向飛行方向
    ctx.drawImage(im, -24, -h / 2, 48, h); ctx.restore();
  }
  for (const f of G.fx) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / f.life);
    ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const t of G.texts) label(t.text, t.x, t.y, t.size, t.color, '#2a0c14');
  ctx.setTransform(k, 0, 0, ky, 0, safeTop);
  drawHud();
  ctx.setTransform(k, 0, 0, ky, 0, oy);
  drawUltCard();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (G.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${G.flash})`; ctx.fillRect(0, 0, cv.width, cv.height); }
  const ub = $('.pad [data-key="ult"]');
  ub.classList.toggle('ready', G.p.rage >= 100);
}

// ── 輸入 ──
function setPaused(on) {
  if (!G) return;
  G.paused = on;
  held.left = held.right = false;
  const o = $('#fight-overlay');
  if (on) {
    if (o.classList.contains('on')) return;
    o.innerHTML = '<p style="font-size:26px">暫停中</p><button class="btn primary" id="f-resume">繼續戰鬥</button>';
    o.className = 'on pause'; o.onclick = null;
    $('#f-resume').onclick = () => setPaused(false);
  } else if (o.classList.contains('pause')) o.className = '';
}

function init() {
  cv = $('#fight-canvas'); ctx = cv.getContext('2d');
  window.addEventListener('resize', () => G && resize());
  for (const b of document.querySelectorAll('.pad button')) {
    const key = b.dataset.key;
    const down = (e) => {
      e.preventDefault();
      try { b.setPointerCapture(e.pointerId); } catch { /* 合成事件沒有 pointerId */ }
      b.classList.add('held');
      if (key === 'left' || key === 'right') held[key] = true; else act(key);
    };
    const up = () => { b.classList.remove('held'); if (key === 'left' || key === 'right') held[key] = false; };
    b.addEventListener('pointerdown', down);
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, up);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  const KEYS = { a: 'left', arrowleft: 'left', d: 'right', arrowright: 'right', w: 'jump', ' ': 'jump', arrowup: 'jump', j: 'kick', l: 'ult' };
  document.addEventListener('keydown', (e) => {
    if (!G || window.App.isPaused()) return;
    if (e.key === 'Escape') return setPaused(!G.paused);
    if (G.mode === 'intro' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); return nextTalk(); }
    const k = KEYS[e.key.toLowerCase()];
    if (!k) return;
    e.preventDefault();
    if (k === 'left' || k === 'right') held[k] = true; else if (!e.repeat) act(k);
  });
  document.addEventListener('keyup', (e) => { const k = KEYS[e.key.toLowerCase()]; if (k === 'left' || k === 'right') held[k] = false; });
  document.addEventListener('visibilitychange', () => { if (document.hidden && G && G.mode === 'play') setPaused(true); });
  $('#fight-talk').addEventListener('click', nextTalk);
  $('#fight-canvas').addEventListener('click', nextTalk);
  $('#f-pause').addEventListener('click', (e) => { e.currentTarget.blur(); if (G) setPaused(!G.paused); });
}

window.Fight = {
  init, start, stop, setPaused,
  // 測試用的唯讀快照
  peek: () => G && ({
    n: G.n, mode: G.mode, wave: G.wave, bg: G.bg, paused: G.paused, ults: G.ultCount, ult: !!G.ult, ultT: G.ult ? G.ult.t : 0, retried: G.retried,
    p: { x: G.p.x, hp: G.p.hp, rage: G.p.rage, z: G.p.z, face: G.p.face, state: G.p.state },
    enemies: G.enemies.filter((e) => e.state !== 'ko').map((e) => ({ kind: e.kind, x: e.x, state: e.state, hp: e.hp })),
    knives: G.knives.map((k) => ({ x: k.x, vx: k.vx })),
  }),
};
})();
