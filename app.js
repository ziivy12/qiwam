// «قِوام» — التطبيق
"use strict";
const API = "https://ndivzngrcfqasrrnbqpc.supabase.co/functions/v1/qiwam";
const KEY = "qiwam:v1";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = (n, d = 0) => (Number(n) || 0).toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: 0 });
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const DAYS_S = ["أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"];
const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const dkey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fromKey = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const dayDiff = (a, b) => Math.round((fromKey(b) - fromKey(a)) / 864e5);
const dateAr = (d) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;

// ===== أيقونات =====
const ic = (p, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  today: ic('<path d="M4 15a8 8 0 0 1 16 0"/><path d="M12 15l4-5"/><circle cx="12" cy="15" r="1.6" fill="currentColor"/><path d="M4 19h16"/>'),
  food: ic('<path d="M5 3v7a3 3 0 0 0 6 0V3M8 3v18"/><path d="M17 21V3c-2 0-3.5 2.5-3.5 6S15 13 17 13"/>'),
  train: ic('<path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"/>'),
  prog: ic('<path d="M4 19V5M4 19h16"/><path d="M7 15l4-4 3 3 5-6"/>'),
  me: ic('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
  plus: ic('<path d="M12 5v14M5 12h14"/>', 2.6),
  x: ic('<path d="M6 6l12 12M18 6 6 18"/>', 2.4),
  flame: ic('<path d="M12 22c4 0 7-2.7 7-6.8 0-3.6-2.4-5.8-4.2-8.2-.6 2-1.6 3-2.8 3.4C12.5 7 11 4.3 8.6 2.5 8.8 6 5 8.6 5 14.6 5 19 8 22 12 22z"/>'),
  cam: ic('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  spark: ic('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>'),
  check: ic('<path d="M4 12.5l5 5L20 6.5"/>', 2.6),
  play: ic('<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>'),
  pause: ic('<path d="M7 5v14M17 5v14"/>', 3),
  skip: ic('<path d="M6 5v14M18 5l-9 7 9 7z" fill="currentColor"/>'),
  back: ic('<path d="M9 6l6 6-6 6"/>', 2.4),
  sun: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  moon: ic('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'),
  coffee: ic('<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3"/>'),
  bowl: ic('<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M8 7c1-2 3-2 4-4M12 7c1-2 3-2 4-4"/>'),
  moonm: ic('<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/><path d="M15 4l.6 1.4L17 6l-1.4.6L15 8l-.6-1.4L13 6l1.4-.6z"/>'),
  apple: ic('<path d="M12 7c-2-1.5-7-1.5-7 4.5S8.5 21 10.5 21c1 0 1-.5 1.5-.5s.5.5 1.5.5C15.5 21 19 17 19 11.5S14 5.5 12 7z"/><path d="M12 7c0-2 1-3.5 3-4"/>'),
  drop: ic('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>'),
  steps: ic('<path d="M8 3c2 0 3 2 3 5s-1 5-3 5-3-2-3-5 1-5 3-5zM6 15h4v3a2 2 0 0 1-4 0zM16 7c2 0 3 2 3 5s-1 5-3 5-3-2-3-5 1-5 3-5zM14 19h4v.5a2 2 0 0 1-4 0z"/>'),
  scale: ic('<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M7.5 10a4.5 4.5 0 0 1 9 0"/><path d="M12 10l2-2.5"/>'),
  timer: ic('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>'),
  home: ic('<path d="M3 11l9-7 9 7M5 10v10h14V10"/>'),
  gym: ic('<path d="M2 12h3M19 12h3M5 8v8M8 6v12M16 6v12M19 8v8M8 12h8"/>'),
  male: ic('<circle cx="10" cy="14" r="6"/><path d="M14.5 9.5L21 3M16 3h5v5"/>'),
  female: ic('<circle cx="12" cy="9" r="6"/><path d="M12 15v7M9 19h6"/>'),
  chair: ic('<path d="M7 3v9h10V3M5 12h14M7 12v9M17 12v9"/>'),
  walk: ic('<circle cx="13" cy="4" r="2"/><path d="M10 21l2-6 3 3v3M9 11l3-3 3 3 3 1M12 8l-1 5"/>'),
  run: ic('<circle cx="15" cy="4" r="2"/><path d="M5 21l4-5 3 1 1-5-4-2-3 3M12 12l3 3 4-1M13 7l4 2"/>'),
  bolt: ic('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
  watch: ic('<rect x="6" y="6" width="12" height="12" rx="3.5"/><path d="M9 6l1-3h4l1 3M9 18l1 3h4l1-3M12 9.5V12l1.5 1.5"/>'),
  heart: ic('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
  bed: ic('<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.8"/>'),
  barcode: ic('<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M10 8v8M13 8v8M17 8v8"/>'),
  torch: ic('<path d="M8 3h8l-1 6H9zM9 9l1 12h4l1-12"/><path d="M12 13v2"/>'),
  gear: ic('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>'),
};

// ===== الحالة =====
const DEF = () => ({ profile: null, days: {}, weights: [], waist: [], custom: [], recent: [], done: 0, settings: { theme: "auto", glass: 250, fast: false, fastH: 16, voice: true }, fastStart: null, coach: null });
let S = (() => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === "object") return Object.assign(DEF(), s, { settings: Object.assign(DEF().settings, s.settings || {}) }); } catch (e) {} return DEF(); })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("ما قدرنا نحفظ: مساحة المتصفح ممتلئة"); } };
const day = (k = dkey()) => (S.days[k] ||= { food: [], water: 0, ex: [], steps: 0 });
const peekDay = (k) => S.days[k] || { food: [], water: 0, ex: [], steps: 0 };

// ===== الحسابات =====
const ACT = [
  [1.2, "قليل الحركة", "شغل مكتبي وما في رياضة"],
  [1.375, "خفيف", "مشي بسيط أو رياضة 1–3 أيام"],
  [1.55, "متوسط", "رياضة 3–5 أيام في الأسبوع"],
  [1.725, "عالي", "رياضة قوية يومياً أو شغل بدني"],
];
function curW() { const w = S.weights; return w.length ? w[w.length - 1].kg : S.profile?.w0 || 0; }
function plan(p = S.profile, w = curW()) {
  if (!p) return null;
  const bmr = 10 * w + 6.25 * p.h - 5 * p.age + (p.sex === "m" ? 5 : -161);
  const tdee = bmr * p.act;
  const lose = w > p.goal + 0.2;
  const def = lose ? (p.pace * 7700) / 7 : 0;
  const floor = p.sex === "m" ? 1500 : 1200;
  let kcal = Math.round((tdee - def) / 10) * 10;
  const capped = kcal < floor;
  if (capped) kcal = floor;
  const protein = Math.round(clamp(1.8 * p.goal, 1.2 * w, 2.2 * w));
  const fat = Math.round((kcal * 0.27) / 9);
  const carbs = Math.max(50, Math.round((kcal - protein * 4 - fat * 9) / 4));
  const glasses = clamp(Math.round((w * 35) / S.settings.glass), 6, 16);
  const weeks = lose ? (w - p.goal) / p.pace : 0;
  const goalDate = addDays(new Date(), Math.round(weeks * 7));
  const bmi = w / (p.h / 100) ** 2;
  return { bmr: Math.round(bmr), tdee: Math.round(tdee), kcal: p.kcalOverride || kcal, auto: kcal, capped, protein, fat, carbs, glasses, weeks, goalDate, bmi, lose };
}
function totals(d, k = dkey()) {
  const t = { k: 0, p: 0, c: 0, f: 0 };
  for (const x of d.food) { t.k += x.k * x.q; t.p += x.p * x.q; t.c += x.c * x.q; t.f += x.f * x.q; }
  const app = d.ex.reduce((a, e) => a + e.kcal, 0) + stepsKcal(d.steps), w = WD(k);
  // الساعة تقيس كل الحركة (بما فيها التمارين) فنأخذ الأكبر بدل الجمع حتى ما تنحسب مرتين
  t.ex = w?.active ? Math.max(w.active, app) : app;
  t.watch = !!w?.active;
  return t;
}
const WD = (k = dkey()) => S.watch?.days?.[k] || null;
const stepsKcal = (s) => Math.round((s || 0) * 0.0005 * curW() * 0.6); // نحسب جزء الخطوات الزائد عن الحركة العادية
const bmiCat = (b) => (b < 18.5 ? "نحيف" : b < 25 ? "وزن صحي" : b < 30 ? "وزن زائد" : "سمنة");
function streak() {
  let n = 0, d = new Date();
  const has = (k) => { const x = S.days[k]; return x && (x.food.length || x.ex.length); };
  if (!has(dkey(d))) d = addDays(d, -1);
  while (has(dkey(d))) { n++; d = addDays(d, -1); }
  return n;
}
function program() { const p = S.profile; return PROGRAMS[(p?.place || "home") + (p?.lvl || 1)]; }
function trainDays() { return { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4] }[S.profile?.dpw || 3]; }
function nextSession() { const pr = program(); return pr.days[S.done % pr.days.length]; }
function trend(points) { // متوسط أسّي يخفف تذبذب الماء
  let e = null; return points.map((p) => { e = e == null ? p.kg : e + 0.25 * (p.kg - e); return { d: p.d, kg: e }; });
}

// ===== أدوات الواجهة =====
let toastT;
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2600); }
function sheet(html, onMount) {
  const L = $("#layer");
  const scrim = document.createElement("div"); scrim.className = "scrim";
  const sh = document.createElement("div"); sh.className = "sheet"; sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true");
  sh.innerHTML = `<div class="grab"></div>${html}`;
  L.append(scrim, sh);
  requestAnimationFrame(() => { scrim.classList.add("on"); sh.classList.add("on"); });
  const close = () => { scrim.classList.remove("on"); sh.classList.remove("on"); setTimeout(() => { scrim.remove(); sh.remove(); }, 320); document.removeEventListener("keydown", esck); };
  const esck = (e) => e.key === "Escape" && close();
  document.addEventListener("keydown", esck);
  scrim.onclick = close;
  onMount && onMount(sh, close);
  setTimeout(() => (sh.querySelector("[autofocus]") || sh).focus?.(), 330);
  return close;
}
async function callAI(body) {
  const r = await fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error === "rate" ? "rate" : j.error || "fail");
  return j;
}
const aiErr = (e) => (String(e.message) === "rate" ? "وصلت الحد اليومي للذكاء الاصطناعي، جرّب بعد ساعة" : "ما قدرنا نوصل للذكاء الاصطناعي. تأكد من الإنترنت وجرّب مرة ثانية");
function shrink(file, max = 1024) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      const url = c.toDataURL("image/jpeg", 0.82); URL.revokeObjectURL(img.src);
      res({ mime: "image/jpeg", data: url.split(",")[1], url });
    };
    img.onerror = rej; img.src = URL.createObjectURL(file);
  });
}

