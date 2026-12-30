// script.md → js/story.js（window.STORY）。改了劇本就重跑：node tools/parse-script.mjs
// 順便掃描 assets/bgm/：有放 mp3 的曲目會記在 STORY.bgmFiles，遊戲只載入清單上的檔案（避免 404）。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const manifest = JSON.parse(read('assets/manifest.json'));
const script = read('script.md').replace(/\r\n/g, '\n');
const errors = [];

const BGM_RULES = [
  [/主旋律變奏/, 'piano_soft_reprise'], [/鋼琴獨奏/, 'piano_solo_sad'], [/輕柔鋼琴/, 'piano_soft'],
  [/輕快吉他/, 'guitar_light'], [/熱鬧人聲/, 'market_bustle'], [/慵懶爵士/, 'jazz_lazy'],
  [/低沉弦樂/, 'strings_tense'], [/低沉鼓點/, 'drums_low'], [/緊張電子鼓/, 'electro_tense'], [/^無/, 'none'],
];

const start = script.indexOf('\n## 序幕');
const end = script.indexOf('\n## 結局與好感度彩蛋');
const tableEnd = script.indexOf('\n## 選項對照表');
if (start < 0 || end < 0 || tableEnd < 0) throw new Error('找不到序幕／結局／選項對照表的標題');

