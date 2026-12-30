// 劇情引擎：依 window.STORY 逐事件播放
(() => {
'use strict';
const A = window.ASSET_MANIFEST;
const S0 = window.STORY;
const $ = (s) => document.querySelector(s);
const CANCEL = Symbol('cancel');
const TEXT_MS = { slow: 70, mid: 40, fast: 18, instant: 0 };
const AUTO_MS = { slow: 2600, mid: 1600, fast: 900 };

let S = null;           // 目前狀態（也是存檔內容）
let runId = 0;
let mode = '';          // '' | 'auto' | 'skip'
let waiter = null;      // 等待玩家點擊
let typing = null;      // 打字中：呼叫即直接顯示全句
let log = [];
let bgFront = null;

const App = () => window.App;
const alive = (id) => { if (id !== runId) throw CANCEL; };

// 只在沒有彈出視窗時計時
function sleep(ms, id = runId) {
  return new Promise((res, rej) => {
    let left = ms, last = performance.now();
    const step = () => {
      if (id !== runId) return rej(CANCEL);
      const now = performance.now();
      if (!App().isPaused()) left -= now - last;
      last = now;
      if (left <= 0) res(); else setTimeout(step, Math.min(50, Math.max(4, left)));
    };
    step();
  });
}

// ── 畫面元件 ──
function setBg(key, filter, instant) {
  const wrap = $('#bg-wrap');
  const src = A.backgrounds[key];
  if (!bgFront || bgFront.getAttribute('src') !== src) {
    const img = new Image();
    img.src = src;
    wrap.appendChild(img);
    if (instant) img.style.transition = 'none';
    void img.offsetWidth;
    bgFront = img;
    setTimeout(() => { while (wrap.firstChild && wrap.firstChild !== bgFront && wrap.children.length > 1) wrap.firstChild.remove(); }, 700);
  }
  bgFront.className = 'on ' + (filter || '');
  $('#bg-tint').className = filter || '';
}

function spriteSrc(who, expr) {
  const c = A.characters[who];
  const set = c.outfits[S.outfit] || c.outfits.default;
  return set[expr] || set[c.default];
}

// 語柔固定站右邊；其他人在語柔在場時站左邊，只有自己一人時置中
function placeOf(who, slot, on) {
  if (who === '語柔') return '70%';
  if (on.some((o) => o.who === '語柔')) return '30%';
  return on.length < 2 ? '50%' : slot ? '70%' : '30%';
}

// 身高（公分）與立繪放大倍率。倍率用來讓各張圖的頭部大小相稱（原圖取景不一）
const BODY = {
  玲玲: [168, 1], 語柔: [162, 0.99], 怡亘: [168, 1],
  Orm: [172, 1.04], 田阿國: [178, 1.13], 惡婆婆亘: [168, 1.03],
};
// 168 公分的頭頂在畫面下緣往上 71.5cqh，每差 1 公分高低差 0.6cqh
function sizeSlot(el, who) {
  const [cm, scale] = BODY[who] || [168, 1];
  el.style.setProperty('--s', scale);
  el.style.setProperty('--head', `calc(var(--u) * ${71.5 + (cm - 168) * 0.6})`);
}

function renderStage(speaker) {
  const root = $('#sprites');
  const on = S.stage.filter(Boolean);
  for (const el of [...root.children]) {
    if (!on.some((o) => o.who === el.dataset.who)) el.remove();
  }
  S.stage.forEach((o, slot) => {
    if (!o) return;
    let el = root.querySelector(`[data-who="${o.who}"]`);
    if (!el) {
      el = document.createElement('div');
      el.className = 'slot';
      el.dataset.who = o.who;
      sizeSlot(el, o.who);
      el.innerHTML = '<div class="inner"></div>';
      root.appendChild(el);
      el.style.left = placeOf(o.who, slot, on);
      void el.offsetWidth;
    }
    el.style.left = placeOf(o.who, slot, on);
    const src = spriteSrc(o.who, o.expr);
    const inner = el.firstChild;
    const cur = inner.lastElementChild;
    if (!cur || cur.getAttribute('src') !== src) {
      const img = new Image();
      img.src = src;
      img.alt = `${o.who}（${o.expr}）`;
      if (cur) {
        img.style.opacity = 0;
        inner.appendChild(img);
        void img.offsetWidth;
        img.style.opacity = 1;
        cur.style.opacity = 0;
        setTimeout(() => cur.remove(), 180);
        if (/驚嚇|驚訝/.test(o.expr)) hop(el);
      } else {
        inner.appendChild(img);
        if (/驚嚇|驚訝/.test(o.expr)) hop(el);
      }
    }
    el.classList.add('show');
    el.classList.toggle('speaking', speaker === o.who);
    el.classList.toggle('dim', speaker !== o.who);
  });
}
function hop(el) { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); }

function clearStage() { S.stage = [null, null]; S.spoke = [0, 0]; $('#sprites').innerHTML = ''; }

function putOnStage(who, expr) {
  let i = S.stage.findIndex((o) => o && o.who === who);
  if (i < 0) {
    const prefer = who === '語柔' ? 1 : 0;
    if (!S.stage[prefer]) i = prefer;
    else if (!S.stage[1 - prefer]) i = 1 - prefer;
    else i = S.spoke[0] <= S.spoke[1] ? 0 : 1;
  }
  S.stage[i] = { who, expr };
  S.spoke[i] = ++S.tick;
}

function showDialog(name, cls = '') {
  const d = $('#dialog');
  d.className = 'show ' + cls;
  $('#nameplate').textContent = name || '';
}
function hideDialog() { $('#dialog').className = ''; $('#subtitle').classList.remove('show'); }

async function type(el, text, doneEl, id) {
  const speed = mode === 'skip' ? 0 : TEXT_MS[App().settings.textSpeed];
  el.textContent = '';
  doneEl.classList.remove('done');
  if (speed) {
    let skip = false;
    typing = () => { skip = true; };
    // 整句一開始就排好版，還沒打到的字只是隱形：換行、左右對齊時字不會跳動
    const shown = document.createElement('span'), rest = document.createElement('span');
    shown.className = 'typed'; rest.className = 'untyped';
    rest.textContent = text;
    el.replaceChildren(shown, rest);
    for (let i = 1; i <= text.length && !skip; i++) {
      shown.textContent = text.slice(0, i);
      rest.textContent = text.slice(i);
      await sleep(speed, id);
    }
    typing = null;
  }
  el.textContent = text;
  doneEl.classList.add('done');
}

// 等玩家點一下（自動播放／快轉時自己前進）
function waitAdvance(id, { text = '', canSkip = false } = {}) {
  return new Promise((res, rej) => {
    let done = false;
    const finish = (byUser) => {
      if (done) return;
      done = true; waiter = null;
      if (id !== runId) return rej(CANCEL);
      if (byUser) window.GameAudio.sfx('next');
      res();
    };
    waiter = () => finish(true);
    waiter.arm = () => {
      if (mode === 'skip' && canSkip) sleep(70, id).then(() => { if (mode === 'skip') finish(false); }, () => {});
      else if (mode === 'skip') setMode('');
      if (mode === 'auto') sleep(AUTO_MS[App().settings.autoSpeed] + text.length * 45, id).then(() => { if (mode === 'auto') finish(false); }, () => {});
    };
    waiter.arm();
  });
}

function advance() {
  if (!S || App().isPaused()) return;
  if (typing) { typing(); return; }
  if (waiter) waiter();
}

function setMode(m) {
  mode = m;
  $('#mode-tag').textContent = m === 'auto' ? '自動播放中' : m === 'skip' ? '快轉中' : '';
  if (m && waiter) waiter.arm();
}

function save() {
  App().store.save({ ...S, log: log.slice(-60) });
}

function showLove() { $('#love b').textContent = S.aff; }
function popLove(n) {
  const p = $('#love-pop');
  p.textContent = `♥ +${n}`;
  p.classList.remove('go'); void p.offsetWidth; p.classList.add('go');
  window.GameAudio.sfx('love');
  showLove();
}

function setCall(on) {
  S.call = on;
  $('#screen-play').classList.toggle('calling', on);   // 視訊時選項往下放，不擋臉
  const call = $('#call');
  if (on) {
    $('#call-bg').src = A.backgrounds.rooftop_night;
    $('#call-her').src = A.characters['玲玲'].outfits.default['受傷'];
    $('#call-me').src = spriteSrc('語柔', '驚嚇');
    call.className = 'on';
  } else call.className = '';
  $('#sprites').style.visibility = on ? 'hidden' : '';
}

function hideChat() { $('#chat').classList.remove('on'); $('#chat-log').innerHTML = ''; }
function addBubble(who, text) {
  const b = document.createElement('div');
  b.className = 'msg' + (who === '語柔' ? ' me' : '');
  b.textContent = text;
  $('#chat-log').appendChild(b);
  return b;
}

function setPov(who) {
  S.pov = who;
  $('#vignette-blue').classList.toggle('on', !!who);
  const tag = $('#pov-tag');
  tag.textContent = who || '';
  tag.classList.toggle('on', !!who);
}

// 「第一幕：標題（附註）」拆成兩行，附註不顯示
function chapterParts(title) {
  const [no, ...rest] = title.replace(/（.*?）/g, '').split('：');
  return [no, rest.join('：')];
}

async function flashCard(sel, text, ms, id) {
  const el = $(sel);
  el.innerHTML = '<div></div>';
  for (const [i, part] of [].concat(text).entries()) {
    const line = document.createElement(i ? 'strong' : 'span');
    line.textContent = part;
    el.firstChild.appendChild(line);
  }
  el.classList.add('on');
  await sleep(ms, id);
  el.classList.remove('on');
  await sleep(350, id);
}

// ── 台詞 ──
async function say(e, id) {
  const readKey = `${S.ch}:${S.i}`;
  const canSkip = App().store.isRead(readKey);
  if (!canSkip && mode === 'skip') setMode('');
  if (e.type === 'phone') return sayPhone(e, id, readKey, canSkip);
  if ($('#chat').classList.contains('on')) hideChat();
  const narr = e.type === 'narration';
  const char = !narr && A.characters[e.who];
  let speaker = null;
  if (char) {
    const expr = e.expr || S.last[e.who] || char.default;
    S.last[e.who] = expr;
    speaker = e.who;
    if (!S.call) putOnStage(e.who, expr);
  }
  renderStage(speaker);
  log.push({ who: narr ? '' : e.who, text: e.text });
  save();
  App().store.unlockChapter(S.ch);

  const sub = S.call && e.who === '怡亘';
  if (sub) {
    $('#dialog').className = '';
    const s = $('#subtitle');
    s.classList.add('show');
    s.querySelector('b').textContent = e.who;
    await type(s.querySelector('span'), e.text, $('#dialog'), id);
  } else {
    $('#subtitle').classList.remove('show');
    showDialog(narr ? '' : e.who, narr ? 'narration' : e.radio ? 'radio' : '');
    await type($('#text'), e.text, $('#dialog'), id);
  }
  App().store.markRead(readKey);
  await waitAdvance(id, { text: e.text, canSkip });
}

async function sayPhone(e, id, readKey, canSkip) {
  renderStage(null);
  hideDialog();
  const chat = $('#chat');
  if (!chat.classList.contains('on')) {
    $('#chat-log').innerHTML = '';
    // 補回這串對話中前面的訊息（續玩時）
    const evs = S0.chapters[S.ch].events;
    let k = S.i - 1;
    while (k >= 0 && evs[k].type === 'phone') k--;
    const before = evs.slice(k + 1, S.i);
    const sent = S.sent;
    if (sent) addBubble('語柔', sent);
    before.forEach((m) => addBubble(m.who, m.text));
    chat.classList.add('on');
    window.GameAudio.sfx('buzz');
    navigator.vibrate?.(120);
    await sleep(mode === 'skip' ? 20 : 420, id);
  }
  log.push({ who: '📱' + e.who, text: e.text });
  save();
  App().store.unlockChapter(S.ch);
  addBubble(e.who, e.text);
  App().store.markRead(readKey);
  await waitAdvance(id, { text: e.text, canSkip });
  if (S0.chapters[S.ch].events[S.i + 1]?.type !== 'phone') { hideChat(); S.sent = null; await sleep(mode === 'skip' ? 10 : 300, id); }
}

// ── 選項 ──
async function choose(e, id) {
  if (mode) setMode('');
  if ($('#chat').classList.contains('on')) hideChat();
  renderStage(null);
  $('#subtitle').classList.remove('show');
  showDialog('', 'narration');
  $('#text').textContent = e.prompt;
  save();
  const box = $('#choices');
  box.innerHTML = '';
  const pick = await new Promise((res) => {
    for (const o of e.options) {
      const b = document.createElement('button');
      b.className = 'btn' + (o.bubble ? ' bubble' : '');
      b.textContent = o.text;
      b.dataset.key = o.key;
      b.onclick = (ev) => { ev.stopPropagation(); if (!App().isPaused()) res(o); };
      box.appendChild(b);
    }
    box.classList.add('show');
    $('#screen-play').classList.add('choosing');
  });
  alive(id);
  box.classList.remove('show');
  $('#screen-play').classList.remove('choosing');
  window.GameAudio.sfx('press');
  log.push({ who: '選擇', text: pick.text });
  S.aff += pick.score;
  S.sent = pick.sent || null;
  S.i = pick.start;
  popLove(pick.score);
  save();
  await sleep(500, id);
}

// ── 演出 ──
async function effect(e, id) {
  const au = window.GameAudio;
  if (e.kind !== 'cg') hideDialog();
  switch (e.kind) {
    case 'videocall':
      $('#world').classList.add('shake');
      au.sfx('buzz'); navigator.vibrate?.([150, 70, 150]);
      await sleep(320, id);
      $('#world').classList.remove('shake');
      renderStage(null);
      setCall(true);
      await sleep(600, id);
      break;
    case 'hangup':
      au.sfx('hangup');
      $('#call').classList.add('noise');
      await sleep(550, id);
      setCall(false);
      clearStage();
      await sleep(800, id);
      break;
    case 'dash':
      au.sfx('dash');
      $('#world').classList.add('dash');
      $('#speedlines').classList.add('on');
      await sleep(480, id);
      $('#world').classList.remove('dash');
      $('#speedlines').classList.remove('on');
      break;
    case 'blackout':
      au.sfx('heartbeat');
      S.black = true;
      $('#black').className = 'closing';
      await sleep(2600, id);
      $('#black').className = 'on';
      break;
    case 'round':
      au.sfx('card');
      await flashCard('#bigcard', `ROUND ${e.n}`, 1000, id);
      break;
    case 'door':
      au.fadeOut(2);
      S.bgm = 'none';
      au.sfx('door');
      await sleep(3200, id);
      break;
    case 'cg': {
      if (mode) setMode('');
      const v = $('#cg-view');
      v.querySelector('img').src = A.cg[e.name];
      App().store.unlockCg(e.name);
      v.classList.add('on');
      save();
      await sleep(1200, id);
      await waitAdvance(id);
      v.classList.remove('on');
      await sleep(600, id);
      break;
    }
    default: break;   // clear：由格鬥模組顯示
  }
}

// 依場景的配樂氛圍換對話框色調
const MOODS = {
  piano_soft: 'warm', guitar_light: 'warm', piano_soft_reprise: 'warm', ending_theme: 'warm',
  market_bustle: 'amber', jazz_lazy: 'latte', strings_tense: 'tense',
  drums_low: 'danger', electro_tense: 'danger', piano_solo_sad: 'sorrow', none: 'night',
};
function setMood(mood) { $('#screen-play').dataset.mood = mood || 'warm'; }

async function scene(e, id) {
  hideDialog();
  hideChat();
  clearStage();
  if (S.black) { S.black = false; $('#black').className = ''; }
  S.bg = e.bg; S.filter = e.filter || ''; S.outfit = e.outfit;
  setBg(S.bg, S.filter);
  if (e.bgm) S.bgm = e.bgm;
  S.mood = MOODS[S.bgm];
  setMood(S.mood);
  playBgm();
  await sleep(mode === 'skip' ? 60 : 650, id);
}

function playBgm() {
  if (S.bgm === 'none') window.GameAudio.fadeOut(1.5);
  else if (S.bgm) window.GameAudio.play(S.bgm);
}

async function fight(e, id) {
  if (mode) setMode('');
  hideDialog();
  save();
  App().store.unlockChapter(S.ch);
  const result = await window.Fight.start(e.n, e.preBoss);
  alive(id);
  if (!result) throw CANCEL;
  S.aff += result.score;
  S.i++;
  save();
  App().show('play');
  playBgm();
  popLove(result.score);
  await sleep(500, id);
}

async function run(id, resumed) {
  try {
    while (S.ch < S0.chapters.length) {
      const chapter = S0.chapters[S.ch];
      if (S.i === 0 && !resumed) {
        hideDialog(); clearStage(); hideChat();
        App().store.snapshot(S.ch, S.aff);
        save();
        // 先把本章第一個背景換好，卡片收掉時不會看到上一章
        const first = chapter.events.find((x) => x.type === 'scene');
        const card = flashCard('#chapter-card', chapterParts(chapter.title), 1500, id);
        if (first) setTimeout(() => { if (id === runId) setBg(first.bg, first.filter || ''); }, 400);
        await card;
      }
      resumed = false;
      while (S.i < chapter.events.length) {
        alive(id);
        const e = chapter.events[S.i];
        switch (e.type) {
          case 'scene': await scene(e, id); break;
          case 'pov': {
            hideDialog(); clearStage();
            const el = $('#pov');
            el.firstElementChild.textContent = e.who;
            el.classList.add('on');
            await sleep(500, id);
            S.black = false; $('#black').className = '';
            setPov(e.who === '語柔' ? null : e.who);
            await sleep(800, id);
            el.classList.remove('on');
            await sleep(350, id);
            break;
          }
          case 'line': case 'narration': case 'phone': await say(e, id); break;
          case 'choice': await choose(e, id); continue;
          case 'jump': S.i = e.to; continue;
          case 'effect': await effect(e, id); break;
          case 'fight': await fight(e, id); continue;
          default: break;
        }
        S.i++;
      }
      S.ch++;
      S.i = 0;
    }
    await ending(id);
  } catch (err) {
    if (err !== CANCEL) throw err;
  }
}

// ── 結局 ──
async function ending(id) {
  const au = window.GameAudio;
  setMode('');
  hideDialog(); clearStage(); hideChat(); setCall(false); setPov(null);
  S.outfit = 'casual';
  setBg('home_kitchen', '');
  setMood('warm');
  S.bgm = 'ending_theme';
  playBgm();
  const score = S.aff;
  App().store.finish();
  const end = $('#ending');
  end.querySelector('.end-title span').textContent = S0.endingTitle;
  end.className = 'on';
  $('#hud').classList.add('hidden');
  await sleep(1200, id);
  await waitAdvance(id);
  const ep = S0.epilogues.find((x) => score >= x.min && score <= x.max) || S0.epilogues[score > 24 ? 0 : S0.epilogues.length - 1];
  const l = ep.line;
  if (l.type === 'phone') {
    $('#chat-log').innerHTML = '';
    addBubble(l.who, l.text);
    $('#chat').classList.add('on');
    au.sfx('buzz'); navigator.vibrate?.(120);
  } else {
    const narr = l.type === 'narration';
    if (!narr && A.characters[l.who]) { putOnStage(l.who, l.expr || A.characters[l.who].default); renderStage(l.who); }
    showDialog(narr ? '' : l.who, narr ? 'narration' : '');
    await type($('#text'), l.text, $('#dialog'), id);
  }
  await sleep(400, id);
  await waitAdvance(id);
  hideChat(); hideDialog(); clearStage();
  if (ep.cg) {
    const v = $('#cg-view');
    v.querySelector('img').src = A.cg[ep.cg];
    App().store.unlockCg(ep.cg);
    v.classList.add('on');
    await sleep(1200, id);
    await waitAdvance(id);
    v.classList.remove('on');
  }
  $('#end-score').textContent = `玲玲好感度 ${score} / 28`;
  end.classList.add('result');
}

// ── 對外 ──
function resetView() {
  setMode(''); typing = null; waiter = null;
  $('#screen-play').classList.remove('choosing');
  for (const s of ['#chapter-card', '#pov', '#bigcard', '#cg-view', '#choices', '#chat']) $(s).classList.remove('on', 'show');
  $('#ending').className = '';
  $('#black').className = '';
  $('#world').className = '';
  $('#hud').classList.remove('hidden');
  $('#bg-wrap').innerHTML = ''; bgFront = null;
  $('#bg-tint').className = '';
  $('#chat-log').innerHTML = '';
  hideDialog();
}

function begin(state, resumed) {
  runId++;
  resetView();
  S = state;
  log = state.log || [];
  delete S.log;
  $('#sprites').innerHTML = '';
  setCall(!!S.call);
  setPov(S.pov || null);
  if (S.black) $('#black').className = 'on';
  showLove();
  setMood(S.mood || MOODS[S.bgm]);
  App().show('play');
  if (resumed) {
    if (S.bg) setBg(S.bg, S.filter, true);
    renderStage(null);
    playBgm();
  }
  run(runId, resumed);
}

const fresh = (ch, aff) => ({ ch, i: 0, aff, bg: null, filter: '', bgm: null, outfit: 'casual', stage: [null, null], spoke: [0, 0], tick: 0, last: {}, call: false, pov: null, black: false, sent: null });

$('#screen-play').addEventListener('click', (e) => { if (!e.target.closest('button')) advance(); });
document.addEventListener('keydown', (e) => {
  if (!$('#screen-play').classList.contains('active')) return;
  if (e.key === ' ' || e.key === 'Enter') {
    if (e.target.closest && e.target.closest('button')) return;
    e.preventDefault(); advance();
  }
});

window.VN = {
  chapterParts,
  start: (ch = 0, aff = 0) => begin(fresh(ch, aff), false),
  resume: (data) => begin(structuredClone(data), data.i > 0),
  stop: () => { runId++; resetView(); S = null; },
  setMode,
  get mode() { return mode; },
  get log() { return log; },
  get state() { return S; },
  get waiting() { return !!waiter && !typing; },
};
})();
