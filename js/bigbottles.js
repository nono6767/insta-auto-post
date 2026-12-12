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
  { id: "round", name: "まんまるの大瓶", w: 281, h: 400, ribbonKeepChain: true, charmScale: 1.22, ribbonScale: 1.18, /* 12/12 体が大きいので、チャームとリボンを少し大きく */ cap: 12, waist: [30.6, 27.8], mouth: [22, 31], cork: true, top: 30, bottom: 98.3, neck: [50, 22], flowers: [[49.8,91.8],[24.9,46.8],[85.4,56.8],[16.0,75.5],[49.8,65.5],[78.3,79.2],[60.5,46.8]] },
  { id: "heart", name: "ハートの大瓶", w: 323, h: 400, cap: 16, waist: [24.4, 30.9], mouth: [24, 29], cork: true, top: 24, bottom: 98.1, neck: [50, 21], flowers: [[49.5,92.0],[88.2,42.0],[12.4,42.0],[51.1,58.2],[23.2,63.2],[77.4,62.0],[37.2,42.0]] },
  { id: "star", name: "星の大瓶", w: 307, h: 400, bigRibbonUp: 5.5, charmScale: 0.78, fill: 0.95, cap: 26, waist: [38.5, 31], mouth: [33, 24], cork: true, top: 47, bottom: 98.1, neck: [50, 37], flowers: [[28.0,88.0],[78.0,60.0],[30.0,60.0],[72.0,88.0],[50.0,78.0],[60.0,66.0],[38.0,72.0]] },
  { id: "pear", name: "電球形の大瓶", w: 261, h: 400, charmScale: 0.95, cap: 11, waist: [24.4, 35.9], mouth: [23, 36], cork: true, top: 33, bottom: 98.5, neck: [50, 25], flowers: [[49.8,91.8],[28.7,49.2],[80.5,63.0],[13.4,75.5],[46.0,69.2],[78.5,84.2],[59.4,49.2]] },
  { id: "pumpkin", name: "かぼちゃ形の大瓶", w: 294, h: 400, charmScale: 0.86, cap: 24, waist: [33.6, 28.6], wrap: 30, mouth: [26, 30], top: 32, bottom: 98.2, neck: [50, 26], flowers: [[51.0,92.2],[23.8,48.5],[83.3,54.8],[18.7,77.2],[51.0,66.0],[79.9,78.5],[59.5,48.5]] },
  { id: "tall", name: "すらっとした大瓶", w: 131, h: 400, ribbonLine: 22.5, ribbonDrops: { short: 0.3, normal: 5.5, long: 14 }, cap: 12, waist: [21.2, 49.1], wrap: 20, mouth: [20, 56], cork: true, charmDrop: 55, top: 18, bottom: 98.4, neck: [50, 15], flowers: [[49.6,92.2],[26.7,37.2],[72.5,63.5],[26.7,74.8],[76.3,44.8],[22.9,56.0],[72.5,78.5]] },
  { id: "diamond", name: "ダイヤの大瓶", w: 245, h: 400, charmScale: 1.0, cap: 27, waist: [34.7, 26.0], mouth: [29, 28], top: 38, bottom: 95.3, neck: [50, 35], flowers: [[49.0,89.0],[75.5,52.8],[16.3,57.8],[49.0,66.5],[67.3,77.8],[32.7,77.8],[38.8,52.8]] },
  { id: "dome", name: "ドーム形の大瓶", w: 251, h: 400, cap: 15, waist: [21.7, 32.7], mouth: [21, 36], cork: true, top: 26, bottom: 98.6, neck: [50, 21], flowers: [[49.8,92.5],[17.9,43.8],[85.7,55.0],[12.0,73.8],[87.6,81.2],[47.8,62.5],[57.8,43.8]] },
  { id: "drop", name: "しずくの大瓶", w: 208, h: 400, cap: 15, waist: [33.8, 33.7], mouth: [21, 33], cork: true, top: 40, bottom: 98.3, neck: [50, 28], flowers: [[50.5,92.2],[33.7,54.8],[81.7,68.5],[16.8,76.0],[50.5,74.8],[64.9,54.8],[72.1,82.2]] },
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
  { id: "a07", name: "馬車の車輪", w: 160, h: 54, place: "base", src: "charms/a07-clear.webp", grade: "rare" }, // 台も特別なのでレア。 // 車輪のすき間を透明にした絵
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
