// =========================================================
// 姿勢チェック（服タブの上のほう）
// 「横から」「後ろから」の写真を撮ると、体のポイント（ランドマーク）を自動でつけて、姿勢の傾向を出す。
// 判定のしかたは、前に作った姿勢分析アプリ（ピラティスレッスン提案）と同じ。
//   横から：耳・肩・骨盤・ひざ・くるぶし。くるぶしから上にのばした基準線からの前後のずれで、
//           体幹のタイプ（4つから1つ）と、頭が前・巻き肩（それぞれ別に）を判定
//   後ろから：左右の肩・骨盤の高さの差（身長の1.2%以上で「高い側」あり）
// 写真はスマホの中（服の写真と同じ IndexedDB。clothId は "posture"）にだけ保存。記録は data.posture。
// 撮ったら1日1コイン（何枚撮っても、消して撮り直しても、その日は1回だけ）
// =========================================================

const POSTURE_PHOTO_ID = "posture"; // 写真の保存場所での目印（服の id とかぶらない）
const POSTURE_PHOTO_MAX = 720;      // 保存する写真の長い辺（人のまわりを切り抜いてから小さくする）
const POSTURE_DETECT_MAX = 1600;    // AI に見せる前に、大きすぎる写真はここまで小さくする（iPhone のメモリ対策）

// 体の点の番号（MediaPipe Pose）
const PL = { NOSE: 0, L_EAR: 7, R_EAR: 8, L_SH: 11, R_SH: 12, L_HIP: 23, R_HIP: 24, L_KNEE: 25, R_KNEE: 26, L_ANK: 27, R_ANK: 28 };

// ---------- 判定（前のアプリと同じ数字） ----------

// 図の座標系（耳〜くるぶしで約116）に合わせてずれを測る
const POSE_SCALE = 116;
// 体幹のタイプ：ずれの「向き・形」がいちばん近いもの1つ（耳・肩・骨盤・ひざのずれ）
const POSTURE_BODY_TYPES = {
  "kyphosis-lordosis": [9, 4, 1, -3],
  "flat-back": [3, -1, -4, -1],
  "posture-sway-back": [6, -5, 7, -2],
  "posture-round-back": [5, 3, 0, -1],
};
const BODY_MIN_MAG = 2.5; // これより小さいずれなら「特に偏りなし」
const BODY_MIN_SIM = 0.3; // いちばん近いタイプでも、形がこれより似ていなければ「特に偏りなし」
const POSTURE_REGIONAL = [
  { id: "forward-head", key: "earDx", threshold: 3 },
  { id: "rounded-shoulders", key: "shoulderDx", threshold: 2.5 },
];
const ASYM_MIN_RATIO = 0.012; // 後ろから：身長に対して、これ未満の高さの差は「差なし」

// 出すことば（くわしい説明はレッスンでするので、とても簡単に）
const POSTURE_TEXT = {
  "kyphosis-lordosis": ["猫背＋反り腰の傾向", "スマホやデスクワークで、背中が丸くなりやすいかも"],
  "flat-back": ["フラットバックの傾向", "背もたれによりかかって座ることが多いかも"],
  "posture-sway-back": ["スウェイバックの傾向", "腰を前に出して、楽に立つクセがあるかも"],
  "posture-round-back": ["猫背の傾向", "下を向いている時間が長いかも"],
  "forward-head": ["頭が前に出ている傾向", "画面を見るとき、頭が前に出やすいかも"],
  "rounded-shoulders": ["巻き肩の傾向", "肩が前に入りやすいクセがあるかも"],
  sideGood: ["大きな偏りはなし", "耳・肩・腰・ひざ・くるぶしが、ほぼまっすぐ"],
  shoulder: ["肩は{side}が高め", "いつも同じ肩にカバンをかけていないかな"],
  shoulderGood: ["肩の高さはそろっている", ""],
  pelvis: ["骨盤は{side}が高め", "片脚に体重をかけて立つ・脚を組むクセがあるかも"],
  pelvisGood: ["骨盤の高さはそろっている", ""],
};
const SIDE_JA = { left: "左", right: "右" };

const mag = (v) => Math.hypot(...v);
function cosSim(a, b) {
  const ma = mag(a), mb = mag(b);
  if (!ma || !mb) return 0;
  return a.reduce((t, x, i) => t + x * b[i], 0) / (ma * mb);
}

// 記録の点（0〜1）を、写真のピクセルに
const px = (rec, p) => ({ x: p[0] * rec.w, y: p[1] * rec.h });

// 横から：基準線（くるぶし）からのずれ
function sideOffsets(rec) {
  const P = {};
  for (const k of ["ear", "shoulder", "hip", "knee", "ankle"]) P[k] = px(rec, rec.points[k]);
  const bodyH = Math.max(Math.abs(P.ankle.y - P.ear.y), 1);
  const n = (p) => ((rec.facing * (p.x - P.ankle.x)) / bodyH) * POSE_SCALE;
  return { earDx: n(P.ear), shoulderDx: n(P.shoulder), hipDx: n(P.hip), kneeDx: n(P.knee) };
}

