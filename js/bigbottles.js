// 大瓶（チャームなしの瓶のイラスト）とチャームの一覧。画像は big/ と charms/ にあります。
// w,h：画像の大きさ / top,bottom：中身が入る体の範囲（画像の上から何%か。中身はこの8割まで）
// neck：チャームを下げる首の位置（横%, 縦%） / cap：瓶の口の高さ（ふたのチャームをつけたら、これより上のコルクやふたをかくす）
// mouth：[宝石のふたの下のはしを置く高さ（上から%）, 瓶の口の幅（瓶の幅の%）] / cork：コルクの瓶（ふたのチャームをつけたら、首の中のコルクをかくす）
// waist：リボンを巻く位置 [高さ（上から%）, 幅（瓶の幅の%）]（黄色の線で指定してもらった位置）
// wrap：首に巻くチャームを合わせる、首のくびれの高さ（上から%。書いていない瓶は neck の高さのすぐ上）
// flowers：瓶の中だとわかっている点（星を散らす場所の手がかり）
const BIG_BOTTLES = [
  // ribbonKeepChain：リボンをつけてもチェーンの長さを変えない（チャームはリボンの手前に重ねる）
  // ribbonLine：首に巻いたリボンの帯の下のふち（瓶の高さの%）。ribbonDrops：リボンをつけたときのチェーンの長さ（ribbonLine から。チェーンの輪1つ ≒ 2.8）
  // 12/20 中身は、ガラスの透明な「まど」の範囲だけ（かぼちゃ・すらっとは内側いっぱい＋edgeFade：中身のサイドと下を少し透けたように）
  // 12/17 クリスタルの瓶に入れかえ（crystal: true：リボンになじませ加工・ピンクの宝石はふたを色がえ）。前の手描きの瓶の設定は git の 12/17 より前の版に
  { id: "round", name: "まんまるの大瓶", w: 280, h: 400, crystal: true, foot: 98.5, ribbonKeepChain: true, charmScale: 1.22, ribbonScale: 1.18, cap: 19, waist: [30, 22], wrap: 30, mouth: [19, 22], top: 39.6, bottom: 89.9, neck: [50, 31], flowers: [[50,84.9],[38.7,50.7],[71.3,62.3],[29.5,74.8],[50,67.3],[65.6,78.8],[59.5,54.8]] },
  { id: "heart", name: "ハートの大瓶", w: 320, h: 400, crystal: true, foot: 98.5, cap: 19, waist: [29, 19], wrap: 29, mouth: [19, 19], top: 31, bottom: 83.1, neck: [50, 30], flowers: [[49.9,77.9],[33.8,42.5],[73.2,54.5],[33.1,67.5],[49.9,59.7],[61.3,71.7],[62.3,46.7]] },
  { id: "star", name: "星の大瓶", w: 303, h: 400, crystal: true, foot: 98.5, charmScale: 0.78, cap: 27, waist: [35, 22], wrap: 35, mouth: [27, 20], top: 36.6, bottom: 91.2, neck: [50, 36], flowers: [[49.9,85.7],[44.7,48.6],[71.5,61.1],[35.7,74.8],[49.9,66.6],[62.1,79.2],[58,53]] },
  { id: "pear", name: "電球形の大瓶", w: 249, h: 400, crystal: true, foot: 98.5, charmScale: 0.95, cap: 18, waist: [27.5, 24], wrap: 27.5, mouth: [18, 24], top: 37.8, bottom: 90, neck: [50, 28.5], flowers: [[49.9,84.8],[41.6,49.3],[66.7,61.3],[29.1,74.4],[49.9,66.5],[67,78.5],[56.6,53.4]] },
  { id: "pumpkin", name: "かぼちゃ形の大瓶", w: 295, h: 400, crystal: true, edgeFade: true, foot: 98.5, charmScale: 0.86, cap: 19, waist: [31, 24], wrap: 31, mouth: [19, 22], top: 35.4, bottom: 91.5, neck: [50, 32], flowers: [[50,87.6],[32.2,46.6],[79.1,60.6],[18.7,74.6],[49.9,66.3],[75.2,79.1],[61.5,49.4]] },
  { id: "tall", name: "すらっとした大瓶", w: 121, h: 400, crystal: true, edgeFade: true, fill: 0.95, foot: 98.5, ribbonLine: 27, ribbonDrops: { short: 0.3, normal: 5.5, long: 14 }, charmDrop: 55, cap: 15, waist: [23, 42], wrap: 23, mouth: [15, 44], top: 30.3, bottom: 92.6, neck: [50, 24], flowers: [[50,88.3],[27.2,42.7],[78.5,58.3],[19,73.9],[49.9,64.6],[76.3,78.9],[63.5,45.9]] },
  { id: "diamond", name: "ダイヤの大瓶", w: 242, h: 400, crystal: true, foot: 98.5, charmScale: 1.0, cap: 19, waist: [30, 27], wrap: 30, mouth: [19, 25], top: 39.6, bottom: 87.8, neck: [50, 31], flowers: [[49.9,83],[37.9,50.2],[72,61.3],[33.4,73.3],[49.9,66.1],[62.1,77.2],[60,54]] },
  { id: "dome", name: "ドーム形の大瓶", w: 194, h: 400, crystal: true, foot: 98.5, cap: 18, waist: [28, 34], wrap: 28, mouth: [18, 34], top: 41.2, bottom: 90.5, neck: [50, 29], flowers: [[49.9,85.6],[35.8,52],[70.1,63.4],[30.1,75.7],[49.9,68.4],[66.3,79.7],[60.1,56]] }, // 12/17 いちばん最初の試作の瓶（角ばったカット）
  { id: "drop", name: "しずくの大瓶", w: 201, h: 400, crystal: true, foot: 98.5, cap: 17, waist: [26.5, 27], wrap: 26.5, mouth: [17, 27], top: 29.5, bottom: 90.7, neck: [50, 27.5], flowers: [[49.9,84.6],[45,43],[67.4,57.1],[26.6,72.4],[49.9,63.2],[68.7,77.3],[55.1,47.9]] },
];

