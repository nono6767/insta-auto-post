// =========================================================
// 4. 毎日の体調・気分と生理
// 体調・気分は Good / Bad をワンタップ（ノルマにはしない）。
// 生理は「きた」「終わった」をワンタップ。日付はあとから直せる。
// =========================================================

const GOOD_BAD = [
  { value: "good", label: "Good" },
  { value: "bad", label: "Bad" },
];
const POOP_CHOICES = [
  { value: "yes", label: "出た" },
  { value: "no", label: "出なかった" },
];
const DEFAULT_CYCLE_DAYS = 28; // 記録が少ないうちの目安
const LATE_MARGIN_DAYS = 7;    // いつもの間隔からこれだけ空いたらお知らせ
const LONG_PERIOD_DAYS = 10;   // 終わった日の入れ忘れを疑う日数

let bodyDay = dateKey();

// ---------- データ ----------

function bodyOf(key) {
  if (!data.body) data.body = {};
  return data.body[key] || {};
}
function setBody(key, field, value) {
  if (!data.body) data.body = {};
  const day = data.body[key] || (data.body[key] = {});
  day[field] = value;
  saveData();
  if (typeof checkCoinRewards === "function") checkCoinRewards(); // からだの記録のコイン（生理中はおまけ）
}

// 生理の記録（少しだけの出血 spot: true は入れない。周期・予定・排卵日の計算に使わないように）
function periods() {
  if (!data.periods) data.periods = [];
  data.periods.sort((a, b) => (a.start < b.start ? -1 : 1));
  return data.periods.filter((p) => !p.spot);
}
// 12/17 少しだけの出血（生理かと思ったら、すぐ止まった）：記録は残すけど、生理としては数えない
const spotOn = (key) => (data.periods || []).find((p) => p.spot && p.start <= key && key <= (p.end || p.start)) || null;
const daysBetween = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 86400000);

// その日を含む生理（なければ null）
function periodOn(key) {
  // 終わった日がまだのときは、今日までを生理中とみなす（未来の日にはしずくを出さない）
  return periods().find((p) => p.start <= key && key <= (p.end || dateKey())) || null;
}
// 終わった日がまだ入っていない生理
const openPeriod = () => periods().find((p) => !p.end) || null;

// いつもの間隔（開始日から次の開始日まで）の平均
function usualCycle() {
  const ps = periods();
  const gaps = [];
  for (let i = 1; i < ps.length; i++) {
    const g = daysBetween(ps[i - 1].start, ps[i].start);
    if (g >= 15 && g <= 60) gaps.push(g);
  }
  if (!gaps.length) return DEFAULT_CYCLE_DAYS;
  return Math.round(gaps.reduce((t, g) => t + g, 0) / gaps.length);
}

// いつもの生理の日数（始まった日から終わった日まで）の平均。記録がないうちは5日
const DEFAULT_PERIOD_DAYS = 5;
// 日付に n 日たす（ほかのファイルを待たずに使えるように、ここにも書く）
const plusDays = (key, n) => { const d = parseKey(key); d.setDate(d.getDate() + n); return dateKey(d); };
function usualLength() {
  const lens = periods().filter((p) => p.end).map((p) => daysBetween(p.start, p.end) + 1).filter((n) => n >= 2 && n <= 10);
  if (!lens.length) return DEFAULT_PERIOD_DAYS;
  return Math.round(lens.reduce((t, n) => t + n, 0) / lens.length);
}
// 次の生理の予測（目安）：前回の開始日 ＋ いつもの間隔。生理中・記録がないときは null
// { start, end, left（今日からあと何日。マイナスは予定より遅れている日数） }
function nextPeriod() {
  const ps = periods();
  if (!ps.length || openPeriod()) return null;
  const last = ps[ps.length - 1];
  const start = plusDays(last.start, usualCycle());
  return { start, end: plusDays(start, usualLength() - 1), left: daysBetween(dateKey(), start) };
}
// その日が、生理の予定の日か（本当の記録がある日はのぞく）
function predictedOn(key) {
  const n = nextPeriod();
  if (!n || periodOn(key)) return false;
  // 予定より遅れているときは、今日から予定の日数ぶんを予定として出す
  const from = n.left < 0 ? dateKey() : n.start;
  const to = n.left < 0 ? plusDays(from, usualLength() - 1) : n.end;
  return key >= from && key <= to;
}