// 判定の結果 [{ id, title, line, good }]
function postureFindings(rec) {
  if (rec.view === "side") {
    const o = sideOffsets(rec);
    const vec = [o.earDx, o.shoulderDx, o.hipDx, o.kneeDx];
    const out = [];
    if (mag(vec) >= BODY_MIN_MAG) {
      const best = Object.entries(POSTURE_BODY_TYPES)
        .map(([id, v]) => ({ id, s: cosSim(vec, v) }))
        .sort((a, b) => b.s - a.s)[0];
      if (best && best.s >= BODY_MIN_SIM) out.push(best.id);
    }
    for (const f of POSTURE_REGIONAL) if (o[f.key] >= f.threshold) out.push(f.id);
    if (!out.length) return [{ id: "sideGood", title: POSTURE_TEXT.sideGood[0], line: POSTURE_TEXT.sideGood[1], good: true }];
    return out.map((id) => ({ id, title: POSTURE_TEXT[id][0], line: POSTURE_TEXT[id][1], good: false }));
  }
  // 後ろから：写真の左＝その人の左（後ろ姿は鏡写しにならない）
  const bodyH = Math.max(rec.bodyH * rec.h, 1);
  const diff = (a, b) => {
    const A = px(rec, a), B = px(rec, b);
    const [L, R] = A.x <= B.x ? [A, B] : [B, A];
    return Math.abs(L.y - R.y) / bodyH < ASYM_MIN_RATIO ? null : L.y < R.y ? "left" : "right";
  };
  const res = [];
  for (const [part, a, b] of [["shoulder", "shoulderA", "shoulderB"], ["pelvis", "hipA", "hipB"]]) {
    const hi = diff(rec.points[a], rec.points[b]);
    const t = POSTURE_TEXT[hi ? part : part + "Good"];
    res.push({ id: part + (hi ? ":" + hi : ""), title: t[0].replace("{side}", SIDE_JA[hi] || ""), line: t[1], good: !hi });
  }
  return res;
}

// ---------- AI（MediaPipe Pose Landmarker）。はじめて使うときだけ読み込む ----------

let poseLmPromise = null;
function loadPoseLandmarker() {
  if (!poseLmPromise) {
    poseLmPromise = (async () => {
      const vision = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs");
      const files = await vision.FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");
      return vision.PoseLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task" },
        runningMode: "IMAGE",
      });
    })();
    poseLmPromise.catch(() => { poseLmPromise = null; }); // 失敗したら、次にもう一度ためせるように
  }
  return poseLmPromise;
}

// 人のまわりの切り抜き範囲（頭〜足がおさまるように、少し余白をつける）
function personCrop(lms, W, H) {
  const vis = (idx) => idx.map((i) => lms[i]).filter((l) => l && (l.visibility ?? 1) > 0.3).map((l) => ({ x: l.x * W, y: l.y * H }));
  const head = vis([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), foot = vis([27, 28, 29, 30, 31, 32]), all = vis([...Array(33).keys()]);
  if (!head.length || !foot.length) return null;
  const top = Math.min(...head.map((p) => p.y)), bottom = Math.max(...foot.map((p) => p.y));
  const bh = Math.max(bottom - top, 1);
  const minX = Math.min(...all.map((p) => p.x)), maxX = Math.max(...all.map((p) => p.x));
  const cx = (minX + maxX) / 2;
  const half = Math.max((maxX - minX) / 2 + bh * 0.15, bh * 0.22);
  const y0 = Math.max(top - bh * 0.12, 0), y1 = Math.min(bottom + bh * 0.12, H);
  const x0 = Math.max(cx - half, 0), x1 = Math.min(cx + half, W);
  return x1 - x0 > 10 && y1 - y0 > 10 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
}

// 写真から、体の点を見つける → { canvas（人のまわり）, lms }
async function detectPose(file) {
  const img = await loadImage(file);
  const s = Math.min(1, POSTURE_DETECT_MAX / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * s);
  c.height = Math.round(img.naturalHeight * s);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  const lm = await loadPoseLandmarker();
  const rough = lm.detect(c);
  if (!rough.landmarks || !rough.landmarks.length) return null;
  // 人のまわりだけ拡大して、もう一度見つけ直す（人が小さく写っているときに精度が上がる）
  const r = personCrop(rough.landmarks[0], c.width, c.height);
  if (!r) return { canvas: c, lms: rough.landmarks[0] };
  const k = Math.max(r.h, 800) / r.h;
  const z = document.createElement("canvas");
  z.width = Math.round(r.w * k);
  z.height = Math.round(r.h * k);
  z.getContext("2d").drawImage(c, r.x, r.y, r.w, r.h, 0, 0, z.width, z.height);
  const fine = lm.detect(z);
  return fine.landmarks && fine.landmarks.length ? { canvas: z, lms: fine.landmarks[0] } : { canvas: c, lms: rough.landmarks[0] };
}

// 見つけた点を、記録の形に（0〜1の割合で持つ）
function pointsFrom(view, lms) {
  const p = (i) => [lms[i].x, lms[i].y];
  if (view === "side") {
    // 見えている側（左右）の点を使う
    const avg = (idx) => idx.reduce((t, i) => t + (lms[i]?.visibility ?? 0), 0) / idx.length;
    const left = avg([PL.L_EAR, PL.L_SH, PL.L_HIP, PL.L_KNEE, PL.L_ANK]) >= avg([PL.R_EAR, PL.R_SH, PL.R_HIP, PL.R_KNEE, PL.R_ANK]);
    const I = left ? [PL.L_EAR, PL.L_SH, PL.L_HIP, PL.L_KNEE, PL.L_ANK] : [PL.R_EAR, PL.R_SH, PL.R_HIP, PL.R_KNEE, PL.R_ANK];
    const points = { ear: p(I[0]), shoulder: p(I[1]), hip: p(I[2]), knee: p(I[3]), ankle: p(I[4]) };
    return { points, facing: lms[PL.NOSE].x >= points.ear[0] ? 1 : -1 };
  }
  // 後ろから：身長（頭のてっぺん〜足首）も覚えておく（左右差の大きさをくらべるため）
  const top = Math.min(...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => lms[i].y));
  const bottom = Math.max(lms[PL.L_ANK].y, lms[PL.R_ANK].y);
  return {
    points: { shoulderA: p(PL.L_SH), shoulderB: p(PL.R_SH), hipA: p(PL.L_HIP), hipB: p(PL.R_HIP) },
    bodyH: Math.max(0.05, bottom - top),
  };
}

