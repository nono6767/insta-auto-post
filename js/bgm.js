// うんどう瓶のBGM（オルゴールとハープのカフェ曲・4曲）
// 音声ファイルは使わず、Web Audio API でその場で音を作って鳴らす。
//
// 使い方：
//   BGM.play(0)        … 0〜3番の曲を再生（画面をタップしたときなど、ユーザーの操作の中で呼ぶ）
//   BGM.stop()         … ふわっと止める
//   BGM.setSong(2)     … 曲を切りかえる（再生中なら次の小節から）
//   BGM.setVolume(0.7) … 音量（0〜1）
//   BGM.songs          … 曲の名前の一覧
//   BGM.isPlaying()
//
// 曲の雰囲気（いま決まっている設定）：BrevAI風・メロディーはハープとオルゴールのふたりで・ギターはひかえめ
(function () {
"use strict";
let mode = "brev", guitarStyle = "talk", melodyInst = "both";
let volume = 0.7, revGain;
let BPM = 74, BEAT = 60 / BPM, BAR = BEAT * 4;
function setTempo(b) { BPM = b; BEAT = 60 / b; BAR = BEAT * 4; }
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const swing = p => { const b = Math.floor(p), f = p - b; return (f === 0.5 ? b + 0.62 : p); };

// [位置(拍), ボイシング, ベース]
const CH = {
  Fmaj7: [[53,57,60,64],41], G7: [[53,55,59,62],43], G: [[55,59,62,67],43],
  Em7: [[55,59,62,64],40], Am7: [[55,60,64,67],45], Dm7: [[53,57,60,62],38],
  Cmaj7: [[55,59,60,64],36], E7: [[56,59,62,64],40], C7: [[55,58,60,64],36]
};
// 前半：やさしいカフェの進行、後半：王道進行（IV-V-III7-vi）
const PROG_A = [
  [[0,"Fmaj7"]], [[0,"G7"]], [[0,"Em7"],[2,"Am7"]], [[0,"Dm7"],[2,"G7"]],
  [[0,"Fmaj7"]], [[0,"G7"]], [[0,"Cmaj7"],[2,"Am7"]], [[0,"Dm7"],[2,"G7"]]
];
const PROG_B = [
  [[0,"Fmaj7"]], [[0,"G"]], [[0,"E7"]], [[0,"Am7"],[2,"C7"]],
  [[0,"Fmaj7"]], [[0,"G7"],[2,"Em7"]], [[0,"Dm7"],[2,"G7"]], [[0,"Cmaj7"]]
];
// BrevAI風で和音に足す「9程」の音（やわらかいジャズの響き）
const NINE = { Fmaj7: 67, G: 69, G7: 69, Cmaj7: 62, Am7: 71, Dm7: 64 };
// 明るめ用：マイナーの和音を減らした前半
const PROG_A_BRIGHT = [
  [[0,"Fmaj7"]], [[0,"G"]], [[0,"Cmaj7"]], [[0,"Fmaj7"],[2,"G"]],
  [[0,"Fmaj7"]], [[0,"G"]], [[0,"Cmaj7"],[2,"C7"]], [[0,"Fmaj7"],[2,"G"]]
];
const MODES = {
  usual:  { bpmAdd: 0, brightA: 0, rev: .32, bassUp: 0,  bassV: .26, chordUp: 0,  twinkle: 2, human: 0, intro: 0, quiet: 0, guitarAll: 0,
            desc: "しっとり落ち着いた、夜のカフェ。いままでの曲です。" },
  bright: { bpmAdd: 4, brightA: 1, rev: .2,  bassUp: 12, bassV: .16, chordUp: 12, twinkle: 1, human: 0, intro: 0, quiet: 0, guitarAll: 0,
            desc: "明るい和音にして、低い音を軽く。少し速めで、キラキラも多め。" },
  brev:   { bpmAdd: 0, brightA: 1, rev: .26, bassUp: 12, bassV: .17, chordUp: 12, twinkle: 2, human: 1, intro: 2, quiet: 1, guitarAll: 1, jazz: 1, glp: 1700,
            desc: "ハープのイントロから始まり、ギターが合いの手とハモリで寄りそう。音が減る静かな部分つき。" }
};
const MEL_A = [
  [[0,76,1],[1,77,.5],[1.5,79,1.5],[3,81,1]],
  [[0,79,2],[2,77,1],[3,74,1]],
  [[0,76,1.5],[1.5,74,.5],[2,72,1],[3,76,1]],
  [[0,77,2],[2,74,1],[3,79,1]],
  [[0,81,1],[1,79,.5],[1.5,81,1.5],[3,84,1]],
  [[0,83,2],[2,81,1],[3,79,1]],
  [[0,79,1.5],[1.5,76,.5],[2,72,1],[3,76,1]],
  [[0,77,1],[1,76,1],[2,74,2]]
];
const MEL_B = [
  [[0,84,1.5],[1.5,81,.5],[2,79,1],[3,81,1]],
  [[0,79,2],[2,74,1],[3,79,1]],
  [[0,80,1.5],[1.5,76,.5],[2,74,1],[3,71,1]],
  [[0,72,2],[2,76,1],[3,79,1]],
  [[0,81,1],[1,84,1],[2,81,1],[3,79,1]],
  [[0,77,1.5],[1.5,76,.5],[2,79,2]],
  [[0,77,1],[1,81,1],[2,79,1],[3,74,1]],
  [[0,76,3]]
];

// 曲の一覧（楽譜はどれもハ長調で書いて、tr で高さをずらす）
const SONGS = [
  { name: "ポーションの午後", key: "ハ長調", bpm: 74, tr: 0, desc: "いままでの曲。王道進行のやさしいカフェ曲。",
    progA: PROG_A, progBright: PROG_A_BRIGHT, progB: PROG_B, melA: MEL_A, melB: MEL_B },
  { name: "ひだまりの窓辺", key: "ト長調", bpm: 70, tr: -5, desc: "ゆったり、音がすくなめ。窓辺でひと息つくような曲。",
    progA: [[[0,"Cmaj7"]], [[0,"Am7"]], [[0,"Dm7"]], [[0,"G7"]], [[0,"Cmaj7"]], [[0,"Am7"]], [[0,"Dm7"]], [[0,"G7"]]],
    progBright: [[[0,"Cmaj7"]], [[0,"Fmaj7"]], [[0,"Dm7"]], [[0,"G"]], [[0,"Cmaj7"]], [[0,"Fmaj7"]], [[0,"Dm7"]], [[0,"G7"]]],
    progB: [[[0,"Fmaj7"]], [[0,"Em7"]], [[0,"Dm7"]], [[0,"Cmaj7"]], [[0,"Fmaj7"]], [[0,"G"]], [[0,"Cmaj7"],[2,"Am7"]], [[0,"Dm7"],[2,"G7"]]],
    melA: [
      [[0,79,1],[1,76,1],[2,72,2]],
      [[0,76,1.5],[1.5,74,.5],[2,72,1],[3,69,1]],
      [[0,74,1],[1,77,1],[2,81,2]],
      [[0,79,3],[3,77,1]],
      [[0,79,1],[1,84,1],[2,83,1],[3,79,1]],
      [[0,81,2],[2,76,2]],
      [[0,77,1],[1,76,1],[2,74,1],[3,77,1]],
      [[0,74,2],[2,71,2]]
    ],
    melB: [
      [[0,81,1.5],[1.5,79,.5],[2,77,1],[3,76,1]],
      [[0,79,2],[2,76,1],[3,74,1]],
      [[0,77,1.5],[1.5,76,.5],[2,74,1],[3,72,1]],
      [[0,76,3]],
      [[0,84,1],[1,81,1],[2,77,1],[3,81,1]],
      [[0,83,2],[2,79,2]],
      [[0,84,1.5],[1.5,79,.5],[2,76,2]],
      [[0,77,2],[2,74,2]]
    ] },
  { name: "ちいさな魔法", key: "ニ長調", bpm: 80, tr: 2, desc: "ちょこちょこ動くメロディー。小瓶がきらっと光るような、すこし弾む曲。",
    progA: [[[0,"Fmaj7"],[2,"G"]], [[0,"Em7"],[2,"Am7"]], [[0,"Dm7"],[2,"G7"]], [[0,"Cmaj7"]], [[0,"Fmaj7"],[2,"G"]], [[0,"Em7"],[2,"Am7"]], [[0,"Dm7"],[2,"G7"]], [[0,"Cmaj7"],[2,"C7"]]],
    progB: [[[0,"Fmaj7"]], [[0,"G"]], [[0,"E7"]], [[0,"Am7"]], [[0,"Dm7"]], [[0,"G7"]], [[0,"Cmaj7"]], [[0,"C7"]]],
    melA: [
      [[0,72,.5],[.5,74,.5],[1,76,1],[2,74,.5],[2.5,76,.5],[3,79,1]],
      [[0,79,.5],[.5,76,.5],[1,74,1],[2,76,1],[3,72,1]],
      [[0,74,.5],[.5,77,.5],[1,81,1],[2,79,1],[3,77,1]],
      [[0,76,2],[2,79,1],[3,76,1]],
      [[0,77,.5],[.5,79,.5],[1,81,1],[2,79,.5],[2.5,81,.5],[3,83,1]],
      [[0,79,1],[1,83,1],[2,81,1],[3,76,1]],
      [[0,81,.5],[.5,79,.5],[1,77,1],[2,74,1],[3,79,1]],
      [[0,76,2],[2,72,2]]
    ],
    melB: [
      [[0,81,2],[2,84,1],[3,81,1]],
      [[0,79,2],[2,74,1],[3,79,1]],
      [[0,80,1.5],[1.5,76,.5],[2,74,1],[3,71,1]],
      [[0,72,2],[2,76,1],[3,81,1]],
      [[0,81,1],[1,77,1],[2,74,1],[3,77,1]],
      [[0,79,2],[2,83,1],[3,79,1]],
      [[0,79,1],[1,76,1],[2,72,1],[3,76,1]],
      [[0,79,1.5],[1.5,76,.5],[2,72,2]]
    ] },
  { name: "星のかけらの夜", key: "イ長調", bpm: 66, tr: -3, desc: "いちばんゆっくり。長い音が多くて、少しせつない夜の曲。",
    progA: [[[0,"Am7"]], [[0,"Fmaj7"]], [[0,"Cmaj7"]], [[0,"G"]], [[0,"Am7"]], [[0,"Fmaj7"]], [[0,"Dm7"]], [[0,"E7"]]],
    progB: [[[0,"Fmaj7"]], [[0,"G"]], [[0,"Em7"]], [[0,"Am7"]], [[0,"Dm7"]], [[0,"G7"]], [[0,"Cmaj7"]], [[0,"E7"]]],
    melA: [
      [[0,76,2],[2,72,1],[3,76,1]],
      [[0,77,1],[1,76,1],[2,72,2]],
      [[0,79,2],[2,76,2]],
      [[0,74,3],[3,79,1]],
      [[0,81,2],[2,79,1],[3,76,1]],
      [[0,77,2],[2,81,2]],
      [[0,77,1],[1,76,1],[2,74,2]],
      [[0,71,2],[2,74,1],[3,76,1]]
    ],
    melB: [
      [[0,84,2],[2,81,1],[3,79,1]],
      [[0,79,2],[2,83,2]],
      [[0,79,1],[1,76,1],[2,74,2]],
      [[0,76,3]],
      [[0,77,1],[1,81,1],[2,84,2]],
      [[0,83,2],[2,79,2]],
      [[0,79,1],[1,76,1],[2,72,2]],
      [[0,71,2],[2,74,2]]
    ] },
  // 12/2 追加：ガチャの画面だけで流す曲（設定の曲えらびには出さない）。同じオルゴールとハープで、速く・はずむように
  // I-vi-IV-V のわくわくする進行。メロディーは8分音符で上へ上へとかけ上がって、「なにが出るかな？」の気持ちに
  { name: "ひみつの宝石箱", key: "ニ長調", bpm: 84, tr: 2, gacha: true, noIntro: true, melInst: "vibe", noChime: true, straight: true, flow: true,
    desc: "ガチャの画面の曲。がんばったごほうびに、宝石箱をあけるときの魔法の曲。",
    // 12/2 作りなおし：魔法のコンセプト。自分のがんばりから生まれた、キラキラの魔法
    // ・メロディーは、ゆらゆら光るヴィブラフォン（ホームはハープ）。はねないまっすぐなリズムで、上品に
    // ・ハープが小節じゅうさらさら流れて、魔法の光がこぼれるように
    // ・和音は「魔法がかかる」ときの進行（IV→III7→vi、ほんのり切なくて、きらめく）
    // ・高い音はおさえめ（キンキンしない）。ギター・カリンバ・チャイムは使わない
    progA: [[[0,"Fmaj7"]], [[0,"E7"]], [[0,"Am7"]], [[0,"C7"]], [[0,"Fmaj7"]], [[0,"G"]], [[0,"Em7"],[2,"Am7"]], [[0,"Dm7"],[2,"G7"]]],
    progB: [[[0,"Fmaj7"]], [[0,"G"]], [[0,"Em7"]], [[0,"Am7"]], [[0,"Dm7"]], [[0,"E7"]], [[0,"Fmaj7"],[2,"G"]], [[0,"Cmaj7"]]],
    melA: [
      [[0,81,1.5],[1.5,79,.5],[2,77,.5],[2.5,79,.5],[3,81,1]],
      [[0,80,2],[2,76,.5],[2.5,80,.5],[3,83,1]],
      [[0,84,1.5],[1.5,83,.5],[2,81,1],[3,76,1]],
      [[0,79,2],[2,82,1],[3,79,1]],
      [[0,77,.5],[.5,81,.5],[1,84,1.5],[2.5,83,.5],[3,84,1]],
      [[0,86,2],[2,83,1],[3,79,1]],
      [[0,79,1],[1,83,1],[2,84,1],[3,81,1]],
      [[0,77,1.5],[1.5,79,.5],[2,74,2]]
    ],
    melB: [
      [[0,72,.5],[.5,77,.5],[1,81,.5],[1.5,84,.5],[2,86,2]],
      [[0,83,1.5],[1.5,81,.5],[2,79,2]],
      [[0,71,.5],[.5,76,.5],[1,79,.5],[1.5,83,.5],[2,84,2]],
      [[0,81,3],[3,76,1]],
      [[0,77,1],[1,81,1],[2,84,1],[3,86,1]],
      [[0,83,1.5],[1.5,80,.5],[2,76,2]],
      [[0,81,1],[1,77,1],[2,79,1],[3,83,1]],
      [[0,84,4]]
    ] }
];
let song = 0, TR = 0, boxOct = 12;
let ctx, master, rev, noise, ks = {}, on = {piano:1, box:1, guitar:1, bass:1, harp:1, kalimba:1, vibe:1, chime:1}, harpKs = {};
let playing = false, nextBar = 0, barIdx = 0, timer;
// 12/2：イントロ（ハープのコロコロ）は、止まっているところから流しはじめたときだけ。
// 曲を切りかえたとき（ガチャの画面との行き来）と、noIntro の曲は、いきなりメロディーから
let skipIntro = false;

let irBuf, warmOut;
// 音の通り道（master と残響）。曲をすぐ切りかえるときは、新しい通り道を作って、古いほうはふわっと消す
function makeBus(startGain) {
  master = ctx.createGain(); master.gain.value = startGain;
  master.connect(warmOut);
  rev = ctx.createConvolver(); rev.buffer = irBuf;
  revGain = ctx.createGain(); revGain.gain.value = MODES.brev.rev; rev.connect(revGain).connect(master);
}
function setup() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
  warmOut = ctx.createBiquadFilter(); warmOut.type = "lowpass"; warmOut.frequency.value = 7500;
  warmOut.connect(comp).connect(ctx.destination);
  // やわらかい残響
  const len = ctx.sampleRate * 2.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random()*2-1) * Math.pow(1 - i/len, 3); }
  irBuf = ir;
  makeBus(0.0001);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random()*2-1;
}
function out(node, wet) { node.connect(master); const s = ctx.createGain(); s.gain.value = wet; node.connect(s).connect(rev); }