// 前回から間が空いているか（ホームのNの吹き出しでも使う）
function periodLateInfo() {
  const ps = periods();
  if (!ps.length || openPeriod()) return null;
  const last = ps[ps.length - 1];
  const since = daysBetween(last.start, dateKey());
  const cycle = usualCycle();
  return since >= cycle + LATE_MARGIN_DAYS ? { since, cycle } : null;
}

// ホームのNの吹き出しに出す、からだのひとこと（なければ null）
function bodyBubble() {
  const late = periodLateInfo();
  if (late) return `そういえば、前の生理から${late.since}日たったね。からだ冷やさないでね`;
  const next = nextPeriod();
  if (next && next.left >= 1 && next.left <= 3) return `そろそろ生理かも（${shortDate(next.start)}ごろ）。からだ冷やさないでね`;
  const open = openPeriod();
  if (open && daysBetween(open.start, dateKey()) <= 7) return "生理中は無理しないでね〜。ストレッチだけでもえらいよ";
  return null;
}

// ---------- 描画 ----------

// 予定の日の、うすいしずく（点線のふち）
function predictedDropSvg() {
  return `<svg viewBox="0 0 24 24" class="drop-icon predicted" aria-label="生理の予定"><path d="M12 3c3 4.2 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 3-6.8 6-11Z" fill="#f48a8a" fill-opacity=".18" stroke="#f48a8a" stroke-width="1.6" stroke-dasharray="2.6 2"/></svg>`;
}
// 少しだけの出血の日：小さくて、うすいしずく
function spotSvg() {
  return `<svg viewBox="0 0 24 24" class="drop-icon spot" aria-label="少しだけ出血"><path d="M12 9c1.9 2.6 3.8 4.8 3.8 7a3.8 3.8 0 0 1-7.6 0c0-2.2 1.9-4.4 3.8-7Z" fill="#f48a8a" fill-opacity=".45" stroke="#f48a8a" stroke-width="1.2"/></svg>`;
}
function dropSvg() {
  return `<svg viewBox="0 0 24 24" class="drop-icon" aria-label="生理"><path d="M12 3c3 4.2 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 3-6.8 6-11Z" fill="#f48a8a"/><ellipse cx="9.6" cy="14" rx="1.4" ry="2.2" fill="#fff" opacity=".6"/></svg>`;
}

function renderBody() {
  const today = dateKey();
  if (bodyDay > today) bodyDay = today;
  const day = bodyOf(bodyDay);

  $("body-day-title").textContent = dayLabel(bodyDay);
  $("body-next").disabled = bodyDay >= today;

  // 週のカレンダー：体調・気分の点と、生理のしずく
  const strip = $("body-week");
  strip.replaceChildren();
  const start = parseKey(weekStartKey(bodyDay));
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    const key = dateKey(d);
    const b = bodyOf(key);
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "week-cell" + (key === bodyDay ? " current" : "") + (key === today ? " today" : "");
    cell.disabled = key > today;
    const dots = ["condition", "mood"]
      .map((f) => `<i class="gb-dot ${b[f] || "none"}"></i>`)
      .join("") + (b.poop === "yes" ? `<i class="gb-dot poop" title="お通じ"></i>` : "");
    cell.innerHTML = `<span class="wd">${WEEKDAYS[d.getDay()]}</span><span class="dn">${d.getDate()}</span>
      <span class="mark">${periodOn(key) ? dropSvg() : spotOn(key) ? spotSvg() : predictedOn(key) ? predictedDropSvg() : ""}</span><span class="gb-dots">${dots}</span>`;
    cell.addEventListener("click", () => {
      bodyDay = key;
      renderBody();
    });
    strip.append(cell);
  }

  // 体調・気分
  for (const [field, rowId] of [["condition", "condition-row"], ["mood", "mood-row"]]) {
    const row = choiceRow(GOOD_BAD, day[field], (v) => {
      setBody(bodyDay, field, v);
      renderBody();
    });
    row.id = rowId;
    row.querySelectorAll(".choice-btn").forEach((b, i) => b.style.setProperty("--on", i === 0 ? "#5fc39b" : "#9a8fb5"));
    $(rowId).replaceWith(row);
  }
  // お通じ（出た／出なかった。もう一度押すと取り消し）
  {
    const row = choiceRow(POOP_CHOICES, day.poop, (v) => {
      setBody(bodyDay, "poop", v);
      renderBody();
    });
    row.id = "poop-row";
    row.querySelectorAll(".choice-btn").forEach((b, i) => b.style.setProperty("--on", i === 0 ? "#8ec5ea" : "#9a8fb5"));
    $("poop-row").replaceWith(row);
  }

  renderPeriod();
  if (typeof renderFertility === "function") renderFertility(); // 排卵日の目安と基礎体温（js/month.js）
}