// ---------- 記録 ----------

function postureList() {
  if (!Array.isArray(data.posture)) data.posture = [];
  return data.posture;
}
const postureOf = (view) => postureList().filter((r) => r.view === view).sort((a, b) => b.ts - a.ts);
const postureDoneThisMonth = (view) => postureOf(view).some((r) => r.date.slice(0, 7) === dateKey().slice(0, 7));
// 今月の姿勢チェックが残っているか（横から・後ろからの両方を撮ったら完了）
const posturePending = () => !(postureDoneThisMonth("side") && postureDoneThisMonth("back"));
function postureBubble() {
  if (!data.weight) return null;
  const left = ["side", "back"].filter((v) => !postureDoneThisMonth(v));
  if (!left.length) return null;
  return left.length === 2 ? "今月の姿勢チェック、まだだよ〜。横からと後ろから、2枚撮ってみよう" : `姿勢チェック、あと「${left[0] === "side" ? "横から" : "後ろから"}」の1枚だよ`;
}

async function posturePhoto(rec) {
  try {
    const p = normPhoto(await photoTx("readonly", (s) => s.get(rec.photoId)));
    return p && p.blob ? p : null;
  } catch (e) {
    return null;
  }
}

// ---------- 写真の上に、点と線を描く ----------

const PURPLE = "#7a5cc9", PINK = "#e8668f";
function drawPosture(canvas, img, rec, opt = {}) {
  canvas.width = rec.w;
  canvas.height = rec.h;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, rec.w, rec.h);
  const u = Math.max(rec.w, rec.h) / 400; // 線や点の太さ（写真の大きさに合わせる）
  const dot = (p, active) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, (active ? 9 : 6.5) * u, 0, Math.PI * 2);
    ctx.fillStyle = active ? PINK : "#fff";
    ctx.fill();
    ctx.lineWidth = 2.6 * u;
    ctx.strokeStyle = PURPLE;
    ctx.stroke();
  };
  ctx.lineCap = "round";
  if (rec.view === "side") {
    const P = ["ear", "shoulder", "hip", "knee", "ankle"].map((k) => px(rec, rec.points[k]));
    // 基準線（くるぶしからまっすぐ上）
    ctx.setLineDash([7 * u, 5 * u]);
    ctx.strokeStyle = PINK;
    ctx.lineWidth = 2 * u;
    ctx.beginPath();
    ctx.moveTo(P[4].x, 0);
    ctx.lineTo(P[4].x, rec.h);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = PURPLE;
    ctx.lineWidth = 3 * u;
    ctx.beginPath();
    P.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.stroke();
    P.forEach((p, i) => dot(p, opt.active === ["ear", "shoulder", "hip", "knee", "ankle"][i]));
  } else {
    const k = ["shoulderA", "shoulderB", "hipA", "hipB"];
    const P = Object.fromEntries(k.map((n) => [n, px(rec, rec.points[n])]));
    // まん中の線（骨盤のまん中からまっすぐ）
    const mx = (P.hipA.x + P.hipB.x) / 2;
    ctx.setLineDash([7 * u, 5 * u]);
    ctx.strokeStyle = PINK;
    ctx.lineWidth = 2 * u;
    ctx.beginPath();
    ctx.moveTo(mx, 0);
    ctx.lineTo(mx, rec.h);
    ctx.stroke();
    // 肩・骨盤の線（左右にのばして、かたむきが見やすいように）＋水平の目安
    for (const [a, b] of [["shoulderA", "shoulderB"], ["hipA", "hipB"]]) {
      const A = P[a], B = P[b];
      const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1, e = rec.w * 0.14;
      ctx.setLineDash([3 * u, 4 * u]);
      ctx.strokeStyle = "rgba(122,92,201,.45)";
      ctx.lineWidth = 1.4 * u;
      ctx.beginPath();
      ctx.moveTo(0, (A.y + B.y) / 2);
      ctx.lineTo(rec.w, (A.y + B.y) / 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = PURPLE;
      ctx.lineWidth = 3 * u;
      ctx.beginPath();
      ctx.moveTo(A.x - (dx / len) * e, A.y - (dy / len) * e);
      ctx.lineTo(B.x + (dx / len) * e, B.y + (dy / len) * e);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    k.forEach((n) => dot(P[n], opt.active === n));
    // 左右の目印（後ろ姿なので、写真の左＝その人の左）
    ctx.font = `bold ${13 * u}px sans-serif`;
    ctx.fillStyle = "rgba(90,52,66,.75)";
    ctx.fillText("左", 8 * u, 18 * u);
    ctx.fillText("右", rec.w - 22 * u, 18 * u);
  }
}

function findingsHtml(rec) {
  const care = postureCareOn() ? postureCareMaker() : null;
  return postureFindings(rec)
    .map((f) => `<div class="posture-find${f.good ? " good" : ""}"><b>${f.title}</b>${f.line ? `<span>${f.line}</span>` : ""}${care ? care(f) : ""}</div>`)
    .join("");
}

// ---------- 本気モードだけ：ほぐす筋肉・鍛える筋肉・おすすめエクササイズ（中身は js/posture-care.js） ----------
const postureCareOn = () => typeof POSTURE_CARE !== "undefined" && typeof honkiOn === "function" && honkiOn();
// 結果の id（後ろからは "shoulder:left" など）→ POSTURE_CARE のキーと、高い側・低い側
function postureCareKey(id) {
  const [key, side] = String(id).split(":");
  const high = side === "left" ? "左" : side === "right" ? "右" : "";
  const low = side === "left" ? "右" : side === "right" ? "左" : "";
  return { key, fill: (t) => t.replace(/\{high\}/g, high).replace(/\{low\}/g, low) };
}
// 1つの画面の中で、同じ筋肉・種目は1回だけ出す（前の結果で出したものは、あとの結果ではとばす）
function postureCareMaker() {
  const shown = new Set();
  return (f) => {
    if (f.good) return `<div class="posture-care keep">今の姿勢をキープ</div>`;
    const { key, fill } = postureCareKey(f.id);
    const c = POSTURE_CARE[key];
    if (!c) return "";
    const pick = (list, name) => list.map((x) => (typeof x === "string" ? { text: fill(x) } : { text: fill(x.name), why: x.why && fill(x.why) }))
      .filter((x) => { const k = name + ":" + x.text; if (shown.has(k)) return false; shown.add(k); return true; });
    const rel = pick(c.release || [], "m"), str = pick(c.strengthen || [], "m"), ex = pick(c.exercises || [], "e");
    if (!rel.length && !str.length && !ex.length) return `<div class="posture-care"><p class="pc-same">ほぐす筋肉・鍛える筋肉・エクササイズは、上と同じだよ</p></div>`;
    const chips = (list) => `<div class="pc-chips">${list.map((x) => `<span>${x.text}</span>`).join("")}</div>`;
    return `<div class="posture-care">
      ${rel.length ? `<h4>ほぐす筋肉</h4>${chips(rel)}` : ""}
      ${str.length ? `<h4>鍛える筋肉</h4>${chips(str)}` : ""}
      ${ex.length ? `<h4>おすすめエクササイズ</h4><ul class="pc-ex">${ex.map((x) => `<li><b>${x.text}</b>${x.why ? `<span>${x.why}</span>` : ""}</li>`).join("")}</ul>` : ""}
    </div>`;
  };
}
// 結果の id から、おすすめエクササイズの名前（重なりなし）。わたしのメニューの「整える」で使う
function postureCareExercises(ids) {
  if (typeof POSTURE_CARE === "undefined") return [];
  const out = [];
  for (const id of ids) {
    const c = POSTURE_CARE[postureCareKey(id).key];
    for (const x of (c && c.exercises) || []) if (!out.includes(x.name)) out.push(x.name);
  }
  return out;
}
const viewJa = (v) => (v === "side" ? "横から" : "後ろから");
const mdJa = (key) => `${Number(key.slice(5, 7))}/${Number(key.slice(8))}`;

// ---------- 結果の画面（点を指で動かせる） ----------

let postureOpen = null; // { rec, img }
async function openPosture(rec, img) {
  postureOpen = { rec, img: img || null };
  $("posture-title").textContent = `${viewJa(rec.view)}の姿勢（${mdJa(rec.date)}）`;
  $("posture-status").hidden = true;
  const del = $("posture-delete");
  del.hidden = false;
  del.classList.remove("armed");
  del.textContent = "この記録を消す";
  $("posture-modal").hidden = false;
  if (!postureOpen.img) {
    const p = await posturePhoto(rec);
    if (!p) {
      showPostureStatus("写真が見つからなかったよ", "error");
      $("posture-canvas").hidden = true;
      $("posture-save").hidden = true;
      $("posture-result").innerHTML = findingsHtml(rec);
      return;
    }
    postureOpen.img = await loadImage(p.blob);
  }
  $("posture-canvas").hidden = false;
  $("posture-drag-hint").hidden = false;
  $("posture-save").hidden = false;
  redrawPostureOpen();
}
function redrawPostureOpen(active) {
  if (!postureOpen || !postureOpen.img) return;
  drawPosture($("posture-canvas"), postureOpen.img, postureOpen.rec, { active });
  $("posture-result").innerHTML = findingsHtml(postureOpen.rec);
}
function showPostureStatus(text, kind) {
  const el = $("posture-status");
  el.hidden = !text;
  el.textContent = text || "";
  el.className = "posture-status" + (kind ? " is-" + kind : "");
}

// 点を指で動かす
(() => {
  const canvas = $("posture-canvas");
  let drag = null; // { key, dx, dy }
  const toImg = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * canvas.width, y: ((e.clientY - r.top) / r.height) * canvas.height, k: canvas.width / r.width };
  };
  canvas.addEventListener("pointerdown", (e) => {
    if (!postureOpen || !postureOpen.img) return;
    const rec = postureOpen.rec;
    const q = toImg(e);
    let best = null;
    for (const [key, p] of Object.entries(rec.points)) {
      const P = px(rec, p);
      const d = Math.hypot(P.x - q.x, P.y - q.y);
      if (d < 34 * q.k && (!best || d < best.d)) best = { key, d, dx: P.x - q.x, dy: P.y - q.y };
    }
    if (!best) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    drag = best;
    redrawPostureOpen(drag.key);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    e.preventDefault();
    const rec = postureOpen.rec;
    const q = toImg(e);
    const x = Math.max(0, Math.min(rec.w, q.x + drag.dx)), y = Math.max(0, Math.min(rec.h, q.y + drag.dy));
    rec.points[drag.key] = [+(x / rec.w).toFixed(4), +(y / rec.h).toFixed(4)];
    redrawPostureOpen(drag.key);
  });
  const end = () => {
    if (!drag) return;
    drag = null;
    redrawPostureOpen();
    saveData(); // 動かした点は、そのまま記録に残す
    renderPosture();
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
})();