const chapterNames = [...script.slice(start, end).matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
const chapters = script.slice(start, end).split(/^## .+$/m).slice(1)
  .map((body, i) => ({ title: chapterNames[i], events: parseChapter(body, i) }));

function lineEvent(p) {
  let m;
  if ((m = p.match(/^📱(.+?)：「(.*)」$/s))) return { type: 'phone', who: m[1], text: m[2] };
  if ((m = p.match(/^(\S+?)（內心）：(.+)$/s))) return { type: 'narration', who: m[1], text: m[2] };
  if ((m = p.match(/^([^：（「【*]+?)(?:（(.+?)）)?：「(.*)」$/s))) {
    const [, who, note, text] = m;
    if (note === '電話') return { type: 'line', who, text, radio: true };
    return { type: 'line', who, ...(note ? { expr: note } : {}), text };
  }
  return null;
}

function parseChapter(body, ci) {
  const paras = body.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  const ev = [];
  let choice = null, opt = -1, pendingFight = null;
  const jumps = [];
  for (let k = 0; k < paras.length; k++) {
    const p = paras[k];
    let m;
    if (p.startsWith('- ')) continue;                                   // 格鬥條列說明
    if (pendingFight && !p.startsWith('【')) {                           // 頭目戰前的對白
      const e = lineEvent(p); if (e) { pendingFight.preBoss.push(e); continue; }
    }
    if ((m = p.match(/^【場景】(.+?)(?:｜BGM：(.+))?$/))) {
      const e = { type: 'scene', text: m[1].trim() };
      if (m[2]) {
        const rule = BGM_RULES.find(([re]) => re.test(m[2].trim()));
        if (rule) e.bgm = rule[1]; else errors.push(`看不懂的 BGM 提示：${m[2]}`);
      }
      const hit = manifest.sceneToBackground.find((r) => e.text.includes(r.match));
      if (!hit || !manifest.backgrounds[hit.bg]) errors.push(`場景比對不到背景：${e.text}`);
      else { e.bg = hit.bg; if (hit.filter) e.filter = hit.filter; }
      ev.push(e); continue;
    }
    if (p.startsWith('【視角切換】')) {
      const who = p.match(/「(.+?)」/)?.[1];
      ev.push({ type: 'pov', who }); continue;
    }
    if ((m = p.match(/^【演出】(.+)$/s))) {
      pendingFight = null;
      const text = m[1];
      const kind = /視訊通話/.test(text) ? 'videocall' : /通話中斷/.test(text) ? 'hangup' : /速度線/.test(text) ? 'dash'
        : /向內變黑/.test(text) ? 'blackout' : /ROUND/.test(text) ? 'round' : /CLEAR/.test(text) ? 'clear'
        : /吱呀/.test(text) ? 'door' : /CG 解鎖/.test(text) ? 'cg' : null;
      if (!kind) { errors.push(`看不懂的演出：${text}`); continue; }
      const e = { type: 'effect', kind };
      if (kind === 'round') e.n = Number(text.match(/ROUND (\d+)/)[1]);
      if (kind === 'cg') {
        e.name = text.match(/「(.+?)」/)[1];
        if (!manifest.cg[e.name]) errors.push(`找不到 CG：${e.name}`);
      }
      ev.push(e); continue;
    }
    if ((m = p.match(/^【格鬥關卡 (\d+)】/))) {
      const e = { type: 'fight', n: Number(m[1]), preBoss: [] };
      ev.push(e); pendingFight = e; continue;
    }
    if ((m = p.match(/^【選擇 (\d+)】(.+)$/))) {
      choice = { type: 'choice', n: Number(m[1]), prompt: m[2], options: [] };
      opt = -1; ev.push(choice); continue;
    }
    if ((m = p.match(/^\*\*([AB])｜(.+?)（好感 \+(\d+)）\*\*$/))) {
      if (!choice) { errors.push(`選項沒有對應的【選擇】：${p}`); continue; }
      if (opt >= 0) { jumps.push(ev.length); ev.push({ type: 'jump' }); }
      const o = { key: m[1], text: m[2], score: Number(m[3]), start: ev.length };
      if (o.text.startsWith('📱')) o.bubble = true;
      const sent = o.text.match(/^傳訊息給.+?：「(.+)」$/);
      if (sent) o.sent = sent[1];
      choice.options.push(o); opt++; continue;
    }
    if (p === '【合流】') {
      jumps.forEach((j) => { ev[j].to = ev.length; }); jumps.length = 0;
      ev.push({ type: 'merge' }); choice = null; opt = -1; continue;
    }
    const e = lineEvent(p);
    if (e) ev.push(e); else errors.push(`[${chapterNames[ci]}] 看不懂的段落：${p}`);
  }
  return ev;
}

// ── 服裝：依 manifest.outfitRules 標在每個場景上 ──
function position(label) {
  const [name, sub] = label.split('：');
  if (name === '結局') return [chapters.length, 0];
  const ci = chapters.findIndex((c) => c.title.startsWith(name));
  if (ci < 0) throw new Error(`outfitRules 看不懂：${label}`);
  if (!sub) return [ci, null];
  const si = chapters[ci].events.findIndex((e) => e.type === 'scene' && (e.text.includes(sub) || (sub === '醫院' && e.text.includes('急診'))));
  if (si < 0) throw new Error(`outfitRules 找不到場景：${label}`);
  return [ci, si];
}
const rules = (manifest.outfitRules['語柔'] || []).map((r) => {
  const a = position(r.from), b = position(r.to);
  // 沒指定場景的「from」從章節開頭算起；「to」含整章（指定場景時，含到該場景結束）
  const from = a[0] * 10000 + (a[1] ?? 0);
  let toIdx = 9999;
  if (b[1] !== null && b[0] < chapters.length) {
    const next = chapters[b[0]].events.findIndex((e, i) => i > b[1] && e.type === 'scene');
    toIdx = next < 0 ? 9999 : next - 1;
  }
  return { from, to: b[0] * 10000 + toIdx, outfit: r.outfit };
});
const outfitAt = (ci, i) => rules.filter((r) => ci * 10000 + i >= r.from && ci * 10000 + i <= r.to).pop()?.outfit ?? 'casual';
chapters.forEach((c, ci) => c.events.forEach((e, i) => { if (e.type === 'scene') e.outfit = outfitAt(ci, i); }));

// ── 結局彩蛋表 ──
const epilogues = [...script.slice(end, tableEnd).matchAll(/^\| (\d+)–(\d+) \| (.+?) \|$/gm)].map((m) => {
  const raw = m[3];
  const cg = raw.match(/＋解鎖「(.+?)」/)?.[1];
  const e = lineEvent(raw.replace(/＋解鎖.*$/, ''));
  if (!e) errors.push(`看不懂的彩蛋台詞：${raw}`);
  return { min: Number(m[1]), max: Number(m[2]), line: e, ...(cg ? { cg } : {}) };
});
const endingText = script.slice(end, tableEnd).match(/^HAPPY END｜(.+)$/m)?.[1];

// ── 檢查 ──
const choices = chapters.flatMap((c) => c.events.filter((e) => e.type === 'choice'));
const fights = chapters.flatMap((c) => c.events.filter((e) => e.type === 'fight'));
const expressionsUsed = new Set();
function checkSprite(e, outfit) {
  if (!['line', 'narration'].includes(e.type) || !e.expr) return;
  const ch = manifest.characters[e.who];
  if (!ch) { if (!manifest.noSprite.includes(e.who)) errors.push(`清單裡沒有角色：${e.who}`); return; }
  const set = ch.outfits[outfit] || ch.outfits.default || Object.values(ch.outfits)[0];
  if (!set[e.expr]) errors.push(`找不到立繪：${e.who}（${e.expr}）服裝 ${outfit}`);
  else expressionsUsed.add(`${e.who}/${outfit}/${e.expr}`);
}
chapters.forEach((c, ci) => {
  let outfit = outfitAt(ci, 0);
  c.events.forEach((e) => {
    if (e.type === 'scene') outfit = e.outfit;
    checkSprite(e, outfit);
    (e.preBoss || []).forEach((l) => checkSprite(l, outfit));
  });
});
epilogues.forEach((x) => x.line && checkSprite(x.line, outfitAt(chapters.length, 0)));

const sum = (f) => choices.reduce((s, c) => s + f(...c.options.map((o) => o.score)), 0);
const expect = (label, got, want) => {
  console.log(`${got === want ? '✓' : '✗'} ${label}：${got}（應為 ${want}）`);
  if (got !== want) errors.push(`${label} 不符`);
};
expect('章節數', chapters.length, 8);
expect('選項數', choices.length, 12);
expect('每題兩個選項', choices.filter((c) => c.options.length === 2).length, 12);
expect('格鬥事件', fights.length, 2);
expect('全選最高分加總', sum(Math.max), 24);
expect('全選最低分加總', sum(Math.min), 12);
expect('結局彩蛋', epilogues.length, 3);
console.log(`✓ 使用到的立繪組合：${expressionsUsed.size} 種`);

// 一條路線上看得到的句數（估算時長用）
function visible(pick) {
  let n = 0;
  for (const c of chapters) {
    for (let i = 0; i < c.events.length; i++) {
      const e = c.events[i];
      if (['line', 'narration', 'phone'].includes(e.type)) n++;
      if (e.type === 'fight') n += e.preBoss.length;
      if (e.type === 'choice') i = e.options[pick].start - 1;
      if (e.type === 'jump') i = e.to - 1;
    }
  }
  return n + 1; // 結局彩蛋一句
}
const counts = [visible(0), visible(1)];
for (const [i, n] of counts.entries()) {
  const min = (n * 2.1 + 12 * 5 + 2 * 80) / 60;
  console.log(`  全選 ${'AB'[i]}：可見 ${n} 句，估計 ${min.toFixed(1)} 分鐘`);
}

if (errors.length) { console.error('\n解析失敗：\n' + [...new Set(errors)].map((e) => ' - ' + e).join('\n')); process.exit(1); }

const bgmDir = path.join(root, 'assets/bgm');
const bgmFiles = fs.existsSync(bgmDir)
  ? manifest.bgm.ids.filter((id) => fs.readdirSync(bgmDir).includes(`${id}.mp3`)) : [];
const story = { chapters, epilogues, endingTitle: endingText, bgmFiles };
fs.writeFileSync(path.join(root, 'js/story.js'),
  `// 由 tools/parse-script.mjs 從 script.md 產生，請勿手改\nwindow.STORY = ${JSON.stringify(story, null, 1)};\n`);
console.log(`✓ 已寫出 js/story.js（偵測到 ${bgmFiles.length} 首 mp3）`);
