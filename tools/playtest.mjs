// 自動驗收：用無頭 Edge 在 390×844 下實際玩遊戲並截圖到 screenshots/。
// 需要 playwright-core（用環境變數 PW_DIR 指到裝了它的資料夾）。
// 用法：node tools/playtest.mjs <http 網址>    （file:// 會另外自動測一次）
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(process.env.PW_DIR ? join(process.env.PW_DIR, 'x.js') : import.meta.url);
const { chromium } = require('playwright-core');
const BASE = process.argv[2] || 'http://127.0.0.1:3000/';
const SHOTS = join(ROOT, 'screenshots');
mkdirSync(SHOTS, { recursive: true });

const errors = [];
let failures = 0;
const check = (ok, msg, detail = '') => { if (!ok) failures++; console.log(`${ok ? '  ✔' : '  ✘'} ${msg}${detail !== '' ? ' — ' + detail : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });

async function open(url, settings = { textSpeed: 'instant' }) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  await context.addInitScript((s) => { if (!localStorage.getItem('mentaiko3_settings')) localStorage.setItem('mentaiko3_settings', JSON.stringify(s)); }, settings);
  const page = await context.newPage();
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()} ${m.location()?.url || ''}`); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('fonts.g')) errors.push(`HTTP ${r.status()} ${r.url()}`); });
  page.on('requestfailed', (r) => { if (!r.url().includes('fonts.g')) errors.push(`requestfailed ${r.url()}`); });
  await page.goto(url);
  await page.waitForSelector('#screen-title.active', { timeout: 30000 });
  return page;
}
const shot = (page, name) => page.screenshot({ path: join(SHOTS, name + '.png') });
const tapStart = async (page) => { await page.click('#tap-start'); await sleep(800); };
const info = (page) => page.evaluate(() => {
  const s = window.VN.state;
  const e = s && window.STORY.chapters[s.ch]?.events[s.i];
  const on = (q) => document.querySelector(q).classList.contains('on') || document.querySelector(q).classList.contains('show');
  return {
    screen: document.querySelector('.screen.active')?.id, ch: s?.ch, i: s?.i, aff: s?.aff, bg: s?.bg, bgm: s?.bgm, call: s?.call, outfit: s?.outfit, pov: s?.pov,
    type: e?.type, kind: e?.kind, who: e?.who, waiting: window.VN.waiting, choices: on('#choices'), cg: on('#cg-view'),
    result: document.querySelector('#ending').classList.contains('result'), playing: window.GameAudio.currentId,
    text: (document.querySelector('#text .typed') || document.querySelector('#text')).textContent,
  };
});

// 從目前劇情一路點下去，直到 until(info) 成立
async function advance(page, pick, until, hooks = () => {}) {
  const start = Date.now();
  while (Date.now() - start < 420000) {
    const st = await info(page);
    await hooks(st);
    if (until(st)) return st;
    if (st.screen !== 'screen-play') { await sleep(150); continue; }
    if (st.choices) await page.click(`#choices [data-key="${pick}"]`);
    else if (st.waiting) await page.evaluate(() => document.querySelector('#screen-play').click());
    else if (st.type === undefined && !st.result) await page.evaluate(() => document.querySelector('#screen-play').click());
    await sleep(40);
  }
  throw new Error('advance 逾時');
}

// 簡單的自動對戰機器人（用鍵盤事件）
const installBot = (page) => page.evaluate(() => {
  const key = (type, k) => document.dispatchEvent(new KeyboardEvent(type, { key: k }));
  clearInterval(window.__bot);
  window.__bot = setInterval(() => {
    const g = window.Fight.peek();
    if (!g) return;
    if (g.mode === 'intro') return;
    if (g.mode !== 'play' || g.ult) { key('keyup', 'a'); key('keyup', 'd'); return; }
    const p = g.p;
    const list = g.enemies.filter((e) => e.x > 0 && e.x < 450).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
    const e = list[0];
    key('keyup', 'a'); key('keyup', 'd');
    if (g.knives.some((k) => Math.abs(k.x - p.x) < 90 && (p.x - k.x) * k.vx > 0) || g.enemies.some((x) => x.state === 'charge' && Math.abs(x.x - p.x) < 110)) key('keydown', 'w');
    if (!e) return;
    const dx = e.x - p.x;
    if (p.rage >= 100) return key('keydown', 'l');
    if (Math.abs(dx) > 78 || Math.sign(dx) !== p.face) { key('keydown', dx > 0 ? 'd' : 'a'); if (Math.abs(dx) > 78) return; }
    key('keydown', 'j');
  }, 90);
});