$("posture-close").addEventListener("click", () => {
  $("posture-modal").hidden = true;
  postureOpen = null;
});
$("posture-delete").addEventListener("click", async () => {
  const del = $("posture-delete");
  if (!del.classList.contains("armed")) {
    del.classList.add("armed");
    del.textContent = "写真ごと本当に消す";
    return;
  }
  const rec = postureOpen && postureOpen.rec;
  if (!rec) return;
  const photo = await posturePhoto(rec);
  data.posture = postureList().filter((r) => r !== rec);
  saveData();
  await deletePhoto(rec.photoId).catch(() => {});
  $("posture-modal").hidden = true;
  postureOpen = null;
  renderPosture();
  renderAll();
  // 消してもコインはへらない・同じ日にもう一度撮ってもふえない（コインの記録は日にちで残る）
  showToast("記録を消したよ", {
    label: "もとに戻す",
    run: async () => {
      postureList().push(rec);
      saveData();
      if (photo) await addPhoto(photo);
      renderPosture();
      renderAll();
    },
  });
});

// ---------- 撮る ----------

let shootingView = null;
// 「横から」「後ろから」：アプリの中のカメラ（タイマーつき）を開く。カメラが使えないときは、写真を選ぶ
document.querySelectorAll(".posture-btn").forEach((btn) => btn.addEventListener("click", () => openPostureCamera(btn.dataset.view)));
function pickPosturePhoto(view) {
  shootingView = view;
  const input = $("posture-input");
  input.value = "";
  input.click();
}
$("posture-input").addEventListener("change", () => {
  const file = $("posture-input").files[0];
  const view = shootingView;
  shootingView = null;
  if (file && view) analyzePosturePhoto(file, view);
});
async function analyzePosturePhoto(file, view) {
  postureOpen = null;
  $("posture-title").textContent = `${viewJa(view)}の姿勢`;
  $("posture-canvas").hidden = true;
  $("posture-drag-hint").hidden = true;
  $("posture-result").innerHTML = "";
  $("posture-delete").hidden = true;
  showPostureStatus("体のポイントをさがしているよ…（はじめてのときは、少し時間がかかるよ）");
  $("posture-modal").hidden = false;
  try {
    const found = await detectPose(file);
    if (!found) {
      showPostureStatus(`体が見つからなかったよ。全身が写った${view === "side" ? "横向き" : "後ろ姿"}の写真でためしてみてね`, "error");
      return;
    }
    // 人のまわりを切り抜いた写真を、小さくして保存
    const big = found.canvas;
    const s = Math.min(1, POSTURE_PHOTO_MAX / Math.max(big.width, big.height));
    const c = document.createElement("canvas");
    c.width = Math.round(big.width * s);
    c.height = Math.round(big.height * s);
    c.getContext("2d").drawImage(big, 0, 0, c.width, c.height);
    const jpeg = await canvasToBlob(c, "image/jpeg", 0.72);
    const id = "ps" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const date = dateKey();
    await addPhoto({ id, clothId: POSTURE_PHOTO_ID, date, ts: Date.now(), blob: jpeg });
    const rec = { id, view, date, ts: Date.now(), photoId: id, w: c.width, h: c.height, ...pointsFrom(view, found.lms) };
    postureList().push(rec);
    saveData();
    if (typeof checkCoinRewards === "function") checkCoinRewards(); // 撮ったら1日1コイン
    renderPosture();
    renderAll();
    await openPosture(rec, await loadImage(jpeg));
  } catch (e) {
    console.warn(e);
    showPostureStatus("うまく読みこめなかったよ。通信できる場所で、もう一度ためしてみてね", "error");
  }
}