// ===== التنقل =====
const ROUTES = [["today", "اليوم", I.today], ["food", "الأكل", I.food], ["train", "التمارين", I.train], ["prog", "التقدّم", I.prog], ["me", "ملفي", I.me]];
let rigs = [];
function killRigs() { rigs.forEach((r) => r.stop()); rigs = []; }
function mountRigs(root = document) { $$("[data-rig]", root).forEach((el) => rigs.push(Rig.mount(el, el.dataset.rig))); }
function route() {
  if (!S.profile) return onboarding();
  const r = (location.hash.replace(/^#\/?/, "") || "today").split("/")[0];
  const cur = ROUTES.find((x) => x[0] === r) ? r : "today";
  $("#nav").innerHTML = ROUTES.map(([k, n, i]) => `<a href="#/${k}" class="${k === cur ? "on" : ""}" ${k === cur ? 'aria-current="page"' : ""}>${i}<span>${n}</span></a>`).join("");
  killRigs();
  const v = $("#view");
  v.style.animation = "none"; v.offsetHeight; v.style.animation = "";
  ({ today: vToday, food: vFood, train: vTrain, prog: vProg, me: vMe })[cur](v);
  mountRigs(v);
  const st = streak();
  $("#topSide").innerHTML = `${st ? `<span class="streak" title="أيام متتالية من التسجيل">${I.flame}<span class="num">${st}</span> ${st === 1 ? "يوم" : "أيام"}</span>` : ""}
    <button class="iconbtn" id="themeBtn" aria-label="تبديل الوضع الليلي">${document.documentElement.dataset.theme === "dark" ? I.sun : I.moon}</button>`;
  $("#themeBtn").onclick = () => { const d = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; S.settings.theme = d; save(); applyTheme(); route(); };
}
function applyTheme() {
  const t = S.settings.theme;
  document.documentElement.dataset.theme = t === "auto" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : t;
}
addEventListener("hashchange", () => { route(); scrollTo(0, 0); });

// ===== الميزان (العنصر الأساسي) =====
function scaleSVG(p) {
  const start = Math.max(p.w0, ...S.weights.map((w) => w.kg)), goal = p.goal, cur = curW();
  const lo = Math.floor(Math.min(goal, cur) - 1), hi = Math.ceil(Math.max(start, cur) + 1);
  const span = Math.max(4, hi - lo);
  const cx = 160, cy = 160, R = 130;
  const pt = (deg, r) => [cx + Math.cos((deg * Math.PI) / 180) * r, cy - Math.sin((deg * Math.PI) / 180) * r];
  // البداية (الأثقل) على اليمين = 0°، الهدف (الأخف) جهة اليسار
  const ang = (kg) => ((hi - kg) / span) * 180;
  let ticks = "";
  for (let k = lo; k <= hi; k++) {
    const a = ang(k), major = k % 5 === 0;
    const [x1, y1] = pt(a, R + 18), [x2, y2] = pt(a, R + (major ? 30 : 25));
    ticks += `<line class="sc-tick ${major ? "major" : ""}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
    if (k % (span > 30 ? 10 : 5) === 0) { const [lx, ly] = pt(a, R + 42); ticks += `<text class="sc-lbl num" x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}">${k}</text>`; }
  }
  const arc = (a0, a1, r) => { const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r); return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 0 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
  const aS = ang(start), aC = ang(cur), aG = ang(goal);
  const [gx, gy] = pt(aG, R);
  return { svg: `<svg viewBox="-20 -14 360 190" class="scale-svg" role="img" aria-label="الميزان: ${fmt(cur, 1)} كغ من ${fmt(start, 1)} إلى ${fmt(goal, 1)}">
    <path class="sc-track" d="${arc(0.01, 179.99, R)}"/>
    ${aC > aS ? `<path class="sc-done" d="${arc(aS, aC, R)}"/>` : ""}
    ${ticks}
    <circle class="sc-goal" cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="9"/>
    <text class="sc-lbl" x="${gx.toFixed(1)}" y="${(gy + 3.5).toFixed(1)}" style="fill:#2b1a02;font-size:9px">هدف</text>
    <g class="sc-needle" id="needle" style="transform-origin:${cx}px ${cy}px;transform:rotate(${-aS}deg)">
      <line x1="${cx}" y1="${cy}" x2="${cx + R - 6}" y2="${cy}"/>
    </g>
    <circle class="sc-hub" cx="${cx}" cy="${cy}" r="9"/>
  </svg>`, aC };
}

// ===== اليوم =====
const MEALS = [["bf", "الفطور", I.coffee], ["lu", "الغداء", I.bowl], ["di", "العشاء", I.moonm], ["sn", "سناك", I.apple]];
function vToday(v) {
  const p = S.profile, P = plan(), d = day(), t = totals(d), now = new Date();
  const budget = P.kcal + Math.round(t.ex * 0.5), left = budget - t.k;
  const lost = p.w0 - curW(), toGo = curW() - p.goal;
  const sc = scaleSVG(p);
  const sess = nextSession(), isTrain = trainDays().includes(now.getDay()), didToday = d.ex.some((e) => e.wk);
  const tip = TIPS[(now.getDate() + now.getMonth() * 31) % TIPS.length];
  const fastCard = S.settings.fast ? fastHTML() : "";
  v.innerHTML = `
    <div>
      <p class="sub small">${DAYS[now.getDay()]}، ${dateAr(now)}</p>
      <h1 class="h1">${greet()}${p.name ? "، " + esc(p.name) : ""}</h1>
    </div>
    ${installCard()}
    <div class="grid2"><div class="col">
    <section class="card scale-card" aria-labelledby="scH">
      <div class="card-h"><h2 id="scH">ميزانك</h2><button class="link" id="logW">سجّل وزن اليوم</button></div>
      <div class="scale-wrap">${sc.svg}<div class="scale-read"><div class="kg num">${fmt(curW(), 1)}<small>كغ</small></div></div></div>
      <div class="scale-meta">
        <div><b class="num">${lost > 0 ? "−" + fmt(lost, 1) : fmt(0)}</b><span>نزلت</span></div>
        <div><b class="num">${toGo > 0 ? fmt(toGo, 1) : "✓"}</b><span>${toGo > 0 ? "باقي للهدف" : "وصلت!"}</span></div>
        <div><b class="num">${P.lose ? dateAr(P.goalDate) : "—"}</b><span>موعد الهدف</span></div>
      </div>
    </section>
    <section class="card" aria-labelledby="bH">
      <div class="card-h"><h2 id="bH">سعرات اليوم</h2></div>
      <div class="budget">
        <div><div class="big num ${left < 0 ? "over" : ""}">${fmt(Math.abs(left))}</div><div class="lbl">${left < 0 ? "سعرة فوق الخطة" : "سعرة باقية لك"}</div></div>
        <div class="eq num">الخطة <b>${fmt(P.kcal)}</b><br>− الأكل <b>${fmt(t.k)}</b><br>+ الحركة${t.watch ? " ⌚" : ""} <b>${fmt(Math.round(t.ex * 0.5))}</b></div>
      </div>
      <div class="cbar" aria-hidden="true">${(() => { const tot = Math.max(budget, t.k); const e = Math.min(t.k, budget); return `<i class="eat" style="width:${(e / tot) * 100}%"></i>${t.k > budget ? `<i class="over" style="width:${((t.k - budget) / tot) * 100}%"></i>` : ""}`; })()}</div>
      <div class="macros">
        ${mac("بروتين", t.p, P.protein, "var(--moss)")}${mac("كارب", t.c, P.carbs, "var(--saffron)")}${mac("دهون", t.f, P.fat, "var(--violet)")}
      </div>
    </section>
    ${S.watch?.token ? watchCard() : ""}
    ${fastCard}
    </div><div class="col">
    <section class="card" aria-labelledby="mH">
      <div class="card-h"><h2 id="mH">وجباتك</h2><a class="link" href="#/food">صوّر صحنك ${I.cam.replace("<svg", '<svg style="width:16px;height:16px;vertical-align:-3px"')}</a></div>
      ${MEALS.map(([k, n, i]) => { const its = d.food.filter((f) => f.m === k); const kc = its.reduce((a, f) => a + f.k * f.q, 0);
        return `<div class="meal"><div class="meal-h"><span class="meal-ic">${i}</span><div><div class="nm">${n}</div><div class="kc num">${its.length ? fmt(kc) + " سعرة" : "لم تسجّل بعد"}</div></div>
          <button class="addbtn" data-add="${k}" aria-label="أضف إلى ${n}">${I.plus}</button></div>
          ${its.length ? `<div class="items">${its.map((f) => `<div class="item"><span class="n">${esc(f.n)}${f.q !== 1 ? ` <span class="muted num">×${fmt(f.q, 1)}</span>` : ""}</span><span class="k num">${fmt(f.k * f.q)}</span><button class="x" data-del="${f.id}" aria-label="حذف ${esc(f.n)}">${I.x}</button></div>`).join("")}</div>` : ""}</div>`; }).join("")}
    </section>
    <section class="card" aria-labelledby="wH">
      <div class="card-h"><h2 id="wH">الماء</h2><span class="side num">${fmt((d.water * S.settings.glass) / 1000, 2)} من ${fmt((P.glasses * S.settings.glass) / 1000, 2)} لتر</span></div>
      <div class="glasses">${Array.from({ length: Math.max(P.glasses, d.water) }, (_, i) => `<button class="glass ${i < d.water ? "on" : ""}" data-gl="${i}" aria-label="كوب ${i + 1}"><svg viewBox="0 0 34 44"><clipPath id="gc${i}"><path d="M5 4h24l-3 36H8z"/></clipPath><rect class="gl-in" x="0" y="6" width="34" height="40" clip-path="url(#gc${i})"/><path class="gl-out" d="M5 4h24l-3 36H8z"/></svg></button>`).join("")}</div>
    </section>
    <section class="card" aria-labelledby="tH">
      <div class="card-h"><h2 id="tH">${isTrain ? "تمرين اليوم" : "يوم راحة نشطة"}</h2>${didToday ? `<span class="done-badge">${I.check} خلصته</span>` : ""}</div>
      <div class="wk"><div class="fig" data-rig="${isTrain ? EX[sess.ex[1][0]].rig : "walk"}"></div>
        <div class="grow"><div style="font-weight:900;font-size:19px">${isTrain ? esc(sess.n) : "مشي 30 دقيقة"}</div>
        <div class="muted small">${isTrain ? `${sess.ex.length} تمارين · تقريباً ${sessMin(sess)} دقيقة · ${esc(program().n)}` : "الراحة جزء من الخطة. مشي خفيف يساعد الحرق بدون إرهاق."}</div>
        <div class="row" style="margin-top:10px">${isTrain ? `<button class="btn" id="goTrain">${I.play} ابدأ</button>` : `<button class="btn ghost" id="logAct">سجّل نشاط</button>`}<a class="link" href="#/train">الخطة</a></div></div></div>
    </section>
    ${S.watch?.token ? "" : `<section class="card" aria-labelledby="sH">
      <div class="card-h"><h2 id="sH">الخطوات</h2><span class="side num">≈ ${fmt(stepsKcal(d.steps))} سعرة</span></div>
      <div class="row"><input class="in num grow" id="steps" type="number" inputmode="numeric" min="0" max="100000" placeholder="كم خطوة مشيت اليوم؟" value="${d.steps || ""}" aria-label="عدد الخطوات"><button class="btn ghost" id="stepsOk">حفظ</button></div>
      <button class="link" id="wLink" style="margin-top:12px">${I.watch} اربط ساعتك عشان تنحسب الخطوات والنبض والنوم تلقائياً</button>
    </section>`}
    <section class="card flat"><div class="row" style="align-items:flex-start"><span style="color:var(--saffron);flex:none;width:24px">${I.spark}</span><div><b>نصيحة اليوم</b><div class="muted">${esc(tip)}</div></div></div></section>
    </div></div>
    <p class="disclaim">قِوام أداة مساعدة وليست بديلاً عن الطبيب. إذا عندك مرض مزمن أو حمل أو تاخذ أدوية، استشر طبيبك قبل الدايت.</p>`;
  // الإبرة: حركة واحدة منسقة عند الفتح
  requestAnimationFrame(() => setTimeout(() => { const n = $("#needle"); if (n) n.style.transform = `rotate(${-sc.aC}deg)`; }, 120));
  $$("[data-add]", v).forEach((b) => (b.onclick = () => { location.hash = "#/food"; pendingMeal = b.dataset.add; }));
  $$("[data-del]", v).forEach((b) => (b.onclick = () => { const dd = day(); dd.food = dd.food.filter((f) => f.id !== b.dataset.del); save(); route(); }));
  $$("[data-gl]", v).forEach((b) => (b.onclick = () => { const i = +b.dataset.gl, dd = day(); dd.water = dd.water === i + 1 ? i : i + 1; save(); $$("[data-gl]", v).forEach((g, j) => g.classList.toggle("on", j < dd.water)); $("#wH").nextElementSibling.textContent = `${fmt((dd.water * S.settings.glass) / 1000, 2)} من ${fmt((P.glasses * S.settings.glass) / 1000, 2)} لتر`; if (dd.water === P.glasses) toast("كمّلت ماء اليوم 💧"); }));
  bindInstall(v);
  $("#logW").onclick = weightSheet;
  $("#wLink", v)?.addEventListener("click", watchSheet);
  $("#wOpen", v)?.addEventListener("click", watchSheet);
  $("#stepsOk") && ($("#stepsOk").onclick = () => { day().steps = clamp(+$("#steps").value || 0, 0, 100000); save(); route(); toast("تم حفظ الخطوات"); });
  $("#goTrain")?.addEventListener("click", () => startPlayer(sess));
  $("#logAct")?.addEventListener("click", actSheet);
  bindFast(v);
}
let pendingMeal = null;
function mac(n, v, goal, col) { return `<div class="mac"><div class="t"><span>${n}</span><span class="num">${fmt(goal)}غ</span></div><div class="v num">${fmt(v)}<span class="muted small">غ</span></div><div class="bar"><i style="width:${clamp((v / goal) * 100, 0, 100)}%;background:${col}"></i></div></div>`; }
function greet() { const h = new Date().getHours(); return h < 5 ? "سهرانين" : h < 12 ? "صباح الخير" : h < 17 ? "يومك سعيد" : "مساء الخير"; }
function sessMin(s) { const pr = program(); let sec = 0; for (const [e, sets, val] of s.ex) sec += sets * ((EX[e].type === "time" ? val : val * 3) + pr.rest); return Math.round(sec / 60); }

// صيام متقطع
function fastHTML() {
  const H = S.settings.fastH, st = S.fastStart;
  const el = st ? (Date.now() - st) / 36e5 : 0, k = clamp(el / H, 0, 1), C = 2 * Math.PI * 38;
  return `<section class="card" aria-labelledby="fH"><div class="card-h"><h2 id="fH">الصيام المتقطع ${H}:${24 - H}</h2></div>
    <div class="row"><svg class="fast-ring" viewBox="0 0 92 92"><circle class="bg" cx="46" cy="46" r="38"/><circle class="fg" cx="46" cy="46" r="38" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - k)}" transform="rotate(-90 46 46)"/><text x="46" y="52" text-anchor="middle" style="font:900 18px Thmanyah;fill:var(--ink)">${st ? fmt(el, 1) : "—"}</text></svg>
    <div class="grow">${st ? `<b>${el >= H ? "كمّلت الصيام! تقدر تاكل" : `باقي ${fmt(H - el, 1)} ساعة`}</b><div class="muted small">بديت ${new Date(st).toLocaleTimeString("ar-OM-u-nu-latn", { hour: "numeric", minute: "2-digit" })}</div>` : `<b>ابدأ الصيام بعد آخر وجبة</b><div class="muted small">الماء والقهوة بدون سكر مسموحة</div>`}
    <button class="btn ${st ? "line" : "ghost"}" id="fastBtn" style="margin-top:8px">${st ? "أنهيت الصيام" : "ابدأ الآن"}</button></div></div></section>`;
}
function bindFast(v) { const b = $("#fastBtn", v); if (b) b.onclick = () => { S.fastStart = S.fastStart ? null : Date.now(); save(); route(); }; }

// ===== تسجيل الوزن =====
function weightSheet() {
  const last = curW();
  sheet(`<h3>وزن اليوم</h3><p class="muted">أفضل وقت: الصبح بعد الحمام وقبل الأكل، بنفس الميزان.</p>
    <div class="stepper"><button data-s="-0.1" aria-label="أنقص">−</button><div><input id="wv" class="in num" style="text-align:center;font-size:32px;font-weight:900;width:150px" type="number" step="0.1" inputmode="decimal" value="${fmt(last, 1)}" aria-label="الوزن بالكيلو"></div><button data-s="0.1" aria-label="زد">+</button></div>
    <div class="field" style="margin-bottom:14px"><label for="wst">محيط الخصر (اختياري، سم)</label><input id="wst" class="in num" type="number" inputmode="decimal" placeholder="مثلاً 96"></div>
    <button class="btn wide" id="wsave">حفظ</button>`, (sh, close) => {
    $$("[data-s]", sh).forEach((b) => (b.onclick = () => { const i = $("#wv", sh); i.value = (Math.round(((+i.value || last) + +b.dataset.s) * 10) / 10).toFixed(1); }));
    $("#wsave", sh).onclick = () => {
      const kg = Math.round(+$("#wv", sh).value * 10) / 10;
      if (!(kg > 30 && kg < 350)) return toast("اكتب وزن صحيح");
      const k = dkey(); S.weights = S.weights.filter((w) => w.d !== k); S.weights.push({ d: k, kg }); S.weights.sort((a, b) => (a.d < b.d ? -1 : 1));
      const ws = +$("#wst", sh).value; if (ws > 40 && ws < 250) { S.waist = S.waist.filter((w) => w.d !== k); S.waist.push({ d: k, cm: ws }); }
      save(); close(); route();
      const diff = S.weights.length > 1 ? kg - S.weights[S.weights.length - 2].kg : 0;
      toast(diff < 0 ? `ممتاز! نزلت ${fmt(-diff, 1)} كغ من آخر وزن` : "تم الحفظ. الأهم هو اتجاه الأسبوع مو رقم اليوم");
    };
  });
}

// ===== الأكل =====
let foodCat = "all", foodQ = "", aiImgs = [], aiRes = null, aiMeal = null;
function defaultMeal() { const h = new Date().getHours(); return h < 11 ? "bf" : h < 16 ? "lu" : h < 21 ? "di" : "sn"; }
function vFood(v) {
  aiMeal = pendingMeal || aiMeal || defaultMeal(); pendingMeal = null;
  const P = plan(), t = totals(day()), left = P.kcal + Math.round(t.ex * 0.5) - t.k;
  v.innerHTML = `
    <div><h1 class="h1">وش أكلت؟</h1><p class="sub">باقي لك <b class="num">${fmt(Math.max(0, left))}</b> سعرة و<b class="num">${fmt(Math.max(0, P.protein - t.p))}</b>غ بروتين اليوم</p></div>
    <div class="seg" role="tablist" aria-label="الوجبة">${MEALS.map(([k, n]) => `<button role="tab" data-meal="${k}" class="${k === aiMeal ? "on" : ""}" aria-selected="${k === aiMeal}">${n}</button>`).join("")}</div>
    <div class="grid2"><div class="col">
    <section class="ai-box" aria-labelledby="aiH">
      <svg class="orn" viewBox="0 0 100 100" aria-hidden="true"><path d="M10 70a40 40 0 0 1 80 0" fill="none" stroke="#fff" stroke-width="8"/><path d="M50 70l22-30" stroke="#fff" stroke-width="8" stroke-linecap="round"/></svg>
      <h2 id="aiH">اكتبها أو صوّرها</h2>
      <p>الذكاء الاصطناعي يعرف الأكل الخليجي والعُماني ويحسب السعرات والبروتين لكل صنف.</p>
      <textarea class="in" id="aiText" placeholder="مثلاً: صحن مكبوس دجاج، كوب كرك و3 تمرات" aria-label="وصف الأكل"></textarea>
      <div class="thumbs" id="aiThumbs">${aiImgs.map((i, n) => `<img src="${i.url}" alt="صورة ${n + 1}">`).join("")}</div>
      <div class="row" style="margin-top:10px">
        <label class="btn ghost" style="flex:0 0 auto">${I.cam}<span>صورة</span><input type="file" id="aiFile" accept="image/*" capture="environment" hidden></label>
        <button class="btn warm grow" id="aiGo">${I.spark} احسب السعرات</button>
      </div>
      <button class="btn ghost wide" id="bcGo" style="margin-top:10px">${I.barcode} امسح باركود منتج</button>
      <div id="aiOut">${aiRes ? aiResHTML() : ""}</div>
    </section>
    <section class="card" aria-labelledby="sgH">
      <img class="photo-banner" src="img/food.jpg" alt="" loading="lazy" style="margin:-4px 0 14px" onerror="this.remove()">
      <div class="between"><div><h2 id="sgH">محتار وش تاكل؟</h2><div class="muted small">اقتراح وجبة تناسب الباقي من سعراتك</div></div><button class="btn ghost" id="sgGo">${I.spark} اقترح</button></div>
      <div id="sgOut"></div>
    </section>
    </div><div class="col">
    <section class="card" aria-labelledby="dbH">
      <div class="card-h"><h2 id="dbH">قائمة الأكل</h2><button class="link" id="custom">+ صنف خاص</button></div>
      <input class="in" id="fq" type="search" placeholder="ابحث: شاورما، تمر، دجاج…" value="${esc(foodQ)}" aria-label="ابحث في الأكل">
      <div class="chips" style="margin-top:10px">${FOOD_CATS.map(([k, n]) => `<button class="chip ${k === foodCat ? "on" : ""}" data-cat="${k}">${n}</button>`).join("")}</div>
      <div class="flist" id="flist"></div>
    </section></div></div>`;
  $$("[data-meal]", v).forEach((b) => (b.onclick = () => { aiMeal = b.dataset.meal; $$("[data-meal]", v).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); }); const add = $("#aiAdd"); if (add) add.textContent = `أضف إلى ${mealName(aiMeal)}`; }));
  $("#aiFile").onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { const im = await shrink(f); aiImgs = [im].concat(aiImgs).slice(0, 2); $("#aiThumbs").innerHTML = aiImgs.map((i, n) => `<img src="${i.url}" alt="صورة ${n + 1}">`).join(""); toast("الصورة جاهزة، اضغط «احسب السعرات»"); } catch (er) { toast("ما قدرنا نقرأ الصورة"); }
    e.target.value = "";
  };
  $("#aiGo").onclick = runMealAI;
  $("#bcGo").onclick = openScanner;
  $("#sgGo").onclick = runSuggest;
  bindAiRes();
  const fq = $("#fq");
  fq.oninput = () => { foodQ = fq.value; listFoods(); };
  $$("[data-cat]", v).forEach((b) => (b.onclick = () => { foodCat = b.dataset.cat; $$("[data-cat]", v).forEach((x) => x.classList.toggle("on", x === b)); listFoods(); }));
  $("#custom").onclick = customSheet;
  listFoods();
}
const mealName = (k) => MEALS.find((m) => m[0] === k)[1];
const norm = (s) => String(s).replace(/[ًٌٍَُِّْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").toLowerCase();
function allFoods() { return S.custom.map((c) => [c.id, c.n, c.por, c.k, c.p, c.c, c.f, "mine"]).concat(FOODS); }
const CATCOL = { gulf: "var(--saffron)", bf: "#d9b24a", prot: "var(--pom)", carb: "#b98a54", veg: "var(--moss)", fruit: "#e07a5f", drink: "var(--sky)", fast: "#8a5a44", snack: "var(--violet)", sweet: "#d96c9b", mine: "var(--ink)" };
function listFoods() {
  const q = norm(foodQ.trim());
  let L = allFoods();
  if (q) L = L.filter((f) => norm(f[1]).includes(q));
  else if (foodCat !== "all") L = L.filter((f) => f[7] === foodCat);
  else { const rec = S.recent.map((id) => L.find((f) => f[0] === id)).filter(Boolean); const rs = new Set(S.recent); L = rec.concat(L.filter((f) => !rs.has(f[0]))); }
  const el = $("#flist");
  el.innerHTML = L.length ? L.slice(0, 80).map((f) => `<button class="frow" data-f="${f[0]}"><i class="fdot" style="background:${CATCOL[f[7]] || "var(--ink3)"}"></i><div><div class="n">${esc(f[1])}</div><div class="p num">${esc(f[2])} · بروتين ${fmt(f[4], 1)}غ</div></div><div class="k num">${fmt(f[3])} <small>سعرة</small></div></button>`).join("")
    : `<p class="muted" style="text-align:center;margin:18px 0">ما لقينا «${esc(foodQ)}». اكتبها في مربع الذكاء الاصطناعي فوق، أو أضفها كصنف خاص.</p>`;
  $$("[data-f]", el).forEach((b) => (b.onclick = () => { const f = allFoods().find((x) => x[0] === b.dataset.f); if (f) foodSheet({ id: f[0], n: f[1], por: f[2], k: f[3], p: f[4], c: f[5], f: f[6] }); }));
}
function addFood(it, q, meal) {
  day().food.push({ id: uid(), n: it.n, por: it.por, k: +it.k, p: +it.p, c: +it.c, f: +it.f, q, m: meal });
  if (it.id) { S.recent = [it.id].concat(S.recent.filter((x) => x !== it.id)).slice(0, 8); }
  save();
}
function foodSheet(it) {
  let q = 1;
  const upd = (sh) => { $(".stepper .v", sh).textContent = fmt(q, 1); $(".mtable", sh).innerHTML = [["سعرات", it.k], ["بروتين", it.p], ["كارب", it.c], ["دهون", it.f]].map(([n, x], i) => `<div><b class="num">${fmt(x * q, i ? 1 : 0)}</b><span>${n}${i ? " غ" : ""}</span></div>`).join(""); };
  sheet(`<h3>${esc(it.n)}</h3><p class="muted">الحصة: ${esc(it.por)}</p>
    <div class="stepper"><button data-q="-0.5" aria-label="أقل">−</button><div class="v num">1</div><button data-q="0.5" aria-label="أكثر">+</button></div>
    <div class="mtable"></div>
    <div class="seg" style="margin-bottom:14px">${MEALS.map(([k, n]) => `<button data-m="${k}" class="${k === aiMeal ? "on" : ""}">${n}</button>`).join("")}</div>
    <button class="btn wide" id="fadd">أضف</button>`, (sh, close) => {
    let m = aiMeal; upd(sh);
    $$("[data-q]", sh).forEach((b) => (b.onclick = () => { q = clamp(q + +b.dataset.q, 0.5, 10); upd(sh); }));
    $$("[data-m]", sh).forEach((b) => (b.onclick = () => { m = b.dataset.m; $$("[data-m]", sh).forEach((x) => x.classList.toggle("on", x === b)); }));
    $("#fadd", sh).onclick = () => { addFood(it, q, m); close(); toast(`انضاف ${it.n} إلى ${mealName(m)}`); };
  });
}
function customSheet(code) {
  sheet(`<h3>صنف خاص</h3><p class="muted">اكتب القيم من ملصق المنتج لحصة واحدة.</p>
    <div style="display:flex;flex-direction:column;gap:10px">
    <div class="field"><label for="cn">الاسم</label><input class="in" id="cn" autofocus></div>
    <div class="field"><label for="cp">الحصة</label><input class="in" id="cp" placeholder="مثلاً: علبة 200 غ"></div>
    <div class="row">${[["ck", "سعرات"], ["cpp", "بروتين غ"], ["cc", "كارب غ"], ["cf", "دهون غ"]].map(([i, n]) => `<div class="field grow"><label for="${i}">${n}</label><input class="in num" id="${i}" type="number" inputmode="decimal" min="0"></div>`).join("")}</div>
    <button class="btn wide" id="csave">حفظ وأضف</button></div>`, (sh, close) => {
    $("#csave", sh).onclick = () => {
      const n = $("#cn", sh).value.trim(), k = +$("#ck", sh).value;
      if (!n || !(k >= 0)) return toast("اكتب الاسم والسعرات");
      const c = { id: "u" + uid(), n, por: $("#cp", sh).value.trim() || "حصة", k, p: +$("#cpp", sh).value || 0, c: +$("#cc", sh).value || 0, f: +$("#cf", sh).value || 0 };
      S.custom.unshift(c); addFood(c, 1, aiMeal); close(); route(); toast("انحفظ الصنف وانضاف");
      if (typeof code === "string" && /^\d{6,14}$/.test(code)) {
        // نحفظه بالباركود لكل الأجهزة. القيم المكتوبة لحصة واحدة؛ إذا الحصة فيها غرامات نحوّلها لكل 100
        const g = +((c.por.match(/(\d+(?:\.\d+)?)\s*(?:غ|g|مل|ml)/i) || [])[1] || 0), x = g ? 100 / g : 1;
        const pr = { code, name: c.n, brand: "", qty: "", serving: g || null, servingText: c.por, liquid: /مل|ml/i.test(c.por), k: c.k * x, p: c.p * x, c: c.c * x, f: c.f * x, sugar: null, fiber: null, satfat: null, sodium: null, src: "user" };
        if (g) { S.barcodes ||= {}; S.barcodes[code] = pr; save(); shareProduct(pr, "user"); }
      }
    };
  });
}
async function runMealAI() {
  const text = $("#aiText").value.trim();
  if (!text && !aiImgs.length) return toast("اكتب وش أكلت أو صوّر الصحن");
  const b = $("#aiGo"); b.disabled = true; b.innerHTML = `<span class="spin"></span> نحسب…`;
  try {
    const r = await callAI({ op: "meal", text, images: aiImgs.map(({ mime, data }) => ({ mime, data })) });
    aiRes = { items: r.items.map((x) => ({ ...x, on: true, q: 1 })), note: r.note_ar };
    if (!aiRes.items.length) toast("ما عرفنا أكل في الوصف أو الصورة");
    $("#aiOut").innerHTML = aiResHTML(); bindAiRes();
  } catch (e) { toast(aiErr(e)); }
  b.disabled = false; b.innerHTML = `${I.spark} احسب السعرات`;
}
function aiResHTML() {
  if (!aiRes || !aiRes.items.length) return "";
  const tot = aiRes.items.filter((x) => x.on).reduce((a, x) => a + x.kcal * x.q, 0);
  return `<div class="ai-res">${aiRes.items.map((x, i) => `<div class="ai-item"><input type="checkbox" data-ai="${i}" ${x.on ? "checked" : ""} aria-label="${esc(x.name_ar)}">
    <div class="grow"><div class="n">${esc(x.name_ar)}</div><div class="p">${esc(x.portion_ar)}</div><div class="p num">بروتين ${fmt(x.p * x.q)}غ، كارب ${fmt(x.c * x.q)}غ، دهون ${fmt(x.f * x.q)}غ</div>
    <div class="qty" style="margin-top:4px"><button data-aq="${i}" data-d="-0.5" aria-label="أقل">−</button><span class="num">×${fmt(x.q, 1)}</span><button data-aq="${i}" data-d="0.5" aria-label="أكثر">+</button></div></div>
    <div class="k num">${fmt(x.kcal * x.q)}<small>سعرة</small></div></div>`).join("")}
    ${aiRes.note ? `<div class="ai-note">${esc(aiRes.note)}</div>` : ""}
    <div class="row" style="margin-top:12px"><button class="btn warm grow" id="aiAdd">أضف إلى ${mealName(aiMeal)}</button><span class="num" style="font-weight:900">${fmt(tot)} سعرة</span></div></div>`;
}
function bindAiRes() {
  const o = $("#aiOut"); if (!o) return;
  $$("[data-ai]", o).forEach((c) => (c.onchange = () => { aiRes.items[+c.dataset.ai].on = c.checked; o.innerHTML = aiResHTML(); bindAiRes(); }));
  $$("[data-aq]", o).forEach((b) => (b.onclick = () => { const x = aiRes.items[+b.dataset.aq]; x.q = clamp(x.q + +b.dataset.d, 0.5, 6); o.innerHTML = aiResHTML(); bindAiRes(); }));
  const add = $("#aiAdd", o);
  if (add) add.onclick = () => {
    const sel = aiRes.items.filter((x) => x.on); if (!sel.length) return toast("اختر صنف واحد على الأقل");
    for (const x of sel) addFood({ n: x.name_ar, por: x.portion_ar, k: x.kcal, p: x.p, c: x.c, f: x.f }, x.q, aiMeal);
    toast(`انضاف ${sel.length} ${sel.length > 2 ? "أصناف" : "صنف"} إلى ${mealName(aiMeal)}`);
    aiRes = null; aiImgs = []; location.hash = "#/today";
  };
}
async function runSuggest() {
  const P = plan(), d = day(), t = totals(d);
  const b = $("#sgGo"); b.disabled = true; b.innerHTML = `<span class="spin"></span>`;
  try {
    const r = await callAI({ op: "suggest", kcal: Math.max(250, P.kcal + Math.round(t.ex * 0.5) - t.k), p: Math.max(15, P.protein - t.p), meal: mealName(aiMeal), dislikes: S.profile.dislikes || "", eaten: d.food.map((f) => f.n) });
    $("#sgOut").innerHTML = `<div style="margin-top:14px;border-top:1px solid var(--line);padding-top:12px"><div class="between"><b style="font-size:18px">${esc(r.title_ar)}</b><b class="num">${fmt(r.total.kcal)} سعرة</b></div>
      <p class="muted small" style="margin:4px 0 8px">${esc(r.why_ar)}</p>
      ${r.items.map((x) => `<div class="item"><span class="n">${esc(x.name_ar)} <span class="muted">· ${esc(x.portion_ar)}</span></span><span class="k num">${fmt(x.kcal)}</span></div>`).join("")}
      ${r.steps_ar.length ? `<ol class="small muted" style="padding-inline-start:18px;margin:8px 0">${r.steps_ar.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}
      <button class="btn ghost wide" id="sgAdd">أكلتها — أضف إلى ${mealName(aiMeal)}</button></div>`;
    $("#sgAdd").onclick = () => { for (const x of r.items) addFood({ n: x.name_ar, por: x.portion_ar, k: x.kcal, p: x.p, c: x.c, f: x.f }, 1, aiMeal); toast("انضافت الوجبة"); location.hash = "#/today"; };
  } catch (e) { toast(aiErr(e)); }
  b.disabled = false; b.innerHTML = `${I.spark} اقترح`;
}

// ===== ماسح الباركود (BarcodeDetector الأصلي أو ZXing المحفوظ داخل الموقع) + Open Food Facts =====
let bcDetector = null;
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.append(s); }); }
async function getDetector() {
  if (bcDetector) return bcDetector;
  const F = ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "itf", "qr_code"];
  try { if ("BarcodeDetector" in window) { const sup = await BarcodeDetector.getSupportedFormats(); if (sup.includes("ean_13")) return (bcDetector = new BarcodeDetector({ formats: F.filter((f) => sup.includes(f)) })); } } catch (e) {}
  if (!window.BarcodeDetectionAPI) await loadScript("vendor/barcode-ponyfill.js");
  const A = window.BarcodeDetectionAPI;
  A.setZXingModuleOverrides({ locateFile: (path, prefix) => (path.endsWith(".wasm") ? new URL("vendor/zxing_reader.wasm", location.href).href : prefix + path) });
  return (bcDetector = new A.BarcodeDetector({ formats: F }));
}
const beepOk = () => { beep(1320, 90, 0.2); setTimeout(() => beep(1760, 120, 0.2), 110); try { navigator.vibrate?.(60); } catch (e) {} };
async function openScanner() {
  const L = document.createElement("div"); L.className = "scanner"; L.setAttribute("role", "dialog"); L.setAttribute("aria-label", "ماسح الباركود");
  L.innerHTML = `<video playsinline muted autoplay></video>
    <div class="sc-top"><button class="iconbtn" id="scX" aria-label="إغلاق">${I.x}</button><span>امسح الباركود</span><button class="iconbtn hide" id="scT" aria-label="الفلاش">${I.torch}</button></div>
    <svg class="sc-dim" aria-hidden="true"><path fill="rgba(0,0,0,.5)" fill-rule="evenodd"/></svg>
    <div class="sc-frame"><i></i></div>
    <p class="sc-msg" id="scMsg">وجّه الكاميرا على الباركود وقرّبها شوي</p>
    <div class="sc-bot"><label class="btn ghost">${I.cam} صوّر الباركود<input type="file" id="scF" accept="image/*" capture="environment" hidden></label><button class="btn ghost" id="scN">اكتب الرقم</button></div>`;
  document.body.append(L); document.body.style.overflow = "hidden";
  const dim = () => { const W = innerWidth, H = innerHeight, r = $(".sc-frame", L).getBoundingClientRect(), k = 22;
    $(".sc-dim", L).setAttribute("viewBox", `0 0 ${W} ${H}`);
    $(".sc-dim path", L).setAttribute("d", `M0 0H${W}V${H}H0Z M${r.left + k} ${r.top}H${r.right - k}Q${r.right} ${r.top} ${r.right} ${r.top + k}V${r.bottom - k}Q${r.right} ${r.bottom} ${r.right - k} ${r.bottom}H${r.left + k}Q${r.left} ${r.bottom} ${r.left} ${r.bottom - k}V${r.top + k}Q${r.left} ${r.top} ${r.left + k} ${r.top}Z`); };
  dim(); addEventListener("resize", dim);
  const video = $("video", L); let stream = null, alive = true, track = null, torch = false;
  const close = () => { alive = false; removeEventListener("resize", dim); stream?.getTracks().forEach((t) => t.stop()); L.remove(); document.body.style.overflow = ""; removeEventListener("hashchange", close); };
  addEventListener("hashchange", close);
  const found = (code) => { if (!alive) return; beepOk(); close(); lookupBarcode(code); };
  $("#scX", L).onclick = close;
  $("#scN", L).onclick = () => { close(); manualBarcode(); };
  $("#scF", L).onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    $("#scMsg", L).textContent = "نقرأ الصورة…";
    try { const det = await getDetector(); const bmp = await createImageBitmap(f); const r = await det.detect(bmp); if (r[0]) return found(r[0].rawValue); } catch (er) {}
    $("#scMsg", L).textContent = "ما قدرنا نقرأ الباركود من الصورة. قرّب أكثر وخل الإضاءة واضحة";
  };
  try {
    const det = getDetector(); // نبدأ تحميل القارئ مع الكاميرا بنفس الوقت
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    if (!alive) return stream.getTracks().forEach((t) => t.stop());
    video.srcObject = stream; await video.play().catch(() => {});
    track = stream.getVideoTracks()[0];
    try { if (track.getCapabilities?.().torch) { const tb = $("#scT", L); tb.classList.remove("hide"); tb.onclick = () => { torch = !torch; track.applyConstraints({ advanced: [{ torch }] }).catch(() => {}); tb.classList.toggle("on", torch); }; } } catch (e) {}
    const D = await det;
    const cv = document.createElement("canvas"), cx = cv.getContext("2d", { willReadFrequently: true });
    let misses = 0;
    const loop = async () => {
      if (!alive) return;
      if (video.readyState >= 2 && video.videoWidth) {
        // نقص منطقة الإطار في النص فقط: أسرع وأدق
        const vw = video.videoWidth, vh = video.videoHeight, w = Math.round(vw * 0.86), h = Math.round(Math.min(vh * 0.5, w * 0.62));
        cv.width = w; cv.height = h; cx.drawImage(video, (vw - w) / 2, (vh - h) / 2, w, h, 0, 0, w, h);
        try { const r = await D.detect(cv); const hit = r.find((x) => /^\d{8,14}$/.test(x.rawValue)) || r[0]; if (hit) return found(hit.rawValue); } catch (e) {}
        if (++misses === 40) $("#scMsg", L).textContent = "ما زال يدوّر… جرّب تبعد الجوال شوي أو شغّل الفلاش";
      }
      setTimeout(loop, 120);
    };
    loop();
  } catch (e) {
    $("#scMsg", L).innerHTML = "ما قدرنا نفتح الكاميرا. اسمح للموقع باستخدام الكاميرا من إعدادات المتصفح، أو استخدم «صوّر الباركود» تحت.";
  }
}
function manualBarcode() {
  sheet(`<h3>اكتب رقم الباركود</h3><p class="muted">الأرقام اللي تحت الخطوط (عادة 13 رقم).</p>
    <input class="in num" id="bcIn" inputmode="numeric" pattern="[0-9]*" autofocus placeholder="مثلاً 6281007031347" style="direction:ltr;text-align:center;font-size:22px;letter-spacing:2px">
    <button class="btn wide" id="bcOk" style="margin-top:12px">ابحث</button>`, (sh, close) => {
    $("#bcOk", sh).onclick = () => { const c = $("#bcIn", sh).value.replace(/\D/g, ""); if (c.length < 6) return toast("اكتب الرقم كامل"); close(); lookupBarcode(c); };
  });
}
const OFF_FIELDS = "code,product_name,product_name_ar,product_name_en,generic_name_ar,brands,quantity,serving_size,serving_quantity,nutriments,image_front_small_url,image_front_url,nutriscore_grade,nova_group,categories_tags";
function fromOFF(p, code) {
  const n = p.nutriments || {};
  const g = (k) => { const v = n[k + "_100g"]; return v == null || v === "" ? null : +v; };
  let kcal = g("energy-kcal"); if (kcal == null && g("energy") != null) kcal = g("energy") / 4.184;
  if (kcal == null) return null;
  const liquid = /\bml\b|مل|لتر|\bl\b/i.test(p.quantity || "") || (p.categories_tags || []).some((c) => /beverage|drink|milk/.test(c));
  return { code, name: p.product_name_ar || p.generic_name_ar || p.product_name || p.product_name_en || "منتج بدون اسم", brand: (p.brands || "").split(",")[0].trim(), qty: p.quantity || "",
    serving: +p.serving_quantity || null, servingText: p.serving_size || "", img: p.image_front_small_url || p.image_front_url || "",
    k: kcal, p: g("proteins") || 0, c: g("carbohydrates") || 0, f: g("fat") || 0, sugar: g("sugars"), fiber: g("fiber"), satfat: g("saturated-fat"), sodium: g("sodium") != null ? g("sodium") * 1000 : g("salt") != null ? g("salt") * 400 : null,
    nutri: p.nutriscore_grade && /^[a-e]$/.test(p.nutriscore_grade) ? p.nutriscore_grade : "", nova: p.nova_group || null, liquid, src: "off" };
}
const fromShared = (x, code) => ({ code, name: String(x.name).replace(/[«»"]/g, "").trim(), brand: x.brand || "", qty: x.qty || "", serving: x.serving ? +x.serving : null, servingText: x.serving_text || "", img: "",
  k: x.n.k, p: x.n.p || 0, c: x.n.c || 0, f: x.n.f || 0, sugar: x.n.sugar, fiber: x.n.fiber, satfat: x.n.satfat, sodium: x.n.sodium, liquid: !!x.liquid, src: x.source === "web" ? "web" : "shared", estimate: x.source === "web" && x.estimate !== false });
function shareProduct(pr, source) {
  callAI({ op: "product_put", code: pr.code, product: { name: pr.name, brand: pr.brand, qty: pr.qty, serving: pr.serving, serving_text: pr.servingText, liquid: pr.liquid, source,
    n: { k: pr.k, p: pr.p, c: pr.c, f: pr.f, sugar: pr.sugar, fiber: pr.fiber, satfat: pr.satfat, sodium: pr.sodium } } }).catch(() => {});
}
async function lookupBarcode(code) {
  S.barcodes ||= {};
  if (S.barcodes[code] && !S.barcodes[code].estimate) return productSheet(S.barcodes[code]);
  const close = sheet(`<div style="text-align:center;padding:24px 0"><span class="spin" style="width:34px;height:34px;display:inline-block;color:var(--moss)"></span><p class="muted" id="lkMsg">ندوّر على المنتج <span class="num" style="direction:ltr;display:inline-block">${esc(code)}</span>…</p></div>`);
  const msg = (t) => { const m = $("#lkMsg"); if (m) m.textContent = t; };
  let prod = null;
  // 1) قاعدة قِوام المشتركة (منتجات عُمان والخليج اللي سجّلها المستخدمين)
  try { const r = await callAI({ op: "product_get", code }); if (r.product?.n?.k != null) prod = fromShared(r.product, code); } catch (e) {}
  // 2) Open Food Facts
  if (!prod || prod.estimate) try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${OFF_FIELDS}`, { signal: AbortSignal.timeout?.(10000) });
    const j = await r.json();
    if (j.status === 1 && j.product) { const o = fromOFF(j.product, code); if (o) {
      const ar = /[\u0600-\u06FF]/;
      if (prod && !ar.test(o.name) && ar.test(prod.name)) { o.name = prod.name; o.brand ||= prod.brand; o.qty ||= prod.qty; } // الاسم العربي من قاعدتنا والقيم الحقيقية من OFF
      if (!ar.test(o.name)) callAI({ op: "product_get", code }).catch(() => {});
      prod = o;
    } }
  } catch (e) {}
  // 3) البحث في مواقع الباركود والمتاجر الخليجية بالذكاء الاصطناعي
  if (!prod) {
    msg("ما لقيناه في القواعد، ندوّر في مواقع الباركود والمتاجر الخليجية…");
    try { const r = await callAI({ op: "barcode_web", code }); if (r.found && r.product) prod = { ...fromShared({ ...r.product, source: "web" }, code), estimate: r.product.estimate, url: r.product.url }; } catch (e) {}
  }
  close();
  setTimeout(() => (prod ? (S.barcodes[code] = prod, save(), productSheet(prod)) : notFoundSheet(code)), 330);
}
function notFoundSheet(code) {
  sheet(`<h3>ما لقينا هذا المنتج</h3><p class="muted">الباركود <span class="num" style="direction:ltr;display:inline-block">${esc(code)}</span> مو موجود في قاعدة المنتجات. صوّر جدول القيم الغذائية على العلبة والذكاء الاصطناعي يقراه، ونحفظه لك عشان المرة الجاية يطلع على طول.</p>
    <label class="btn warm wide" style="margin-top:6px">${I.cam} صوّر ملصق القيم الغذائية<input type="file" id="lbF" accept="image/*" capture="environment" hidden></label>
    <button class="btn line wide" id="lbM" style="margin-top:10px">أكتب القيم بنفسي</button>`, (sh, close) => {
    $("#lbM", sh).onclick = () => { close(); setTimeout(() => customSheet(code), 330); };
    $("#lbF", sh).onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      const lb = $("label.btn", sh); lb.innerHTML = `<span class="spin"></span> نقرأ الملصق…`;
      try {
        const im = await shrink(f, 1400);
        const r = await callAI({ op: "label", images: [{ mime: im.mime, data: im.data }] });
        if (!r.ok || !r.kcal) throw new Error("nolabel");
        const per = r.basis === "serving" && r.serving_g ? 100 / r.serving_g : 1;
        const prod = { code, name: r.name_ar || "منتج", brand: r.brand, qty: "", serving: r.serving_g || null, servingText: r.serving_text, img: im.url.length < 200000 ? im.url : "",
          k: r.kcal * per, p: r.p * per, c: r.c * per, f: r.f * per, sugar: r.sugar * per, fiber: r.fiber * per, satfat: r.satfat * per, sodium: r.sodium_mg * per, liquid: r.liquid, src: "label" };
        S.barcodes ||= {}; S.barcodes[code] = prod; save(); shareProduct(prod, "label"); close(); setTimeout(() => productSheet(prod), 330);
      } catch (er) { lb.innerHTML = `${I.cam} صوّر ملصق القيم الغذائية<input type="file" id="lbF" accept="image/*" capture="environment" hidden>`; toast(er.message === "nolabel" ? "ما قدرنا نقرأ الملصق. صوّره قريب وواضح" : aiErr(er)); close(); setTimeout(() => notFoundSheet(code), 330); }
    };
  });
}
function productSheet(pr) {
  const u = pr.liquid ? "مل" : "غ";
  let grams = pr.serving || 100, mode = pr.serving ? "srv" : "g", srvN = 1;
  const amt = () => (mode === "srv" ? srvN * pr.serving : grams);
  const warn = [];
  if (pr.sugar != null && pr.sugar > (pr.liquid ? 6 : 15)) warn.push(`سكر عالي (${fmt(pr.sugar, 1)}غ لكل 100${u})`);
  if (pr.satfat != null && pr.satfat > 5) warn.push("دهون مشبعة عالية");
  if (pr.sodium != null && pr.sodium > 600) warn.push("ملح عالي");
  const good = pr.p >= 10 && pr.k < 200 ? "مصدر بروتين ممتاز للدايت" : "";
  const upd = (sh) => {
    const a = amt(), x = a / 100;
    $(".stepper .v", sh).innerHTML = mode === "srv" ? `${fmt(srvN, 1)}<div class="muted small" style="font-weight:500">حصة = ${fmt(a)}${u}</div>` : `${fmt(grams)}<div class="muted small" style="font-weight:500">${u}</div>`;
    $(".mtable", sh).innerHTML = [["سعرات", pr.k], ["بروتين", pr.p], ["كارب", pr.c], ["دهون", pr.f]].map(([n, v], i) => `<div><b class="num">${fmt(v * x, i ? 1 : 0)}</b><span>${n}${i ? " غ" : ""}</span></div>`).join("");
  };
  sheet(`<div class="prod-h">${pr.img ? `<img src="${esc(pr.img)}" alt="" onerror="this.remove()">` : `<span class="prod-ph">${I.barcode}</span>`}<div><h3>${esc(pr.name)}</h3><div class="muted small">${esc([pr.brand, pr.qty].filter(Boolean).join(" · "))}</div>
      <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap">${pr.nutri ? `<span class="ns ns-${pr.nutri}">Nutri-Score ${pr.nutri.toUpperCase()}</span>` : ""}${pr.src === "label" ? `<span class="chip" style="padding:3px 10px;font-size:12px">من الملصق</span>` : ""}${pr.src === "shared" ? `<span class="chip" style="padding:3px 10px;font-size:12px">من قاعدة قِوام</span>` : ""}${pr.src === "web" ? `<span class="chip" style="padding:3px 10px;font-size:12px">من الإنترنت</span>` : ""}</div></div></div>
    <table class="ntab"><tr><th></th><th>لكل 100${u}</th></tr>
      ${[["السعرات", pr.k, ""], ["البروتين", pr.p, "غ"], ["الكربوهيدرات", pr.c, "غ"], ["منها سكر", pr.sugar, "غ"], ["الألياف", pr.fiber, "غ"], ["الدهون", pr.f, "غ"], ["منها مشبعة", pr.satfat, "غ"], ["الصوديوم", pr.sodium, "ملغ"]].filter((r) => r[1] != null).map(([n, v, un]) => `<tr><td>${n}</td><td class="num">${fmt(v, v < 10 ? 1 : 0)} ${un}</td></tr>`).join("")}</table>
    ${pr.estimate ? `<div class="estnote">${I.spark.replace("<svg", '<svg style="width:16px;height:16px;vertical-align:-3px"')} عرفنا المنتج من الإنترنت، بس القيم الغذائية <b>تقديرية</b> لنوع المنتج. للدقة <label class="link" style="cursor:pointer">صوّر الملصق<input type="file" id="impF" accept="image/*" capture="environment" hidden></label> وبنحفظه للكل.</div>` : ""}
    ${warn.length || good ? `<div class="pwarn">${warn.map((w) => `<span>${esc(w)}</span>`).join("")}${good ? `<span class="good">${good}</span>` : ""}</div>` : ""}
    ${pr.serving ? `<div class="seg" style="margin-top:14px"><button data-md="srv" class="${mode === "srv" ? "on" : ""}">بالحصة (${fmt(pr.serving)}${u})</button><button data-md="g" class="${mode === "g" ? "on" : ""}">بال${pr.liquid ? "مل" : "غرام"}</button></div>` : ""}
    <div class="stepper"><button data-s="-1" aria-label="أقل">−</button><div class="v num"></div><button data-s="1" aria-label="أكثر">+</button></div>
    <div class="mtable"></div>
    <div class="seg" style="margin-bottom:14px">${MEALS.map(([k, n]) => `<button data-m="${k}" class="${k === aiMeal ? "on" : ""}">${n}</button>`).join("")}</div>
    <button class="btn wide" id="padd">أضف</button>
    <button class="link" id="pscan" style="display:block;margin:12px auto 0">${I.barcode.replace("<svg", '<svg style="width:16px;height:16px;vertical-align:-3px"')} امسح منتج ثاني</button>`, (sh, close) => {
    let m = aiMeal; upd(sh);
    $$("[data-md]", sh).forEach((b) => (b.onclick = () => { mode = b.dataset.md; $$("[data-md]", sh).forEach((x) => x.classList.toggle("on", x === b)); upd(sh); }));
    $$("[data-s]", sh).forEach((b) => (b.onclick = () => { const d = +b.dataset.s; if (mode === "srv") srvN = clamp(srvN + d * 0.5, 0.5, 20); else grams = clamp(grams + d * (grams >= 100 ? 25 : 10), 5, 3000); upd(sh); }));
    $$("[data-m]", sh).forEach((b) => (b.onclick = () => { m = b.dataset.m; $$("[data-m]", sh).forEach((x) => x.classList.toggle("on", x === b)); }));
    $("#padd", sh).onclick = () => {
      const a = amt();
      addFood({ id: "bc" + pr.code, n: pr.name + (pr.brand ? ` (${pr.brand})` : ""), por: `${fmt(a)}${u}`, k: pr.k * a / 100, p: pr.p * a / 100, c: pr.c * a / 100, f: pr.f * a / 100 }, 1, m);
      close(); toast(`انضاف ${pr.name} إلى ${mealName(m)}`); if (location.hash.includes("today")) route();
    };
    $("#pscan", sh).onclick = () => { close(); setTimeout(openScanner, 330); };
    $("#impF", sh)?.addEventListener("change", async (e) => {
      const f = e.target.files[0]; if (!f) return; toast("نقرأ الملصق…");
      try { const im = await shrink(f, 1400); const r = await callAI({ op: "label", images: [{ mime: im.mime, data: im.data }] }); if (!r.ok || !r.kcal) throw new Error("nolabel");
        const per = r.basis === "serving" && r.serving_g ? 100 / r.serving_g : 1;
        const np = { ...pr, k: r.kcal * per, p: r.p * per, c: r.c * per, f: r.f * per, sugar: r.sugar * per, fiber: r.fiber * per, satfat: r.satfat * per, sodium: r.sodium_mg * per, serving: r.serving_g || pr.serving, servingText: r.serving_text || pr.servingText, src: "label", estimate: false };
        S.barcodes[pr.code] = np; save(); shareProduct(np, "label"); close(); setTimeout(() => productSheet(np), 330); toast("تحدّثت القيم من الملصق ✓");
      } catch (er) { toast(er.message === "nolabel" ? "ما قدرنا نقرأ الملصق. صوّره قريب وواضح" : aiErr(er)); } });
  });
}