async function playFight(page, names) {
  const t0 = Date.now();
  await installBot(page);
  const done = new Set();
  let ults = 0, maxEnemies = 0, waves = new Set(), talk = 0;
  while (Date.now() - t0 < 300000) {
    const g = await page.evaluate(() => window.Fight.peek());
    if (!g) break;
    ults = Math.max(ults, g.ults); maxEnemies = Math.max(maxEnemies, g.enemies.length); waves.add(g.wave);
    if (names.ult && g.ult && g.ultT > 0.35 && g.ultT < 0.75 && !done.has('ult')) { done.add('ult'); await shot(page, names.ult); }
    if (names.normal && g.mode === 'play' && g.wave === 2 && g.enemies.filter((e) => e.x > 30 && e.x < 420).length >= 2 && !done.has('n')) { done.add('n'); await shot(page, names.normal); }
    if (names.boss && g.bg === 'boss' && g.mode === 'play' && g.enemies.some((e) => e.kind === 'yigen' && ['spin', 'windupSpin', 'knife', 'walk'].includes(e.state) && Math.abs(e.x - g.p.x) < 200) && !done.has('b')) { done.add('b'); await sleep(700); await shot(page, names.boss); }
    if (g.mode === 'intro') {
      talk++;
      if (talk === 8 && names.talk) await shot(page, names.talk);
      if (talk % 10 === 9) await page.evaluate(() => document.querySelector('#fight-talk').click());
    }
    if (g.mode === 'dead') { if (await page.$('#f-retry')) await page.click('#f-retry'); }
    if (g.mode === 'win' && await page.$('#fight-overlay.on h3')) {
      if (names.clear) { await sleep(600); await shot(page, names.clear); }
      const hp = Math.round(g.p.hp);
      await sleep(900); await page.click('#fight-overlay');
      return { sec: Math.round((Date.now() - t0) / 1000), ults, maxEnemies, waves: waves.size, hp, retried: g.retried };
    }
    await sleep(100);
  }
  throw new Error('格鬥未在時限內完成');
}

async function fullRun(pick, label, expectScore) {
  console.log(`\n▶ 全選 ${pick}（格鬥自動過關）`);
  const page = await open(BASE + '?autofight=1');
  if (pick === 'A') await shot(page, '01_title');
  await tapStart(page);
  if (pick === 'A') { await shot(page, '02_menu'); check(await page.isDisabled('[data-act="continue"]'), '沒有存檔時「繼續遊戲」不能按'); }
  await page.click('[data-act="new"]');
  const seen = new Set(), bgmByScene = [];
  const hooks = async (st) => {
    const once = async (k, cond, fn) => { if (cond && !seen.has(k)) { seen.add(k); await sleep(700); await fn(); } };
    if (st.type === 'scene' || st.screen !== 'screen-play') return;
    if (st.waiting && pick === 'B') await once('chat', st.type === 'phone', () => shot(page, '06a_phone_chat'));
    if (st.waiting && pick === 'A') {
      await once('bedroom', st.ch === 0 && st.who === '語柔', () => shot(page, '04_bedroom'));
      if (st.ch === 0) await once('two', (await page.$$('#sprites .slot')).length === 2, () => shot(page, '05_two_sprites'));
      await once('pov', st.pov === '玲玲' && st.who === '怡亘', () => shot(page, '06b_interlude'));
      await once('call', st.call && st.who === '怡亘' && st.ch === 3, () => shot(page, '06_video_call'));
      await once('radio', st.who === '周隊長', () => shot(page, '06c_radio'));
      await once('cop', st.ch === 4 && st.who === '語柔' && st.type === 'line', () => shot(page, '07_cop_outfit'));
    }
    if (st.waiting) {
      const k = `${st.ch}:${st.bg}`;
      if (!bgmByScene.some((x) => x.k === k)) bgmByScene.push({ k, want: st.bgm, got: st.playing, outfit: st.outfit });
    }
    if (st.cg && !seen.has('cg' + st.type)) { seen.add('cg' + st.type); if (pick === 'A') { await sleep(1400); await shot(page, st.type ? '11_cg' : '11b_cg_bonus'); } }
  };
  await advance(page, pick, (s) => s.result, hooks);
  const end = await info(page);
  check(end.result, '抵達結局畫面');
  check(end.aff === expectScore, `好感度總分`, `${end.aff}（應為 ${expectScore}）`);
  await sleep(2000);
  await shot(page, label);
  const bad = bgmByScene.filter((x) => x.want !== 'none' && x.want !== x.got);
  check(!bad.length, '各場景播放的曲目與劇本一致', bad.length ? JSON.stringify(bad) : bgmByScene.length + ' 個場景');
  check(bgmByScene.filter((x) => x.k.startsWith('7:')).map((x) => x.outfit).join() === 'cop,cop,casual', '終幕服裝：日出 cop → 醫院 cop → 隔天 casual', bgmByScene.filter((x) => x.k.startsWith('7:')).map((x) => x.outfit).join());
  const prog = await page.evaluate(() => JSON.parse(localStorage.getItem('mentaiko3_progress')));
  check(prog.unlocked.length === 8 && prog.cleared, '破關後解鎖全部章節');
  check(prog.cg.length === (expectScore >= 25 ? 2 : 1), 'CG 解鎖數量', prog.cg.join('、'));
  await page.click('#end-home');
  await sleep(600);
  if (!(await page.$('#screen-title.started'))) await tapStart(page);
  check(await page.isDisabled('[data-act="continue"]'), '破關後清掉進行中存檔');
  await page.click('[data-act="chapters"]'); await sleep(600);
  if (pick === 'A') await shot(page, '03b_chapters_cleared');
  await page.click('#screen-chapters .back'); await sleep(500);
  await page.click('[data-act="gallery"]'); await sleep(600);
  await shot(page, pick === 'A' ? '13_gallery' : '13b_gallery_partial');
  await page.context().close();
}