// ---------- アプリの中のカメラ（タイマーつき。ひとりでも撮りやすいように） ----------
// ・スマホを壁や棚に立てかけて、内カメラなら自分を見ながら立ち位置を合わせられる
// ・タイマー（なし・5秒・10秒）。数字のカウントダウンと「ピッ」の音
// ・撮ったら確認して「これで分析する」か「撮りなおす」
// ・保存する写真は鏡写しにしない（後ろからの写真の左右がずれないように）。画面の見た目だけ、内カメラは鏡のように
const cam = { view: null, stream: null, facing: "user", timer: null, shot: null, audio: null };
const camTimer = () => (data.postureTimer ?? 10);

async function openPostureCamera(view) {
  if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) return pickPosturePhoto(view); // カメラが使えない
  cam.view = view;
  cam.shot = null;
  $("pcam-title").textContent = view === "side" ? "横から撮る" : "後ろから撮る";
  $("pcam-guide").innerHTML = camGuideSvg(view);
  $("pcam-tip").textContent = view === "side"
    ? "横向きに立ってね。点線は目安だよ。頭から足まで写っていれば、ぴったりでなくても大丈夫"
    : "うしろ向きに立ってね。点線は目安だよ。頭から足まで写っていれば、ぴったりでなくても大丈夫";
  setCamTimerButtons();
  showCamShot(false);
  $("pcam").hidden = false;
  document.documentElement.classList.add("pcam-open");
  await startCamStream();
}
function camGuideSvg(view) {
  // 立ち位置の目安（点線の人の形）
  const side = `<path d="M50 6c7 0 12 6 12 13s-4 12-9 13l1 5c9 2 13 10 12 22-1 13-3 24-5 32l2 24-1 36 2 20h8v6H43l1-26-2-36-4-24c-3-9-4-22-2-35 1-12 5-20 10-21l1-5c-6-2-9-7-9-13 0-7 5-12 12-12z"/>`;
  const back = `<path d="M50 6c7 0 12 6 12 13 0 6-3 10-6 12v5c12 1 20 4 22 8l3 40c0 4-3 6-5 6l-2-2-1-30-2 22 2 30-1 52 2 15h-11l-2-15-3-50h-2l-3 50-2 15H39l2-15-1-52 2-30-2-22-1 30-2 2c-2 0-5-2-5-6l3-40c2-4 10-7 22-8v-5c-3-2-6-6-6-12 0-7 5-13 12-13z"/>`;
  return `<svg viewBox="0 0 100 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><g fill="rgba(255,255,255,.08)" stroke="#fff" stroke-width="1.3" stroke-dasharray="4 3" stroke-linejoin="round">${view === "side" ? side : back}</g></svg>`;
}
async function startCamStream() {
  stopCamStream();
  $("pcam-msg").hidden = true;
  try {
    // 大きさは、カメラそのままの形（横1920×たて1440 の 4:3）でたのむ。
    // iPhone は、この数字を「横向きのカメラ」として受けとって、たて持ちなら自動でたて長（1440×1920）にしてくれる。
    // （12/3 前は「たて長」でたのんでいたら、iPhone がまん中を切りぬいて横長にしてしまい、顔のアップしか写らなかった）
    // それでも横長の映像になったときは、大きさの指定なしでたのみなおす（カメラのいちばん広い映像）
    const ask = (size) => navigator.mediaDevices.getUserMedia({
      video: size ? { facingMode: cam.facing, width: { ideal: 1920 }, height: { ideal: 1440 } } : { facingMode: cam.facing },
      audio: false,
    });
    let v = $("pcam-video");
    const play = async (stream) => {
      // 映像の入れものは、毎回あたらしく作る（iPhone は、カメラを切りかえると前の入れものの大きさのまま小さく映して、
      // 内カメにもどしても直らなかった。12/3）
      const nv = v.cloneNode(false);
      nv.hidden = v.hidden;
      v.srcObject = null;
      v.replaceWith(nv);
      v = nv;
      watchCamVideo(v);
      cam.stream = stream;
      v.srcObject = stream;
      v.classList.toggle("mirror", cam.facing === "user");
      await v.play().catch(() => {});
      await new Promise((r) => (v.videoWidth ? r() : v.addEventListener("loadedmetadata", r, { once: true })));
    };
    await play(await ask(true));
    const portrait = innerHeight > innerWidth;
    if (portrait && v.videoWidth > v.videoHeight) {
      stopCamStream();
      await play(await ask(false));
    }
    fitCamFrame();
    // 向きが決まるまで少しかかるスマホもあるので、はじめの2秒は何度か合わせなおす
    [300, 800, 1500, 2200].forEach((ms) => setTimeout(fitCamFrame, ms));
  } catch (e) {
    console.warn(e);
    const msg = $("pcam-msg");
    msg.hidden = false;
    msg.textContent = "カメラが使えなかったよ。設定でカメラを許可するか、「写真から選ぶ」から選んでね";
  }
}
function stopCamStream() {
  if (cam.stream) cam.stream.getTracks().forEach((t) => t.stop());
  cam.stream = null;
}
function closePostureCamera() {
  clearInterval(cam.timer);
  cam.timer = null;
  stopCamStream();
  $("pcam-count").hidden = true;
  $("pcam").hidden = true;
  document.documentElement.classList.remove("pcam-open");
}
function setCamTimerButtons() {
  document.querySelectorAll("#pcam [data-sec]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.sec) === camTimer())));
}
function showCamShot(on) {
  $("pcam-shot").hidden = !on;
  $("pcam-video").hidden = on;
  $("pcam-guide").hidden = on;
  $("pcam-controls").hidden = on;
  $("pcam-after").hidden = !on;
  $("pcam-tip").hidden = on;
}
// 「ピッ」（音が出せないスマホ・マナーモードでは鳴らないこともある。数字は大きく出す）
function camBeep(freq = 880, ms = 120) {
  try {
    if (!cam.audio) cam.audio = new (window.AudioContext || window.webkitAudioContext)();
    const ctx = cam.audio;
    if (ctx.state === "suspended") ctx.resume();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + ms / 1000);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + ms / 1000 + 0.02);
  } catch (e) {}
}
function camShutter() {
  if (cam.timer) return; // カウントダウン中
  const v = $("pcam-video");
  if (!cam.stream || !v.videoWidth) return;
  camBeep(660, 60); // 音を出せるように（ボタンを押したときに1回鳴らしておく）
  let n = camTimer();
  if (!n) return takeCamShot();
  const count = $("pcam-count");
  count.hidden = false;
  count.textContent = n;
  cam.timer = setInterval(() => {
    n--;
    if (n <= 0) {
      clearInterval(cam.timer);
      cam.timer = null;
      count.hidden = true;
      camBeep(1320, 260);
      takeCamShot();
      return;
    }
    count.textContent = n;
    count.classList.remove("tick");
    void count.offsetWidth;
    count.classList.add("tick");
    if (n <= 3) camBeep(880, 120);
  }, 1000);
  camBeep(880, 120);
}
// カメラの映像を、切らずにまるごと見せる（12/3 前は画面のわくいっぱいに広げて、はみ出した上下を切っていたので、
// iPhone がたて長の映像をくれると、頭や足が切れて全身が入らなかった）
// わく（pcam-frame）を映像と同じ形にして、使える場所のまん中に置く
function fitCamFrame() {
  const v = $("pcam-video"), view = $("pcam-view"), f = $("pcam-frame");
  const img = $("pcam-shot");
  const vw = !img.hidden && img.naturalWidth ? img.naturalWidth : v.videoWidth;
  const vh = !img.hidden && img.naturalWidth ? img.naturalHeight : v.videoHeight;
  if (!vw || !vh) return;
  const W = view.clientWidth, H = view.clientHeight, ar = vw / vh;
  let w = W, h = W / ar;
  if (h > H) { h = H; w = H * ar; }
  Object.assign(f.style, { left: `${(W - w) / 2}px`, top: `${(H - h) / 2}px`, width: `${w}px`, height: `${h}px`, right: "auto", bottom: "auto" });
}
function watchCamVideo(v) {
  v.addEventListener("loadedmetadata", fitCamFrame);
  v.addEventListener("playing", fitCamFrame);
  v.addEventListener("resize", fitCamFrame); // 向きを変えたとき・カメラを切りかえたとき
}
watchCamVideo($("pcam-video"));
$("pcam-shot").addEventListener("load", fitCamFrame);
window.addEventListener("resize", () => { if (!$("pcam").hidden) fitCamFrame(); });

