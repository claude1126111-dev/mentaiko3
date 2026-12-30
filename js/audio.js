// 背景音樂與音效。全部用 Web Audio API 即時合成；assets/bgm/<曲目id>.mp3 存在時改播檔案。
// 樂譜格式：melody 為「音名+八度/拍數」（預設 1 拍），R 為休止；pattern 依和弦自動產生伴奏。
(() => {
'use strict';

const PIANO_SOFT_CHORDS = ['C', 'G/B', 'Am', 'Em/G', 'F', 'C/E', 'Dm7', 'G', 'C', 'G/B', 'Am', 'Em', 'F', 'G', 'C', 'C'];
const PIANO_SOFT_MELODY = `
  E5/1.5 D5/.5 C5 G4 | D5/1.5 C5/.5 B4/2 | C5 E5 A5/1.5 G5/.5 | G5/3 R |
  A5/1.5 G5/.5 F5 E5 | G5/1.5 F5/.5 E5 C5 | D5 E5 F5 A5 | G5/3 R |
  E5/1.5 D5/.5 C5 G4 | D5/1.5 C5/.5 B4 G4 | C5 E5 A5 B5 | C6/1.5 B5/.5 G5/2 |
  A5 G5 F5 E5 | D5 E5 F5 D5 | C5/4 | R/3 G4`;

const TITLE_CHORDS = ['F', 'Dm', 'Gm7', 'C7', 'F', 'Am', 'Bb', 'C', 'Dm', 'Am', 'Bb', 'F', 'Gm7', 'C', 'F', 'F'];
const TITLE_MELODY = `
  C5/.5 F5/.5 A5/.5 F5/.5 C6 A5 | D5/.5 F5/.5 A5/.5 D6/.5 C6 A5 | Bb5/.5 A5/.5 G5/.5 F5/.5 G5 D5 | E5/.5 G5/.5 Bb5 A5/.5 G5/.5 E5 |
  F5/.5 A5/.5 C6 D6/.5 C6/.5 A5 | C6/.5 B5/.5 A5 E5 A5 | Bb5/.5 C6/.5 D6 F6/.5 D6/.5 Bb5 | C6/3 R |
  A5/.5 F5/.5 D5 F5/.5 A5/.5 D6 | C6/.5 A5/.5 E5 A5/.5 C6/.5 E6 | D6/.5 C6/.5 Bb5 A5 G5 | A5/.5 C6/.5 F6 C6 A5 |
  Bb5/.5 A5/.5 G5 D6 Bb5 | C6/.5 Bb5/.5 G5/.5 E5/.5 C5 E5 | F5/.5 A5/.5 C6/.5 A5/.5 F5 R | R/2 A5/.5 G5/.5 E5/.5 D5/.5`;

const TRACKS = {
  piano_soft: {
    bpm: 72, bpb: 4, reverb: 0.42,
    chords: PIANO_SOFT_CHORDS,
    parts: [
      { inst: 'piano', vel: 0.5, melody: PIANO_SOFT_MELODY },
      { inst: 'piano', vel: 0.2, pattern: 'arp8' },
      { inst: 'pad', vel: 0.05, pattern: 'pad', from: 8 },
    ],
  },

  piano_soft_reprise: {
    bpm: 66, bpb: 4, reverb: 0.5, transpose: 2,
    chords: PIANO_SOFT_CHORDS,
    parts: [
      { inst: 'piano', vel: 0.46, melody: PIANO_SOFT_MELODY },
      { inst: 'bell', vel: 0.07, melody: PIANO_SOFT_MELODY, shift: 12, from: 8 },
      { inst: 'piano', vel: 0.16, pattern: 'arp8' },
      { inst: 'strings', vel: 0.07, pattern: 'pad' },
      { inst: 'bass', vel: 0.16, pattern: 'root' },
    ],
  },

  guitar_light: {
    bpm: 104, bpb: 4, reverb: 0.25,
    chords: ['G', 'D/F#', 'Em', 'C', 'G', 'D', 'C', 'D', 'Em', 'C', 'G', 'D', 'C', 'D', 'G', 'G'],
    parts: [
      { inst: 'flute', vel: 0.2, melody: `
        B4/.5 D5/.5 G5 F#5/.5 E5/.5 D5 | A4/.5 D5/.5 F#5 E5/.5 D5/.5 A4 | G4/.5 B4/.5 E5 D5/.5 B4/.5 G4 | E5/1.5 D5/.5 C5/2 |
        B4/.5 D5/.5 G5 A5/.5 B5/.5 G5 | A5/1.5 F#5/.5 D5/2 | E5/.5 G5/.5 E5 D5/.5 C5/.5 B4 | A4/3 R |
        B4 E5/.5 F#5/.5 G5 B5/.5 G5/.5 | A5/1.5 G5/.5 E5/2 | D5/.5 G5/.5 B5 A5/.5 G5/.5 D5 | F#5/2 A5/2 |
        G5/.5 E5/.5 C5 E5/.5 G5/.5 C6 | B5/.5 A5/.5 F#5 D5/.5 E5/.5 F#5 | G5/4 | R/2 D5/.5 C5/.5 B4/.5 A4/.5` },
      { inst: 'guitar', vel: 0.24, pattern: 'pick8' },
      { inst: 'bass', vel: 0.22, pattern: 'halves' },
      { inst: 'shaker', vel: 0.025, pattern: 'shaker', from: 8 },
    ],
  },

  market_bustle: {
    bpm: 120, bpb: 4, reverb: 0.18, noise: 0.03,
    chords: ['D', 'G', 'A', 'D', 'Bm', 'G', 'A', 'A', 'D', 'G', 'A', 'Bm', 'G', 'A', 'D', 'D'],
    parts: [
      { inst: 'flute', vel: 0.17, melody: `
        F#5/.5 A5/.5 F#5/.5 D5/.5 E5 F#5 | G5/.5 B5/.5 G5/.5 E5/.5 D5 B4 | C#5/.5 E5/.5 A5 G5/.5 F#5/.5 E5 | D5/1.5 A4/.5 D5/2 |
        B4/.5 D5/.5 F#5 B5/.5 A5/.5 F#5 | G5/.5 F#5/.5 E5 D5/.5 E5/.5 G5 | A5 E5/.5 F#5/.5 G5 F#5/.5 E5/.5 | A4/2 R/2 |
        F#5/.5 A5/.5 D6 C#6/.5 B5/.5 A5 | B5/.5 G5/.5 D5 E5/.5 F#5/.5 G5 | A5/.5 G5/.5 F#5/.5 E5/.5 C#5 E5 | D5/.5 F#5/.5 B5 A5/2 |
        G5/.5 A5/.5 B5 D6 B5 | A5/.5 G5/.5 F#5 E5 C#5 | D5 F#5 A5 D6 | R/4` },
      { inst: 'uke', vel: 0.17, pattern: 'strum' },
      { inst: 'bass', vel: 0.24, pattern: 'bounce' },
      { inst: 'shaker', vel: 0.04, pattern: 'shaker' },
    ],
  },

  strings_tense: {
    bpm: 70, bpb: 4, reverb: 0.4,
    chords: ['Cm', 'Cm', 'Ab', 'G', 'Fm', 'Cm/Eb', 'Ddim', 'G7', 'Cm', 'Bb', 'Ab', 'Fm', 'Cm/G', 'Ab', 'G', 'G'],
    parts: [
      { inst: 'violin', vel: 0.13, melody: `
        G4/4 | Ab4/2 G4/2 | C5/3 Bb4 | B4/4 |
        C5/2 Ab4/2 | G4/3 Eb4 | F4/2 Ab4/2 | G4/4 |
        Eb5/3 D5 | D5/2 F5/2 | Eb5/2 C5/2 | Ab4/4 |
        G4/2 C5/2 | Eb5/2 D5 C5 | B4/4 | R/4` },
      { inst: 'cello', vel: 0.16, pattern: 'ostinato' },
      { inst: 'strings', vel: 0.08, pattern: 'pad' },
      { inst: 'timpani', vel: 0.22, pattern: 'pulse' },
    ],
  },

  piano_solo_sad: {
    bpm: 58, bpb: 4, reverb: 0.52,
    chords: ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'E', 'F', 'G', 'Em', 'Am', 'Dm', 'G', 'Esus4', 'E'],
    parts: [
      { inst: 'piano', vel: 0.44, melody: `
        E5/1.5 D5/.5 C5 B4 | C5/2 A4/2 | G4 C5 E5 G5 | F5/1.5 E5/.5 D5/2 |
        E5/1.5 A5/.5 G5 E5 | F5/1.5 E5/.5 C5/2 | D5 F5 A5 G5/.5 F5/.5 | E5/2 G#4/2 |
        A4 C5 F5 A5 | G5/1.5 F5/.5 D5/2 | E5 G5 B5 A5/.5 G5/.5 | A5/2 E5/2 |
        F5/1.5 E5/.5 D5 A4 | B4/1.5 C5/.5 D5 G5 | A5/2 G#5/2 | E5/3 R` },
      { inst: 'piano', vel: 0.18, pattern: 'arp8' },
    ],
  },

  title_theme: {
    bpm: 132, bpb: 4, reverb: 0.3,
    chords: TITLE_CHORDS,
    parts: [
      { inst: 'glock', vel: 0.26, melody: TITLE_MELODY },
      { inst: 'flute', vel: 0.08, melody: TITLE_MELODY, shift: -12, from: 8 },
      { inst: 'guitar', vel: 0.13, pattern: 'offbeat' },
      { inst: 'bass', vel: 0.24, pattern: 'bounce' },
      { inst: 'shaker', vel: 0.035, pattern: 'shaker' },
      { inst: 'snap', vel: 0.05, pattern: 'backbeat' },
      { inst: 'kick', vel: 0.16, pattern: 'kicks', from: 8 },
    ],
  },

  ending_theme: {
    bpm: 76, bpb: 4, reverb: 0.55,
    chords: TITLE_CHORDS,
    parts: [
      { inst: 'piano', vel: 0.42, melody: TITLE_MELODY },
      { inst: 'bell', vel: 0.06, melody: TITLE_MELODY, shift: 12, from: 8 },
      { inst: 'piano', vel: 0.15, pattern: 'arp8' },
      { inst: 'strings', vel: 0.07, pattern: 'pad' },
      { inst: 'bass', vel: 0.16, pattern: 'root' },
    ],
  },

  jazz_lazy: {
    bpm: 78, bpb: 4, reverb: 0.4, swing: 0.16,
    chords: ['Dm9', 'G9', 'Cmaj7', 'Am7', 'Dm9', 'G9', 'Em7', 'A7', 'Fmaj7', 'Fm7', 'Em7', 'A7', 'Dm7', 'G7sus4', 'Cmaj7', 'A7'],
    parts: [
      { inst: 'epiano', vel: 0.24, melody: `
        R/.5 F4/.5 A4/.5 C5/.5 E5/1.5 D5/.5 | B4/1.5 A4/.5 F4/2 | R/.5 E4/.5 G4/.5 B4/.5 D5/2 | C5/1.5 B4/.5 A4/2 |
        R/.5 A4/.5 C5/.5 E5/.5 F5/1.5 E5/.5 | D5/1.5 B4/.5 A4/2 | G4/.5 B4/.5 D5 E5/2 | C#5/3 R |
        A4 C5 E5/1.5 D5/.5 | C5/1.5 Ab4/.5 F4/2 | G4 B4 D5 G5 | E5/1.5 C#5/.5 A4/2 |
        F4/.5 A4/.5 C5 E5 D5 | C5/2 F5/2 | E5/3 R | R/2 C#5 E4` },
      { inst: 'epiano', vel: 0.09, pattern: 'block' },
      { inst: 'bass', vel: 0.22, pattern: 'walk' },
      { inst: 'shaker', vel: 0.022, pattern: 'shaker' },
      { inst: 'snap', vel: 0.035, pattern: 'backbeat' },
    ],
  },

  drums_low: {
    bpm: 66, bpb: 4, reverb: 0.45,
    chords: ['Dm', 'Dm', 'Bb', 'A', 'Dm', 'Dm', 'Gm', 'A', 'Dm', 'Bb', 'Gm', 'A', 'Dm', 'Dm', 'Bb', 'A'],
    parts: [
      { inst: 'kick', vel: 0.55, pattern: 'heart' },
      { inst: 'taiko', vel: 0.18, pattern: 'taiko', from: 8 },
      { inst: 'pad', vel: 0.06, pattern: 'drone' },
      { inst: 'cello', vel: 0.1, melody: `
        D3/4 | R/4 | Bb2/4 | A2/4 | D3/2 F3/2 | E3/4 | G2/4 | A2/3 R |
        A3/4 | Bb3/2 F3/2 | G3/4 | E3/4 | D3/4 | R/4 | Bb2/2 D3/2 | C#3/3 R` },
    ],
  },

  electro_tense: {
    bpm: 140, bpb: 4, reverb: 0.18,
    chords: ['Em', 'Em', 'C', 'D', 'Em', 'Em', 'Am', 'B7', 'Em', 'Em', 'C', 'D', 'C', 'D', 'B7', 'B7'],
    parts: [
      { inst: 'kick', vel: 0.34, pattern: 'four' },
      { inst: 'snare', vel: 0.13, pattern: 'backbeat' },
      { inst: 'hat', vel: 0.05, pattern: 'hats' },
      { inst: 'synthbass', vel: 0.2, pattern: 'ostinato' },
      { inst: 'lead', vel: 0.055, melody: `
        R/4 | R/2 E5/.5 G5/.5 B5 | R/4 | R/2 F#5/.5 A5/.5 D6 | R/4 | R/2 B5/.5 G5/.5 E5 | A5/2 C6/2 | B5/3 R |
        E5/.5 R/.5 E5/.5 G5/.5 B5/2 | R/4 | E5/.5 R/.5 G5/.5 C6/.5 E6/2 | D6/2 A5/2 | G5/2 E5/2 | A5/2 F#5/2 | B5/4 | R/4` },
      { inst: 'pad', vel: 0.03, pattern: 'pad' },
    ],
  },

  fight_theme: {
    bpm: 156, bpb: 4, reverb: 0.16,
    chords: ['Am', 'F', 'G', 'Am', 'Am', 'F', 'G', 'E', 'F', 'G', 'Em', 'Am', 'Dm', 'G', 'E', 'E'],
    parts: [
      { inst: 'lead', vel: 0.11, melody: `
        A4/.5 C5/.5 E5/.5 A5/.5 G5 E5 | F5/1.5 E5/.5 C5 A4 | B4/.5 D5/.5 G5/.5 B5/.5 A5 G5 | A5/3 R |
        E5/.5 A5/.5 C6/.5 B5/.5 A5 E5 | F5/.5 A5/.5 C6 A5 F5 | G5/.5 B5/.5 D6 B5 G5 | G#5/3 R |
        A5/.5 A5/.5 C6 A5/.5 G5/.5 F5 | B5/.5 B5/.5 D6 B5/.5 A5/.5 G5 | G5 B5 E6 D6 | C6/2 A5/2 |
        D5/.5 F5/.5 A5 D6 C6 | B5/.5 A5/.5 G5 D5 G5 | E5 G#5 B5 E6 | R/2 E5/.5 G#5/.5 B5` },
      { inst: 'synthbass', vel: 0.2, pattern: 'ostinato' },
      { inst: 'kick', vel: 0.34, pattern: 'rock' },
      { inst: 'snare', vel: 0.16, pattern: 'backbeat' },
      { inst: 'hat', vel: 0.055, pattern: 'hats' },
      { inst: 'strings', vel: 0.05, pattern: 'pad' },
    ],
  },

  boss_theme: {
    bpm: 168, bpb: 4, reverb: 0.22,
    chords: ['Cm', 'Cm', 'Ab', 'G', 'Cm', 'Db', 'Ab', 'G7', 'Fm', 'Cm', 'Db', 'G', 'Fm', 'Ab', 'G7', 'G7'],
    parts: [
      { inst: 'violin', vel: 0.15, melody: `
        C5/1.5 Eb5/.5 G5 F#5 | G5/2 Eb5 C5 | C5 Eb5 Ab5 G5 | B4/2 D5/2 |
        Eb5/1.5 G5/.5 C6 B5 | Db6/2 Ab5 F5 | Eb5 Ab5 C6 Eb6 | D6/3 R |
        C6/.5 Bb5/.5 Ab5 F5 Ab5 | G5/1.5 Eb5/.5 C5/2 | F5 Ab5 Db6 C6 | B5/2 G5/2 |
        Ab5/.5 G5/.5 F5 C6 Ab5 | Eb6/2 C6/2 | D6 B5 G5 F5 | D5/2 B4/2` },
      { inst: 'synthbass', vel: 0.2, pattern: 'ostinato' },
      { inst: 'cello', vel: 0.1, pattern: 'ostinato', oct: 1 },
      { inst: 'kick', vel: 0.34, pattern: 'rock' },
      { inst: 'snare', vel: 0.16, pattern: 'backbeat' },
      { inst: 'hat', vel: 0.06, pattern: 'hats' },
      { inst: 'timpani', vel: 0.2, pattern: 'pulse' },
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
  arp8(ch, bpb, o) {
    const bass = near(ch.bass, 36 + o), up = tonesFrom(ch, bass + 7, 4);
    const seq = bpb === 3 ? [bass, up[0], up[1], up[2], up[1], up[0]] : [bass, up[0], up[1], up[2], up[3], up[2], up[1], up[0]];
    return seq.map((n, i) => [i * 0.5, 1.2, n, i === 0 ? 1 : 0.75]);
  },
  pick8(ch, bpb, o) {
    const bass = near(ch.bass, 40 + o), up = tonesFrom(ch, 55 + o, 3);
    const seq = [bass, up[1], up[2], up[1], bass + 7, up[1], up[2], up[0]];
    return seq.map((n, i) => [i * 0.5, 0.9, n, i % 2 ? 0.7 : 1]);
  },
  pad(ch, bpb, o) { return tonesFrom(ch, 55 + o, 4).map(n => [0, bpb, n, 1]); },
  drone(ch, bpb, o) { return [[0, bpb, near(ch.root, 40 + o), 1], [0, bpb, near(ch.root, 40 + o) + 7, 0.7]]; },
  block(ch, bpb, o) {
    const t = tonesFrom(ch, 57 + o, 4);
    return [0, 2].flatMap(b => t.map((n, i) => [b + i * 0.03, 1.8, n, b ? 0.7 : 1]));
  },
  strum(ch, bpb, o) {
    const t = tonesFrom(ch, 60 + o, 4);
    return [[0, 1], [1, 0.6], [1.5, 0.7], [2.5, 0.8], [3, 0.6], [3.5, 0.7]].flatMap(([b, v], k) =>
      t.map((n, i) => [b + (k % 2 ? (3 - i) : i) * 0.012, 0.35, n, v]));
  },
  offbeat(ch, bpb, o) {
    const t = tonesFrom(ch, 64 + o, 3);
    return [0.5, 1.5, 2.5, 3.5].flatMap(b => t.map(n => [b, 0.22, n, 0.8]));
  },
  waltz(ch, bpb, o) {
    const bass = near(ch.bass, 40 + o), t = tonesFrom(ch, 60 + o, 3);
    return [[0, 1.2, bass, 1], ...[1, 2].flatMap(b => t.map(n => [b, 0.8, n, 0.6]))];
  },
  root(ch, bpb, o) { return [[0, bpb, near(ch.bass, 36 + o), 1]]; },
  halves(ch, bpb, o) { const r = near(ch.bass, 36 + o); return [[0, 1.8, r, 1], [2, 1.8, r + 7, 0.8]]; },
  bounce(ch, bpb, o) {
    const r = near(ch.bass, 36 + o);
    return [[0, 0.45, r, 1], [1, 0.45, r + 12, 0.6], [2, 0.45, r + 7, 0.85], [3, 0.45, r + 12, 0.6]];
  },
  ostinato(ch, bpb, o) {
    const r = near(ch.bass, 36 + o);
    return Array.from({ length: 8 }, (_, i) => [i * 0.5, 0.42, i % 2 ? r + 12 : r, i % 4 === 0 ? 1 : 0.7]);
  },
  shaker(ch, bpb) { return Array.from({ length: bpb * 2 }, (_, i) => [i * 0.5, 0.05, 0, i % 2 ? 0.55 : 1]); },
  backbeat() { return [[1, 0.05, 0, 1], [3, 0.05, 0, 1]]; },
  pulse(ch) { return [[0, 1, near(ch.root, 36), 1], [2.5, 1, near(ch.root, 36), 0.5]]; },
  walk(ch) { const r = near(ch.bass, 36); return [0, 1, 2, 3].map(b => [b, 0.85, r + [0, ch.ivs[1], 7, ch.ivs[1]][b], b ? 0.75 : 1]); },
  kicks() { return [[0, 0.3, 0, 1], [2, 0.3, 0, 0.8]]; },
  four() { return [0, 1, 2, 3].map(b => [b, 0.3, 0, 1]); },
  rock(ch, bpb, o, bar) { const h = [[0, 0.3, 0, 1], [1.5, 0.3, 0, 0.6], [2, 0.3, 0, 0.9]]; if (bar % 4 === 3) h.push([3.5, 0.3, 0, 0.8]); return h; },
  heart() { return [[0, 0.3, 0, 1], [0.45, 0.3, 0, 0.6], [2, 0.3, 0, 0.9], [2.45, 0.3, 0, 0.5]]; },
  hats() { return Array.from({ length: 8 }, (_, i) => [i * 0.5, 0.05, 0, i % 2 ? 1 : 0.55]); },
  taiko(ch, bpb, o, bar) {
    const hits = [[0, 1], [1.5, 0.6], [2, 0.85], [3, 0.7]];
    if (bar % 4 === 3) hits.push([3.5, 0.6], [3.75, 0.7]);
    return hits.map(([b, v]) => [b, 0.4, 0, v]);
  },
  shami(ch, bpb, o) {
    const r = near(ch.root, 64 + o);
    return [[0, 0.2, r, 1], [0.75, 0.2, r, 0.6], [1.5, 0.2, r + 12, 0.8], [2, 0.2, r, 0.7], [3, 0.2, r + 7, 0.8], [3.5, 0.2, r, 0.6]];
  },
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

const VOICES = {
  piano(t, m, dur, v, out) {
    const f = hz(m), tOff = t + Math.max(dur, 0.15), stop = tOff + 1.2;
    const g = gainNode(0, out);
    const filt = lp(Math.min(f * 7, 9000), 0.5, g);
    filt.frequency.setTargetAtTime(Math.min(f * 3, 5000), t, 0.5);
    osc('triangle', f, t, stop, filt);
    const h = gainNode(0.22, filt); osc('sine', f * 2, t, stop, h);
    const h3 = gainNode(0.06, filt); osc('sine', f * 3.01, t, stop, h3);
    const decay = Math.max(0.5, 1.6 - (m - 60) * 0.03);
    env(g, t, 0.006, v, decay, 0.0, tOff, 0.5);
  },
  epiano(t, m, dur, v, out) {
    const f = hz(m), tOff = t + dur, stop = tOff + 1;
    const g = gainNode(0, out);
    osc('sine', f, t, stop, g);
    const bell = gainNode(0, g); osc('sine', f * 4, t, stop, bell);
    bell.gain.setValueAtTime(0.25, t); bell.gain.setTargetAtTime(0, t, 0.12);
    env(g, t, 0.01, v, 1.2, 0.15, tOff, 0.6);
  },
  pad(t, m, dur, v, out) {
    const f = hz(m), tOff = t + dur, stop = tOff + 2;
    const g = gainNode(0, out), filt = lp(1100, 0.3, g);
    osc('triangle', f, t, stop, filt, -6); osc('triangle', f, t, stop, filt, 6);
    osc('sawtooth', f, t, stop, gainNode(0.25, filt));
    env(g, t, 0.8, v, 1, 0.9, tOff, 1.6);
  },
  strings(t, m, dur, v, out, cutoff = 1900) {
    const f = hz(m), tOff = t + dur, stop = tOff + 1.5;
    const g = gainNode(0, out), filt = lp(cutoff, 0.4, g);
    const a = osc('sawtooth', f, t, stop, filt, -7), b = osc('sawtooth', f, t, stop, filt, 7);
    vibrato(a.detune, t, stop, 5.2, 8, 0.3); vibrato(b.detune, t, stop, 5.6, 8, 0.3);
    env(g, t, 0.35, v, 1, 0.9, tOff, 1.0);
  },
  violin(t, m, dur, v, out) {
    const f = hz(m), tOff = t + dur * 0.97, stop = tOff + 1.2;
    const g = gainNode(0, out), filt = lp(2600, 0.7, g);
    const a = osc('sawtooth', f, t, stop, filt);
    vibrato(a.detune, t, stop, 5.5, 14, Math.min(0.35, dur * 0.4));
    osc('triangle', f, t, stop, gainNode(0.4, filt));
    env(g, t, 0.12, v, 0.8, 0.8, tOff, 0.5);
  },
  cello(t, m, dur, v, out) {
    const f = hz(m), tOff = t + dur * 0.95, stop = tOff + 1.4;
    const g = gainNode(0, out), filt = lp(950, 0.6, g);
    const a = osc('sawtooth', f, t, stop, filt);
    vibrato(a.detune, t, stop, 4.8, 12, 0.25);
    osc('sine', f, t, stop, gainNode(0.6, filt));
    env(g, t, 0.15, v, 0.8, 0.85, tOff, 0.6);
  },
  bass(t, m, dur, v, out) {
    const f = hz(m), tOff = t + dur, stop = tOff + 0.6;
    const g = gainNode(0, out), filt = lp(520, 0.5, g);
    osc('triangle', f, t, stop, filt); osc('sine', f, t, stop, gainNode(0.7, filt));
    env(g, t, 0.012, v, 0.6, 0.45, tOff, 0.25);
  },
  guitar(t, m, dur, v, out) {
    const f = hz(m), tOff = t + dur, stop = tOff + 0.9;
    const g = gainNode(0, out), filt = lp(f * 9, 1.6, g);
    filt.frequency.setTargetAtTime(f * 2.2, t, 0.09);
    osc('sawtooth', f, t, stop, filt); osc('triangle', f * 2, t, stop, gainNode(0.3, filt));
    env(g, t, 0.003, v, 0.35, 0.0, tOff, 0.3);
  },
  uke(t, m, dur, v, out) {
    const f = hz(m), tOff = t + dur, stop = tOff + 0.6;
    const g = gainNode(0, out), filt = lp(f * 7, 1.2, g);
    filt.frequency.setTargetAtTime(f * 2.5, t, 0.05);
    osc('triangle', f, t, stop, filt); osc('sawtooth', f, t, stop, gainNode(0.35, filt));
    env(g, t, 0.003, v, 0.18, 0.0, tOff, 0.2);
  },
  harp(t, m, dur, v, out) {
    const f = hz(m), stop = t + dur + 1.2;
    const g = gainNode(0, out);
    osc('triangle', f, t, stop, g); osc('sine', f * 2, t, stop, gainNode(0.15, g));
    env(g, t, 0.004, v, 0.6, 0.0, t + dur, 0.6);
  },
  glock(t, m, dur, v, out, wave = false) {
    const f = hz(m), stop = t + 2;
    let dest = out;
    if (wave) {
      // 水波般的顫音：串一個被低頻振盪器輕輕搖晃的音量節點
      dest = gainNode(0.75, out);
      const l = ctx.createOscillator(), depth = gainNode(0.25, dest.gain);
      l.frequency.value = 6.5; l.connect(depth); l.start(t); l.stop(stop);
    }
    const g = gainNode(0, dest);
    osc('sine', f, t, stop, g);
    const p2 = gainNode(0, g); osc('sine', f * 2.76, t, stop, p2);
    p2.gain.setValueAtTime(0.35, t); p2.gain.setTargetAtTime(0, t, 0.12);
    const p3 = gainNode(0, g); osc('sine', f * 5.4, t, stop, p3);
    p3.gain.setValueAtTime(0.12, t); p3.gain.setTargetAtTime(0, t, 0.05);
    env(g, t, 0.002, v, 0.55, 0.0, t + Math.max(dur, 0.6), 0.5);
  },
  glockWave(t, m, dur, v, out) { VOICES.glock(t, m, dur, v, out, true); },
  bell(t, m, dur, v, out) {
    const f = hz(m), stop = t + 3;
    const g = gainNode(0, out);
    osc('sine', f, t, stop, g); osc('sine', f * 3, t, stop, gainNode(0.08, g));
    env(g, t, 0.003, v, 1.1, 0.0, t + Math.max(dur, 1), 1);
  },
  flute(t, m, dur, v, out) {
    const f = hz(m), tOff = t + dur * 0.9, stop = tOff + 0.5;
    const g = gainNode(0, out);
    const a = osc('sine', f, t, stop, g);
    osc('triangle', f, t, stop, gainNode(0.25, g));
    vibrato(a.detune, t, stop, 5, 10, 0.15);
    env(g, t, 0.04, v, 0.4, 0.75, tOff, 0.15);
  },
  shamisen(t, m, dur, v, out) {
    const f = hz(m), stop = t + 0.9;
    const g = gainNode(0, out), bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = Math.min(f * 3, 4000); bp.Q.value = 0.9; bp.connect(g);
    const a = osc('sawtooth', f * 1.03, t, stop, bp);
    a.frequency.setTargetAtTime(f, t, 0.012);
    osc('square', f, t, stop, gainNode(0.3, bp));
    env(g, t, 0.002, v * 1.4, 0.13, 0.0, t + Math.min(dur, 0.6), 0.1);
    noiseHit(t, v * 0.5, 3000, 0.015, g);   // 撥子的「喀」
  },
  taiko(t, m, dur, v, out) {
    const g = gainNode(0, out);
    const o = osc('sine', 110, t, t + 0.6, g);
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.25);
    env(g, t, 0.003, v, 0.18, 0.0, t + 0.4, 0.2);
    noiseHit(t, v * 0.3, 800, 0.03, out);
  },
  timpani(t, m, dur, v, out) {
    const f = hz(m), g = gainNode(0, out);
    const o = osc('sine', f * 1.05, t, t + 1.4, g); o.frequency.setTargetAtTime(f, t, 0.03);
    osc('triangle', f * 1.5, t, t + 1.4, gainNode(0.15, g));
    env(g, t, 0.005, v, 0.45, 0.0, t + 1, 0.4);
  },
  kick(t, m, dur, v, out) {
    const g = gainNode(0, out);
    const o = osc('sine', 150, t, t + 0.4, g);
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    env(g, t, 0.002, v, 0.11, 0.0, t + 0.25, 0.1);
  },
  snare(t, m, dur, v, out) {
    noiseHit(t, v, 1800, 0.06, out, 'bandpass');
    const g = gainNode(0, out); osc('triangle', 190, t, t + 0.15, g); env(g, t, 0.002, v * 0.8, 0.04, 0, t + 0.08, 0.04);
  },
  hat(t, m, dur, v, out) { noiseHit(t, v, 9000, 0.018, out, 'highpass'); },
  synthbass(t, m, dur, v, out) {
    const f = hz(m), tOff = t + dur * 0.9, stop = tOff + 0.3;
    const g = gainNode(0, out), filt = lp(900, 4, g);
    filt.frequency.setValueAtTime(1600, t); filt.frequency.setTargetAtTime(350, t, 0.06);
    osc('sawtooth', f, t, stop, filt); osc('square', f / 2, t, stop, gainNode(0.4, filt));
    env(g, t, 0.006, v, 0.3, 0.6, tOff, 0.12);
  },
  lead(t, m, dur, v, out) {
    const f = hz(m), tOff = t + dur * 0.9, stop = tOff + 0.5;
    const g = gainNode(0, out), filt = lp(3200, 1, g);
    const a = osc('square', f, t, stop, filt); osc('sawtooth', f, t, stop, gainNode(0.5, filt), 9);
    vibrato(a.detune, t, stop, 5.5, 10, 0.2);
    env(g, t, 0.008, v, 0.3, 0.7, tOff, 0.2);
  },
  shaker(t, m, dur, v, out) { noiseHit(t, v, 7000, 0.035, out, 'highpass'); },
  snap(t, m, dur, v, out) { noiseHit(t, v, 2200, 0.05, out, 'bandpass'); },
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
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.7;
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
  tick() {
    if (this.stopped) return;
    const { events, loopBeats, spb } = this.def;
    const horizon = ctx.currentTime + LOOKAHEAD;
    let guard = 0;
    while (guard++ < 2000) {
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
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 3; comp.connect(ctx.destination);
    master = gainNode(0.9, comp);
    musicBus = gainNode(0, master);
    sfxBus = gainNode(0, master);
    reverbIn = ctx.createGain();
    reverb = ctx.createConvolver(); reverb.buffer = makeImpulse();
    reverbIn.connect(reverb); reverb.connect(gainNode(0.9, musicBus));
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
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
    switch (name) {
      case 'next': tone('sine', 680, 330, t, 0.06, 0.09); break;
      case 'press': noiseHit(t, 0.2, 2500, 0.008, out); tone('sine', 520, 780, t, 0.08, 0.14); break;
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

  // 測試用
  get musicGain() { return musicBus ? musicBus.gain.value : null; },
  get activePlayers() { return players.size; },
  _compileAll() { return Object.keys(TRACKS).map(id => ({ id, notes: compile(id).events.length })); },
};
})();