function renderPeriod() {
  const today = dateKey();
  const open = openPeriod();
  const onDay = periodOn(bodyDay);
  const btn = $("period-btn");
  const spotBtn = $("period-spot-btn");
  spotBtn.hidden = true;
  const status = $("period-status");
  const note = $("period-note");
  const whenText = bodyDay === today ? "今日" : dayLabel(bodyDay);

  if (open && bodyDay >= open.start) {
    const n = daysBetween(open.start, bodyDay) + 1;
    status.innerHTML = `${dropSvg()}<span>生理中・${n}日目（${shortDate(open.start)}から）</span>`;
    btn.textContent = `${whenText}で終わった`;
    btn.className = "period-btn end";
    // 始まってすぐ（1週間以内）なら「少しだけで止まった」を出す：生理として数えない記録にする
    if (daysBetween(open.start, today) <= 7) {
      spotBtn.hidden = false;
      spotBtn.onclick = () => {
        open.spot = true;
        if (!open.end) open.end = open.start;
        saveData();
        renderBody();
        renderAll();
        showToast("生理として数えないようにしたよ。次の予定の計算にも入らないよ", { label: "取り消す", run: () => { delete open.spot; open.end = null; saveData(); renderBody(); renderAll(); } });
      };
    }
    btn.onclick = () => {
      open.end = bodyDay;
      saveData();
      renderBody();
      renderAll();
      showToast("おつかれさま。記録したよ", { label: "取り消す", run: () => { open.end = null; saveData(); renderBody(); renderAll(); } });
    };
  } else if (open && bodyDay < open.start) {
    status.innerHTML = `${dropSvg()}<span>生理中（${shortDate(open.start)}から）</span>`;
    btn.textContent = `始まった日を${whenText}に直す`;
    btn.className = "period-btn plain";
    btn.onclick = () => {
      const before = open.start;
      open.start = bodyDay;
      saveData();
      renderBody();
      renderAll();
      showToast("始まった日を直したよ", { label: "取り消す", run: () => { open.start = before; saveData(); renderBody(); renderAll(); } });
    };
  } else if (onDay) {
    status.innerHTML = `${dropSvg()}<span>この日は生理中（${shortDate(onDay.start)}〜${shortDate(onDay.end)}）</span>`;
    btn.textContent = "日付を直す";
    btn.className = "period-btn plain";
    btn.onclick = () => openPeriodModal(onDay);
  } else {
    const ps = periods();
    const last = ps[ps.length - 1];
    const next = nextPeriod();
    const nextText = !next ? ""
      : next.left > 0 ? `<span>次：<b>${shortDate(next.start)}ごろ</b>（あと${next.left}日）</span>`
      : next.left === 0 ? `<span>次：<b>今日ごろ</b></span>`
      : `<span>予定（${shortDate(next.start)}）より<b>${-next.left}日</b>おそい</span>`;
    const sp = spotOn(bodyDay);
    status.innerHTML = (sp ? `<span class="period-spot-info">${spotSvg()}この日は少しだけ出血（生理として数えていないよ）</span>` : "") + (last
      ? `<span>前回は${shortDate(last.start)}から（${daysBetween(last.start, today)}日前）</span>` +
        (next ? `<span class="period-next">${predictedDropSvg()}${nextText}</span><small class="period-guess">予測は目安だよ（記録が増えるほど、あなたに合っていくよ）</small>` : "")
      : "まだ記録がないよ");
    btn.textContent = `${whenText}、生理がきた`;
    btn.className = "period-btn start";
    btn.onclick = () => {
      const p = { start: bodyDay, end: null };
      data.periods.push(p);
      saveData();
      renderBody();
      renderAll();
      showToast("記録したよ。あたたかくしてね", {
        label: "取り消す",
        run: () => { data.periods = data.periods.filter((x) => x !== p); saveData(); renderBody(); renderAll(); },
      });
    };
  }

  // さりげないお知らせ
  const late = periodLateInfo();
  if (open && daysBetween(open.start, today) + 1 > LONG_PERIOD_DAYS) {
    note.textContent = "終わった日を入れ忘れていたら、終わった日を選んで「終わった」を押してね（「‹」で前の日に戻れるよ）";
    note.hidden = false;
  } else if (late) {
    note.textContent = `前回から${late.since}日たっているよ。疲れやストレスでずれることもあるから、ゆっくりしてね。続くときは婦人科で相談してもいいかも`;
    note.hidden = false;
  } else {
    note.hidden = true;
  }

  // これまでの記録
  const list = $("period-list");
  list.replaceChildren();
  const ps = [...data.periods].reverse(); // 少しだけの出血もいっしょに並べる（直せるように）
  $("period-history-card").hidden = ps.length === 0;
  ps.forEach((p, i) => {
    const li = document.createElement("li");
    li.className = "period-item" + (p.spot ? " spot" : "");
    const len = p.spot ? "少しだけの出血（数えない）" : p.end ? `${daysBetween(p.start, p.end) + 1}日間` : "生理中";
    const prev = p.spot ? null : ps.slice(i + 1).find((x) => !x.spot);
    const gap = prev ? `・前回から${daysBetween(prev.start, p.start)}日` : "";
    li.innerHTML = `<span class="period-range"></span><span class="period-meta"></span><button class="fix-btn" type="button">直す</button>`;
    li.querySelector(".period-range").textContent = `${shortDate(p.start)}〜${p.end ? shortDate(p.end) : ""}`;
    li.querySelector(".period-meta").textContent = len + gap;
    li.querySelector(".fix-btn").addEventListener("click", () => openPeriodModal(p));
    list.append(li);
  });
}