async function takeCamShot() {
  const v = $("pcam-video");
  // カメラの映像をまるごと保存する（見えていたのと同じ。頭から足まで切らない）
  const vw = v.videoWidth, vh = v.videoHeight;
  const sx = 0, sy = 0, sw = vw, sh = vh;
  const c = document.createElement("canvas");
  c.width = sw;
  c.height = sh;
  c.getContext("2d").drawImage(v, sx, sy, sw, sh, 0, 0, sw, sh); // 鏡写しにしないまま保存
  $("pcam").classList.add("flash");
  setTimeout(() => $("pcam").classList.remove("flash"), 260);
  cam.shot = await canvasToBlob(c, "image/jpeg", 0.9);
  const img = $("pcam-shot");
  if (img.src) URL.revokeObjectURL(img.src);
  img.src = URL.createObjectURL(cam.shot);
  img.classList.toggle("mirror", false);
  showCamShot(true);
}
$("pcam-shutter").addEventListener("click", camShutter);
$("pcam-close").addEventListener("click", closePostureCamera);
$("pcam-flip").addEventListener("click", () => {
  if (cam.timer) return;
  cam.facing = cam.facing === "user" ? "environment" : "user";
  startCamStream();
});
document.querySelectorAll("#pcam [data-sec]").forEach((b) =>
  b.addEventListener("click", () => {
    data.postureTimer = Number(b.dataset.sec);
    saveData();
    setCamTimerButtons();
  })
);
$("pcam-file").addEventListener("click", () => {
  const view = cam.view;
  closePostureCamera();
  pickPosturePhoto(view);
});
$("pcam-retake").addEventListener("click", () => {
  cam.shot = null;
  showCamShot(false);
});
$("pcam-use").addEventListener("click", () => {
  const blob = cam.shot, view = cam.view;
  closePostureCamera();
  if (blob) analyzePosturePhoto(blob, view);
});