// ===== التمارين =====
const ACTS = [["walk", "مشي", 4.3, I.walk], ["run", "جري", 9.8, I.run], ["bike", "دراجة", 7.5, I.bolt], ["swim", "سباحة", 7, I.drop], ["foot", "كرة قدم", 8, I.bolt], ["padel", "بادل", 7, I.bolt], ["gym", "حديد", 5, I.gym], ["rope", "نط حبل", 11, I.bolt]];
function vTrain(v) {
  const pr = program(), td = trainDays(), now = new Date(), start = addDays(now, -now.getDay());
  const sess = nextSession(), isTrain = td.includes(now.getDay());
  v.innerHTML = `
    <div><h1 class="h1">تمارينك</h1><p class="sub">${esc(pr.n)} · ${S.profile.dpw} أيام في الأسبوع · أنجزت <b class="num">${fmt(S.done)}</b> تمرين</p></div>
    <section class="card"><div class="week">${Array.from({ length: 7 }, (_, i) => { const d = addDays(start, i), k = dkey(d), did = peekDay(k).ex.some((e) => e.wk);
      return `<div class="day ${td.includes(i) ? "train" : ""} ${k === dkey() ? "today" : ""} ${did ? "did" : ""}"><b class="num">${d.getDate()}</b>${DAYS_S[i]}${td.includes(i) ? '<span class="dot"></span>' : ""}</div>`; }).join("")}</div>
      <p class="muted small" style="margin:10px 0 0">الأيام الملوّنة أيام تمرين. التمارين تمشي بالترتيب: إذا فوّتّ يوم، تكمل من نفس التمرين.</p></section>
    <div class="grid2"><div class="col">
    <section class="card" aria-labelledby="nxH">
      <div class="card-h"><h2 id="nxH">${isTrain ? "تمرين اليوم" : "التمرين الجاي"}: ${esc(sess.n)}</h2><span class="side num">≈ ${sessMin(sess)} د</span></div>
      <div class="exlist">${sess.ex.map(([e, sets, val]) => `<div class="exrow"><div class="fig" data-rig="${EX[e].rig}"></div><div><div class="nm">${EX[e].n}</div><div class="dt num">${sets} × ${EX[e].type === "time" ? (val >= 120 ? fmt(val / 60) + " دقيقة" : val + " ثانية") : val + " عدّة"} · ${EX[e].m}</div></div></div>`).join("")}</div>
      <button class="btn wide" style="margin-top:14px;min-height:56px" id="go">${I.play} ابدأ مع المدرّب الصوتي</button>
    </section></div><div class="col">
    <section class="card" aria-labelledby="actH">
      <div class="card-h"><h2 id="actH">سجّل نشاط ثاني</h2></div>
      <p class="muted small" style="margin-top:-6px">مشي، بادل، كرة… نحسب الحرق حسب وزنك ونضيف نصه لميزانيتك.</p>
      <button class="btn ghost wide" id="act">+ نشاط</button>
      ${(S.watch?.workouts || []).filter((w) => w.start.slice(0, 10) === dkey()).map((w) => `<div class="item" style="margin-top:8px"><span class="n">${I.watch.replace("<svg", '<svg style="width:15px;height:15px;vertical-align:-2px"')} ${esc(w.name)} <span class="muted num">· ${fmt(w.min)} د${w.hr ? ` · نبض ${w.hr}` : ""}</span></span><span class="k num">${fmt(w.kcal)} سعرة</span></div>`).join("")}
      ${day().ex.length ? `<div class="items" style="margin:12px 0 0">${day().ex.map((e) => `<div class="item"><span class="n">${esc(e.n)} <span class="muted num">· ${fmt(e.min)} د</span></span><span class="k num">${fmt(e.kcal)} سعرة</span></div>`).join("")}</div>` : ""}
    </section>
    <section class="card" aria-labelledby="allH">
      <div class="card-h"><h2 id="allH">كل جلسات البرنامج</h2></div>
      ${pr.days.map((s, i) => `<div class="sess ${s === sess ? "next" : ""}"><div class="between"><b>${i + 1}. ${esc(s.n)}</b><button class="link" data-start="${i}">ابدأها</button></div><div class="muted small">${s.ex.map(([e]) => EX[e].n).join("، ")}</div></div>`).join("")}
      <button class="btn line wide" style="margin-top:14px" id="chg">غيّر البرنامج</button>
    </section></div></div>`;
  $("#go").onclick = () => startPlayer(sess);
  $("#act").onclick = actSheet;
  $("#chg").onclick = programSheet;
  $$("[data-start]", v).forEach((b) => (b.onclick = () => startPlayer(pr.days[+b.dataset.start])));
}
function actSheet() {
  let a = ACTS[0], min = 30;
  const kc = () => Math.round(a[2] * 3.5 * curW() / 200 * min);
  const upd = (sh) => { $(".stepper .v", sh).textContent = min; $("#akc", sh).textContent = fmt(kc()); };
  sheet(`<h3>سجّل نشاط</h3><div class="chips" style="flex-wrap:wrap">${ACTS.map((x, i) => `<button class="chip ${i ? "" : "on"}" data-a="${i}">${x[1]}</button>`).join("")}</div>
    <div class="stepper"><button data-d="-5" aria-label="أقل">−</button><div style="text-align:center"><div class="v num">30</div><div class="muted small">دقيقة</div></div><button data-d="5" aria-label="أكثر">+</button></div>
    <p style="text-align:center;margin:0 0 14px">حرق تقريبي <b class="num" id="akc"></b> سعرة</p><button class="btn wide" id="asave">حفظ</button>`, (sh, close) => {
    upd(sh);
    $$("[data-a]", sh).forEach((b) => (b.onclick = () => { a = ACTS[+b.dataset.a]; $$("[data-a]", sh).forEach((x) => x.classList.toggle("on", x === b)); upd(sh); }));
    $$("[data-d]", sh).forEach((b) => (b.onclick = () => { min = clamp(min + +b.dataset.d, 5, 300); upd(sh); }));
    $("#asave", sh).onclick = () => { day().ex.push({ n: a[1], min, kcal: kc() }); save(); close(); route(); toast(`عافية! ${fmt(kc())} سعرة`); };
  });
}
function programSheet() {
  const p = S.profile; let pl = p.place, lv = p.lvl, dp = p.dpw;
  const draw = (sh) => {
    $("#pp", sh).innerHTML = [["home", "البيت", I.home], ["gym", "النادي", I.gym]].map(([k, n, i]) => `<button class="opt ${pl === k ? "on" : ""}" data-pl="${k}"><span class="ic">${i}</span><span class="t">${n}</span></button>`).join("");
    $("#pl", sh).innerHTML = [[1, "مبتدئ"], [2, "متوسط"]].map(([k, n]) => `<button class="${lv === k ? "on" : ""}" data-lv="${k}">${n}</button>`).join("");
    $("#pd", sh).innerHTML = [2, 3, 4, 5].map((k) => `<button class="${dp === k ? "on" : ""}" data-dp="${k}">${k} أيام</button>`).join("");
    $$("[data-pl]", sh).forEach((b) => (b.onclick = () => { pl = b.dataset.pl; draw(sh); }));
    $$("[data-lv]", sh).forEach((b) => (b.onclick = () => { lv = +b.dataset.lv; draw(sh); }));
    $$("[data-dp]", sh).forEach((b) => (b.onclick = () => { dp = +b.dataset.dp; draw(sh); }));
  };
  sheet(`<h3>البرنامج</h3><div class="opts2" id="pp" style="margin:12px 0"></div><div class="seg" id="pl" style="margin-bottom:10px"></div><div class="seg" id="pd" style="margin-bottom:16px"></div><button class="btn wide" id="psave">حفظ</button>`, (sh, close) => {
    draw(sh); $("#psave", sh).onclick = () => { Object.assign(S.profile, { place: pl, lvl: lv, dpw: dp }); S.done = 0; save(); close(); route(); toast("تغيّر البرنامج"); };
  });
}