// ---------- 日付を直す ----------

let editingPeriod = null;

function openPeriodModal(p) {
  editingPeriod = p;
  $("period-start").value = p.start;
  $("period-end").value = p.end || "";
  $("period-real").checked = !p.spot;
  $("period-start").max = $("period-end").max = dateKey();
  $("period-error").hidden = true;
  const del = $("period-delete");
  del.classList.remove("armed");
  del.textContent = "この記録を消す";
  $("period-modal").hidden = false;
}
function closePeriodModal() {
  $("period-modal").hidden = true;
  editingPeriod = null;
}

$("period-form").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const start = $("period-start").value;
  const end = $("period-end").value || null;
  const err = $("period-error");
  if (!start) return;
  if (end && end < start) {
    err.textContent = "終わった日は、始まった日より後にしてね";
    err.hidden = false;
    return;
  }
  editingPeriod.start = start;
  editingPeriod.end = end;
  if ($("period-real").checked) delete editingPeriod.spot;
  else {
    editingPeriod.spot = true;
    if (!editingPeriod.end) editingPeriod.end = start; // 少しだけの出血は、終わった日がないと困るので
  }
  saveData();
  closePeriodModal();
  renderBody();
  renderAll();
  showToast("日付を直したよ");
});

$("period-delete").addEventListener("click", () => {
  const del = $("period-delete");
  if (!del.classList.contains("armed")) {
    del.classList.add("armed");
    del.textContent = "本当に消す";
    return;
  }
  const removed = editingPeriod;
  data.periods = data.periods.filter((x) => x !== removed);
  saveData();
  closePeriodModal();
  renderBody();
  renderAll();
  showToast("記録を消したよ", { label: "もとに戻す", run: () => { data.periods.push(removed); saveData(); renderBody(); renderAll(); } });
});
$("period-cancel").addEventListener("click", closePeriodModal);

// ---------- 日付の移動 ----------

$("body-prev").addEventListener("click", () => {
  const d = parseKey(bodyDay);
  d.setDate(d.getDate() - 1);
  bodyDay = dateKey(d);
  renderBody();
});
$("body-next").addEventListener("click", () => {
  const d = parseKey(bodyDay);
  d.setDate(d.getDate() + 1);
  bodyDay = dateKey(d);
  renderBody();
});

document.addEventListener("pagechange", (e) => {
  if (e.detail === "body") {
    bodyDay = dateKey();
    renderBody();
  }
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) renderBody();
});
renderBody();
renderAll(); // ホームのNの吹き出しにからだのひとことを反映
