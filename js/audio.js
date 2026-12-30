// 背景音樂與音效。全部用 Web Audio API 即時合成；assets/bgm/<曲目id>.mp3 存在時改播檔案。
// 樂譜格式：melody 為「音名+八度/拍數」（預設 1 拍），R 為休止；pattern 依和弦自動產生伴奏。
(() => {
'use strict';

const WARM_CHORDS = ['D', 'Bm7', 'Gmaj7', 'A7sus4', 'D', 'F#m7', 'Gmaj7', 'A', 'Bm', 'F#m', 'Gmaj7', 'D/F#', 'Em7', 'A7', 'D', 'D'];
const WARM_MELODY = `
  A4/2 F#4 A4 | B4/1.5 A4/.5 F#4/2 | G4 B4 D5/2 | E5/1.5 D5/.5 A4/2 |
  F#5/2 E5 D5 | C#5/1.5 A4/.5 E4/2 | G4 A4 B4 D5 | C#5/3 R |
  D5/2 F#5 E5 | C#5/2 A4/2 | B4 D5 F#5/2 | E5/1.5 D5/.5 A4/2 |
  G4 B4 E5 D5 | C#5/2 E4/2 | D5/3 F#4 | D4/3 R`;

const THEME_CHORDS = ['Bb', 'Gm7', 'Eb', 'F', 'Bb', 'Dm7', 'Eb', 'F7', 'Gm', 'Dm', 'Eb', 'Bb/D', 'Cm7', 'F7', 'Bb', 'Bb'];
const THEME_MELODY = `
  F4/.5 Bb4/.5 D5 C5/.5 Bb4/.5 F4 | G4/.5 Bb4/.5 D5/1.5 R/1.5 | Eb5 D5/.5 C5/.5 Bb4 G4 | A4/.5 C5/.5 F5/2 R |
  F4/.5 Bb4/.5 D5 F5/.5 D5/.5 Bb4 | A4 C5/.5 D5/.5 F5/2 | G5/.5 F5/.5 Eb5 D5 C5 | A4/3 R |
  D5 Bb4/.5 D5/.5 G5/1.5 F5/.5 | F5 D5/.5 A4/.5 D5/2 | Eb5 G5/.5 F5/.5 Eb5 C5 | D5/1.5 Bb4/.5 F4/2 |
  Eb4/.5 G4/.5 C5 Eb5 D5 | C5/1.5 A4/.5 F4 A4 | Bb4/2 D5 F4 | Bb4/3 R`;

const TRACKS = {
  title_theme: {
    bpm: 112, bpb: 4, reverb: 0.3,
    chords: THEME_CHORDS,
    parts: [
      { inst: 'marimba', vel: 0.3, melody: THEME_MELODY },
      { inst: 'flute', vel: 0.07, melody: THEME_MELODY, from: 8 },
      { inst: 'pluck', vel: 0.09, pattern: 'skip' },
      { inst: 'bass', vel: 0.2, pattern: 'twostep' },
      { inst: 'kick', vel: 0.16, pattern: 'kicks' },
      { inst: 'brush', vel: 0.05, pattern: 'backbeat' },
    ],
  },

  piano_soft: {
    bpm: 70, bpb: 4, reverb: 0.45,
    chords: WARM_CHORDS,
    parts: [
      { inst: 'piano', vel: 0.34, melody: WARM_MELODY },
      { inst: 'piano', vel: 0.13, pattern: 'roll' },
      { inst: 'pad', vel: 0.035, pattern: 'pad', from: 8 },
    ],
  },

  piano_soft_reprise: {
    bpm: 62, bpb: 4, reverb: 0.55,
    chords: WARM_CHORDS,
    parts: [
      { inst: 'keys', vel: 0.26, melody: WARM_MELODY },
      { inst: 'piano', vel: 0.12, pattern: 'roll' },
      { inst: 'strings', vel: 0.05, pattern: 'pad' },
      { inst: 'flute', vel: 0.05, melody: WARM_MELODY, from: 8 },
      { inst: 'bass', vel: 0.12, pattern: 'root' },
    ],
  },

  guitar_light: {
    bpm: 90, bpb: 4, reverb: 0.3,
    chords: ['A', 'E/G#', 'F#m7', 'Dmaj7', 'A', 'C#m7', 'Dmaj7', 'E7sus4', 'F#m', 'C#m', 'Dmaj7', 'A', 'Bm7', 'E7', 'A', 'A'],
    parts: [
      { inst: 'flute', vel: 0.13, melody: `
        C#5/1.5 B4/.5 A4/2 | B4 G#4 E4/2 | A4 C#5 E5/1.5 C#5/.5 | D5/3 R |
        E5/1.5 C#5/.5 A4/2 | G#4 B4 E5/2 | F#5 E5 C#5 A4 | B4/3 R |
        A4 C#5 F#5/2 | E5/1.5 C#5/.5 G#4/2 | F#4 A4 D5 C#5 | C#5/2 E4/2 |
        D4 F#4 B4 A4 | G#4/2 B4/2 | A4/4 | R/4` },
      { inst: 'pluck', vel: 0.2, pattern: 'finger' },
      { inst: 'bass', vel: 0.15, pattern: 'root' },
    ],
  },

  market_bustle: {
    bpm: 104, bpb: 4, reverb: 0.22, noise: 0.012,
    chords: ['G', 'Em7', 'Am7', 'D7', 'G', 'Bm7', 'C', 'D', 'C', 'D', 'Bm7', 'Em', 'Am7', 'D7', 'G', 'G'],
    parts: [
      { inst: 'marimba', vel: 0.27, melody: `
        D5/.5 B4/.5 G4 A4/.5 B4/.5 D5 | E5/.5 D5/.5 B4 G4/2 | C5/.5 E5/.5 A4 C5/.5 E5/.5 G5 | F#5/.5 E5/.5 D5/1.5 R/1.5 |
        B4/.5 D5/.5 G5 F#5/.5 E5/.5 D5 | D5 F#5/.5 D5/.5 B4/2 | E5/.5 G5/.5 E5 C5 E5 | D5/2 A4 R |
        E5 G5/.5 E5/.5 C5/2 | F#5 A5/.5 F#5/.5 D5/2 | D5 B4/.5 D5/.5 F#5 D5 | E5/3 R |
        C5/.5 B4/.5 A4 E5 C5 | A4/.5 C5/.5 D5 F#5 A4 | G4 B4 D5 B4 | G4/2 R/2` },
      { inst: 'pluck', vel: 0.1, pattern: 'skip' },
      { inst: 'bass', vel: 0.19, pattern: 'twostep' },
      { inst: 'tick', vel: 0.02, pattern: 'hats' },
      { inst: 'brush', vel: 0.035, pattern: 'backbeat' },
    ],
  },

  jazz_lazy: {
    bpm: 72, bpb: 4, reverb: 0.42, swing: 0.17,
    chords: ['Fmaj7', 'Dm7', 'Gm7', 'C7', 'Am7', 'D7', 'Gm9', 'C9', 'Bbmaj7', 'Bbm7', 'Am7', 'Dm7', 'Gm7', 'C7sus4', 'Fmaj7', 'C7'],
    parts: [
      { inst: 'keys', vel: 0.23, melody: `
        R/.5 A4/.5 C5 E5/2 | D5/1.5 C5/.5 A4/2 | R/.5 Bb4/.5 D5 F5/1.5 D5/.5 | E5/3 R |
        R/.5 C5/.5 E5 G5 E5 | F#5/1.5 D5/.5 A4/2 | Bb4 D5 A4/2 | G4/3 R |
        D5/1.5 F5/.5 A4/2 | Db5/1.5 F5/.5 Ab4/2 | C5 E5 G4/2 | F4 A4 D5/2 |
        Bb4 D5 F5 D5 | Bb4/2 G4/2 | A4/3 R | R/4` },
      { inst: 'keys', vel: 0.075, pattern: 'comp' },
      { inst: 'bass', vel: 0.18, pattern: 'walk' },
      { inst: 'tick', vel: 0.014, pattern: 'hats' },
      { inst: 'brush', vel: 0.035, pattern: 'backbeat' },
    ],
  },

  strings_tense: {
    bpm: 64, bpb: 4, reverb: 0.5,
    chords: ['Fm', 'Db', 'Bbm7', 'C7sus4', 'Fm', 'Ab/Eb', 'Db', 'C', 'Bbm', 'Fm/Ab', 'Gm7b5', 'C', 'Db', 'Bbm7', 'C7sus4', 'C'],
    parts: [
      { inst: 'strings', vel: 0.13, melody: `
        C4/4 | Db4/2 F4/2 | Ab4/3 F4 | G4/4 |
        Ab4/2 F4/2 | Eb4/3 C4 | Db4/2 Ab4/2 | G4/4 |
        F4/2 Bb4/2 | C5/3 Ab4 | Bb4/2 G4/2 | E4/4 |
        F4/2 Ab4/2 | Db5/2 Bb4/2 | G4/4 | R/4` },
      { inst: 'pad', vel: 0.055, pattern: 'pad' },
      { inst: 'bass', vel: 0.2, pattern: 'root' },
      { inst: 'pluck', vel: 0.07, pattern: 'drip' },
    ],
  },

  drums_low: {
    bpm: 62, bpb: 4, reverb: 0.5,
    chords: ['Bm', 'Bm', 'G', 'F#', 'Bm', 'Bm', 'Em', 'F#', 'Bm', 'G', 'Em', 'F#', 'Bm', 'Bm', 'G', 'F#'],
    parts: [
      { inst: 'kick', vel: 0.4, pattern: 'heart' },
      { inst: 'boom', vel: 0.16, pattern: 'march', from: 8 },
      { inst: 'pad', vel: 0.06, pattern: 'drone' },
      { inst: 'strings', vel: 0.09, melody: `
        B3/4 | R/4 | D4/4 | C#4/4 | F#4/4 | R/4 | E4/4 | C#4/3 R |
        D4/4 | B3/4 | G4/4 | F#4/4 | D4/4 | R/4 | B3/4 | A#3/3 R` },
    ],
  },

  electro_tense: {
    bpm: 122, bpb: 4, reverb: 0.28,
    chords: ['Am', 'Am', 'F', 'G', 'Am', 'Am', 'Dm', 'E7', 'Am', 'C', 'F', 'G', 'F', 'G', 'E7', 'E7'],
    parts: [
      { inst: 'kick', vel: 0.24, pattern: 'four' },
      { inst: 'brush', vel: 0.05, pattern: 'backbeat' },
      { inst: 'tick', vel: 0.018, pattern: 'hats' },
      { inst: 'bass', vel: 0.17, pattern: 'pulse8' },
      { inst: 'pluck', vel: 0.09, pattern: 'ripple' },
      { inst: 'keys', vel: 0.13, melody: `
        R/4 | R/2 E4 A4 | C5/4 | B4/2 D5/2 | R/4 | R/2 C5 E5 | D5/2 F4/2 | G#4/3 R |
        A4/2 E5/2 | G4/2 E4/2 | F4 A4 C5/2 | D5/3 R | C5/2 A4/2 | B4/2 D5/2 | B4/4 | R/4` },
    ],
  },

  fight_theme: {
    bpm: 136, bpb: 4, reverb: 0.22,
    chords: ['Dm', 'Bb', 'C', 'Dm', 'Dm', 'Bb', 'C', 'A', 'Bb', 'C', 'Am', 'Dm', 'Gm', 'C', 'A', 'A'],
    parts: [
      { inst: 'horn', vel: 0.14, melody: `
        D4/.5 F4/.5 A4 D5/1.5 C5/.5 | Bb4 A4/.5 F4/.5 D4/2 | E4/.5 G4/.5 C5 E5 D5/.5 C5/.5 | D5/3 R |
        A4/.5 D5/.5 F5 E5 D5 | D5/1.5 Bb4/.5 F4/2 | G4 C5 E5/1.5 C5/.5 | C#5/3 R |
        D5 D5/.5 F5/.5 D5 Bb4 | E5 E5/.5 G5/.5 E5 C5 | C5 E5 A4 C5 | D5/2 F4/2 |
        G4/.5 Bb4/.5 D5 G5 F5 | E5 C5 G4 C5 | C#5 E5 A4 C#5 | E5/2 R/2` },
      { inst: 'bass', vel: 0.19, pattern: 'pulse8' },
      { inst: 'pluck', vel: 0.07, pattern: 'skip' },
      { inst: 'kick', vel: 0.24, pattern: 'four' },
      { inst: 'brush', vel: 0.07, pattern: 'backbeat' },
      { inst: 'tick', vel: 0.018, pattern: 'hats' },
      { inst: 'strings', vel: 0.04, pattern: 'pad' },
    ],
  },

  boss_theme: {
    bpm: 148, bpb: 4, reverb: 0.26,
    chords: ['Gm', 'Gm', 'Eb', 'D', 'Gm', 'Ab', 'Eb', 'D7', 'Cm', 'Gm', 'Ab', 'D', 'Cm', 'Eb', 'D7', 'D7'],
    parts: [
      { inst: 'horn', vel: 0.15, melody: `
        G4/1.5 Bb4/.5 D5 C#5 | D5/2 Bb4 G4 | G4 Bb4 Eb5 D5 | F#4/2 A4/2 |
        Bb4/1.5 D5/.5 G5 F#5 | Eb5/2 C5 Ab4 | Bb4 Eb5 G5 Eb5 | D5/3 R |
        Eb5 D5 C5 G4 | D5/1.5 Bb4/.5 G4/2 | C5 Eb5 Ab5 G5 | F#5/2 D5/2 |
        G4 C5 Eb5 G5 | Bb4/2 G4/2 | A4 C5 F#4 A4 | D5/2 R/2` },
      { inst: 'bass', vel: 0.19, pattern: 'pulse8' },
      { inst: 'pluck', vel: 0.08, pattern: 'ripple' },
      { inst: 'kick', vel: 0.24, pattern: 'drive' },
      { inst: 'brush', vel: 0.075, pattern: 'backbeat' },
      { inst: 'tick', vel: 0.02, pattern: 'hats' },
      { inst: 'boom', vel: 0.12, pattern: 'march' },
    ],
  },

  piano_solo_sad: {
    bpm: 66, bpb: 3, reverb: 0.55,
    chords: ['Em', 'C', 'G', 'D/F#', 'Em', 'C', 'Am7', 'B7', 'C', 'D', 'Bm7', 'Em', 'Am7', 'D7', 'B7sus4', 'B7'],
    parts: [
      { inst: 'piano', vel: 0.33, melody: `
        B4/2 G4 | E4/2 G4 | D5/2 B4 | A4/3 |
        G4 B4 E5 | E5/2 C5 | A4 C5 E5 | D#5/3 |
        E5/2 G5 | F#5/2 D5 | D5 B4 F#4 | G4/3 |
        C5/2 A4 | F#4 A4 C5 | E4/2 F#4 | D#4/3` },
      { inst: 'piano', vel: 0.12, pattern: 'sway' },
    ],
  },

  ending_theme: {
    bpm: 72, bpb: 4, reverb: 0.55,
    chords: THEME_CHORDS,
    parts: [
      { inst: 'piano', vel: 0.32, melody: THEME_MELODY },
      { inst: 'piano', vel: 0.12, pattern: 'roll' },
      { inst: 'strings', vel: 0.05, pattern: 'pad' },
      { inst: 'flute', vel: 0.05, melody: THEME_MELODY, from: 8 },
      { inst: 'bass', vel: 0.12, pattern: 'root' },
    ],
  },
};

const LOOKAHEAD = 1.2;      // 秒：預先排程的時間（分頁在背景時計時器會變慢）
const TICK_MS = 120;
const CROSSFADE = 1.5;

let ctx = null;
let master, musicBus, sfxBus, reverb, reverbIn, noiseBuf;
let tickTimer = null;
const players = new Set();
let current = null;          // { id, player }
let wantedId = null;         // 在 AudioContext 建立前就要求播放的曲目
const mp3Status = {};        // id → Promise<boolean>
const compiled = {};
let vol = { bgm: 0.7, sfx: 0.8, muted: false };

// ───────────────────────── 樂理小工具 ─────────────────────────

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const QUAL = {
  '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10],
  m9: [0, 3, 7, 10, 14], '9': [0, 4, 7, 10, 14], sus4: [0, 5, 7], '7sus4': [0, 5, 7, 10],
  add9: [0, 4, 7, 14], dim: [0, 3, 6], m7b5: [0, 3, 6, 10], '5': [0, 7],
};
const pcOf = s => (PC[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12) % 12;

function parseChord(sym) {
  const [main, slash] = sym.split('/');
  const m = main.match(/^([A-G][#b]?)(.*)$/);
  const root = pcOf(m[1]);
  const ivs = QUAL[m[2]];
  if (!ivs) throw new Error(`未知和弦：${sym}`);
  return { root, ivs, pcs: ivs.map(i => (root + i) % 12), bass: slash ? pcOf(slash) : root };
}
// 從 low 開始往上找 count 個和弦音
function tonesFrom(ch, low, count) {
  const out = [];
  for (let n = low; out.length < count && n < low + 48; n++) if (ch.pcs.includes(((n % 12) + 12) % 12)) out.push(n);
  return out;
}
const near = (pc, low) => low + ((pc - low) % 12 + 12) % 12;

function parseMelody(str) {
  const out = [];
  let beat = 0;
  for (const tok of str.replace(/\|/g, ' ').trim().split(/\s+/)) {
    const m = tok.match(/^([A-G][#b]?|R)(-?\d)?(?:\/([\d.]+))?$/);
    if (!m) throw new Error(`看不懂的音符：${tok}`);
    const dur = m[3] ? parseFloat(m[3]) : 1;
    if (m[1] !== 'R') out.push({ beat, dur, midi: pcOf(m[1]) + (parseInt(m[2], 10) + 1) * 12 });
    beat += dur;
  }
  return { notes: out, length: beat };
}

// 伴奏型：回傳 [拍位置, 長度, midi, 力度倍率]
const PATTERNS = {
  roll(ch, bpb, o) {          // 慢慢滾開的分解和弦
    const bass = near(ch.bass, 41), up = tonesFrom(ch, bass + 7, 3);
    return [bass, up[0], up[1], up[2], up[1], up[0]].map((n, i) => [[0, 0.5, 1, 2, 2.75, 3.25][i], 1.4, n, i ? 0.7 : 1]);
  },
  finger(ch) {                // 吉他指彈
    const bass = near(ch.bass, 43), up = tonesFrom(ch, 55, 4);
    return [bass, up[1], up[2], up[3], bass + 7, up[2], up[1], up[2]].map((n, i) => [i * 0.5, 1, n, i % 4 ? 0.65 : 1]);
  },
  skip(ch) { const t = tonesFrom(ch, 57, 3); return [1, 2.5, 3].flatMap(b => t.map(n => [b, 0.3, n, 0.8])); },
  comp(ch) { const t = tonesFrom(ch, 53, 4); return [[0, 1.4], [2.5, 1]].flatMap(([b, d]) => t.map(n => [b, d, n, 1])); },
  drip(ch) { const t = tonesFrom(ch, 60, 3); return [[1.5, 0.5, t[2], 1], [3, 0.5, t[1], 0.7]]; },
  ripple(ch) { const t = tonesFrom(ch, 57, 4); return [0, 1, 2, 3, 2, 1, 2, 3].map((k, i) => [i * 0.5, 0.3, t[k], i % 2 ? 0.6 : 1]); },
  pad(ch) { return tonesFrom(ch, 52, 3).map(n => [0, 4, n, 1]); },
  drone(ch, bpb) { return [[0, bpb, near(ch.root, 40), 1], [0, bpb, near(ch.root, 40) + 7, 0.6]]; },
  root(ch, bpb) { return [[0, bpb, near(ch.bass, 38), 1]]; },
  twostep(ch) { const r = near(ch.bass, 38); return [[0, 0.8, r, 1], [2, 0.8, r + 7, 0.8]]; },
  walk(ch) { const r = near(ch.bass, 38); return [0, 1, 2, 3].map(b => [b, 0.85, r + [0, ch.ivs[1], 7, ch.ivs[1]][b], b ? 0.75 : 1]); },
  pulse8(ch) { const r = near(ch.bass, 38); return Array.from({ length: 8 }, (_, i) => [i * 0.5, 0.4, i === 3 || i === 7 ? r + 7 : r, i % 2 ? 0.65 : 1]); },
  sway(ch) { const bass = near(ch.bass, 41), t = tonesFrom(ch, bass + 7, 3); return [[0, 1.6, bass, 1], [1, 1.4, t[0], 0.7], [2, 1, t[1], 0.6]]; },
  kicks() { return [[0, 0.3, 0, 1], [2, 0.3, 0, 0.8]]; },
  four() { return [0, 1, 2, 3].map(b => [b, 0.3, 0, b % 2 ? 0.75 : 1]); },
  drive() { return [[0, 0.3, 0, 1], [1, 0.3, 0, 0.7], [1.5, 0.3, 0, 0.6], [2, 0.3, 0, 1], [3, 0.3, 0, 0.7]]; },
  heart() { return [[0, 0.3, 0, 1], [0.45, 0.3, 0, 0.55], [2, 0.3, 0, 0.85], [2.45, 0.3, 0, 0.45]]; },
  march(ch, bpb, o, bar) { const h = [[0, 1], [2.5, 0.6], [3, 0.8]]; if (bar % 4 === 3) h.push([3.5, 0.55]); return h.map(([b, v]) => [b, 0.4, 0, v]); },
  hats() { return Array.from({ length: 8 }, (_, i) => [i * 0.5, 0.05, 0, i % 2 ? 1 : 0.5]); },
  backbeat() { return [[1, 0.05, 0, 1], [3, 0.05, 0, 1]]; },
};

function compile(id) {
  if (compiled[id]) return compiled[id];
  const def = TRACKS[id];
  const chords = def.chords.map(parseChord);
  const bars = chords.length;
  const loopBeats = bars * def.bpb;
  const events = [];
  const tr = def.transpose || 0;
  for (const part of def.parts) {
    const from = part.from || 0, to = part.to || bars;
    if (part.melody) {
      const mel = parseMelody(part.melody);
      if (Math.abs(mel.length - loopBeats) > 1e-6) console.warn(`[audio] ${id} 旋律長度 ${mel.length} 拍，應為 ${loopBeats} 拍`);
      for (const n of mel.notes) {
        const bar = Math.floor(n.beat / def.bpb);
        if (bar < from || bar >= to) continue;
        events.push({ beat: n.beat, dur: n.dur, midi: n.midi + tr + (part.shift || 0), inst: part.inst, vel: part.vel });
      }
    } else {
      const gen = PATTERNS[part.pattern];
      for (let bar = from; bar < to; bar++) {
        for (const [b, d, n, v] of gen(chords[bar], def.bpb, part.oct ? part.oct * 12 : 0, bar)) {
          events.push({ beat: bar * def.bpb + b, dur: d, midi: n + tr, inst: part.inst, vel: part.vel * v });
        }
      }
    }
  }
  if (def.swing) for (const e of events) if (Math.abs((e.beat % 1) - 0.5) < 1e-6) e.beat += def.swing;
  events.sort((a, b) => a.beat - b.beat);
  return (compiled[id] = { events, loopBeats, spb: 60 / def.bpm, reverb: def.reverb ?? 0.35, noise: def.noise || 0 });
}

// ───────────────────────── 音色 ─────────────────────────

const hz = m => 440 * Math.pow(2, (m - 69) / 12);

function env(g, t, a, peak, decayTau, sustain, tOff, rel) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.setTargetAtTime(peak * sustain, t + a, decayTau);
  g.gain.setTargetAtTime(0, tOff, rel / 4);
}
function osc(type, f, t, stop, dest, detune = 0) {
  const o = ctx.createOscillator();
  o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune;
  o.connect(dest); o.start(t); o.stop(stop);
  return o;
}
function gainNode(v, dest) { const g = ctx.createGain(); g.gain.value = v; g.connect(dest); return g; }
function lp(freq, q, dest) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq; f.Q.value = q; f.connect(dest); return f; }
function vibrato(target, t, stop, rate, depthCents, delay = 0) {
  const l = ctx.createOscillator(), g = ctx.createGain();
  l.frequency.value = rate; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(depthCents, t + delay + 0.01);
  l.connect(g); g.connect(target); l.start(t); l.stop(stop);
}

// 只用正弦波與三角波（沒有鋸齒波、方波），起音稍緩、高頻用低通收掉，聽起來比較柔和
const VOICES = {
  piano(t, m, dur, v, out) {
    const f = hz(m), tOff = t + Math.max(dur, 0.2), stop = tOff + 1.4;
    const g = gainNode(0, out), filt = lp(Math.min(f * 4, 3200), 0.3, g);
    osc('sine', f, t, stop, filt);
    osc('sine', f * 2, t, stop, gainNode(0.16, filt));
    osc('triangle', f, t, stop, gainNode(0.3, filt), 3);
    env(g, t, 0.014, v, Math.max(0.5, 1.5 - (m - 60) * 0.03), 0.0, tOff, 0.7);
  },
  keys(t, m, dur, v, out) {
    const f = hz(m), tOff = t + dur, stop = tOff + 1.2;
    const g = gainNode(0, out);
    osc('sine', f, t, stop, g);
    osc('sine', f * 2, t, stop, gainNode(0.09, g), 4);
    osc('sine', f, t, stop, gainNode(0.3, g), -5);
    env(g, t, 0.025, v * 0.85, 1.1, 0.25, tOff, 0.8);
  },
  marimba(t, m, dur, v, out) {
    const f = hz(m), stop = t + 1.2;
    const g = gainNode(0, out);
    osc('sine', f, t, stop, g);
    const hi = gainNode(0, g); osc('sine', f * 4, t, stop, hi);
    hi.gain.setValueAtTime(0.1, t); hi.gain.setTargetAtTime(0, t, 0.04);
    env(g, t, 0.008, v, 0.22, 0.0, t + Math.max(dur, 0.3), 0.4);
  },
  pluck(t, m, dur, v, out) {
    const f = hz(m), tOff = t + dur, stop = tOff + 0.9;
    const g = gainNode(0, out), filt = lp(Math.min(f * 4, 2600), 0.5, g);
    filt.frequency.setTargetAtTime(f * 1.4, t, 0.1);
    osc('triangle', f, t, stop, filt); osc('sine', f * 2, t, stop, gainNode(0.12, filt));
    env(g, t, 0.008, v, 0.35, 0.0, tOff, 0.4);
  },
  flute(t, m, dur, v, out) {
    const f = hz(m), tOff = t + dur * 0.92, stop = tOff + 0.8;
    const g = gainNode(0, out);
    const a = osc('sine', f, t, stop, g);
    osc('triangle', f, t, stop, gainNode(0.12, g));
    vibrato(a.detune, t, stop, 4.6, 7, 0.3);
    env(g, t, 0.1, v, 0.6, 0.8, tOff, 0.35);
  },
  horn(t, m, dur, v, out) {   // 圓潤的主奏，取代方波合成器
    const f = hz(m), tOff = t + dur * 0.92, stop = tOff + 0.6;
    const g = gainNode(0, out), filt = lp(1700, 0.4, g);
    const a = osc('triangle', f, t, stop, filt, -4);
    osc('triangle', f, t, stop, filt, 4); osc('sine', f * 2, t, stop, gainNode(0.22, filt));
    vibrato(a.detune, t, stop, 5, 8, 0.2);
    env(g, t, 0.035, v, 0.4, 0.7, tOff, 0.25);
  },
  pad(t, m, dur, v, out) {
    const f = hz(m), tOff = t + dur, stop = tOff + 2.2;
    const g = gainNode(0, out), filt = lp(800, 0.2, g);
    osc('triangle', f, t, stop, filt, -5); osc('triangle', f, t, stop, filt, 5);
    env(g, t, 1.0, v, 1, 0.9, tOff, 1.8);
  },
  strings(t, m, dur, v, out) {
    const f = hz(m), tOff = t + dur, stop = tOff + 1.8;
    const g = gainNode(0, out), filt = lp(1200, 0.2, g);
    const a = osc('triangle', f, t, stop, filt, -6), b = osc('triangle', f, t, stop, filt, 6);
    osc('sine', f * 2, t, stop, gainNode(0.14, filt));
    vibrato(a.detune, t, stop, 4.6, 6, 0.5); vibrato(b.detune, t, stop, 5, 6, 0.5);
    env(g, t, 0.55, v, 1, 0.92, tOff, 1.3);
  },
  bass(t, m, dur, v, out) {
    const f = hz(m), tOff = t + dur, stop = tOff + 0.6;
    const g = gainNode(0, out), filt = lp(420, 0.3, g);
    osc('sine', f, t, stop, filt); osc('triangle', f, t, stop, gainNode(0.35, filt));
    env(g, t, 0.025, v, 0.7, 0.5, tOff, 0.3);
  },
  kick(t, m, dur, v, out) {
    const g = gainNode(0, out);
    const o = osc('sine', 110, t, t + 0.5, g);
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.14);
    env(g, t, 0.008, v, 0.12, 0.0, t + 0.28, 0.14);
  },
  boom(t, m, dur, v, out) {
    const g = gainNode(0, out);
    const o = osc('sine', 90, t, t + 0.9, g);
    o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.3);
    env(g, t, 0.015, v, 0.25, 0.0, t + 0.5, 0.3);
  },
  brush(t, m, dur, v, out) { noiseHit(t, v, 1500, 0.045, lp(3200, 0.3, out), 'bandpass'); },
  tick(t, m, dur, v, out) { noiseHit(t, v, 4200, 0.012, lp(6000, 0.3, out), 'bandpass'); },
};

function noiseHit(t, v, freq, tau, dest, type = 'highpass') {
  const src = ctx.createBufferSource(); src.buffer = noiseBuf;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t, tau);
  src.connect(f); f.connect(g); g.connect(dest);
  src.start(t, Math.random() * 1.5); src.stop(t + tau * 8);
}

// ───────────────────────── 播放器 ─────────────────────────

class SynthPlayer {
  constructor(id) {
    this.id = id;
    this.def = compile(id);
    this.out = ctx.createGain(); this.out.gain.value = 0;
    this.out.connect(musicBus);
    this.send = gainNode(this.def.reverb, reverbIn); this.out.connect(this.send);
    this.cursor = 0;
    this.loopStart = ctx.currentTime + 0.08;
    if (this.def.noise) this.startNoiseBed();
  }
  startNoiseBed() {
    // 遠遠的人聲：濾過的白噪音，帶一點起伏
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 600; bp.Q.value = 0.7;
    const g = ctx.createGain(); g.gain.value = this.def.noise;
    const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 0.23; lg.gain.value = this.def.noise * 0.5;
    l.connect(lg); lg.connect(g.gain);
    const l2 = ctx.createOscillator(), lg2 = ctx.createGain(); l2.frequency.value = 0.11; lg2.gain.value = 350;
    l2.connect(lg2); lg2.connect(bp.frequency);
    src.connect(bp); bp.connect(g); g.connect(this.out);
    src.start(); l.start(); l2.start();
    this.bed = [src, l, l2];
  }
  fadeTo(level, sec) {
    const now = ctx.currentTime;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setValueAtTime(this.out.gain.value, now);
    this.out.gain.linearRampToValueAtTime(level, now + sec);
  }
  tick(ahead = LOOKAHEAD) {
    if (this.stopped) return;
    const { events, loopBeats, spb } = this.def;
    const horizon = ctx.currentTime + ahead;
    let guard = 0;
    while (guard++ < 20000) {
      const ev = events[this.cursor];
      const t = this.loopStart + ev.beat * spb;
      if (t > horizon) break;
      if (t >= ctx.currentTime - 0.02) {
        try { VOICES[ev.inst](t, ev.midi, ev.dur * spb, ev.vel, this.out); } catch (e) { console.warn('[audio]', e); }
      }
      if (++this.cursor >= events.length) { this.cursor = 0; this.loopStart += loopBeats * spb; }
    }
  }
  stop(sec) {
    this.fadeTo(0, sec);
    setTimeout(() => {
      this.stopped = true;
      players.delete(this);
      if (this.bed) this.bed.forEach(n => { try { n.stop(); } catch { /* 已停止 */ } });
      setTimeout(() => { this.out.disconnect(); this.send.disconnect(); }, LOOKAHEAD * 1000 + 3000);
    }, sec * 1000 + 50);
  }
}

class Mp3Player {
  constructor(id, el) {
    this.id = id; this.el = el; this.level = 0; this.target = 0;
    el.loop = true; el.volume = 0;
    el.currentTime = 0;
    const p = el.play(); if (p && p.catch) p.catch(() => {});
  }
  apply() { this.el.volume = Math.max(0, Math.min(1, this.level * (vol.muted ? 0 : vol.bgm))); }
  fadeTo(level, sec) {
    clearInterval(this.timer);
    const start = this.level, t0 = performance.now();
    this.timer = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / (sec * 1000 || 1));
      this.level = start + (level - start) * k; this.apply();
      if (k >= 1) clearInterval(this.timer);
    }, 40);
  }
  tick() {}
  stop(sec) {
    this.fadeTo(0, sec);
    setTimeout(() => { this.el.pause(); players.delete(this); }, sec * 1000 + 80);
  }
}

// 只有 tools/parse-script.mjs 在 assets/bgm/ 掃到的曲目才載入 mp3，其餘用程式合成（不會產生 404）
function probeMp3(id) {
  if (mp3Status[id]) return mp3Status[id];
  mp3Status[id] = new Promise(resolve => {
    if (!((window.STORY && window.STORY.bgmFiles) || []).includes(id)) return resolve(null);
    const el = new Audio();
    let done = false;
    const finish = ok => { if (done) return; done = true; resolve(ok ? el : null); };
    el.preload = 'auto';
    el.addEventListener('canplaythrough', () => finish(true), { once: true });
    el.addEventListener('error', () => { console.error(`找不到音樂檔：${el.src}`); finish(false); }, { once: true });
    setTimeout(() => finish(el.readyState >= 3), 4000);
    el.src = window.ASSET_MANIFEST.bgm.folder + id + '.mp3';
  });
  return mp3Status[id];
}

function makeImpulse(seconds = 2.6, decay = 2.8) {
  const rate = ctx.sampleRate, len = Math.floor(rate * seconds);
  const buf = ctx.createBuffer(2, len, rate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

function buildGraph() {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 3; comp.connect(ctx.destination);
    master = gainNode(0.9, comp);
    const soften = lp(4500, 0.2, gainNode(0.85, master));
    musicBus = gainNode(0, soften);
    sfxBus = gainNode(0, master);
    reverbIn = ctx.createGain();
    reverb = ctx.createConvolver(); reverb.buffer = makeImpulse();
    reverbIn.connect(reverb); reverb.connect(gainNode(0.9, musicBus));
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
}

function applyVolumes() {
  if (!ctx) return;
  const now = ctx.currentTime;
  musicBus.gain.setTargetAtTime(vol.muted ? 0 : vol.bgm, now, 0.05);
  sfxBus.gain.setTargetAtTime(vol.muted ? 0 : vol.sfx, now, 0.05);
  for (const p of players) if (p instanceof Mp3Player) p.apply();
}

// ───────────────────────── 對外介面 ─────────────────────────

window.GameAudio = {
  get ready() { return !!ctx; },
  get currentId() { return current ? current.id : null; },
  get mode() { return current ? (current.player instanceof Mp3Player ? 'mp3' : 'synth') : null; },

  // 要在使用者點擊（手勢）當下呼叫
  init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    buildGraph();
    applyVolumes();
    tickTimer = setInterval(() => { for (const p of players) p.tick(); }, TICK_MS);
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return;
      if (document.hidden) { ctx.suspend(); for (const p of players) if (p instanceof Mp3Player) p.el.pause(); }
      else { ctx.resume(); for (const p of players) if (p instanceof Mp3Player && !p.stopped) p.el.play().catch(() => {}); }
    });
    if (ctx.state === 'suspended') ctx.resume();
    if (wantedId) { const id = wantedId; wantedId = null; this.play(id); }
  },

  setVolumes(v) { vol = { ...vol, ...v }; applyVolumes(); },

  async play(id, fade = CROSSFADE) {
    if (!id) return;
    if (!ctx) { wantedId = id; return; }
    if (current && current.id === id) return;
    const token = {};
    this._token = token;
    const old = current;
    current = { id, player: null };
    if (old && old.player) old.player.stop(fade);
    const el = await probeMp3(id);
    if (this._token !== token) return;
    const p = el ? new Mp3Player(id, el) : new SynthPlayer(id);
    current.player = p;
    players.add(p);
    if (!el) p.tick();
    p.fadeTo(1, old ? fade : Math.min(fade, 0.8));
  },

  fadeOut(sec = 1) {
    wantedId = null;
    this._token = {};
    if (current && current.player) current.player.stop(sec);
    current = null;
  },

  sfx(name) {
    if (!ctx || vol.muted) return;
    const t = ctx.currentTime + 0.01;
    const out = sfxBus;
    const tone = (type, f0, f1, at, len, v, dest = out) => {
      const g = gainNode(0, dest), o = osc(type, f0, at, at + len + 0.2, g);
      o.frequency.setValueAtTime(f0, at); if (f1) o.frequency.exponentialRampToValueAtTime(f1, at + len);
      env(g, at, 0.004, v, len * 0.5, 0.25, at + len, 0.08);
    };
    const sweepNoise = (at, f0, f1, len, v, type = 'bandpass') => {
      const src = ctx.createBufferSource(); src.buffer = noiseBuf;
      const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = 1.4;
      f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + len);
      const g = ctx.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + len * 0.35); g.gain.linearRampToValueAtTime(0, at + len);
      src.connect(f); f.connect(g); g.connect(out); src.start(at, Math.random()); src.stop(at + len + 0.05);
    };
    // 一個柔和的敲擊音：基音加一點很快消失的泛音
    const soft = (at, f, v, tail) => {
      const g = gainNode(0, out);
      osc('sine', f, at, at + tail * 4, g);
      const hi = gainNode(0, g); osc('sine', f * 3.9, at, at + tail * 4, hi);
      hi.gain.setValueAtTime(0.12, at); hi.gain.setTargetAtTime(0, at, 0.012);
      env(g, at, 0.006, v, tail * 0.6, 0, at + tail * 2, tail);
    };
    switch (name) {
      // 點擊音：像輕敲木琴，起音柔、尾音短，音量比其他音效小
      case 'next': soft(t, 587, 0.068, 0.05); noiseHit(t, 0.04, 1800, 0.005, lp(3000, 0.3, out), 'bandpass'); break;
      case 'press': soft(t, 523, 0.045, 0.07); soft(t + 0.045, 784, 0.032, 0.11); noiseHit(t, 0.03, 1500, 0.006, lp(2600, 0.3, out), 'bandpass'); break;
      case 'love': [72, 76, 79, 84].forEach((m, i) => tone('triangle', hz(m), 0, t + i * 0.1, 0.35, 0.12)); break;
      case 'buzz': for (const d of [0, 0.22, 0.6, 0.82]) { tone('sawtooth', 92, 88, t + d, 0.15, 0.22); tone('square', 46, 44, t + d, 0.15, 0.1); } break;
      case 'hangup': for (const d of [0, 0.45, 0.9]) tone('sine', 425, 0, t + d, 0.3, 0.16); break;
      case 'door': {
        const g = gainNode(0, out), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 5; f.connect(g);
        const o = osc('sawtooth', 180, t, t + 1.3, f), l = osc('square', 23, t, t + 1.3, gainNode(60, o.frequency));
        o.frequency.setValueAtTime(140, t); o.frequency.linearRampToValueAtTime(420, t + 0.6); o.frequency.linearRampToValueAtTime(260, t + 1.2);
        env(g, t, 0.1, 0.22, 2, 1, t + 1.05, 0.2);
        for (let i = 0; i < 6; i++) { const at = t + 1.3 + i * 0.42; noiseHit(at, 0.12 + i * 0.05, 3000, 0.012, out); tone('triangle', 900, 500, at, 0.04, 0.05 + i * 0.015); }
        break;
      }
      case 'heartbeat': { let at = t, gap = 0.55; for (let i = 0; i < 4; i++) { tone('sine', 80, 40, at, 0.12, 0.6); tone('sine', 70, 38, at + 0.18, 0.1, 0.4); at += gap; gap *= 1.35; } break; }
      case 'dash': sweepNoise(t, 300, 3500, 0.5, 0.22); for (let i = 0; i < 5; i++) noiseHit(t + i * 0.11, 0.12, 500, 0.02, out, 'lowpass'); break;
      case 'card': tone('sawtooth', 110, 220, t, 0.25, 0.12); noiseHit(t, 0.3, 1200, 0.08, out, 'bandpass'); break;
      case 'whiff': sweepNoise(t, 900, 2600, 0.14, 0.12); break;
      case 'hit': noiseHit(t, 0.5, 1400, 0.03, out, 'bandpass'); tone('sine', 190, 60, t, 0.09, 0.35); break;
      case 'sweep': sweepNoise(t, 1800, 300, 0.28, 0.2); break;
      case 'slam': tone('sine', 110, 28, t, 0.45, 0.9); noiseHit(t, 0.6, 250, 0.12, out, 'lowpass'); noiseHit(t, 0.25, 2000, 0.03, out, 'bandpass'); break;
      case 'hurt': tone('square', 330, 140, t, 0.16, 0.1); noiseHit(t, 0.25, 700, 0.04, out, 'lowpass'); break;
      case 'ko': tone('triangle', 260, 60, t, 0.35, 0.18); noiseHit(t + 0.2, 0.25, 300, 0.07, out, 'lowpass'); break;
      case 'pickup': [79, 84, 91].forEach((m, i) => tone('square', hz(m), 0, t + i * 0.07, 0.1, 0.07)); break;
      case 'knife': sweepNoise(t, 5000, 2500, 0.22, 0.14); tone('triangle', 2400, 1800, t, 0.1, 0.05); break;
      case 'ult': tone('sawtooth', 160, 1500, t, 0.7, 0.14); sweepNoise(t, 300, 6000, 0.75, 0.2); break;
      case 'wave': tone('square', 523, 0, t, 0.12, 0.08); tone('square', 784, 0, t + 0.15, 0.25, 0.08); break;
      case 'clear': [72, 76, 79, 84, 79, 88].forEach((m, i) => tone('triangle', hz(m), 0, t + i * 0.13, i === 5 ? 0.7 : 0.15, 0.16)); break;
      default: break;
    }
  },

  // 測試用：離線算出某首曲子的前幾秒（輸出試聽檔、量音色用）
  async _render(id, seconds) {
    const live = [ctx, master, musicBus, sfxBus, reverb, reverbIn, noiseBuf];
    ctx = new OfflineAudioContext(2, Math.ceil(44100 * seconds), 44100);
    buildGraph();
    musicBus.gain.value = 0.7;      // 預設 BGM 音量
    const p = new SynthPlayer(id);
    p.out.gain.value = 1;
    p.tick(seconds);
    const rendering = ctx.startRendering();
    [ctx, master, musicBus, sfxBus, reverb, reverbIn, noiseBuf] = live;
    return rendering;
  },

  // 測試用
  get musicGain() { return musicBus ? musicBus.gain.value : null; },
  get activePlayers() { return players.size; },
  _compileAll() { return Object.keys(TRACKS).map(id => ({ id, notes: compile(id).events.length })); },
};
})();