// ---------- 姿勢タブの上のほう（今月のチェック・これまで） ----------

async function thumbCanvas(rec) {
  const p = await posturePhoto(rec);
  const c = document.createElement("canvas");
  c.className = "posture-thumb";
  if (!p) return c;
  drawPosture(c, await loadImage(p.blob), rec);
  return c;
}

let postureRenderNo = 0;
async function renderPosture() {
  const no = ++postureRenderNo;
  const month = dateKey().slice(0, 7);
  $("posture-month").textContent = `${Number(month.slice(5))}月`;
  for (const view of ["side", "back"]) {
    const last = postureOf(view)[0];
    const done = last && last.date.slice(0, 7) === month;
    const el = document.querySelector(`.posture-btn[data-view="${view}"] .posture-done`);
    el.textContent = done ? `✓ ${mdJa(last.date)} 撮ったよ` : "";
    el.hidden = !done;
  }
  // これまで：月ごとに、横から・後ろからの最新の1枚ずつ
  const list = postureList();
  $("posture-history-card").hidden = list.length === 0;
  $("posture-compare-btn").hidden = !["side", "back"].some((v) => postureOf(v).length >= 2);
  const months = [...new Set(list.map((r) => r.date.slice(0, 7)))].sort().reverse().slice(0, 12);
  const cols = [];
  for (const m of months) {
    const col = document.createElement("div");
    col.className = "posture-month";
    const pics = document.createElement("div");
    pics.className = "posture-month-pics";
    for (const view of ["side", "back"]) {
      const rec = postureOf(view).find((r) => r.date.slice(0, 7) === m);
      if (!rec) continue;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "posture-thumb-btn";
      b.setAttribute("aria-label", `${Number(m.slice(5))}月の${viewJa(view)}の姿勢`);
      b.append(await thumbCanvas(rec));
      b.addEventListener("click", () => openPosture(rec));
      pics.append(b);
    }
    const label = document.createElement("div");
    label.className = "posture-month-label";
    label.textContent = `${m.slice(0, 4) !== month.slice(0, 4) ? m.slice(0, 4) + "/" : ""}${Number(m.slice(5))}月`;
    col.append(pics, label);
    cols.push(col);
    if (no !== postureRenderNo) return; // もっと新しい描き直しが始まった
  }
  $("posture-history").replaceChildren(...cols);
}