// ===== مشغّل التمرين مع مدرّب صوتي =====
let AC = null;
function beep(f = 880, ms = 120, vol = 0.18) {
  try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; o.type = "sine"; g.gain.setValueAtTime(vol, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + ms / 1000); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + ms / 1000); } catch (e) {}
}
let arVoice = null;
function say(t) {
  if (!S.settings.voice || !("speechSynthesis" in window)) return;
  try {
    if (!arVoice) arVoice = speechSynthesis.getVoices().find((v) => /^ar/i.test(v.lang)) || null;
    const u = new SpeechSynthesisUtterance(t); u.lang = arVoice?.lang || "ar-SA"; if (arVoice) u.voice = arVoice; u.rate = 1;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) {}
}
if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = () => (arVoice = null);
const NUMW = ["", "واحد", "اثنين", "ثلاثة"];
async function startPlayer(sess) {
  const pr = program(), steps = [];
  sess.ex.forEach(([e, sets, val], ei) => { for (let s = 1; s <= sets; s++) steps.push({ e, ei, s, sets, val }); });
  let i = 0, phase = "go", tEnd = 0, paused = false, pauseLeft = 0, startT = Date.now(), active = 0, segStart = Date.now(), timer = null, rig = null, lock = null, metSec = 0;
  try { lock = await navigator.wakeLock?.request("screen"); } catch (e) {}
  const L = document.createElement("div"); L.className = "player"; L.setAttribute("role", "dialog"); L.setAttribute("aria-label", "مشغّل التمرين");
  document.body.append(L); document.body.style.overflow = "hidden";
  const C = 2 * Math.PI * 47;
  const onHash = () => close(false, true);
  addEventListener("hashchange", onHash);
  function close(done, viaNav) {
    removeEventListener("hashchange", onHash);
    clearInterval(timer); rig?.stop(); lock?.release?.(); try { speechSynthesis.cancel(); } catch (e) {}
    L.remove(); document.body.style.overflow = "";
    if (done) finish(); else if (!viaNav) route();
  }
  function finish() {
    const min = Math.max(1, Math.round((Date.now() - startT) / 60000));
    const kcal = Math.round((metSec / 3600) * curW() * 1.05 + (min * 60 - active) / 3600 * 1.5 * curW());
    day().ex.push({ n: sess.n, min, kcal, wk: true }); S.done++; save();
    say("ممتاز! خلصت التمرين");
    sheet(`<div style="text-align:center"><div style="width:76px;height:76px;margin:6px auto 10px;border-radius:26px;background:var(--moss);color:#fff;display:grid;place-items:center">${I.check.replace("<svg", '<svg style="width:40px;height:40px"')}</div>
      <h3>عاش! خلصت «${esc(sess.n)}»</h3><p class="muted">كل تمرين يقرّبك خطوة من هدفك.</p>
      <div class="mtable" style="grid-template-columns:repeat(3,1fr)"><div><b class="num">${min}</b><span>دقيقة</span></div><div><b class="num">${fmt(kcal)}</b><span>سعرة حرق</span></div><div><b class="num">${S.done}</b><span>تمرين للحين</span></div></div>
      <button class="btn wide" id="fin">تمام</button></div>`, (sh, cl) => { $("#fin", sh).onclick = () => { cl(); route(); }; });
    route();
  }
  function draw() {
    const st = steps[i], ex = EX[st.e], next = steps[i + 1];
    const isTime = ex.type === "time";
    L.innerHTML = `<div class="pl-top"><button class="iconbtn" id="plx" aria-label="إنهاء">${I.x}</button>
      <div class="pl-prog">${sess.ex.map((_, k) => `<i class="${k < st.ei ? "on" : k === st.ei ? "cur" : ""}"></i>`).join("")}</div><span class="num muted">${i + 1}/${steps.length}</span></div>
      <div class="pl-stage">
        ${phase === "rest" ? `<div class="pl-rest">راحة — التالي: ${next ? EX[next.e].n : ""}</div>` : phase === "ready" ? `<div class="pl-rest" style="background:var(--saffron);color:#2b1a02">استعد…</div>` : ""}
        <div class="pl-fig"><svg class="pl-ring" viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="47"/><circle class="fg" id="ring" cx="50" cy="50" r="47" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 50 50)"/></svg><div id="fig" style="width:100%;height:100%"></div></div>
        <div class="pl-name">${phase === "rest" && next ? EX[next.e].n : ex.n}</div>
        <div class="pl-sets num">الجولة ${phase === "rest" && next ? next.s : st.s} من ${phase === "rest" && next ? next.sets : st.sets}</div>
        <div class="pl-big num" id="big">${phase === "go" && !isTime ? st.val + "×" : ""}</div>
        <div class="pl-cue">${esc((phase === "rest" && next ? EX[next.e] : ex).cue)}</div>
      </div>
      <div class="pl-actions">
        <button class="btn line sq" id="plp" aria-label="${paused ? "استئناف" : "إيقاف مؤقت"}">${paused ? I.play : I.pause}</button>
        <button class="btn grow" id="plnext">${phase === "rest" ? "تخطَّ الراحة" : phase === "ready" ? "ابدأ الآن" : isTime ? "خلصت" : "خلصت العدّات"} ${I.skip}</button>
      </div>`;
    rig?.stop(); rig = Rig.mount($("#fig", L), (phase === "rest" && next ? EX[next.e] : ex).rig); if (paused || phase === "rest") rig.pause();
    $("#plx", L).onclick = () => { if (confirm("تنهي التمرين؟ اللي سويته ما بينحسب.")) close(false); };
    $("#plp", L).onclick = togglePause;
    $("#plnext", L).onclick = advance;
  }
  function setPhase(ph) {
    const now = Date.now();
    if (phase === "go") { const sec = (now - segStart) / 1000; active += sec; metSec += sec * EX[steps[i].e].met; }
    phase = ph; segStart = now;
    const st = steps[i], ex = EX[st.e];
    if (ph === "ready") { tEnd = now + 5000; say(`${ex.n}. ${ex.type === "time" ? st.val + " ثانية" : st.val + " عدّة"}`); }
    if (ph === "go") { tEnd = ex.type === "time" ? now + st.val * 1000 : 0; beep(1046, 200); }
    if (ph === "rest") { tEnd = now + pr.rest * 1000; const nx = steps[i + 1]; say(`راحة. التالي ${EX[nx.e].n}`); }
    draw();
  }
  function advance() {
    if (paused) togglePause();
    if (phase === "ready") return setPhase("go");
    if (phase === "go") { if (i >= steps.length - 1) { setPhase("end"); return close(true); } return setPhase("rest"); }
    if (phase === "rest") { const prevE = steps[i].e; i++; return setPhase(steps[i].e === prevE ? "go" : "ready"); }
  }
  function togglePause() {
    paused = !paused;
    if (paused) { pauseLeft = tEnd ? tEnd - Date.now() : 0; rig?.pause(); if (phase === "go") { const sec = (Date.now() - segStart) / 1000; active += sec; metSec += sec * EX[steps[i].e].met; } }
    else { if (tEnd) tEnd = Date.now() + pauseLeft; segStart = Date.now(); if (phase === "go") rig?.play(); }
    $("#plp", L).innerHTML = paused ? I.play : I.pause;
  }
  let lastSec = -1;
  timer = setInterval(() => {
    if (paused || !tEnd) return;
    const left = Math.max(0, tEnd - Date.now()), sec = Math.ceil(left / 1000);
    const total = phase === "rest" ? pr.rest * 1000 : phase === "ready" ? 5000 : steps[i].val * 1000;
    const ring = $("#ring", L); if (ring) ring.style.strokeDashoffset = C * (left / total);
    const big = $("#big", L); if (big) big.textContent = sec >= 60 ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}` : sec;
    if (sec !== lastSec) { lastSec = sec; if (sec <= 3 && sec > 0) { beep(660, 90); if (phase !== "go") say(NUMW[sec]); } }
    if (left <= 0) advance();
  }, 200);
  setPhase("ready");
}

// ===== التقدّم =====
let range = 30;
function vProg(v) {
  const p = S.profile, P = plan(), W = S.weights.length ? S.weights : [{ d: p.start || dkey(), kg: p.w0 }];
  const tr = trend(W), last = tr[tr.length - 1];
  let rate = 0; // كغ/أسبوع من الاتجاه آخر 21 يوم
  const old = tr.filter((x) => dayDiff(x.d, last.d) <= 21)[0];
  if (old && dayDiff(old.d, last.d) >= 6) rate = ((old.kg - last.kg) / dayDiff(old.d, last.d)) * 7;
  const proj = rate > 0.05 ? addDays(new Date(), Math.round(((last.kg - p.goal) / rate) * 7)) : null;
  const totalLost = p.w0 - curW();
  v.innerHTML = `
    <div><h1 class="h1">تقدّمك</h1><p class="sub">${totalLost > 0 ? `نزلت <b class="num">${fmt(totalLost, 1)}</b> كغ من البداية. كمّل!` : "سجّل وزنك كل يوم أو يومين، والرسم يوضح لك الاتجاه الحقيقي."}</p></div>
    <div class="grid2"><div class="col">
    <section class="card" aria-labelledby="chH">
      <div class="card-h"><h2 id="chH">الوزن</h2><button class="btn ghost" id="logW2" style="min-height:40px">+ وزن</button></div>
      <div class="seg" style="margin-bottom:10px">${[[30, "شهر"], [90, "3 شهور"], [9999, "الكل"]].map(([k, n]) => `<button data-r="${k}" class="${range === k ? "on" : ""}">${n}</button>`).join("")}</div>
      ${chartSVG(W, tr, p, rate)}
      <div class="legend"><span><i style="background:var(--moss)"></i>الاتجاه الحقيقي</span><span><i style="background:var(--card);box-shadow:inset 0 0 0 2px var(--ink)"></i>الوزن اليومي</span><span><i style="background:var(--saffron)"></i>الهدف</span><span><i style="background:var(--ink3)"></i>التوقع</span></div>
    </section>
    <section class="card"><div class="stats">
      <div class="stat"><b class="num">${fmt(last.kg, 1)}</b><span>الوزن الحقيقي (بدون تذبذب الماء)</span></div>
      <div class="stat"><b class="num">${rate > 0 ? "−" + fmt(rate, 2) : rate < 0 ? "+" + fmt(-rate, 2) : "—"}</b><span>كغ في الأسبوع (آخر 3 أسابيع)</span></div>
      <div class="stat"><b class="num">${fmt(P.bmi, 1)}</b><span>مؤشر كتلة الجسم · ${bmiCat(P.bmi)}</span></div>
      <div class="stat"><b class="num">${proj ? dateAr(proj) : P.lose ? dateAr(P.goalDate) : "✓"}</b><span>${proj ? "توصل هدفك حسب سرعتك الحالية" : "موعد الهدف حسب الخطة"}</span></div>
    </div>${S.waist.length ? `<p class="muted small" style="margin:12px 0 0">محيط الخصر: <b class="num">${fmt(S.waist[S.waist.length - 1].cm)}</b> سم${S.waist.length > 1 ? ` (${S.waist[S.waist.length - 1].cm - S.waist[0].cm <= 0 ? "−" : "+"}${fmt(Math.abs(S.waist[S.waist.length - 1].cm - S.waist[0].cm), 1)} من أول قياس)` : ""}</p>` : ""}</section>
    </div><div class="col">
    <section class="coach" id="coach" aria-labelledby="coH">${coachHTML()}</section>
    ${watchWeekHTML()}
    <section class="card" aria-labelledby="wkH"><div class="card-h"><h2 id="wkH">سعرات آخر 7 أيام</h2><span class="side">الخط = خطتك</span></div>${barsHTML(P)}</section>
    <section class="card" aria-labelledby="hmH"><div class="card-h"><h2 id="hmH">التزامك آخر 5 أسابيع</h2></div>${heatHTML(P)}
      <div class="legend"><span><i style="background:var(--card2)"></i>ما في تسجيل</span><span><i style="background:var(--saffron-t)"></i>سجّلت</span><span><i style="background:color-mix(in srgb,var(--moss) 45%,var(--card2))"></i>ضمن الخطة</span><span><i style="background:var(--moss)"></i>خطة + تمرين</span></div></section>
    </div></div>`;
  $("#logW2").onclick = weightSheet;
  $$("[data-r]", v).forEach((b) => (b.onclick = () => { range = +b.dataset.r; route(); }));
  bindCoach();
}
function chartSVG(W, tr, p, rate) {
  // الزمن من اليمين لليسار مثل باقي الصفحة، والأرقام على اليمين
  const Wd = 400, H = 230, pl = 12, pr = 34, pt = 12, pb = 26;
  const lastD = fromKey(W[W.length - 1].d), firstAll = fromKey(W[0].d);
  const from = range === 9999 ? firstAll : new Date(Math.max(firstAll, addDays(lastD, -range)));
  const projDays = Math.max(14, Math.round(range === 9999 ? Math.max(14, dayDiff(W[0].d, W[W.length - 1].d) / 3) : range / 3));
  const to = addDays(lastD, projDays);
  const pts = W.filter((x) => fromKey(x.d) >= from), trs = tr.filter((x) => fromKey(x.d) >= from);
  const lastT = tr[tr.length - 1].kg, pace = rate > 0.05 ? rate : p.pace;
  const projEnd = Math.max(p.goal, lastT - (pace / 7) * projDays);
  const ks = pts.map((x) => x.kg).concat(p.goal, projEnd);
  const lo = Math.floor(Math.min(...ks) - 1), hi = Math.ceil(Math.max(...ks) + 1);
  const X = (d) => Wd - pr - ((d - from) / Math.max(1, to - from)) * (Wd - pl - pr);
  const Y = (kg) => pt + ((hi - kg) / (hi - lo)) * (H - pt - pb);
  let g = "";
  const stepY = hi - lo > 24 ? 5 : hi - lo > 10 ? 2 : 1;
  for (let k = Math.ceil(lo / stepY) * stepY; k <= hi; k += stepY) g += `<line class="ch-grid" x1="${pl}" x2="${Wd - pr}" y1="${Y(k)}" y2="${Y(k)}"/><text class="ch-lbl num" x="${Wd - pr + 6}" y="${Y(k) + 4}" text-anchor="start">${k}</text>`;
  const nT = 3; for (let i = 0; i <= nT; i++) { const d = new Date(+from + ((to - from) * i) / nT); g += `<text class="ch-lbl" x="${X(d)}" y="${H - 6}" text-anchor="${i === 0 ? "end" : i === nT ? "start" : "middle"}">${d.getDate()} ${MONTHS[d.getMonth()]}</text>`; }
  const line = trs.map((x, i) => `${i ? "L" : "M"}${X(fromKey(x.d)).toFixed(1)} ${Y(x.kg).toFixed(1)}`).join(" ");
  const area = trs.length > 1 ? `${line} L${X(fromKey(trs[trs.length - 1].d)).toFixed(1)} ${H - pb} L${X(fromKey(trs[0].d)).toFixed(1)} ${H - pb}Z` : "";
  return `<svg class="chart" viewBox="0 0 ${Wd} ${H}" role="img" aria-label="رسم الوزن: من ${fmt(pts[0].kg, 1)} إلى ${fmt(pts[pts.length - 1].kg, 1)} كغ">
    ${g}<line class="ch-goal" x1="${pl}" x2="${Wd - pr}" y1="${Y(p.goal)}" y2="${Y(p.goal)}"/>
    <text class="ch-lbl" x="${pl}" y="${Y(p.goal) - 6}" text-anchor="start" style="fill:var(--saffron);font-weight:700">الهدف ${fmt(p.goal, 1)}</text>
    ${area ? `<path class="ch-area" d="${area}"/>` : ""}
    <path class="ch-proj" d="M${X(lastD)} ${Y(lastT)} L${X(to)} ${Y(projEnd)}"/>
    ${trs.length > 1 ? `<path class="ch-trend" d="${line}"/>` : ""}
    ${pts.map((x) => `<circle class="ch-pt" r="${pts.length > 60 ? 2 : 3.2}" cx="${X(fromKey(x.d)).toFixed(1)}" cy="${Y(x.kg).toFixed(1)}"><title>${x.d}: ${x.kg} كغ</title></circle>`).join("")}
  </svg>`;
}
function barsHTML(P) {
  const now = new Date(), arr = Array.from({ length: 7 }, (_, i) => { const d = addDays(now, i - 6); return { d, t: totals(peekDay(dkey(d)), dkey(d)) }; });
  const max = Math.max(P.kcal * 1.3, ...arr.map((x) => x.t.k));
  return `<div class="bars"><div class="tl" style="bottom:calc(${(P.kcal / max) * 100}% * (140 - 30) / 140 + 26px)"></div>${arr.map((x) => `<div class="b"><span class="num">${x.t.k ? fmt(x.t.k) : ""}</span><i class="${!x.t.k ? "zero" : x.t.k > P.kcal * 1.08 ? "over" : ""}" style="height:${x.t.k ? Math.max(4, (x.t.k / max) * 100) : 3}%"></i>${DAYS_S[x.d.getDay()]}</div>`).join("")}</div>`;
}
function heatHTML(P) {
  const now = new Date(), start = addDays(now, -now.getDay() - 28);
  return `<div class="heat">${DAYS_S.map((d) => `<span class="small muted" style="text-align:center">${d}</span>`).join("")}${Array.from({ length: 35 }, (_, i) => {
    const d = addDays(start, i), k = dkey(d), x = peekDay(k), t = totals(x, k);
    if (d > now) return `<i style="opacity:.35"></i>`;
    const logged = x.food.length > 0, ok = logged && t.k <= (P.kcal + t.ex * 0.5) * 1.08 && t.k >= P.kcal * 0.6, wk = x.ex.length > 0;
    return `<i class="${ok && wk ? "l3" : ok ? "l2" : logged || wk ? "l1" : ""} ${k === dkey() ? "today" : ""}" title="${k}"></i>`;
  }).join("")}</div>`;
}
function coachHTML() {
  const c = S.coach;
  if (!c) return `<div class="between"><div><h2 id="coH" style="margin:0;font-size:18px">مراجعة المدرّب الذكي</h2><div class="muted small">يحلل آخر 7 أيام: أكلك، تمارينك، ماءك ووزنك، ويقول لك وش تعدّل</div></div><button class="btn" id="coGo">${I.spark} راجعني</button></div>`;
  return `<div class="row" style="align-items:flex-start"><div class="score num">${c.score}</div><div class="grow"><h2 id="coH" style="margin:0;font-size:18px">${esc(c.headline_ar)}</h2><div class="muted small">${esc(c.date)}</div></div></div>
    ${c.wins_ar.length ? `<h4>اللي ضبط معك</h4><ul>${c.wins_ar.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
    ${c.fixes_ar.length ? `<h4>عدّل هذا</h4><ul>${c.fixes_ar.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
    ${c.tomorrow_ar.length ? `<h4>مهمتك بكرة</h4><ul>${c.tomorrow_ar.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
    ${c.tip_ar ? `<p style="margin:12px 0 0"><b>نصيحة:</b> ${esc(c.tip_ar)}</p>` : ""}
    <button class="btn line wide" id="coGo" style="margin-top:14px">${I.spark} راجعني من جديد</button>`;
}
function bindCoach() {
  const b = $("#coGo"); if (!b) return;
  b.onclick = async () => {
    const p = S.profile, P = plan(), now = new Date();
    const days = Array.from({ length: 7 }, (_, i) => { const d = addDays(now, i - 6), k = dkey(d), x = peekDay(k), t = totals(x, k), w = WD(k) || {};
      return { watch: w.steps || w.sleep || w.rhr ? { steps: w.steps, active_kcal: w.active, resting_hr: w.rhr, avg_hr: w.hravg, sleep_min: w.sleep, deep_min: w.deep, hrv_ms: w.hrv } : undefined, date: k, logged_food: x.food.length > 0, kcal: Math.round(t.k), protein_g: Math.round(t.p), water_l: +((x.water * S.settings.glass) / 1000).toFixed(2), workouts: x.ex.map((e) => `${e.n} ${e.min}min`), steps: x.steps || 0 }; });
    const data = { profile: { sex: p.sex, age: p.age, height_cm: p.h, start_kg: p.w0, goal_kg: p.goal, plan_kcal: P.kcal, protein_target_g: P.protein, water_target_l: +((P.glasses * S.settings.glass) / 1000).toFixed(1), planned_pace_kg_week: p.pace, trainings_per_week: p.dpw }, days, weights_last_30d: S.weights.slice(-15) };
    b.disabled = true; b.innerHTML = `<span class="spin"></span> نراجع…`;
    try { const r = await callAI({ op: "coach", data }); S.coach = { ...r, date: `${DAYS[now.getDay()]} ${dateAr(now)}` }; save(); $("#coach").innerHTML = coachHTML(); bindCoach(); }
    catch (e) { toast(aiErr(e)); b.disabled = false; b.innerHTML = `${I.spark} راجعني`; }
  };
}

// ===== ملفي =====
function vMe(v) {
  const p = S.profile, P = plan();
  v.innerHTML = `
    <div><h1 class="h1">ملفي وخطتي</h1><p class="sub">الأرقام تتحدّث تلقائياً كل ما سجّلت وزن جديد.</p></div>
    <div class="grid2"><div class="col">
    <section class="card"><div class="card-h"><h2>خطتك الحالية</h2><button class="link" id="redo">عدّل بياناتي</button></div>
      <div class="stats">
        <div class="stat"><b class="num">${fmt(P.kcal)}</b><span>سعرة يومياً${p.kcalOverride ? " (يدوي)" : ""}</span></div>
        <div class="stat"><b class="num">${fmt(P.tdee)}</b><span>حرقك اليومي التقريبي</span></div>
        <div class="stat"><b class="num">${fmt(P.protein)}غ</b><span>بروتين</span></div>
        <div class="stat"><b class="num">${fmt(P.carbs)} / ${fmt(P.fat)}</b><span>كارب / دهون (غ)</span></div>
      </div>
      ${P.capped ? `<p class="small" style="color:var(--pom);margin:10px 0 0">خطتك وصلت الحد الأدنى الآمن (${p.sex === "m" ? 1500 : 1200} سعرة)، فالنزول بيكون أبطأ شوي من السرعة اللي اخترتها. زيادة الحركة تعوّض الفرق.</p>` : ""}
      <div class="field" style="margin-top:14px"><label for="ko">تحديد السعرات يدوياً (اتركه فاضي للحساب التلقائي)</label><div class="row"><input class="in num grow" id="ko" type="number" inputmode="numeric" placeholder="${fmt(P.auto)}" value="${p.kcalOverride || ""}"><button class="btn ghost" id="koS">حفظ</button></div></div>
      <details style="margin-top:14px"><summary class="link" style="cursor:pointer">كيف نحسب خطتك؟</summary><p class="muted small">معادلة Mifflin-St Jeor لحرق الجسم وقت الراحة (${fmt(P.bmr)} سعرة)، مضروبة في معامل نشاطك = ${fmt(P.tdee)}. نطرح ${fmt((p.pace * 7700) / 7)} سعرة يومياً لنزول ${p.pace} كغ أسبوعياً (الكيلو دهون ≈ 7700 سعرة)، وما ننزل تحت ${p.sex === "m" ? 1500 : 1200}. البروتين 1.8غ لكل كيلو من وزنك المستهدف حتى تحافظ على عضلك، والدهون 27% من السعرات والباقي كارب. نضيف لك نص سعرات التمارين اللي تسجّلها.</p></details>
    </section>
    <section class="card"><div class="card-h"><h2>الإعدادات</h2></div>
      <div class="field"><label>المظهر</label><div class="seg" id="thm">${[["auto", "تلقائي"], ["light", "فاتح"], ["dark", "داكن"]].map(([k, n]) => `<button data-t="${k}" class="${S.settings.theme === k ? "on" : ""}">${n}</button>`).join("")}</div></div>
      <div class="between" style="margin-top:14px"><div><b>الصيام المتقطع</b><div class="muted small">عدّاد صيام في صفحة اليوم</div></div><div class="seg" style="width:180px">${[0, 14, 16, 18].map((h) => `<button data-fs="${h}" class="${(S.settings.fast ? S.settings.fastH : 0) === h ? "on" : ""}">${h ? h + ":" + (24 - h) : "لا"}</button>`).join("")}</div></div>
      <div class="between" style="margin-top:14px"><div><b>المدرّب الصوتي</b><div class="muted small">ينطق اسم التمرين والعدّ التنازلي</div></div><div class="seg" style="width:140px"><button data-v="1" class="${S.settings.voice ? "on" : ""}">شغّال</button><button data-v="0" class="${S.settings.voice ? "" : "on"}">مطفي</button></div></div>
      <div class="between" style="margin-top:14px"><div><b>حجم كوب الماء</b></div><div class="seg" style="width:180px">${[200, 250, 330].map((g) => `<button data-g="${g}" class="${S.settings.glass === g ? "on" : ""}">${g} مل</button>`).join("")}</div></div>
      <div class="field" style="margin-top:14px"><label for="dis">أكل ما تحبه أو عندك حساسية منه (للاقتراحات)</label><input class="in" id="dis" value="${esc(p.dislikes || "")}" placeholder="مثلاً: سمك، حليب"></div>
    </section></div><div class="col">
    <section class="card"><div class="between"><div><b>${I.watch.replace("<svg", '<svg style="width:18px;height:18px;vertical-align:-3px"')} ساعتك</b><div class="muted small">${S.watch?.updated ? `متصلة، آخر بيانات ${ago(S.watch.updated)}` : "هواوي، أمازفيت أو أي ساعة ترسل لـ«صحة» آبل"}</div></div><button class="btn ${S.watch?.updated ? "line" : "warm"}" id="wMe">${S.watch?.updated ? "الإعدادات" : "اربط"}</button></div></section>
    ${isStandalone() ? "" : `<section class="card"><div class="between"><div><b>ثبّته كتطبيق</b><div class="muted small">أيقونة على شاشتك ويفتح بملء الشاشة</div></div><button class="btn warm" id="instMe">أضفه</button></div></section>`}
    <section class="card"><div class="card-h"><h2>بياناتك محفوظة عندك</h2></div>
      <p class="muted small" style="margin-top:-6px">كل شيء محفوظ في جهازك فقط، ما في حساب ولا سيرفر. خذ نسخة احتياطية إذا بتغيّر الجوال.</p>
      <div class="row"><button class="btn ghost grow" id="exp">تنزيل نسخة</button><label class="btn line grow">استرجاع<input type="file" id="imp" accept="application/json" hidden></label></div>
      <button class="btn danger wide" style="margin-top:10px" id="rst">مسح كل البيانات</button>
    </section>
    <section class="card flat"><b>عن قِوام</b><p class="muted small" style="margin:6px 0 0">صُمّم ليساعدك تنزل وزنك بطريقة صحية ومستمرة: أكل تحبه بكميات محسوبة، تمارين تقدر عليها، ومتابعة صادقة للاتجاه. الأرقام تقديرية، والذكاء الاصطناعي يخمّن من الوصف أو الصورة، فراجع الكميات قبل الإضافة.</p></section>
    </div></div>`;
  $("#redo").onclick = () => onboarding(true);
  $("#instMe", v)?.addEventListener("click", installNow);
  $("#wMe", v).onclick = watchSheet;
  $("#koS").onclick = () => { const k = +$("#ko").value; p.kcalOverride = k >= 1000 && k <= 5000 ? k : null; save(); route(); toast(p.kcalOverride ? "تم تحديد السعرات يدوياً" : "رجعنا للحساب التلقائي"); };
  $$("[data-t]", v).forEach((b) => (b.onclick = () => { S.settings.theme = b.dataset.t; save(); applyTheme(); route(); }));
  $$("[data-fs]", v).forEach((b) => (b.onclick = () => { const h = +b.dataset.fs; S.settings.fast = h > 0; if (h) S.settings.fastH = h; else S.fastStart = null; save(); route(); }));
  $$("[data-v]", v).forEach((b) => (b.onclick = () => { S.settings.voice = b.dataset.v === "1"; save(); route(); if (S.settings.voice) say("المدرّب الصوتي شغّال"); }));
  $$("[data-g]", v).forEach((b) => (b.onclick = () => { S.settings.glass = +b.dataset.g; save(); route(); }));
  $("#dis").onchange = (e) => { p.dislikes = e.target.value.slice(0, 200); save(); toast("تم الحفظ"); };
  $("#exp").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: "application/json" })); a.download = `qiwam-${dkey()}.json`; a.click(); };
  $("#imp").onchange = async (e) => { try { const j = JSON.parse(await e.target.files[0].text()); if (!j.profile) throw 0; S = Object.assign(DEF(), j); save(); applyTheme(); route(); toast("تم استرجاع بياناتك"); } catch (er) { toast("الملف غير صالح"); } };
  $("#rst").onclick = () => { if (confirm("أكيد؟ بينمسح كل شيء: الخطة، الأكل، الأوزان. ما يمدي نرجعها.")) { localStorage.removeItem(KEY); S = DEF(); location.hash = ""; route(); } };
}

