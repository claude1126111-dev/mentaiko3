// 主畫面、章節選擇、CG 圖鑑、設定、存檔與預載
(() => {
'use strict';
const A = window.ASSET_MANIFEST;
const STORY = window.STORY;
const $ = (s) => document.querySelector(s);
const PREFIX = 'mentaiko3_';

const read = (k, d) => { try { const v = localStorage.getItem(PREFIX + k); return v ? JSON.parse(v) : d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch { /* 私密模式等 */ } };
const remove = (k) => { try { localStorage.removeItem(PREFIX + k); } catch { /* 忽略 */ } };

const DEFAULTS = { bgm: 0.7, sfx: 0.8, muted: false, textSpeed: 'mid', autoSpeed: 'mid', easy: false };
const settings = { ...DEFAULTS, ...read('settings', {}) };
let progress = { unlocked: [], cg: [], cleared: false, snapshots: {}, read: {}, ...read('progress', {}) };
let saveData = read('save', null);
let readDirty = 0;

const store = {
  save(s) { saveData = structuredClone(s); write('save', saveData); },
  get saved() { return saveData; },
  unlockChapter(i) { if (!progress.unlocked.includes(i)) { progress.unlocked.push(i); write('progress', progress); } },
  snapshot(i, aff) { progress.snapshots[i] = aff; write('progress', progress); },
  isRead: (k) => !!progress.read[k],
  markRead(k) { if (!progress.read[k]) { progress.read[k] = 1; if (++readDirty >= 1) { readDirty = 0; write('progress', progress); } } },
  unlockCg(n) { if (!progress.cg.includes(n)) { progress.cg.push(n); write('progress', progress); } },
  finish() { progress.cleared = true; progress.unlocked = STORY.chapters.map((_, i) => i); write('progress', progress); saveData = null; remove('save'); },
  clear() { progress = { unlocked: [], cg: [], cleared: false, snapshots: {}, read: {} }; saveData = null; remove('save'); remove('progress'); },
};

const images = new Map();
let paused = 0;

function show(name) {
  for (const s of document.querySelectorAll('.screen')) s.classList.toggle('active', s.id === 'screen-' + name);
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
}

function toast(text) {
  const t = $('#toast');
  t.textContent = text; t.classList.add('on');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('on'), 1600);
}

// ── 視窗 ──
let onClose = null;
function openModal(build) {
  const box = $('.modal-box');
  box.innerHTML = '';
  box.scrollTop = 0;
  if (!$('#modal').classList.contains('on')) paused = 1;
  onClose = null;
  build(box);
  $('#modal').classList.add('on');
}
function closeModal() {
  $('#modal').classList.remove('on');
  paused = 0;
  const f = onClose; onClose = null;
  if (f) f();
}
function el(tag, props = {}, ...kids) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
}
const button = (text, cls, fn) => el('button', { className: 'btn ' + (cls || ''), textContent: text, onclick: () => { window.GameAudio.sfx('press'); fn(); } });

function confirmBox(title, message, yes, no, onYes, onNo) {
  openModal((box) => {
    box.append(el('h3', { textContent: title }));
    if (message) box.append(el('p', { textContent: message }));
    box.append(button(yes, 'primary', () => { closeModal(); onYes(); }), button(no, '', () => { closeModal(); onNo && onNo(); }));
  });
}
const confirmHome = (onNo) => confirmBox('要回到主畫面嗎？', '目前進度已自動儲存。', '回主畫面', '繼續遊戲', goTitle, onNo);

// ── 音量 ──
function applyAudio() {
  window.GameAudio.setVolumes({ bgm: settings.bgm, sfx: settings.sfx, muted: settings.muted });
  for (const b of document.querySelectorAll('.mute-btn')) b.textContent = settings.muted ? '🔇' : '🔊';
  write('settings', settings);
}

function openSettings(back) {
  openModal((box) => {
    box.append(el('h3', { textContent: '設定' }));
    const range = (label, key) => {
      const input = el('input', { type: 'range', min: 0, max: 100, value: Math.round(settings[key] * 100) });
      input.dataset.set = key;
      input.oninput = () => { settings[key] = input.value / 100; applyAudio(); };
      input.onchange = () => window.GameAudio.sfx('press');
      box.append(el('label', {}, label, input));
    };
    const check = (label, key) => {
      const input = el('input', { type: 'checkbox', checked: settings[key] });
      input.dataset.set = key;
      input.onchange = () => { settings[key] = input.checked; applyAudio(); };
      box.append(el('label', {}, label, input));
    };
    const seg = (label, key, opts) => {
      const wrap = el('span', { className: 'seg' });
      for (const [v, t] of opts) {
        const b = el('button', { textContent: t, className: settings[key] === v ? 'on' : '' });
        b.onclick = () => { settings[key] = v; [...wrap.children].forEach((c) => c.classList.toggle('on', c === b)); write('settings', settings); };
        wrap.append(b);
      }
      box.append(el('label', {}, label, wrap));
    };
    range('BGM 音量', 'bgm');
    range('音效音量', 'sfx');
    check('全部靜音', 'muted');
    seg('文字速度', 'textSpeed', [['slow', '慢'], ['mid', '中'], ['fast', '快'], ['instant', '瞬間']]);
    seg('自動播放', 'autoSpeed', [['slow', '慢'], ['mid', '中'], ['fast', '快']]);
    check('格鬥簡單模式', 'easy');
    box.append(button('清除存檔', '', () => confirmBox('清除所有存檔？', '進度、解鎖章節與 CG 都會刪除，無法復原。', '確定清除', '取消',
      () => { store.clear(); toast('存檔已清除'); refreshTitle(); openSettings(back); }, () => openSettings(back))));
    box.append(button('關閉', 'primary', () => { closeModal(); back && back(); }));
  });
}

function openLog() {
  openModal((box) => {
    box.append(el('h3', { textContent: '對話紀錄' }));
    for (const l of window.VN.log) box.append(el('div', { className: 'log-line' }, el('b', { textContent: l.who }), l.text));
    box.append(button('關閉', 'primary', closeModal));
    setTimeout(() => { box.scrollTop = box.scrollHeight; });
  });
}

function openMenu() {
  openModal((box) => {
    const mode = window.VN.mode;
    const toggle = (m) => () => { closeModal(); window.VN.setMode(mode === m ? '' : m); };
    box.append(
      el('h3', { textContent: '選單' }),
      button('對話紀錄', '', openLog),
      button(mode === 'auto' ? '停止自動播放' : '自動播放', '', toggle('auto')),
      button(mode === 'skip' ? '停止快轉' : '快轉（已讀）', '', toggle('skip')),
      button('設定', '', () => openSettings()),
      button('回主畫面', '', () => confirmHome()),
      button('關閉', 'primary', closeModal),
    );
  });
}

// ── 主畫面 ──
function refreshTitle() { $('[data-act="continue"]').disabled = !saveData; }

function goTitle() {
  window.VN.stop();
  window.Fight.stop(null);
  refreshTitle();
  show('title');
  window.GameAudio.play('title_theme');
}

function newGame() { window.VN.start(0, 0); }

// 沒有快照時：前面每個選項 1 分、每場格鬥 1 分
function defaultAffinity(ch) {
  return STORY.chapters.slice(0, ch).reduce((s, c) => s + c.events.filter((e) => e.type === 'choice' || e.type === 'fight').length, 0);
}

function buildChapters() {
  const list = $('#chapter-list');
  list.innerHTML = '';
  STORY.chapters.forEach((c, i) => {
    const open = progress.unlocked.includes(i);
    const first = c.events.find((e) => e.type === 'scene');
    const thumb = el('span', { className: 'thumb', textContent: open ? '' : '🔒' });
    thumb.style.backgroundImage = `url("${A.backgrounds[first.bg]}")`;
    const [no, name] = window.VN.chapterParts(c.title);
    const card = el('button', { className: 'ch-card', disabled: !open }, thumb, el('span', { className: 'ch-name' }, el('small', { textContent: no }), el('strong', { textContent: name })));
    if (c.events.some((e) => e.type === 'fight')) card.append(el('span', { className: 'tag', textContent: '⚔ 格鬥' }));
    card.onclick = () => { window.GameAudio.sfx('press'); window.VN.start(i, progress.snapshots[i] ?? defaultAffinity(i)); };
    list.append(card);
  });
}

function buildGallery() {
  const list = $('#gallery-list');
  list.innerHTML = '';
  for (const [name, path] of Object.entries(A.cg)) {
    const open = progress.cg.includes(name);
    const pic = el('div', { className: 'pic' });
    pic.style.backgroundImage = `url("${path}")`;
    const card = el('button', { className: 'cg-card' + (open ? '' : ' locked') }, pic, el('span', { textContent: open ? name : '？？？' }));
    card.onclick = () => {
      if (!open) return toast('尚未解鎖');
      const full = el('div', { className: 'cg-full' }, el('img', { src: path, alt: name }));
      full.onclick = () => full.remove();
      $('#game').append(full);
    };
    list.append(card);
  }
}

function bind() {
  $('#tap-start').onclick = () => {
    window.GameAudio.init();
    applyAudio();
    window.GameAudio.play('title_theme');
    $('#screen-title').classList.add('started');
  };
  // 章節跳轉等流程不一定經過主畫面的第一下點擊，任何點擊都確保音訊已啟動
  document.addEventListener('pointerdown', () => { if (window.GameAudio.ready) window.GameAudio.init(); });
  const actions = {
    new: () => newGame(),
    continue: () => saveData && window.VN.resume(saveData),
    chapters: () => { buildChapters(); show('chapters'); },
    gallery: () => { buildGallery(); show('gallery'); },
    settings: () => openSettings(),
  };
  for (const b of document.querySelectorAll('.title-menu .btn')) b.onclick = () => { window.GameAudio.sfx('press'); actions[b.dataset.act](); };
  for (const b of document.querySelectorAll('.back')) b.onclick = () => { window.GameAudio.sfx('press'); refreshTitle(); show('title'); };

  let taps = 0, tapTimer = 0;
  $('#secret').onclick = () => {
    if (!$('#screen-title').classList.contains('started')) $('#tap-start').click();
    clearTimeout(tapTimer);
    tapTimer = setTimeout(() => { taps = 0; }, 2000);
    if (++taps >= 7) {
      taps = 0;
      STORY.chapters.forEach((_, i) => store.unlockChapter(i));
      toast('測試模式：章節已全部解鎖');
    }
  };

  $('#btn-home').onclick = () => confirmHome();
  $('#btn-menu').onclick = openMenu;
  for (const b of document.querySelectorAll('.mute-btn')) b.onclick = () => { b.blur(); settings.muted = !settings.muted; applyAudio(); };
  $('#f-home').onclick = (e) => {
    e.currentTarget.blur();
    window.Fight.setPaused(true);
    confirmHome(() => window.Fight.setPaused(false));
  };
  $('#end-home').onclick = () => goTitle();
  $('#end-again').onclick = () => newGame();
}

// ── 預載 ──
function preload() {
  const paths = [];
  (function walk(o) {
    if (o && typeof o === 'object') Object.values(o).forEach(walk);
    else if (typeof o === 'string' && /^assets\/.+\.(webp|png|jpe?g)$/i.test(o) && !paths.includes(o)) paths.push(o);
  })(A);
  let done = 0;
  const failed = [];
  return new Promise((resolve) => {
    const tick = () => {
      done++;
      $('#load-fill').style.width = `${(done / paths.length) * 100}%`;
      $('#load-text').textContent = `讀取中… ${Math.round((done / paths.length) * 100)}%`;
      if (done === paths.length) resolve(failed);
    };
    // 手機網路不穩時偶爾會有幾張下載失敗：一次只抓 8 張，失敗的隔一下再試，試 4 次都不行才算缺檔
    let next = 0;
    const load = (p, attempt) => {
      const im = new Image();
      im.onload = () => { images.set(p, im); tick(); more(); };
      im.onerror = () => {
        if (attempt < 4) { setTimeout(() => load(p, attempt + 1), 700 * attempt); return; }
        console.error(`找不到素材：${p}（${im.src}）`);
        failed.push(p);
        $('#load-errors').append(el('li', { textContent: `找不到素材：${p}` }));
        tick(); more();
      };
      im.src = p;
    };
    const more = () => { if (next < paths.length) load(paths[next++], 1); };
    for (let k = 0; k < 8; k++) more();
  });
}

async function boot() {
  window.App = {
    settings, store, images, show, toast,
    isPaused: () => paused > 0,
    autofight: new URLSearchParams(location.search).get('autofight') === '1',
  };
  window.Fight.init();
  bind();
  applyAudio();
  const failed = await preload();
  $('#title-img').src = A.ui.title;
  const enter = () => { refreshTitle(); show('title'); };
  if (failed.length) {
    $('#load-text').textContent = `有 ${failed.length} 個素材載入失敗`;
    const b = $('#load-anyway');
    b.classList.remove('hidden');
    b.onclick = () => {
      const bar = $('#asset-error');
      bar.textContent = `找不到素材：${failed.join('、')}`;
      bar.style.display = 'block';
      enter();
    };
  } else enter();
}

boot();
})();