// 前の画像の瓶の名前で残っている大瓶は、いちばん近い形で表示する
const BIG_BOTTLE_ALIAS = { heart2: "heart", star2: "star", gem: "diamond" };

// チャーム。place＝つけ方
//   hang：首からひもで下げる / neck：首に巻く（リボン・ネックレス） / top：ふた（コルクのかわりに瓶の口に）
//   base：瓶の下の台（body：体にかぶせる も使えるけど、今はなし）
//   band：（首に巻く）絵の中の「首に巻くひも・くさり」の [まん中の横の位置, まん中の高さ, 幅]（絵の大きさに対する割合）。ひもの幅を首の太さに合わせて、首にそろえる
//   fit：（宝石だけのふた）瓶の口の幅の何倍の大きさにするか
//   kind: "ribbon"：首のリボン（チャームとは別に1つだけ選ぶ。いつもチャームより手前に出る）
//   scale：（下げるチャーム）ほかより大きく見えるときに小さくする（0.7 ＝ 7割の大きさ）
//   pc：（ふた）絵の中で宝石のまん中が左から何割か / pw：置く幅（top は瓶の高さの%、neck は瓶の幅の%） / pa：チャームの絵の上から何割のところを、瓶の口（top）や首（neck）にそろえるか
// ここにあるのは「ベーシックライン」（最初から持っている）。ガチャのシリーズのチャームは js/series.js
// 1本の瓶に3個までつけられる
const CHARMS = [
  { id: "a00", name: "ピンクの宝石", w: 76, h: 96, place: "top", pw: 13, pa: 1, pc: 0.5, fit: 1.25, grade: "rare" }, // ふたは特別なのでレア
  { id: "a01", name: "パールリボン", w: 160, h: 154, place: "neck", pw: 66, pa: 0.22, kind: "ribbon" },
  { id: "a02", name: "ティアラとハート", w: 131, h: 114, place: "neck", band: [0.36, 0.06, 0.72] },
  { id: "a03", name: "パールのネックレス", w: 110, h: 68, place: "neck", pw: 56, pa: 0.15 },
  { id: "a04", name: "バラとかぎ", w: 151, h: 165, place: "neck", pw: 64, pa: 0.15 },
  { id: "a07", name: "プラチナの馬車の車輪", w: 160, h: 54, place: "base", src: "charms/a07-platinum.svg", grade: "rare" }, // 台も特別なのでレア。 // 12/19 プラチナの金属フレームの車輪（線で描いた絵なので、大きくしてもくっきり）。前の絵は charms/a07-clear.webp
  { id: "a07g", name: "金の馬車の車輪", w: 160, h: 54, place: "base", src: "charms/a07-gold.svg", grade: "rare" }, // 12/19 金の金属フレームの車輪（プラチナとどちらか1つ）
  { id: "a09", name: "リボンとガラスのくつ", w: 160, h: 150, place: "neck", band: [0.66, 0.21, 0.37] },
  { id: "a10a", name: "羽根とリボン", w: 181, h: 151, place: "neck", band: [0.55, 0.07, 0.41] },
  { id: "a10b", name: "月のネックレス", w: 183, h: 109, place: "neck", pw: 70, pa: 0.15 },
  { id: "b01", name: "銀の星", w: 62, h: 91, place: "hang", scale: 0.4 }, // マルカン（輪っか）がほかのチャームと同じ大きさになるように
  { id: "b02", name: "月と星", w: 106, h: 149, place: "hang", scale: 0.72 },
  { id: "b03", name: "しずくの宝石", w: 68, h: 145, place: "hang", scale: 0.55 }, // マルカンの大きさをそろえる
  { id: "b04", name: "羽根のチャーム", w: 37, h: 160, place: "hang" },
  { id: "b05", name: "金のかぎ", w: 46, h: 142, place: "hang", scale: 0.72 },
  { id: "b06", name: "ハートのかぎ", w: 56, h: 141, place: "hang", scale: 0.72 },
  { id: "b07", name: "タグ", w: 105, h: 170, place: "hang", scale: 0.68 },
  { id: "b08", name: "銀の月", w: 71, h: 117, place: "hang", scale: 0.66 },
  { id: "b10", name: "麻ひもリボン", w: 160, h: 138, place: "neck", pw: 58, pa: 0.15, kind: "ribbon" },
  { id: "c00", name: "ハートリボン", w: 160, h: 135, place: "neck", pw: 54, pa: 0.3, kind: "ribbon" },
  { id: "c01", name: "ふたつのハート", w: 160, h: 118, place: "hang" },
  { id: "c03", name: "クリスタル", w: 98, h: 160, place: "hang" },
  { id: "c04", name: "きらめく星", w: 143, h: 160, place: "hang" },
  { id: "c05", name: "オーロラのしずく", w: 87, h: 160, place: "hang" },
  { id: "c06", name: "魔法の本", w: 139, h: 160, place: "hang" },
  { id: "c07", name: "魔法の小瓶", w: 95, h: 160, place: "hang" },
  { id: "c09", name: "月と黒ねこ", w: 135, h: 160, place: "hang" },
  { id: "c10", name: "肉球", w: 150, h: 160, place: "hang", scale: 0.78 }, // 小ぶりに
  { id: "c11", name: "黒ねことハート", w: 104, h: 160, place: "hang" },
  // バラ・バレエのチャーム（追加）
  { id: "e09", name: "アンティークのかぎ", w: 64, h: 160, place: "hang" },
  { id: "e10", name: "ハートのアンティークかぎ", w: 79, h: 200, place: "hang" },
  { id: "e11", name: "レースリボン", w: 160, h: 139, place: "neck", pw: 58, pa: 0.21, kind: "ribbon" },
  // スペインのチャーム（追加）
  // パステルのリボン（ベーシック・最初から持っている）
  { id: "j00", name: "そらいろリボン", w: 160, h: 126, place: "neck", pw: 56, pa: 0.25, kind: "ribbon" },
  { id: "j01", name: "さくらリボン", w: 160, h: 128, place: "neck", pw: 56, pa: 0.25, kind: "ribbon" },
  { id: "j02", name: "ラベンダーリボン", w: 160, h: 143, place: "neck", pw: 56, pa: 0.25, kind: "ribbon" },
  { id: "j03", name: "ミントリボン", w: 160, h: 142, place: "neck", pw: 56, pa: 0.25, kind: "ribbon" },
  { id: "j04", name: "レモンリボン", w: 160, h: 128, place: "neck", pw: 56, pa: 0.25, kind: "ribbon" },
  // ななめに結んだリボン（ベーシック・最初から持っている）。band：首に巻く帯の部分（黄色の線で指定してもらった所） [まん中の横, まん中の高さ, 幅]（絵の大きさに対する割合）。瓶の waist に重ねる
  { id: "k00", name: "そらいろの横むすび", w: 150, h: 160, place: "neck", band: [0.7, 0.32, 0.52], scale: 0.92, kind: "ribbon" },
  { id: "k03", name: "さくらの横むすび", w: 147, h: 160, place: "neck", band: [0.68, 0.31, 0.52], kind: "ribbon" },
  { id: "k04", name: "ミントの横むすび", w: 134, h: 160, place: "neck", band: [0.31, 0.31, 0.54], kind: "ribbon" },
  { id: "k06", name: "ラベンダーの横むすび", w: 155, h: 157, place: "neck", band: [0.71, 0.23, 0.44], kind: "ribbon" },
];
// ピンクの宝石（a00）をつけたときは、瓶ごとに描いた「宝石のふた＋口＋首」の絵（big/〇〇-gem.webp）を、
// 首のいちばん細いところでつなぐ（宝石が口に差しこまれて見えるように）。left/top/width は瓶の幅・高さの%、
// clip はもとの瓶の絵をかくす高さ（そこから上は新しい絵）。ar は絵の縦横比
const GEM_TOPS = {
  round: { left: 28.56, top: -7.02, width: 42.52, clip: 30.38, ar: "101/127" },
  heart: { left: 17.03, top: -11.86, width: 65.22, clip: 25.36, ar: "159/113", src: "big/heart-gem2.webp" }, // 少し下（肩のはじまり）まで切り取った版
  star: { left: 31.1, top: -1.06, width: 37.69, clip: 33.38, ar: "86/103" },
  pear: { left: 24.21, top: -9.84, width: 51.2, clip: 29.74, ar: "105/125", src: "big/pear-gem2.webp" }, // 少し下（肩のはじまり）まで切り取った版
  pumpkin: { left: 30.77, top: -4.24, width: 38.97, clip: 30.38, ar: "93/113" },
  tall: { left: 11.7, top: -6.92, width: 77.57, clip: 23.13, ar: "90/107" },
  diamond: { left: 25.65, top: 0.14, width: 48.66, clip: 33.63, ar: "109/123" },
  dome: { left: 27.67, top: -9.96, width: 45.13, clip: 21.38, ar: "98/109" },
  drop: { left: 25.53, top: -7.68, width: 48.65, clip: 26.38, ar: "85/115" },
};
// 首・ふたにつけるチャームは、チャームの説明（チェーンから下げる）と合わないので、いったん外す（11/28）
// ピンクの宝石（ふた）と馬車の車輪（台）だけ残す。持っている記録はそのまま残るので、ここから消せば元にもどる
const RETIRED_CHARM_IDS = new Set(["a02", "a03", "a04", "a09", "a10a", "a10b"]);
for (let i = CHARMS.length - 1; i >= 0; i--) if (RETIRED_CHARM_IDS.has(CHARMS[i].id)) CHARMS.splice(i, 1);

// チャームの画像の場所（シリーズのチャームは charms/シリーズ名/ の中）
const charmSrc = (c) => c.src || `charms/${c.id}.webp`;