// ===== الساعة (هواوي / أمازفيت عبر Apple Health) =====
const HAE_URL = (t) => `${API}?op=health&t=${t}`;
let watchBusy = false;
async function syncWatch(force) {
  const W = S.watch; if (!W?.token || watchBusy) return;
  if (!force && W.fetched && Date.now() - W.fetched < 3 * 60e3) return;
  watchBusy = true;
  try {
    const r = await callAI({ op: "health_get", token: W.token });
    const before = JSON.stringify(W.days || {});
    Object.assign(W, { days: r.days || {}, workouts: r.workouts || [], updated: r.updated_at, pushes: r.pushes || 0, fetched: Date.now() });
    // وزن من ميزان ذكي متصل بالصحة: نضيفه إذا ما سجّلت يدوياً ذاك اليوم
    for (const [k, x] of Object.entries(W.days)) if (x.weight > 30 && !S.weights.some((w) => w.d === k)) S.weights.push({ d: k, kg: x.weight, src: "watch" });
    S.weights.sort((a, b) => (a.d < b.d ? -1 : 1));
    save();
    if (JSON.stringify(W.days) !== before && !document.querySelector(".sheet.on, .player, .ob")) route();
  } catch (e) {} finally { watchBusy = false; }
}
const hm = (min) => `${Math.floor(min / 60)}س ${String(Math.round(min % 60)).padStart(2, "0")}د`;
function ago(iso) { if (!iso) return "لم تصل بيانات بعد"; const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 2 ? "قبل لحظات" : m < 60 ? `قبل ${m} دقيقة` : m < 1440 ? `قبل ${Math.round(m / 60)} ساعة` : `قبل ${Math.round(m / 1440)} يوم`; }
function watchCard() {
  const W = S.watch, w = WD() || {}, y = WD(dkey(addDays(new Date(), -1))) || {};
  const sl = w.sleep ? w : null; // نوم الليلة الماضية مسجّل على تاريخ الصباح
  if (!W.updated) return `<section class="card" aria-labelledby="wcH"><div class="card-h"><h2 id="wcH">${I.watch.replace("<svg", '<svg style="width:20px;height:20px;vertical-align:-4px"')} ساعتك</h2></div>
    <p class="muted" style="margin:0 0 12px">الربط جاهز. ننتظر أول بيانات من تطبيق Health Auto Export. شغّل التصدير من التطبيق مرة وحدة وارجع هنا.</p><button class="btn ghost wide" id="wOpen">خطوات الربط</button></section>`;
  const tile = (ic2, val, lbl, col) => `<div class="wt"><span style="color:${col}">${ic2}</span><b class="num">${val}</b><span>${lbl}</span></div>`;
  const stg = sl && sl.deep + sl.rem + sl.core ? `<div class="sbar">${[["deep", "عميق", "#3b4cb8"], ["core", "خفيف", "#7d8de8"], ["rem", "أحلام", "#b38be0"], ["awake", "صاحي", "var(--saffron)"]].map(([k, n, c]) => sl[k] ? `<i style="flex:${sl[k]};background:${c}" title="${n} ${hm(sl[k])}"></i>` : "").join("")}</div>
    <div class="legend" style="margin-top:6px">${[["deep", "عميق", "#3b4cb8"], ["core", "خفيف", "#7d8de8"], ["rem", "أحلام", "#b38be0"]].map(([k, n, c]) => sl[k] ? `<span><i style="background:${c}"></i>${n} ${hm(sl[k])}</span>` : "").join("")}</div>` : "";
  return `<section class="card" aria-labelledby="wcH">
    <div class="card-h"><h2 id="wcH">${I.watch.replace("<svg", '<svg style="width:20px;height:20px;vertical-align:-4px"')} من ساعتك</h2><button class="side small" id="wOpen">${ago(W.updated)}</button></div>
    <div class="wgrid">
      ${tile(I.steps, w.steps ? fmt(w.steps) : "—", "خطوة اليوم", "var(--moss)")}
      ${tile(I.flame, w.active ? fmt(w.active) : "—", "سعرة حرق نشط", "var(--saffron)")}
      ${tile(I.heart, w.rhr || y.rhr ? fmt(w.rhr || y.rhr) : "—", "نبض الراحة", "var(--pom)")}
      ${tile(I.heart, w.hravg ? `${fmt(w.hrmin)}–${fmt(w.hrmax)}` : "—", "النبض اليوم (أقل–أعلى)", "var(--pom)")}
    </div>
    ${sl ? `<div class="wsleep"><div class="between"><b>${I.bed.replace("<svg", '<svg style="width:20px;height:20px;vertical-align:-4px;color:#7d8de8"')} نومك ${hm(sl.sleep)}</b><span class="muted small num">${sl.sleepStart && sl.sleepEnd ? `${sl.sleepStart} ← ${sl.sleepEnd}` : ""}</span></div>${stg}
      ${sl.sleep < 360 ? `<p class="small" style="margin:8px 0 0;color:var(--pom)">نمت أقل من 6 ساعات: الجوع اليوم بيكون أعلى، خل عندك سناك بروتين جاهز.</p>` : ""}</div>` : ""}
    ${w.hrv || w.spo2 ? `<div class="row small muted" style="margin-top:10px;gap:16px">${w.hrv ? `<span>تقلب النبض <b class="num" style="color:var(--ink)">${fmt(w.hrv)}</b> ms</span>` : ""}${w.spo2 ? `<span>أكسجين الدم <b class="num" style="color:var(--ink)">${fmt(w.spo2)}%</b></span>` : ""}</div>` : ""}
  </section>`;
}
function watchSheet() {
  const W = (S.watch ||= {});
  if (!W.token) { const a = new Uint8Array(16); crypto.getRandomValues(a); W.token = [...a].map((x) => x.toString(16).padStart(2, "0")).join(""); save(); }
  const url = HAE_URL(W.token);
  const st = (n, t) => `<div><i>${n}</i><span>${t}</span></div>`;
  sheet(`<h3>اربط ساعتك</h3>
    <p class="muted">الآيفون ما يسمح للمواقع تتصل بالساعة مباشرة، فنمرّ عبر «صحة» آبل: ساعتك ← تطبيقها ← صحة آبل ← قِوام. كل شيء يصير تلقائي بعد الإعداد.</p>
    <h4 class="wh">1. خلّ تطبيق الساعة يرسل لـ«صحة» آبل</h4>
    <div class="steps-ios">
      ${st("⌚", "<b>هواوي Watch Fit 4:</b> افتح تطبيق Huawei Health ← «أنا» ← الإعدادات ← «مشاركة البيانات» ← «صحة» (Health)، وفعّل كل الأنواع: الخطوات، السعرات، النبض، النوم، الأكسجين، التمارين.")}
      ${st("⌚", "<b>سوار Amazfit:</b> افتح تطبيق Zepp ← «الملف الشخصي» ← «إضافة حسابات» ← «Apple Health» وفعّل الكل.")}
      ${st("!", "إذا الاثنين يرسلون خطوات، افتح تطبيق «صحة» ← الخطوات ← «مصادر البيانات» واسحب الساعة اللي تلبسها أكثر لفوق عشان ما تنحسب مرتين.")}
    </div>
    <h4 class="wh">2. ثبّت «Health Auto Export» وخله يرسل لقِوام</h4>
    <div class="steps-ios">
      ${st(1, 'ثبّت تطبيق <b>Health Auto Export – JSON+CSV</b> من App Store واسمح له يقرأ «صحة». (الإرسال التلقائي يحتاج اشتراكه المدفوع)')}
      ${st(2, "افتح Automations ← + ← اختر <b>REST API</b>")}
      ${st(3, `في خانة URL الصق هذا الرابط:<div class="urlbox"><code id="wUrl">${url}</code><button class="btn ghost" id="wCopy" style="min-height:38px">نسخ</button></div>`)}
      ${st(4, "Data Type: <b>Health Metrics</b> ← اختر: Step Count، Active Energy، Basal Energy Burned، Heart Rate، Resting Heart Rate، Heart Rate Variability، Blood Oxygen Saturation، Sleep Analysis، Weight & Body Mass، Walking + Running Distance")}
      ${st(5, "Export Format: <b>JSON</b> ، Time Grouping: <b>Day</b> ، Date Range: <b>Last 7 Days</b> ، والمزامنة كل ساعة. فعّل الأتمتة واحفظ")}
      ${st(6, "(اختياري) أتمتة ثانية بنفس الرابط ونوعها <b>Workouts</b> عشان تمارين الساعة تظهر هنا")}
      ${st(7, "اضغط «Manual Export» أو «Run» مرة وحدة، وبعدها ارجع واضغط «تحقق»")}
    </div>
    <div class="row"><button class="btn grow" id="wTest">تحقق من الاتصال</button><button class="btn danger" id="wOff">فك الربط</button></div>
    <p class="muted small" id="wRes" style="text-align:center;margin:10px 0 0">${W.updated ? `آخر بيانات وصلت ${ago(W.updated)}` : "ما وصلت بيانات للحين"}</p>
    <p class="disclaim">الرابط خاص فيك، لا تشاركه. بيانات الساعة تنحفظ مشفّرة الاسم على خادم قِوام لمدة 90 يوم فقط.</p>`, (sh, close) => {
    $("#wCopy", sh).onclick = async () => { try { await navigator.clipboard.writeText(url); toast("انسخ الرابط"); } catch (e) { const r = document.createRange(); r.selectNode($("#wUrl", sh)); getSelection().removeAllRanges(); getSelection().addRange(r); toast("حدد الرابط وانسخه"); } };
    $("#wTest", sh).onclick = async () => { const b = $("#wTest", sh); b.disabled = true; b.innerHTML = `<span class="spin"></span>`; await syncWatch(true); b.disabled = false; b.textContent = "تحقق من الاتصال";
      const n = Object.keys(S.watch.days || {}).length; $("#wRes", sh).innerHTML = n ? `<b style="color:var(--moss)">متصل ✓</b> وصلت بيانات ${n} يوم، آخرها ${ago(S.watch.updated)}` : "ما وصلت بيانات للحين. تأكد إنك ضغطت Manual Export في التطبيق."; if (n) route(); };
    $("#wOff", sh).onclick = () => { if (confirm("تفك ربط الساعة؟ بيتوقف الرابط الحالي.")) { S.watch = null; save(); close(); route(); toast("انفك الربط"); } };
  });
}
function watchWeekHTML() {
  if (!S.watch?.updated) return "";
  const now = new Date(), arr = Array.from({ length: 7 }, (_, i) => { const d = addDays(now, i - 6); return { d, w: WD(dkey(d)) || {} }; });
  const row = (lbl, key, f, col, max) => { const m = max || Math.max(1, ...arr.map((x) => x.w[key] || 0)); return `<div class="wk7"><span class="l">${lbl}</span><div class="bs">${arr.map((x) => `<div class="b2"><em class="num">${x.w[key] ? f(x.w[key]) : ""}</em><i style="height:${x.w[key] ? Math.max(4, (x.w[key] / m) * 38) : 0}px;background:${col}"></i></div>`).join("")}</div></div>`; };
  const sleeps = arr.filter((x) => x.w.sleep).map((x) => x.w.sleep), rhrs = arr.filter((x) => x.w.rhr).map((x) => x.w.rhr);
  return `<section class="card" aria-labelledby="w7H"><div class="card-h"><h2 id="w7H">من ساعتك آخر 7 أيام</h2></div>
    <div class="stats" style="margin-bottom:12px">
      <div class="stat"><b class="num">${sleeps.length ? hm(sleeps.reduce((a, b) => a + b, 0) / sleeps.length) : "—"}</b><span>متوسط نومك</span></div>
      <div class="stat"><b class="num">${rhrs.length ? fmt(rhrs.reduce((a, b) => a + b, 0) / rhrs.length) : "—"}</b><span>متوسط نبض الراحة${rhrs.length > 2 ? (rhrs[rhrs.length - 1] < rhrs[0] ? " ↓ لياقتك تتحسن" : "") : ""}</span></div>
    </div>
    ${row("خطوات", "steps", (v) => (v >= 1000 ? fmt(v / 1000, 1) + "k" : fmt(v)), "var(--moss)")}
    ${row("نوم", "sleep", (v) => fmt(v / 60, 1), "#7d8de8")}
    ${row("حرق", "active", (v) => fmt(v), "var(--saffron)")}
    <div class="wk7"><span class="l"></span><div class="bs">${arr.map((x) => `<div class="b2 d">${DAYS_S[x.d.getDay()]}</div>`).join("")}</div></div>
  </section>`;
}