function env(g, t, peak, a, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d); }

function piano(m, t, v, dur = 2.4) {
  m += TR;
  const f = mtof(m), g = ctx.createGain(), lp = ctx.createBiquadFilter();
  lp.type = "lowpass"; lp.frequency.setValueAtTime(4200, t); lp.frequency.exponentialRampToValueAtTime(1300, t + dur);
  [["triangle",1,1],["sine",2,.32],["sine",3,.1],["sine",4,.04]].forEach(([w,h,a]) => {
    const o = ctx.createOscillator(), og = ctx.createGain(); o.type = w; o.frequency.value = f*h; o.detune.value = (Math.random()-.5)*6;
    og.gain.value = a; o.connect(og).connect(lp); o.start(t); o.stop(t + dur + .1);
  });
  env(g, t, v, .008, dur); lp.connect(g); out(g, .5);
}
function musicBox(m, t, v) {
  const f = mtof(m + TR + boxOct), g = ctx.createGain();
  [[1,1],[3,.035]].forEach(([h,a]) => {
    const o = ctx.createOscillator(), og = ctx.createGain(); o.type = "sine"; o.frequency.value = f*h;
    og.gain.setValueAtTime(a, t); og.gain.exponentialRampToValueAtTime(a*.05, t + (h > 1 ? .25 : 1.6));
    o.connect(og).connect(g); o.start(t); o.stop(t + 1.8);
  });
  // キンキンしないように、いちばん高い響きを丸くする
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3000; lp.Q.value = .5;
  env(g, t, v, .006, 1.7); g.connect(lp); out(lp, .65);
}
function ksBuf(m) {
  if (ks[m]) return ks[m];
  const sr = ctx.sampleRate, N = Math.round(sr / mtof(m)), len = Math.floor(sr * 2.2);
  const b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0);
  for (let i = 0; i < N; i++) d[i] = (Math.random()*2-1) * .8;
  for (let i = 1; i < N; i++) d[i] = (d[i] + d[i-1]) / 2;
  d[N] = d[0] * .99;
  for (let i = N + 1; i < len; i++) d[i] = .497 * (d[i-N] + d[i-N-1]);
  return ks[m] = b;
}
// ハープ：明るくて余韻の長い弦の音
function harpBuf(m) {
  if (harpKs[m]) return harpKs[m];
  const sr = ctx.sampleRate, N = Math.round(sr / mtof(m)), len = Math.floor(sr * 3);
  const b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0);
  for (let i = 0; i < N; i++) d[i] = Math.sin(Math.PI * i / N) * (.6 + Math.random() * .4) * (i % 2 ? 1 : -1) * .3 + Math.sin(2 * Math.PI * i / N) * .7;
  d[N] = d[0] * .999;
  for (let i = N + 1; i < len; i++) d[i] = .4994 * (d[i-N] + d[i-N-1]);
  return harpKs[m] = b;
}
function harp(m, t, v) {
  m += TR;
  const s = ctx.createBufferSource(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
  s.buffer = harpBuf(m); lp.type = "lowpass"; lp.frequency.value = 5000; g.gain.value = v;
  s.connect(lp).connect(g); out(g, .55); s.start(t);
}
// カリンバ：やわらかくて丸い、ポコンという音
function kalimba(m, t, v) {
  m += TR;
  const f = mtof(m), g = ctx.createGain();
  [[1, 1, .9], [5.9, .18, .06], [2, .12, .3]].forEach(([hm, a, d]) => {
    const o = ctx.createOscillator(), og = ctx.createGain(); o.type = "sine"; o.frequency.value = f * hm;
    og.gain.setValueAtTime(a, t); og.gain.exponentialRampToValueAtTime(a * .01, t + d);
    o.connect(og).connect(g); o.start(t); o.stop(t + 1.1);
  });
  env(g, t, v, .004, 1); out(g, .45);
}
// ヴィブラフォン：ゆらゆら揺れる、やさしい鉄琴の音
function vibe(m, t, v) {
  m += TR;
  const f = mtof(m), g = ctx.createGain(), trem = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
  lfo.frequency.value = 4.5; depth.gain.value = .35; trem.gain.value = .65;
  lfo.connect(depth).connect(trem.gain);
  [[1, 1], [4, .08]].forEach(([hm, a]) => {
    const o = ctx.createOscillator(), og = ctx.createGain(); o.type = "sine"; o.frequency.value = f * hm; og.gain.value = a;
    o.connect(og).connect(trem); o.start(t); o.stop(t + 3.2);
  });
  trem.connect(g); env(g, t, v, .01, 3); out(g, .5); lfo.start(t); lfo.stop(t + 3.2);
}
// ウィンドチャイム：シャラランとこぼれる高い鈴の音
function chime(m, t, v) {
  m += TR;
  const f = mtof(m), g = ctx.createGain();
  [[1, 1], [2.76, .25], [5.4, .08]].forEach(([hm, a]) => {
    const o = ctx.createOscillator(), og = ctx.createGain(); o.type = "sine"; o.frequency.value = f * hm; og.gain.value = a;
    o.connect(og).connect(g); o.start(t); o.stop(t + 2.6);
  });
  env(g, t, v, .002, 2.5); out(g, .7);
}
function guitar(m, t, v) {
  m += TR;
  const s = ctx.createBufferSource(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
  s.buffer = ksBuf(m); lp.type = "lowpass"; lp.frequency.value = MODES[mode].glp || 2400; g.gain.value = v;
  s.connect(lp).connect(g); out(g, .35); s.start(t);
}
function bass(m, t, v, dur) {
  m += TR;
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
  o.type = "sine"; o2.type = "triangle"; o.frequency.value = o2.frequency.value = mtof(m);
  const g2 = ctx.createGain(); g2.gain.value = .25; lp.type = "lowpass"; lp.frequency.value = 600;
  o.connect(lp); o2.connect(g2).connect(lp); lp.connect(g); env(g, t, v, .02, dur);
  out(g, .1); o.start(t); o2.start(t); o.stop(t + dur + .1); o2.stop(t + dur + .1);
}
function scheduleBar(i, T) {
  const M = MODES[mode];
  const jit = () => M.human ? (Math.random() - .5) * .03 : 0;
  const h = v => M.human ? v * (.82 + Math.random() * .3) : v;
  const SG = SONGS[song];
  const at = p => T + (SG.straight ? p : swing(p)) * BEAT + jit();
  // イントロ：ハープのコロコロとオルゴールのキラキラだけ
  const introN = SONGS[song].noIntro || skipIntro ? 0 : M.intro;
  if (i < introN) {
    const voice = CH[i === 0 ? "Fmaj7" : "G"][0];
    if (on.harp) [...voice.map(n => n + 12), ...voice.map(n => n + 24), voice[0] + 36].forEach((n, j) => harp(n, T + j * .11, h(.2)));
    if (on.box) [voice[3] + 12, voice[2] + 24, voice[3] + 24].forEach((n, j) => musicBox(n, at(2 + j * .5), h(.07)));
    return;
  }
  const j = i - introN, secs = M.quiet ? 3 : 2, sec = Math.floor(j / 8) % secs;
  const bar = j % 8, pass = sec === 1 ? 1 : 0, quiet = sec === 2;
  const S = SONGS[song];
  const mel = pass ? S.melB : S.melA, PROG = pass ? S.progB : (M.brightA && S.progBright ? S.progBright : S.progA);
  const ARP = [0, 2, 1, 3, 2, 1, 3, 2];
  PROG[bar].forEach(([pos, name], k) => {
    const [voice, root] = CH[name], span = (PROG[bar][k+1]?.[0] ?? 4) - pos;
    if (on.piano && !quiet) {
      voice.forEach(n => piano(n + M.chordUp, at(pos) + Math.random()*.012, h(.03), 2));
      if (M.jazz && NINE[name]) piano(NINE[name] + M.chordUp - 12, at(pos) + .02, h(.022), 2);
      for (let e = 0; e < span * 2; e++) piano(voice[ARP[e]] + 12, at(pos + e * .5), h(e === 0 ? .035 : .022), 1.3);
    }
    // ハープ：和音が変わるたびに下から上へコロコロっと駆け上がる
    // ウィンドチャイムの小節は、ハープは低い音だけで続けて、高い音をチャイムにゆずる
    const chimeBar = on.chime && !S.noChime && bar % 4 === 3;
    if (on.harp && chimeBar) {
      voice.forEach((n, jj) => harp(n + 12, at(pos) + jj * .085, h(.17 - jj * .015)));
    } else if (on.harp && !S.flow) {
      // ハープがメロディーのときは、コロコロは低めで小さくして、メロディーをじゃましない
      const harpMel = melodyInst !== "box";
      const up = harpMel ? voice.map(n => n + 12) : [...voice.map(n => n + 12), ...voice.map(n => n + 24)];
      up.forEach((n, jj) => harp(n, at(pos) + jj * .075, h((harpMel ? .12 : quiet ? .15 : .22) - jj * .012)));
      if (span === 4 && !harpMel) [...voice].reverse().forEach((n, jj) => harp(n + 24, at(2.5) + jj * .1, h(.1)));
    }
    if (on.bass && !quiet) { bass(root + M.bassUp, at(pos), h(M.bassV), BEAT*1.8); if (span === 4) bass(root + M.bassUp + 7, at(2), h(M.bassV * .75), BEAT*1.8); }
    // さらさら流れるハープ（魔法の光がこぼれるように）：和音の音を、下から上へ、上から下へ
    if (S.flow && on.harp) {
      const up = [...voice.map(n => n + 12), ...voice.map(n => n + 24)];
      const run = [...up, ...up.slice(1, -1).reverse()];
      for (let e = 0; e < span * 4; e++) harp(run[e % run.length], at(pos + e * .25), h((quiet ? .05 : .07) * (e % 4 === 0 ? 1.4 : 1)));
    }
    if (on.guitar && !quiet && !S.flow) {
      if (M.guitarAll && guitarStyle === "picking") { const P = [0, 2, 1, 3, 2, 1, 3, 2]; for (let e = 0; e < span * 2; e++) guitar(voice[P[e]] + 12, at(pos + e * .5), h(e % 2 ? .06 : .08)); }
      else if (M.guitarAll) voice.forEach((n, jj) => guitar(n + 12, at(pos) + jj*.04, h(.04)));
      else if (pass && (bar % 2 === 1 || span === 2)) voice.forEach((n, jj) => guitar(n + 12, at(pos + .5) + jj*.06, .13));
    }
  });
  mel[bar].forEach(([p, m, len]) => {
    // ヴィブラフォンがメロディーの曲（ガチャの曲）：ゆらゆら光る音に、オルゴールをうすく同じ高さで重ねて「キラッ」
    if (S.melInst === "vibe") {
      if (on.vibe) vibe(m, at(p), h(quiet ? .12 : .15));
      if (on.box) musicBox(m - 12, at(p) + .008, h(.045));
      if (on.piano && !quiet) piano(m - 12, at(p), h(.02), Math.max(1, len * BEAT + .6));
      return;
    }
    // ふたりで：ハープが主役。オルゴールは小節の頭とのびる音だけ、小さく重ねて「かわいさ」を添える
    if (on.box && melodyInst === "box") musicBox(m, at(p), h(quiet ? .13 : .16));
    if (on.box && melodyInst === "both" && (p === 0 || len >= 1.5)) musicBox(m, at(p) + .01, h(.07));
    if (on.harp && melodyInst !== "box") harp(m, at(p), h(quiet ? .24 : .3));
    if (on.piano && !quiet) piano(m, at(p), h(.04), Math.max(1.2, len*BEAT + .8));
  });
  // カリンバとヴィブラフォン：和音の音をやさしく添える
  PROG[bar].forEach(([pos, name], k) => {
    const voice = CH[name][0], span = (PROG[bar][k+1]?.[0] ?? 4) - pos;
    if (on.vibe && !quiet) [voice[1], voice[3]].forEach((n, jj) => vibe(n + 12, at(pos) + jj * .02, h(.04)));
    if (on.kalimba && !S.flow) {
      kalimba(voice[3] + 12, at(pos + 1.5), h(.09));
      if (span === 4) { kalimba(voice[2] + 12, at(pos + 3), h(.07)); kalimba(voice[1] + 12, at(pos + 3.5), h(.06)); }
    }
  });
  // ウィンドチャイム：4小節ごとに、ハープと交代してシャララン（そのときの和音の音だけで、上からこぼれる）
  if (on.chime && !S.noChime && bar % 4 === 3) {
    PROG[bar].forEach(([pos, name]) => {
      const v = CH[name][0], tones = [v[0] + 36, ...v.map(n => n + 24)].sort((a, b) => b - a);
      let t = at(pos + .5);
      tones.forEach(n => { chime(n, t, .022 + Math.random() * .012); t += .08 + Math.random() * .06; });
    });
  }
  // ギターの副旋律：前半はメロディーが伸びているところに合いの手、後半の頭はメロディーの3度下でハモる
  if (on.guitar && M.guitarAll && !quiet && !S.flow) {
    const chordAt = q => { let c = PROG[bar][0][1]; PROG[bar].forEach(([ps, nm]) => { if (ps <= q) c = nm; }); return CH[c][0]; };
    const SC = [0, 2, 4, 5, 7, 9, 11];
    const third = m => { const pc = m % 12, k = SC.indexOf(pc); if (k < 0) return m - 4; return m - ((pc - SC[(k + 5) % 7] + 12) % 12); };
    const thirdUp = m => { const pc = m % 12, k = SC.indexOf(pc); if (k < 0) return m + 3; return m + ((SC[(k + 2) % 7] - pc + 12) % 12); };
    const sixth = m => thirdUp(m) - 12;
    const scaleUp = n => { let x = n + 1; while (!SC.includes(x % 12)) x++; return x; };
    const scaleDown = n => { let x = n - 1; while (!SC.includes(x % 12)) x--; return x; };
    const answer = (p, m, len, from, max) => {
      const v = chordAt(p + from), tones = [...v.map(n => n + 12), ...v.map(n => n + 24)].filter(n => n < m - 2).sort((a, b) => b - a).slice(0, max);
      tones.forEach((n, k) => { const q = p + from + k * .5; if (q < p + len) guitar(n, at(q), h(.11 - k * .015)); });
    };
    const notes = mel[bar];
    if (guitarStyle === "talk") {
      if (pass && bar < 4) notes.forEach(([p, m]) => guitar(third(m), at(p) + .015, h(.12)));
      else notes.forEach(([p, m, len]) => { if (len >= 1.5) answer(p, m, len, 1, 3); });
    } else if (guitarStyle === "chatty") {
      if (pass && bar % 4 < 2) notes.forEach(([p, m]) => guitar(third(m), at(p) + .015, h(.11)));
      notes.forEach(([p, m, len]) => { if (len >= 1) answer(p, m, len, .5, 4); });
    } else if (guitarStyle === "harmony") {
      notes.forEach(([p, m]) => guitar(pass ? third(m) : sixth(m), at(p) + .015, h(.12)));
    } else if (guitarStyle === "jazz") {
      notes.forEach(([p, m, len], k) => {
        if (len < 1.5) return;
        const target = (notes[k + 1] || notes[0])[1];
        let n = target; const run = [];
        for (let s = 0; s < 4; s++) { n = scaleDown(n); run.unshift(n); }
        const start = p + len - 2;
        run.forEach((x, r) => { const q = start + r * .5; if (q >= p + .5) guitar(x - 12, at(q), h(.07 + r * .015)); });
      });
    }
  }
  // キラッと光る高い音
  if (on.box && !S.noChime && bar % M.twinkle === M.twinkle - 1) { const top = CH[PROG[bar].at(-1)[1]][0]; musicBox(top[3] + 12, at(3.5), h(.06)); musicBox(top[2] + 24, at(3.75), h(.04)); }
}

function vol() { return volume * .55; }
function tick() { while (nextBar < ctx.currentTime + 0.6) { scheduleBar(barIdx++, nextBar); nextBar += BAR; } }
function useSong(i) { song = Math.max(0, Math.min(SONGS.length - 1, i | 0)); TR = SONGS[song].tr; setTempo(SONGS[song].bpm + MODES[mode].bpmAdd); barIdx = 0; }

// iPhone で、ほかのアプリに行って戻ると、音のしくみが止まったまま（interrupted / suspended）や、こわれたまま（closed）になることがある。
// そのときは「流れていない」とみなして、次の再生でやりなおす（12/6）
function healthy() { return !!ctx && playing && ctx.state === "running"; }
function reset() {
  clearInterval(timer); playing = false;
  if (ctx && ctx.state === "closed") { ctx = null; ks = {}; harpKs = {}; }
}
async function play(i) {
  if (typeof i === "number") useSong(i); else useSong(song);
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
  if (playing && !healthy()) reset();
  if (ctx && ctx.state === "closed") reset();
  if (!ctx) {
    setup();
    ctx.onstatechange = () => { if (playing && ctx && ctx.state !== "running") { clearInterval(timer); playing = false; } };
  }
  const unlock = ctx.createBufferSource(); unlock.buffer = ctx.createBuffer(1, 1, 22050); unlock.connect(ctx.destination); unlock.start(0);
  try { await ctx.resume(); } catch (e) {}
  if (ctx.state !== "running") return; // まだ鳴らせない（次のタップでもう一度）
  if (playing) return;
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(vol(), ctx.currentTime, .4);
  skipIntro = false;
  nextBar = ctx.currentTime + .15; barIdx = 0; tick(); timer = setInterval(tick, 100);
  playing = true;
}
function stop() {
  if (!ctx || !playing) return;
  clearInterval(timer); playing = false;
  master.gain.setTargetAtTime(0.0001, ctx.currentTime, .25);
  setTimeout(() => { if (!playing) ctx.suspend(); }, 1200);
}
// 曲の切りかえ：再生中なら、すぐに切りかえる（前の曲は0.3秒くらいでふわっと消して、新しい曲をすぐ鳴らす）
function setSong(i) {
  useSong(i);
  if (!playing || !ctx) return;
  skipIntro = true;
  const old = master, now = ctx.currentTime;
  old.gain.cancelScheduledValues(now);
  old.gain.setValueAtTime(old.gain.value, now);
  old.gain.setTargetAtTime(0.0001, now, .09);
  setTimeout(() => { try { old.disconnect(); } catch (e) {} }, 1500);
  makeBus(0.0001);
  master.gain.setTargetAtTime(vol(), now + .05, .08);
  nextBar = now + .06; barIdx = 0; tick();
}
function setVolume(v) { volume = Math.max(0, Math.min(1, +v || 0)); if (ctx && playing) master.gain.setTargetAtTime(vol(), ctx.currentTime, .1); }

window.BGM = {
  songs: SONGS.map((s, i) => ({ id: i, name: s.name, gacha: !!s.gacha })).filter((s) => !s.gacha), // 設定でえらべる曲
  gachaSong: SONGS.findIndex((s) => s.gacha), // ガチャの画面の曲の番号
  play, stop, setSong, setVolume,
  isPlaying: () => healthy(),
  currentSong: () => song
};
})();
