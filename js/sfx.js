// うんどう瓶の効果音（ハープ・オルゴール・ガラスの音色でそろえた短い音）
// 音声ファイルは使わず、Web Audio API でその場で作って鳴らす。
//
// 使い方：
//   SFX.play("pikon")   … 鳴らす（タップなど、ユーザーの操作の中で呼ぶ）
//   SFX.setVolume(0.8)  … 音量（0〜1）
//   SFX.setEnabled(false) … 効果音をオフ
//   SFX.list            … 音の名前と説明の一覧
(function () {
"use strict";
let ctx, master, enabled = true, volume = 0.8, last = {};
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

function setup() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = volume * .6;
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 6500;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3;
  master.connect(lp).connect(comp).connect(ctx.destination);
}
function ready() {
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
  if (!ctx) setup();
  if (ctx.state !== "running") ctx.resume();
  return ctx.currentTime + .01;
}

// 音の部品：partials は [倍音, 大きさ, 消えるまでの秒]
function tone(m, t, v, partials, attack = .003) {
  const f = mtof(m), g = ctx.createGain();
  let longest = 0;
  partials.forEach(([h, a, d]) => {
    const o = ctx.createOscillator(), og = ctx.createGain();
    o.type = "sine"; o.frequency.value = f * h;
    og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(a, t + attack);
    og.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(og).connect(g); o.start(t); o.stop(t + d + .05); longest = Math.max(longest, d);
  });
  g.gain.value = v; g.connect(master);
}
const BOX = [[1, 1, .9], [3, .04, .2]];                    // オルゴール（まるめ）
const BELL = [[1, 1, 1.2], [2.76, .25, .5], [5.4, .07, .2]]; // 鈴・チャイム
const GLASS = [[1, 1, .5], [2.32, .35, .25], [4.25, .12, .12]]; // ガラスのコツン
const SOFT = [[1, 1, .25], [2, .15, .1]];                  // やわらかいピッ

// ハープの音（弦をはじく音）
const harpCache = {};
function harp(m, t, v) {
  const sr = ctx.sampleRate;
  if (!harpCache[m]) {
    const N = Math.round(sr / mtof(m)), len = Math.floor(sr * 1.6);
    const b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0);
    for (let i = 0; i < N; i++) d[i] = Math.sin(2 * Math.PI * i / N) * .7 + (Math.random() * 2 - 1) * .12;
    d[N] = d[0] * .999;
    for (let i = N + 1; i < len; i++) d[i] = .4992 * (d[i - N] + d[i - N - 1]);
    harpCache[m] = b;
  }
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = harpCache[m]; g.gain.value = v; s.connect(g).connect(master); s.start(t);
}

// ザーッという音のもと（シャカシャカ・ぐるぐる用）
let noiseBuf;
function noise(t, dur, v, type, f0, f1, q = 1) {
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * .3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + dur + .05);
}

// ポワワン：音程が下からふわっと持ち上がって、ゆらゆら揺れながら消える丸い音
function powa(m, t, v, dur, bend = -7) {
  const f = mtof(m), g = ctx.createGain(), lp = ctx.createBiquadFilter();
  lp.type = "lowpass"; lp.frequency.value = 2600;
  const lfo = ctx.createOscillator(), depth = ctx.createGain();
  lfo.frequency.value = 5.5; depth.gain.setValueAtTime(0, t); depth.gain.linearRampToValueAtTime(f * .014, t + .35);
  lfo.connect(depth);
  [["triangle", 1, 1], ["sine", 2, .25]].forEach(([type, hm, a]) => {
    const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type;
    o.frequency.setValueAtTime(mtof(m + bend) * hm, t); o.frequency.exponentialRampToValueAtTime(f * hm, t + .13);
    depth.connect(o.frequency); og.gain.value = a;
    o.connect(og).connect(lp); o.start(t); o.stop(t + dur + .1);
  });
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .05);
  g.gain.setValueAtTime(v, t + .2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  lp.connect(g).connect(master); lfo.start(t); lfo.stop(t + dur + .1);
}
// ふわぁ：鼻にかからない、すきとおった光の音（ゆらぎなし・ほんの少し下から持ち上がる）
function bloom(m, t, v, dur) {
  const f = mtof(m), g = ctx.createGain();
  [[1, 1], [2, .12]].forEach(([hm, a]) => {
    const o = ctx.createOscillator(), og = ctx.createGain(); o.type = "sine";
    o.frequency.setValueAtTime(mtof(m - 2) * hm, t); o.frequency.exponentialRampToValueAtTime(f * hm, t + .09);
    og.gain.value = a; o.connect(og).connect(g); o.start(t); o.stop(t + dur + .1);
  });
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .12); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(master);
}
// カポッ：小さな宝石箱のフタが開く音
function lid(t) {
  blip(t, .16, 620, 300);
  noise(t, .05, .05, "bandpass", 1500, 1200, 4);
}
// ポチャ：水滴がはねる音（音程が一瞬で上にすべる）
function drop(t, f, v) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine";
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.6, t + .045);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(0.0001, t + .06);
  o.connect(g).connect(master); o.start(t); o.stop(t + .08);
}
// ポッ：泡がはじけるような短い音
function blip(t, v, f0 = 1400, f1 = 500) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine";
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + .07);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(0.0001, t + .1);
  o.connect(g).connect(master); o.start(t); o.stop(t + .12);
}