// ===== التثبيت كتطبيق =====
let deferredPrompt = null;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredPrompt = e; if (/today/.test(location.hash) || !location.hash) route(); });
addEventListener("appinstalled", () => { S.settings.installed = true; save(); toast("انضاف قِوام لشاشتك 🎉"); route(); });
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const SHARE_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 11v9h14v-9"/></svg>';
function installCard() {
  if (isStandalone() || S.settings.installHide || S.settings.installed) return "";
  return `<section class="card install"><img class="ic" src="icons/icon-192.png" alt=""><div class="grow"><b>ثبّت قِوام على شاشتك</b><span>يفتح مثل التطبيق، بملء الشاشة وبدون المتصفح</span>
    <div style="margin-top:8px"><button class="btn warm" id="instGo" style="min-height:40px;padding:0 16px">أضفه للشاشة الرئيسية</button></div></div>
    <button class="x2" id="instX" aria-label="إخفاء">${I.x}</button></section>`;
}
function bindInstall(v) {
  $("#instX", v)?.addEventListener("click", () => { S.settings.installHide = true; save(); route(); });
  $("#instGo", v)?.addEventListener("click", installNow);
}
async function installNow() {
  if (deferredPrompt) { deferredPrompt.prompt(); const r = await deferredPrompt.userChoice.catch(() => ({})); deferredPrompt = null; if (r.outcome === "accepted") { S.settings.installed = true; save(); route(); } return; }
  const ios = isIOS();
  sheet(`<h3>أضف قِوام للشاشة الرئيسية</h3><p class="muted">${ios ? "من متصفح Safari:" : "من متصفح Chrome:"}</p>
    <div class="steps-ios">${ios
      ? `<div><i>1</i><span>اضغط زر المشاركة ${SHARE_IC} تحت الشاشة (أو فوق في الآيباد)</span></div><div><i>2</i><span>انزل واختر «إضافة إلى الشاشة الرئيسية»</span></div><div><i>3</i><span>اضغط «إضافة» فوق، وبتلقى أيقونة قِوام مع تطبيقاتك</span></div>`
      : `<div><i>1</i><span>اضغط القائمة ⋮ فوق يمين المتصفح</span></div><div><i>2</i><span>اختر «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق»</span></div><div><i>3</i><span>اضغط «تثبيت»، وبتلقى أيقونة قِوام مع تطبيقاتك</span></div>`}</div>
    ${ios ? `<p class="muted small">إذا فتحت الموقع من داخل واتساب أو إنستغرام، افتحه أولاً في Safari.</p>` : ""}
    <button class="btn wide" id="instOk">تمام</button>`, (sh, close) => { $("#instOk", sh).onclick = close; });
}
addEventListener("scroll", () => $(".top")?.classList.toggle("scrolled", scrollY > 8), { passive: true });