// ---------- 前の月とくらべる ----------

let compareView = "side";
function openPostureCompare() {
  compareView = postureOf("side").length >= 2 || !postureOf("back").length ? "side" : "back";
  fillPostureCompare();
  $("posture-compare-modal").hidden = false;
}
function fillPostureCompare() {
  document.querySelectorAll("#posture-compare-modal [data-cview]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cview === compareView)));
  const recs = postureOf(compareView);
  const opts = recs.map((r, i) => `<option value="${i}">${r.date.slice(0, 4)}/${mdJa(r.date)}</option>`).join("");
  $("pcompare-left").innerHTML = opts;
  $("pcompare-right").innerHTML = opts;
  $("pcompare-left").value = String(Math.min(1, recs.length - 1)); // 左：前回
  $("pcompare-right").value = "0"; // 右：今回
  showPostureCompare();
}
async function showPostureCompare() {
  const recs = postureOf(compareView);
  for (const side of ["left", "right"]) {
    const rec = recs[Number($("pcompare-" + side).value)];
    const box = $("pcompare-" + side + "-img");
    const res = $("pcompare-" + side + "-res");
    if (!rec) {
      box.replaceChildren();
      res.innerHTML = "";
      continue;
    }
    box.replaceChildren(await thumbCanvas(rec));
    res.innerHTML = postureFindings(rec).map((f) => `<li class="${f.good ? "good" : ""}">${f.title}</li>`).join("");
  }
}
$("posture-compare-btn").addEventListener("click", openPostureCompare);
$("pcompare-left").addEventListener("change", showPostureCompare);
$("pcompare-right").addEventListener("change", showPostureCompare);
document.querySelectorAll("#posture-compare-modal [data-cview]").forEach((b) =>
  b.addEventListener("click", () => {
    compareView = b.dataset.cview;
    fillPostureCompare();
  })
);
$("pcompare-close").addEventListener("click", () => {
  $("posture-compare-modal").hidden = true;
});

document.addEventListener("pagechange", (e) => {
  if (e.detail === "clothes") renderPosture();
});
renderPosture();

// 点と線つきの写真を保存（長押しだと点が消えた写真になるので、ボタンで）
$("posture-save").addEventListener("click", async () => {
  if (!postureOpen || !postureOpen.img) return;
  // 動かしているとちゅうの強調をはずして描きなおしてから
  drawPosture($("posture-canvas"), postureOpen.img, postureOpen.rec, {});
  const blob = await canvasToBlob($("posture-canvas"), "image/jpeg", 0.92);
  const r = postureOpen.rec;
  const name = `姿勢チェック_${viewJa(r.view)}_${r.date}.jpg`;
  const file = new File([blob], name, { type: "image/jpeg" });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: name }); // iPhone：「画像を保存」で写真に入る
      return;
    }
  } catch (e) {
    if (e && e.name === "AbortError") return; // やめたとき
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  showToast("写真を保存したよ");
});