const SOUNDS = {
  gachaPull: { name: "コロコロ…", use: "ガチャを引く（宝石箱がゆれている間）", fn: t => {
    // 宝石箱の中で、なにかがコロコロ転がって、だんだん期待がふくらむ
    const notes = [72, 76, 79, 76, 74, 77, 81, 77, 76, 79, 84, 79, 81, 84, 88, 91];
    let tt = t, gap = .1;
    notes.forEach((m, i) => { tone(m, tt, .06 + i * .004, BOX); tt += gap; gap = Math.max(.045, gap * .93); });
    [0, .35, .7].forEach((d, i) => blip(t + d + .05, .06 + i * .02, 900 + i * 300, 450 + i * 150));
    noise(t + .3, 1.1, .07, "bandpass", 700, 4500, 2);
  } },
  gachaOpen: { name: "ふわぁ…キラキラ", use: "宝石箱が開いてチャームが出る", fn: t => {
    // フタがカポッと開く → 中から光がふわぁっとあふれる → ハープで光がのぼって、キラキラこぼれる
    lid(t);
    [72, 76, 79, 84, 88].forEach((m, i) => bloom(m, t + .06 + i * .02, .05, 1.5));
    [79, 84, 88, 91, 96].forEach((m, i) => harp(m, t + .1 + i * .045, .16));
    [100, 103, 108, 105, 108, 112].forEach((m, i) => tone(m, t + .38 + i * .07 + Math.random() * .02, .045 - i * .004, BOX));
    noise(t + .08, .9, .045, "highpass", 6500, 9500, .7);
  } },
  gachaRare: { name: "ふわぁぁ…キラキラ✦", use: "レアのチャームが出た", fn: t => {
    // ふつうより大きく、高く、長く。キラキラが2回こぼれる
    lid(t);
    [72, 76, 79, 84, 88, 91].forEach((m, i) => bloom(m, t + .06 + i * .025, .055, 2.2));
    [76, 79, 84, 88, 91, 96, 100].forEach((m, i) => harp(m, t + .1 + i * .05, .16));
    [103, 108, 105, 110, 108, 112, 115].forEach((m, i) => tone(m, t + .45 + i * .07 + Math.random() * .02, .045, BOX));
    [100, 103, 108, 112].forEach((m, i) => tone(m, t + 1.05 + i * .09, .035, BOX));
    noise(t + .08, 1.5, .055, "highpass", 6500, 9800, .7);
  } },

  // 12/2 追加：ノーマルが出たとき（1回ガチャ）。かわいく、控えめに
  gachaOpenN: { name: "ぽわん♪", use: "宝石箱が開く（ノーマル）", fn: t => {
    lid(t);
    [76, 79, 84].forEach((m, i) => bloom(m, t + .05 + i * .03, .035, .9));
    [84, 88, 91].forEach((m, i) => tone(m, t + .15 + i * .09, .07, BOX));
  } },
  getN: { name: "ポロン♪", use: "ガチャの結果（ノーマル）", fn: t => {
    tone(84, t, .1, BOX); tone(88, t + .1, .09, BOX); tone(91, t + .2, .1, BOX);
  } },
  // SRのため：箱の中で光がふくらんでいく「キュイイイン…」
  gachaCharge: { name: "キュイイイン…", use: "SRが出る前のため（1回ガチャ）", fn: t => {
    noise(t, 1.3, .09, "bandpass", 500, 5200, 5);
    const steps = [72, 76, 79, 84, 76, 79, 84, 88, 79, 84, 88, 91, 84, 88, 91, 96];
    let tt = t, gap = .11;
    steps.forEach((m, i) => { tone(m, tt, .05 + i * .004, BOX); tt += gap; gap = Math.max(.04, gap * .9); });
  } },
  // 12/2 追加：ガチャの結果（チャームやリボンが並ぶ瞬間）の「じゃじゃーん」
  fanfare: { name: "キラララン♪", use: "ガチャの結果が並ぶ（レア・11連）", fn: t => {
    // 12/2 作りなおし：チャイムっぽいベルの和音をやめて、オルゴールとハープで「キラララン♪」とかけ上がる
    // ハープが下からさらっとのぼる → オルゴールでかわいく3音 → 光がふわっと広がって、小さなキラキラ
    [72, 76, 79, 84, 88, 91].forEach((m, i) => harp(m, t + i * .035, .13));
    [84, 88, 91].forEach((m, i) => tone(m, t + .24 + i * .11, .16 - i * .02, BOX));
    const p = t + .56;
    tone(96, p, .15, BOX); tone(91, p, .08, BOX);
    [79, 84, 88].forEach(m => bloom(m, p, .03, 1.2));
    [100, 103, 108].forEach((m, i) => tone(m, p + .18 + i * .08, .045, BOX));
    noise(p, .7, .035, "highpass", 7000, 9800, .7);
  } },
  fanfareBig: { name: "キラララ・ポワワ〜ン♪✦", use: "ガチャの結果にSRがある", fn: t => {
    // 12/2 作りなおし：鐘の和音（学校のチャイムっぽい）をやめて、オルゴール・ハープ・光の音だけで豪華に
    // ハープが2回かけ上がる → オルゴールで「ポ・ポ・ポ・ポーン♪」→ ふわぁっと大きく光が広がる → キラキラがたくさんふる
    [67, 72, 76, 79, 84, 88].forEach((m, i) => harp(m, t + i * .03, .12));
    [72, 76, 79, 84, 88, 91, 96].forEach((m, i) => harp(m, t + .22 + i * .03, .13));
    [88, 91, 96].forEach((m, i) => tone(m, t + .48 + i * .1, .15, BOX));
    const p = t + .82;
    tone(100, p, .17, BOX); tone(96, p, .09, BOX); tone(91, p + .01, .07, BOX);
    powa(72, p, .06, 1.6, -5);                                   // やわらかい「ポワワ〜ン」で、ふくらむ感じ
    [76, 79, 84, 88, 91].forEach(m => bloom(m, p, .035, 2.2));
    [103, 108, 105, 112, 108, 115, 112, 120].forEach((m, i) => tone(m, p + .2 + i * .07 + Math.random() * .02, .045 - i * .003, BOX));
    noise(p, 1.4, .045, "highpass", 7000, 9800, .7);
  } },

  shake:  { name: "チャプチャプ", use: "小瓶・大瓶をシェイク（1回でチャプ×3、約0.7秒）", fn: t => {
    // 瓶の中で液体が「チャプッ、チャプッ」と揺れる音：
    // こもった水のうねり＋水滴がはねる「ポチャ」＋小さな泡
    [0, .2, .4].forEach((d, i) => {
      noise(t + d, .26, [.26, .21, .24][i], "bandpass", 650, 260, 4);
      noise(t + d + .02, .22, .1, "lowpass", 1200, 400, 1);
    });
    for (let k = 0; k < 13; k++) {
      const d = Math.random() * .66, f = 380 + Math.random() * 650;
      drop(t + d, f, .07 + Math.random() * .06);
    }
    if (Math.random() < .5) tone(96 + Math.floor(Math.random() * 5), t + .1 + Math.random() * .45, .025, GLASS);
  } },
  evolve: { name: "シュワワ…パァン", use: "大瓶に進化（ぐるぐる混ざって大きくなる）", fn: t => {
    // 1. ぐるぐる：うずを巻くように、低いところから高いところへ風がのぼる
    noise(t, 1.5, .16, "bandpass", 300, 4200, 3);
    noise(t + .2, 1.3, .1, "bandpass", 500, 6000, 6);
    // 2. 混ざる：オルゴールの音が、だんだん速く・高くなりながら回る
    const steps = [60, 64, 67, 72, 64, 67, 72, 76, 67, 72, 76, 79, 72, 76, 79, 84, 79, 84, 88];
    let tt = t + .1, gap = .14;
    steps.forEach((m, i) => { tone(m + 12, tt, .05 + i * .004, BOX); tt += gap; gap *= .9; });
    // 3. 大きくなる：ふわっと低い音でふくらんで、パァンと光が広がる
    const peak = tt + .05;
    tone(36, peak, .45, [[1, 1, 1.4], [2, .3, .6]], .02);
    [72, 76, 79, 84, 88, 91].forEach(m => tone(m, peak, .08, BELL));
    [96, 100, 103, 108, 103, 100, 108, 112].forEach((m, i) => tone(m, peak + .12 + i * .07 + Math.random() * .02, .06, BELL));
    noise(peak, .9, .08, "highpass", 6000, 9000, .7);
  } },

  pikon:  { name: "ピコン", use: "キャラをタップ", fn: t => { tone(88, t, .35, SOFT); tone(95, t + .07, .3, SOFT); } },
  kiran:  { name: "キラン", use: "満タン・新しい色・ほめるとき", fn: t => { [96, 100, 103, 108].forEach((m, i) => tone(m, t + i * .05, .12 - i * .015, BELL)); } },
  koron:  { name: "コロン", use: "瓶をタップ", fn: t => { tone(91, t, .32, GLASS); tone(86, t + .09, .26, GLASS); } },
  // 運動を記録＝瓶に中身がそそがれる、の3案
  poron:  { name: "トポポ…♪", use: "分数を選んで決定（瓶にそそがれる）", fn: t => {
    // そそぐほど瓶の中の響きが高くなっていく＋最後にオルゴールで「ピロン」
    noise(t, .7, .09, "bandpass", 450, 1500, 5);
    for (let k = 0; k < 11; k++) { const d = k * .06 + Math.random() * .03; drop(t + d, 420 + k * 70 + Math.random() * 80, .06 + Math.random() * .03); }
    tone(84, t + .72, .14, BOX); tone(91, t + .84, .12, BOX);
  } },
  cork:   { name: "キュキュ…ポンッ", use: "「運動を記録」を押す（コルクをはずす）", fn: t => {
    // コルクをキュキュッとひねって、ポンッと抜ける。抜けたあとに小さくキラッ
    noise(t, .08, .1, "bandpass", 1900, 2500, 7);
    noise(t + .1, .08, .12, "bandpass", 2100, 2800, 7);
    blip(t + .22, .3, 950, 280);
    noise(t + .22, .15, .06, "highpass", 3000, 6000, .7);
    tone(96, t + .34, .05, BOX); tone(100, t + .41, .04, BOX);
  } },
  poron3: { name: "ぽちゃん", use: "運動を記録（案3：しずくが1滴おちる）", fn: t => {
    // 大きめのしずくがぽちゃんと落ちて、波紋みたいに音がひろがる
    drop(t, 300, .22); drop(t + .05, 520, .08);
    noise(t + .02, .35, .08, "bandpass", 700, 300, 3);
    [79, 84, 88].forEach((m, i) => tone(m, t + .16 + i * .11, .1 - i * .02, BOX));
  } },
  charin: { name: "チャリン", use: "コインをもらう", fn: t => { tone(98, t, .2, BELL); tone(103, t + .06, .16, BELL); tone(105, t + .11, .1, BELL); } },
  chorin: { name: "ちょりん", use: "スイーツ貯金（がまんしてお金がたまる）", fn: t => {
    // ちょ：コインが貯金箱の口にあたる小さな音 → りん：中で鳴る、まるい鈴の音
    noise(t, .025, .05, "highpass", 6000, 6000, 1);
    tone(101, t, .1, GLASS);
    tone(96, t + .07, .16, BELL);
    tone(103, t + .07, .09, BOX);
    tone(108, t + .13, .05, BELL);
  } },
  pon:    { name: "ポン", use: "ボタン・タブの切りかえ", fn: t => tone(81, t, .3, BOX) },
  hirari: { name: "ひらり", use: "画面を開く・閉じる", fn: t => { [84, 88, 91].forEach((m, i) => tone(m, t + i * .035, .1, BOX)); } },
};

function play(name) {
  if (!enabled || !SOUNDS[name]) return;
  const now = performance.now();
  if (last[name] && now - last[name] < 60) return;  // 連打で音が重なりすぎないように
  last[name] = now;
  const t = ready();
  SOUNDS[name].fn(t);
}
function setVolume(v) { volume = Math.max(0, Math.min(1, +v || 0)); if (master) master.gain.setTargetAtTime(volume * .6, ctx.currentTime, .05); }
function setEnabled(b) { enabled = !!b; }

window.SFX = {
  play, setVolume, setEnabled,
  isEnabled: () => enabled,
  list: Object.entries(SOUNDS).map(([id, s]) => ({ id, name: s.name, use: s.use }))
};
})();