async function saveAndLock() {
  console.log('\n▶ 章節鎖定、🏠 與繼續遊戲');
  const page = await open(BASE);
  await tapStart(page);
  await page.click('[data-act="chapters"]'); await sleep(600);
  check(await page.$$eval('.ch-card:disabled', (a) => a.length) === 8, '全新玩家 8 章全鎖');
  await page.click('#screen-chapters .back'); await sleep(500);
  await page.click('[data-act="new"]');
  let n = 0;
  await advance(page, 'A', (s) => s.waiting && s.ch === 0 && s.who === '玲玲' && ++n > 0);
  const before = await info(page);
  await page.click('#btn-home'); await sleep(400);
  await shot(page, '14_confirm_home');
  check((await page.textContent('.modal-box')).includes('目前進度已自動儲存'), '劇情中 🏠 出現確認視窗');
  await page.click('.modal-box .btn:has-text("回主畫面")'); await sleep(700);
  await page.click('[data-act="chapters"]'); await sleep(500);
  await shot(page, '03_chapters_locked');
  check(await page.$$eval('.ch-card:disabled', (a) => a.length) === 7, '玩到序幕後只解鎖序幕');
  await page.click('#screen-chapters .back'); await sleep(500);
  await page.click('[data-act="continue"]'); await sleep(1200);
  const after = await info(page);
  check(after.i === before.i && after.text === before.text && after.bg === before.bg && after.bgm === before.bgm && after.aff === before.aff, '繼續遊戲完整還原', after.text);
  await shot(page, '14b_restored');

  // 自動播放在確認視窗開著時要停
  await page.evaluate(() => window.VN.setMode('auto'));
  await page.click('#btn-home');
  const i1 = (await info(page)).i; await sleep(4500);
  check((await info(page)).i === i1, '視窗開著時自動播放暫停');
  await page.click('.modal-box .btn:has-text("繼續遊戲")'); await sleep(5000);
  check((await info(page)).i !== i1, '關閉視窗後自動播放繼續');
  await page.evaluate(() => window.VN.setMode(''));

  // 靜音
  await page.click('#screen-play .mute-btn');
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('mentaiko3_settings')).muted === true), '喇叭鍵靜音並存檔');
  await page.click('#screen-play .mute-btn');

  // 左上角 7 連點
  await page.click('#btn-home'); await page.click('.modal-box .btn:has-text("回主畫面")'); await sleep(600);
  for (let k = 0; k < 7; k++) await page.click('#secret');
  await page.click('[data-act="chapters"]'); await sleep(500);
  check(await page.$$eval('.ch-card:disabled', (a) => a.length) === 0, '左上角連點 7 下全部解鎖');
  await page.click('.ch-card:nth-child(6)'); await sleep(500);
  const ch5 = await info(page);
  check(ch5.ch === 5 && ch5.aff === 8 + 1, '從第五幕進入（無快照）用預設好感度：前面選項數＋格鬥數', ch5.aff);
  // 有快照時用快照
  await page.click('#btn-home'); await page.click('.modal-box .btn:has-text("回主畫面")'); await sleep(600);
  await page.evaluate(() => window.App.store.snapshot(5, 19));
  await page.click('[data-act="chapters"]'); await sleep(400);
  await page.click('.ch-card:nth-child(6)'); await sleep(500);
  check((await info(page)).aff === 19, '有快照時用快照值');
  await page.context().close();
}