// ===== البداية (Onboarding) =====
function onboarding(edit) {
  const D = Object.assign({ sex: "m", age: 30, h: 172, w0: 90, goal: 78, act: 1.2, pace: 0.5, place: "home", lvl: 1, dpw: 3, name: "" }, edit ? S.profile : {});
  if (edit) D.w0 = curW();
  const steps = ["hi", "sex", "body", "goal", "act", "pace", "train", "reveal"];
  let i = edit ? 1 : 0;
  const ob = document.createElement("div"); ob.className = "ob"; document.body.append(ob); document.body.style.overflow = "hidden";
  const num = (id, label, unit, val, step, min, max) => `<div class="dial-in"><span class="lb">${label}</span><span class="ctl"><button data-n="${id}" data-d="${-step}" aria-label="أنقص ${label}">−</button><input class="num" id="${id}" type="number" inputmode="decimal" value="${val}" step="${step}" min="${min}" max="${max}" aria-label="${label}"><button data-n="${id}" data-d="${step}" aria-label="زد ${label}">+</button></span><span class="u">${unit}</span></div>`;
  function read() { $$("input[type=number]", ob).forEach((x) => { const v = +x.value; if (!isNaN(v)) D[x.id] = v; }); const n = $("#nm", ob); if (n) D.name = n.value.trim().slice(0, 20); }
  function valid() {
    const s = steps[i];
    if (s === "body" && !(D.age >= 14 && D.age <= 90 && D.h >= 120 && D.h <= 230)) return "تأكد من العمر (14–90) والطول";
    if (s === "goal") { if (!(D.w0 >= 35 && D.w0 <= 350)) return "اكتب وزنك الحالي"; if (!(D.goal >= 35 && D.goal <= D.w0)) return "الوزن المستهدف لازم يكون أقل أو يساوي وزنك الحالي"; const bmiG = D.goal / (D.h / 100) ** 2; if (bmiG < 18.5) return `هذا الوزن أقل من الصحي لطولك. أقل وزن صحي تقريباً ${fmt(18.5 * (D.h / 100) ** 2, 0)} كغ`; }
    return "";
  }
  function draw() {
    const s = steps[i];
    let body = "", title = "", lead = "";
    if (s === "hi") {
      title = "قِوام"; lead = "خطة دايت ورياضة مفصّلة على جسمك. تكتب أو تصوّر أكلك والذكاء الاصطناعي يحسبه، وتتمرّن مع مدرّب صوتي، وتشوف وزنك ينزل أسبوع بعد أسبوع.";
      body = `<div class="collage"><img src="img/hero-1.jpg" alt="" onerror="this.style.visibility='hidden'"><img src="img/hero-2.jpg" alt="" onerror="this.style.visibility='hidden'"><img src="img/hero-3.jpg" alt="" onerror="this.style.visibility='hidden'"></div>
        <div class="field"><label for="nm">وش نناديك؟ (اختياري)</label><input class="in" id="nm" value="${esc(D.name)}" placeholder="اسمك"></div>`;
    } else if (s === "sex") {
      title = "خلنا نعرفك"; lead = "نحتاجها لحساب حرق جسمك بدقة.";
      body = `<div class="opts2">${[["m", "ذكر", I.male], ["f", "أنثى", I.female]].map(([k, n, ic2]) => `<button class="opt ${D.sex === k ? "on" : ""}" data-sex="${k}"><span class="ic">${ic2}</span><span class="t">${n}</span></button>`).join("")}</div>`;
    } else if (s === "body") {
      title = "عمرك وطولك"; lead = "";
      body = num("age", "العمر", "سنة", D.age, 1, 14, 90) + num("h", "الطول", "سم", D.h, 1, 120, 230);
    } else if (s === "goal") {
      title = "وزنك وهدفك"; lead = "هدف واقعي = نتيجة تدوم. تقدر تغيّره بعدين.";
      body = num("w0", "وزنك الحين", "كغ", D.w0, 0.5, 35, 350) + num("goal", "الهدف", "كغ", D.goal, 0.5, 35, 350) +
        `<p class="muted small" id="bmiHint"></p>`;
    } else if (s === "act") {
      title = "كم تتحرك في يومك؟"; lead = "بدون حساب التمارين اللي بنضيفها لك.";
      body = ACT.map(([k, n, d]) => `<button class="opt ${D.act === k ? "on" : ""}" data-act="${k}"><span class="ic">${k < 1.3 ? I.chair : k < 1.5 ? I.walk : k < 1.7 ? I.run : I.bolt}</span><span><span class="t">${n}</span><br><span class="d">${d}</span></span></button>`).join("");
    } else if (s === "pace") {
      title = "بأي سرعة تبي تنزل؟"; lead = "النزول الصحي بين ربع كيلو وكيلو في الأسبوع.";
      const maxPace = Math.max(0.25, D.w0 * 0.01);
      body = [[0.25, "هادئ", "سهل تلتزم فيه"], [0.5, "متوازن", "الأنسب لأغلب الناس"], [0.75, "سريع", "يحتاج التزام عالي"], [1, "قوي", "للأوزان العالية فقط"]].filter(([k]) => k <= maxPace + 0.001).map(([k, n, d]) => {
        const wks = (D.w0 - D.goal) / k; const dt = addDays(new Date(), Math.round(wks * 7));
        return `<button class="opt ${D.pace === k ? "on" : ""}" data-pace="${k}"><span><span class="t">${n} · <span class="num">${k}</span> كغ/أسبوع</span><br><span class="d">${d}</span></span><span class="r num">${D.w0 > D.goal ? dateAr(dt) + " " + dt.getFullYear() : ""}</span></button>`; }).join("");
      if (D.pace > maxPace + 0.001) D.pace = 0.5 <= maxPace ? 0.5 : 0.25;
    } else if (s === "train") {
      title = "وين بتتمرن؟"; lead = "نجهّز لك برنامج يناسب مكانك ومستواك.";
      body = `<div class="opts2">${[["home", "البيت", "بدون أدوات", I.home], ["gym", "النادي", "أجهزة وأوزان", I.gym]].map(([k, n, d, ic2]) => `<button class="opt ${D.place === k ? "on" : ""}" data-pl="${k}"><span class="ic">${ic2}</span><span class="t">${n}</span><span class="d">${d}</span></button>`).join("")}</div>
        <div class="field"><label>مستواك</label><div class="seg">${[[1, "مبتدئ"], [2, "متوسط"]].map(([k, n]) => `<button data-lv="${k}" class="${D.lvl === k ? "on" : ""}">${n}</button>`).join("")}</div></div>
        <div class="field"><label>كم يوم في الأسبوع؟</label><div class="seg">${[2, 3, 4, 5].map((k) => `<button data-dp="${k}" class="${D.dpw === k ? "on" : ""}">${k}</button>`).join("")}</div></div>`;
    } else if (s === "reveal") {
      const P = plan(D, D.w0);
      title = "خطتك جاهزة"; lead = D.name ? `${esc(D.name)}، هذي أرقامك:` : "هذي أرقامك:";
      body = `<div class="reveal"><div class="rv-hero"><div class="l">سعراتك اليومية</div><div class="n num" id="rvN">0</div><div class="l">تحرق تقريباً ${fmt(P.tdee)} في اليوم</div></div>
        <div class="rv-grid"><div><b class="num">${fmt(P.protein)}غ</b><span>بروتين يومياً</span></div><div><b class="num">${fmt((P.glasses * S.settings.glass) / 1000, 1)} لتر</b><span>ماء</span></div>
        <div><b class="num">${P.lose ? dateAr(P.goalDate) : "—"}</b><span>توصل ${fmt(D.goal, 1)} كغ</span></div><div><b>${D.dpw} أيام</b><span>${esc(PROGRAMS[D.place + D.lvl].n)}</span></div></div>
        ${P.capped ? `<p class="small" style="color:var(--pom);margin:0">ثبّتنا السعرات على الحد الأدنى الآمن، فالموعد ممكن يتأخر شوي.</p>` : ""}
        <p class="disclaim">إذا عندك مرض مزمن (سكري، ضغط، قلب) أو حمل، استشر طبيبك قبل البدء.</p></div>`;
    }
    ob.innerHTML = `<div class="ob-in"><div class="ob-bar"><i style="width:${(i / (steps.length - 1)) * 100}%"></i></div>
      <h1>${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ""}<div class="ob-body">${body}</div>
      <div class="ob-foot">${i > (edit ? 1 : 0) ? `<button class="btn line" id="obB">رجوع</button>` : edit ? `<button class="btn line" id="obC">إلغاء</button>` : ""}<button class="btn" id="obN">${s === "hi" ? "يلا نبدأ" : s === "reveal" ? (edit ? "حفظ الخطة" : "ابدأ رحلتي") : "التالي"}</button></div></div>`;
    $$("[data-n]", ob).forEach((b) => (b.onclick = () => { const x = $("#" + b.dataset.n, ob); x.value = Math.round((+x.value + +b.dataset.d) * 10) / 10; x.dispatchEvent(new Event("input")); }));
    const pick = (attr, key, cast = (x) => x) => $$(`[data-${attr}]`, ob).forEach((b) => (b.onclick = () => { D[key] = cast(b.dataset[attr]); draw(); }));
    pick("sex", "sex"); pick("act", "act", Number); pick("pace", "pace", Number); pick("pl", "place"); pick("lv", "lvl", Number); pick("dp", "dpw", Number);
    if (s === "goal") { const hint = () => { read(); const lo = 18.5 * (D.h / 100) ** 2, hi = 24.9 * (D.h / 100) ** 2; $("#bmiHint", ob).textContent = `الوزن الصحي لطولك تقريباً بين ${fmt(lo)} و ${fmt(hi)} كغ.${D.w0 > D.goal ? ` بتنزل ${fmt(D.w0 - D.goal, 1)} كغ.` : ""}`; }; $$("input", ob).forEach((x) => (x.oninput = hint)); hint(); }
    if (s === "reveal") { const P = plan(D, D.w0), el = $("#rvN", ob), t0 = performance.now(); const tick = (t) => { const k = Math.min(1, (t - t0) / 1100); el.textContent = fmt(P.kcal * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
    $("#obB", ob)?.addEventListener("click", () => { read(); i--; draw(); });
    $("#obC", ob)?.addEventListener("click", () => { ob.remove(); document.body.style.overflow = ""; });
    $("#obN", ob).onclick = () => {
      read(); const err = valid(); if (err) return toast(err);
      if (s !== "reveal") { i++; draw(); ob.scrollTo(0, 0); return; }
      const first = !S.profile;
      const w0 = edit ? S.profile.w0 : D.w0;
      S.profile = Object.assign({}, S.profile || {}, D, { w0, start: S.profile?.start || dkey() });
      if (first || !S.weights.length) S.weights = [{ d: dkey(), kg: D.w0 }];
      else if (Math.abs(D.w0 - curW()) > 0.05) { const k = dkey(); S.weights = S.weights.filter((w) => w.d !== k); S.weights.push({ d: k, kg: D.w0 }); }
      save(); ob.remove(); document.body.style.overflow = ""; location.hash = "#/today"; route();
      if (first) toast("أهلاً بك في قِوام! ابدأ بتسجيل أول وجبة");
    };
  }
  draw();
}

// ===== تشغيل =====
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => { if (S.settings.theme === "auto") { applyTheme(); route(); } });
if ("serviceWorker" in navigator && location.protocol === "https:") addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
route();
syncWatch();
document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && syncWatch());
setInterval(() => document.visibilityState === "visible" && syncWatch(), 5 * 60e3);