async function fights() {
  console.log('\n▶ 實際打兩段格鬥');
  const page = await open(BASE);
  await tapStart(page);
  for (let k = 0; k < 7; k++) await page.click('#secret');
  await page.click('[data-act="chapters"]'); await sleep(500);
  await page.click('.ch-card:nth-child(5)');
  const toFight = () => advance(page, 'A', (s) => s.screen === 'screen-fight');
  await toFight();
  await sleep(1500);

  // 🏠
  await page.click('#f-home'); await sleep(400);
  await shot(page, '15_fight_confirm_home');
  const g1 = await page.evaluate(() => window.Fight.peek());
  await sleep(1000);
  const g2 = await page.evaluate(() => window.Fight.peek());
  check(g1.paused && JSON.stringify(g1.enemies) === JSON.stringify(g2.enemies), '格鬥中 🏠：先暫停並出現確認視窗');
  await page.click('.modal-box .btn:has-text("回主畫面")'); await sleep(700);
  await page.click('[data-act="continue"]'); await sleep(900);
  const g3 = await page.evaluate(() => window.Fight.peek());
  check(g3 && g3.n === 1 && g3.wave === 1 && g3.p.hp === 100, '回主畫面後「繼續遊戲」從關卡一開頭開始');

  const r1 = await playFight(page, { normal: '08_fight1', ult: '08b_fight1_ult', clear: '08c_fight1_clear' });
  check(r1.waves === 3 && r1.maxEnemies <= 4, '關卡一打完', JSON.stringify(r1));
  check(r1.ults >= 1, '關卡一用過大招', r1.ults);
  await advance(page, 'A', (s) => s.screen === 'screen-fight');
  const r2 = await playFight(page, { talk: '09a_boss_talk', boss: '09_boss', ult: '09b_stage2_ult', normal: '09c_stage2' });
  check(r2.waves === 3, '關卡二與怡亘打完', JSON.stringify(r2));
  await sleep(800);
  const st = await info(page);
  check(st.screen === 'screen-play' && st.ch === 5, '打完回到劇情');
  await page.context().close();
}

async function extras() {
  console.log('\n▶ 打字、快轉、對話紀錄、設定、視訊中續玩、缺圖提示');
  let page = await open(BASE, { textSpeed: 'slow' });
  await tapStart(page);
  await page.click('[data-act="settings"]'); await sleep(500);
  await shot(page, '17_settings');
  await page.$eval('input[data-set="bgm"]', (i) => { i.value = 30; i.dispatchEvent(new Event('input')); });
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('mentaiko3_settings')).bgm === 0.3), 'BGM 滑桿寫入設定');
  await page.click('.modal-box .btn:has-text("關閉")');
  await page.click('[data-act="new"]');
  await page.waitForFunction(() => (document.querySelector('#text .typed') || document.querySelector('#text')).textContent.length > 2);
  const a = await info(page);
  await page.click('#dialog'); await sleep(250);
  const b = await info(page);
  check(b.i === a.i && b.text.length > a.text.length, '打字中點一下：整句顯示、不前進');
  await page.click('#dialog'); await sleep(900);
  check((await info(page)).i === a.i + 1, '再點一下才前進');
  // 讀到第一個選項，再重新開始快轉
  await page.evaluate(() => { window.App.settings.textSpeed = 'instant'; });
  await advance(page, 'A', (s) => s.choices);
  await page.click('#btn-menu'); await page.click('.modal-box .btn:has-text("對話紀錄")'); await sleep(300);
  const lines = await page.$$eval('.log-line', (l) => l.length);
  check(lines >= 8, '對話紀錄有內容', lines);
  await page.click('.modal-box .btn:has-text("關閉")');
  await page.click('#btn-home'); await page.click('.modal-box .btn:has-text("回主畫面")'); await sleep(600);
  await page.click('[data-act="new"]'); await sleep(3200);
  await page.click('#btn-menu'); await page.click('.modal-box .btn:has-text("快轉")');
  await page.waitForSelector('#choices.show', { timeout: 20000 });
  check(await page.evaluate(() => window.VN.mode === ''), '快轉遇到選項停下');
  await page.click('#choices [data-key="B"]'); await sleep(900);
  const c = await info(page);
  await page.evaluate(() => window.VN.setMode('skip')); await sleep(900);
  check((await info(page)).i === c.i, '快轉不跳過沒讀過的句子');
  await page.context().close();

  // 視訊通話中回主畫面再續玩
  page = await open(BASE);
  await tapStart(page);
  for (let k = 0; k < 7; k++) await page.click('#secret');
  await page.click('[data-act="chapters"]'); await sleep(500);
  await page.click('.ch-card:nth-child(4)');
  await advance(page, 'A', (s) => s.waiting && s.call && s.who === '怡亘');
  const d = await info(page);
  await page.click('#btn-home'); await page.click('.modal-box .btn:has-text("回主畫面")'); await sleep(700);
  await page.click('[data-act="continue"]'); await sleep(1300);
  const e = await info(page);
  check(e.i === d.i && e.call && await page.isVisible('#subtitle') && await page.isVisible('.phone'), '視訊通話中續玩可還原');
  await page.context().close();

  // 缺圖提示（故意讓一張圖失敗，不列入錯誤統計）
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p2 = await context.newPage();
  const logs = [];
  p2.on('console', (m) => logs.push(m.text()));
  await p2.route('**/yurou_happy.webp', (r) => r.fulfill({ status: 404, body: '' }));
  await p2.goto(BASE);
  await p2.waitForSelector('#load-anyway:not(.hidden)');
  check((await p2.textContent('#load-errors')).includes('找不到素材：assets/sprites/yurou_happy.webp') && logs.some((t) => t.includes('yurou_happy.webp')), '缺圖時畫面與 console 都有完整路徑');
  await context.close();
}

async function fileProtocol() {
  console.log('\n▶ file:// 開啟');
  const page = await open(pathToFileURL(join(ROOT, 'index.html')).href);
  await tapStart(page);
  await page.click('[data-act="new"]');
  await advance(page, 'A', (s) => s.waiting && s.who === '玲玲');
  const imgs = await page.evaluate(() => [window.App.images.size, [...document.querySelectorAll('#screen-play img')].filter((i) => i.getAttribute('src') && !i.naturalWidth).length]);
  check(imgs[0] >= 90 && imgs[1] === 0, 'file:// 圖片全部載入', `預載 ${imgs[0]} 張`);
  await shot(page, '16_file_protocol');
  // file:// 下的格鬥（畫布使用本機圖片）
  await page.click('#btn-home'); await page.click('.modal-box .btn:has-text("回主畫面")');
  await page.evaluate(() => { window.App.store.unlockChapter(4); });
  await sleep(500);
  await page.click('[data-act="chapters"]'); await sleep(500);
  await page.click('.ch-card:nth-child(5)');
  await advance(page, 'A', (s) => s.screen === 'screen-fight');
  await installBot(page); await sleep(5000);
  check(await page.evaluate(() => window.Fight.peek()?.mode === 'play'), 'file:// 格鬥可以執行');
  await page.context().close();
}

const only = process.env.ONLY?.split(',');
// 預期總分：自動過關時每場格鬥 +2，選項分數直接從劇本資料加總
const story = JSON.parse(readFileSync(join(ROOT, 'js/story.js'), 'utf8').replace(/^[\s\S]*?window\.STORY = /, '').replace(/;\s*$/, ''));
const expected = (idx) => 4 + story.chapters.flatMap((c) => c.events).filter((e) => e.type === 'choice').reduce((s, c) => s + c.options[idx].score, 0);
const steps = {
  saveAndLock,
  a: () => fullRun('A', '12_ending_A', expected(0)),
  b: () => fullRun('B', '12b_ending_B', expected(1)),
  fights,
  fileProtocol,
  extras,
};
for (const [name, fn] of Object.entries(steps)) {
  if (only && !only.includes(name)) continue;
  try { await fn(); } catch (e) { check(false, `${name} 中斷`, e.message.split('\n')[0]); }
}
await browser.close();
console.log(`\nconsole 錯誤／警告／404：${errors.length}`);
for (const e of [...new Set(errors)].slice(0, 30)) console.log('  ' + e);
console.log(failures || errors.length ? `✘ ${failures} 項未通過` : '✔ 全部通過');
process.exit(failures || errors.length ? 1 : 0);
