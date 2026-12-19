// «قِوام» — diet & fitness coach AI (Supabase edge function, project zbm-lobby-screen)
// ops: meal (text and/or photo → foods with calories/macros), suggest (meal idea for remaining budget), coach (weekly review)
// Secrets: GEMINI_API_KEY (or OPENAI_API_KEY). Rate limit: public.qiwam_hit (schema qiwam.hits).
import { createClient } from "npm:@supabase/supabase-js@2";

const ORIGINS = [/^https:\/\/ziivy12\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

function cors(req: Request) {
  const o = req.headers.get("origin") || "";
  return {
    "Access-Control-Allow-Origin": ORIGINS.some((r) => r.test(o)) ? o : "https://ziivy12.github.io",
    "Access-Control-Allow-Headers": "content-type, authorization, apikey, x-client-info",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Vary": "Origin",
  };
}
const J = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), "content-type": "application/json; charset=utf-8" } });

const STYLE = `Write in clear, correctly spelled Modern Standard Arabic that a person from Oman / the Gulf understands easily (no diacritics, no heavy dialect), Western digits 0-9, short sentences, warm but direct coach tone. No medical diagnosis; for illness, pregnancy or medication say to ask a doctor.`;

const MEAL = `You are a registered dietitian in Oman who knows Gulf and Omani food (مكبوس، عرسية، هريس، شوا، قبولي، مضروبة، خبز رخال، لقيمات، حلوى عمانية، قهوة عمانية وتمر، شاورما، برياني، كرك...) as well as international and fast food.
Estimate what the person ate from their description and/or photo. Split into separate food items. Use realistic Gulf portion sizes when no size is given (e.g. a plate of rice ≈ 250 g cooked, a cup of karak ≈ 200 ml with sugar and evaporated milk, 1 date ≈ 8 g).
For a photo: identify each food and estimate portion from plate size and visual cues. If the image is not food, return items: [].
Numbers are for the whole eaten portion. kcal must be consistent with macros (4/4/9 rule, ±10%).
${STYLE}
Return ONLY JSON:
{"items":[{"name_ar":"اسم قصير","portion_ar":"صحن متوسط (250 غ)","grams":250,"kcal":0,"p":0,"c":0,"f":0,"confidence":0-100}],
 "note_ar":"ملاحظة قصيرة مفيدة عن الوجبة (بديل أخف أو ما يرفع البروتين)، أو نص فارغ"}`;

const SUGGEST = `You are a dietitian in Oman. Suggest ONE practical meal the person can eat now that fits the remaining calories and protein, using food easily found in Oman (home cooking, supermarket, or common restaurants). Respect dislikes/allergies. Do not repeat what they already ate today.
${STYLE}
Return ONLY JSON: {"title_ar":"اسم الوجبة","why_ar":"لماذا تناسبك الآن في جملة","items":[{"name_ar":"","portion_ar":"","kcal":0,"p":0,"c":0,"f":0}],"steps_ar":["خطوة تحضير قصيرة"],"total":{"kcal":0,"p":0,"c":0,"f":0}}`;

const COACH = `You are a personal fat-loss coach (nutrition + training). Review the person's last days of data and give an honest, specific, motivating review. Base everything on the numbers given; do not invent data. Mention real numbers. Days with logged_food=false are NOT zero-calorie days: they are days without logging. Safe pace = 0.25–1% of body weight per week. If intake is often far below the safe minimum, warn kindly. If there is very little data, say what to log.
${STYLE}
Return ONLY JSON: {"headline_ar":"جملة تلخص الأسبوع","score":0-100,"wins_ar":["إنجاز"],"fixes_ar":["شيء واحد محدد يتحسن"],"tomorrow_ar":["مهمة واضحة لبكرة"],"tip_ar":"نصيحة قصيرة"}`;

const LABEL = `You read photos of a packaged food product for a diet app in Oman: the nutrition facts table (English and/or Arabic) and possibly the front of the pack.
Read ONLY what is printed. Prefer the "per 100 g / 100 ml" column; if only "per serving" exists, give per-serving values and the serving size in grams/ml.
Energy: use kcal; if only kJ is printed, divide by 4.184. Sodium in mg (if only salt in g: sodium mg = salt g × 400).
If the photo is not a nutrition label or food package, set "ok": false.
${STYLE}
Return ONLY JSON: {"ok":true,"name_ar":"اسم المنتج بالعربي إن ظهر أو ترجمة قصيرة","brand":"","basis":"100g|serving","serving_g":0,"serving_text":"حصة كما هي مكتوبة","kcal":0,"p":0,"c":0,"f":0,"sugar":0,"fiber":0,"satfat":0,"sodium_mg":0,"liquid":false,"confidence":0-100}`;

type Img = { mime: string; data: string };
type Step = [string, boolean, number]; // model, low thinking, timeout ms
// fast model first (2–3 s); bigger models only as fallbacks
const FAST: Step[] = [["gemini-3.5-flash-lite", false, 30000], ["gemini-3.8-flash", true, 40000], ["gemini-flash-latest", false, 30000]];
const SMART: Step[] = FAST; // gemini-3.8-flash took >25 s here, so the fast model leads everywhere
async function gemini(key: string, prompt: string, imgs: Img[], chain: Step[]) {
  const parts: unknown[] = [{ text: prompt }];
  for (const i of imgs) parts.push({ inline_data: { mime_type: i.mime, data: i.data } });
  let last = "";
  for (const [m, think, ms] of chain) {
    try {
      const gc: any = { responseMimeType: "application/json", maxOutputTokens: 6000, temperature: 0.4 };
      if (think) gc.thinkingConfig = { thinkingLevel: "low" };
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: gc }),
        signal: AbortSignal.timeout(ms),
      });
      const j = await r.json();
      if (!r.ok) { last = `${m}: ${r.status} ${j?.error?.message || ""}`.slice(0, 300); console.warn("gemini", last); continue; }
      const t = (j.candidates?.[0]?.content?.parts || []).filter((p: any) => !p.thought).map((p: any) => p.text || "").join("");
      if (t) return { text: t, model: m };
      last = `${m}: empty`;
    } catch (e) { last = `${m}: ${e}`; console.warn("gemini", last); }
  }
  throw new Error(last);
}
async function openai(key: string, prompt: string, imgs: Img[]) {
  const m = Deno.env.get("OPENAI_MODEL") || "gpt-5";
  const content: unknown[] = [{ type: "text", text: prompt }];
  for (const i of imgs) content.push({ type: "image_url", image_url: { url: `data:${i.mime};base64,${i.data}` } });
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: m, messages: [{ role: "user", content }], response_format: { type: "json_object" } }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`openai ${r.status}`);
  return { text: j.choices[0].message.content, model: m };
}
function parse(t: string) { const s = t.indexOf("{"), e = t.lastIndexOf("}"); return JSON.parse(t.slice(s, e + 1)); }
async function ai(prompt: string, imgs: Img[] = [], chain: Step[] = FAST) {
  const G = Deno.env.get("GEMINI_API_KEY"), O = Deno.env.get("OPENAI_API_KEY");
  const errs: string[] = [];
  if (G) try { const o = await gemini(G, prompt, imgs, chain); return { json: parse(o.text), model: o.model }; } catch (e) { errs.push(String(e)); }
  if (O) try { const o = await openai(O, prompt, imgs); return { json: parse(o.text), model: o.model }; } catch (e) { errs.push(String(e)); }
  throw new Error(errs.join(" | ").slice(0, 600) || "no_key");
}
const num = (x: any, max = 20000) => Math.max(0, Math.min(max, Math.round(Number(x) || 0)));
const str = (x: any, n = 120) => String(x ?? "").replace(/[Ѐ-ӿ぀-鿿]/g, "").slice(0, n);
const food = (i: any) => ({ name_ar: str(i?.name_ar, 80), portion_ar: str(i?.portion_ar, 80), grams: num(i?.grams, 5000), kcal: num(i?.kcal, 6000), p: num(i?.p, 500), c: num(i?.c, 800), f: num(i?.f, 400), confidence: num(i?.confidence, 100) });

// ---------- shared product database (barcodes) + web search by barcode ----------
const CODE = /^\d{6,14}$/;
const UA2 = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Safari/537.36";
const dec = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
async function ddg(q: string) {
  const r = await fetch("https://html.duckduckgo.com/html/?q=" + encodeURIComponent(q), { headers: { "user-agent": UA2, "accept-language": "en,ar" }, signal: AbortSignal.timeout(9000) });
  const h = await r.text();
  return [...h.matchAll(/class="result__a" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g)].slice(0, 8).map((m) => {
    let u = m[1]; const uu = u.match(/uddg=([^&]+)/); if (uu) u = decodeURIComponent(uu[1]);
    return { url: u, title: dec(m[2]), snippet: dec(m[3]) };
  });
}
async function bing(q: string) {
  const r = await fetch("https://www.bing.com/search?setlang=en&q=" + encodeURIComponent(q), { headers: { "user-agent": UA2, "accept-language": "en,ar" }, signal: AbortSignal.timeout(9000) });
  const h = await r.text();
  return [...h.matchAll(/<li class="b_algo"[\s\S]*?<h2[^>]*><a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a><\/h2>([\s\S]*?)<\/li>/g)].slice(0, 8).map((m) => ({ url: m[1].replace(/&amp;/g, "&"), title: dec(m[2]), snippet: dec((m[3].match(/<p[^>]*>([\s\S]*?)<\/p>/) || ["", ""])[1]).slice(0, 300) }));
}
async function pageText(url: string) {
  try {
    const r = await fetch(url, { headers: { "user-agent": UA2, "accept-language": "en,ar" }, signal: AbortSignal.timeout(7000), redirect: "follow" });
    if (!r.ok || !/html|text/.test(r.headers.get("content-type") || "")) return "";
    const h = (await r.text()).slice(0, 400000).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/gi, " ");
    return dec(h).slice(0, 5000);
  } catch { return ""; }
}
async function getHtml(url: string, ms = 8000) {
  const r = await fetch(url, { headers: { "user-agent": UA2, "accept-language": "en,ar;q=0.8", accept: "text/html" }, signal: AbortSignal.timeout(ms), redirect: "follow" });
  return r.ok ? (await r.text()).slice(0, 500000) : "";
}
// مصادر باركود مباشرة (تقبل طلبات الخادم) + محركات بحث كاحتياط
async function srcBarcodeList(code: string) {
  const h = await getHtml(`https://barcode-list.com/barcode/EN/barcode-${code}/Search.htm`);
  const t = (h.match(/<title>([^<]*)/) || [])[1] || "";
  return t.includes(code) && !/not found|unknown/i.test(t) ? [{ url: `https://barcode-list.com/barcode/EN/barcode-${code}/Search.htm`, title: dec(t), snippet: "" }] : [];
}
async function srcGoUpc(code: string) {
  const h = await getHtml(`https://go-upc.com/search?q=${code}`);
  const name = dec((h.match(/<h1 class="product-name"[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || "");
  if (!name) return [];
  const body = dec((h.match(/<div class="product-details"[\s\S]*?<\/table>/) || h.match(/<table[\s\S]*?<\/table>/) || [""])[0]).slice(0, 1500);
  const nut = dec((h.match(/Nutrition Facts[\s\S]{0,3000}/i) || [""])[0]).slice(0, 1500);
  return [{ url: `https://go-upc.com/search?q=${code}`, title: `${name} — barcode ${code}`, snippet: (body + " " + nut).slice(0, 2000) }];
}
async function srcFoodFactor(code: string) {
  const h = await getHtml(`https://www.foodfactor.net/produits/${code}/p.php?code=${code}`);
  const t = (h.match(/<title>([^<]*)/) || [])[1] || "";
  return t.includes(code) ? [{ url: `https://www.foodfactor.net/produits/${code}/`, title: dec(t), snippet: dec(h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "")).slice(0, 1200) }] : [];
}
async function webLookup(code: string) {
  const used: string[] = [];
  const tries = await Promise.allSettled([srcBarcodeList(code), srcGoUpc(code), srcFoodFactor(code)]);
  let res = tries.flatMap((t, i) => (t.status === "fulfilled" && t.value.length ? (used.push(["barcode-list", "go-upc", "foodfactor"][i]), t.value) : []));
  if (res.length < 2) {
    for (const [nm, f] of [["ddg", ddg], ["bing", bing]] as const) {
      try { const x = (await f(code)).filter((y) => (y.title + y.snippet + y.url).includes(code)); if (x.length) { used.push(nm); res = res.concat(x); break; } } catch (e) { console.warn(nm, String(e)); }
    }
  }
  return { results: res.slice(0, 8), pages: [] as { url: string; text: string }[], used };
}
const WEB = `You identify a packaged food/drink from its barcode for a diet app in Oman / the Gulf, using ONLY the web search results and page texts given below.
Barcode: {CODE}
Rules:
- Accept a product only if a result/page explicitly shows THIS exact barcode for it. Otherwise return {"found":false}.
- Name: a clear Arabic name (translate if needed) keeping brand + size (e.g. «حليب صفوة كامل الدسم 200 مل»).
- Nutrition per 100 g (or per 100 ml for drinks): if a page states it for this exact product, copy it and set "n_source":"page".
  If not stated, give typical values for this exact kind of product (brand/category, e.g. full cream milk ≈ 62 kcal, 3.2 g protein, 4.7 g carbs, 3.3 g fat per 100 ml) and set "n_source":"estimate".
- sodium in mg. Western digits.
Answer with ONLY JSON:
{"found":true,"name_ar":"","name_en":"","brand":"","qty":"","liquid":false,"n":{"k":0,"p":0,"c":0,"f":0,"sugar":null,"fiber":null,"satfat":null,"sodium":null},"n_source":"page|estimate","serving_g":null,"serving_text":"","confidence":0-100,"source_url":""}`;
const nv = (x: any, max: number) => (x == null || x === "" || isNaN(Number(x)) ? null : Math.max(0, Math.min(max, Math.round(Number(x) * 10) / 10)));
function cleanN(n: any) { return { k: nv(n?.k, 950), p: nv(n?.p, 100), c: nv(n?.c, 100), f: nv(n?.f, 100), sugar: nv(n?.sugar, 100), fiber: nv(n?.fiber, 100), satfat: nv(n?.satfat, 100), sodium: nv(n?.sodium, 40000) }; }

// ---------- watch / Apple Health sync (Health Auto Export REST API, or a simple JSON) ----------
async function sha(s: string) {
  const b = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("qiwam:" + s)));
  return [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
}
const TOKEN = /^[a-f0-9]{32}$/;
const n = (x: any) => (typeof x === "number" ? x : parseFloat(String(x ?? "").replace(",", "."))) || 0;
const r1 = (x: number, d = 1) => Math.round(x * 10 ** d) / 10 ** d;
const dayOf = (s: any) => { const m = String(s || "").match(/(\d{4}-\d{2}-\d{2})/); return m ? m[1] : ""; };
// Health Auto Export metric name → our key and how to combine within one day
const SUM: Record<string, string> = { step_count: "steps", active_energy: "active", basal_energy_burned: "basal", walking_running_distance: "dist", flights_climbed: "flights", apple_exercise_time: "exmin", apple_stand_hour: "stand", time_in_daylight: "daylight" };
const AVG: Record<string, string> = { resting_heart_rate: "rhr", heart_rate_variability: "hrv", blood_oxygen_saturation: "spo2", respiratory_rate: "resp", walking_heart_rate_average: "walkhr", vo2_max: "vo2", body_temperature: "temp", weight_body_mass: "weight", body_fat_percentage: "fat" };
function parseHAE(body: any) {
  const metrics: any[] = body?.data?.metrics || body?.metrics || [];
  const days: Record<string, any> = {};
  const D = (d: string) => (days[d] ||= {});
  for (const m of metrics.slice(0, 80)) {
    const name = String(m?.name || ""), unit = String(m?.units || "").toLowerCase();
    const rows: any[] = Array.isArray(m?.data) ? m.data.slice(0, 5000) : [];
    if (SUM[name]) {
      const acc: Record<string, number> = {};
      for (const r of rows) { const d = dayOf(r.date); if (d) acc[d] = (acc[d] || 0) + n(r.qty); }
      for (const [d, v] of Object.entries(acc)) {
        let x = v;
        if ((name === "active_energy" || name === "basal_energy_burned") && unit === "kj") x = v / 4.184;
        if (name === "walking_running_distance" && unit === "mi") x = v * 1.609;
        if (name === "walking_running_distance" && unit === "m") x = v / 1000;
        D(d)[SUM[name]] = r1(x, name === "walking_running_distance" ? 2 : 0);
      }
    } else if (AVG[name]) {
      const acc: Record<string, number[]> = {};
      for (const r of rows) { const d = dayOf(r.date); const v = n(r.qty ?? r.Avg); if (d && v) (acc[d] ||= []).push(v); }
      for (const [d, vs] of Object.entries(acc)) {
        let x = name === "weight_body_mass" ? vs[vs.length - 1] : vs.reduce((a, b) => a + b, 0) / vs.length;
        if (name === "weight_body_mass" && unit === "lb") x = x * 0.4536;
        if ((name === "blood_oxygen_saturation" || name === "body_fat_percentage") && x <= 1) x = x * 100;
        D(d)[AVG[name]] = r1(x, 1);
      }
    } else if (name === "heart_rate") {
      const acc: Record<string, { mn: number; mx: number; s: number; c: number }> = {};
      for (const r of rows) {
        const d = dayOf(r.date); if (!d) continue;
        const a = (acc[d] ||= { mn: 999, mx: 0, s: 0, c: 0 });
        const avg = n(r.Avg ?? r.avg ?? r.qty), mn = n(r.Min ?? r.min ?? avg), mx = n(r.Max ?? r.max ?? avg);
        if (!avg) continue;
        a.mn = Math.min(a.mn, mn); a.mx = Math.max(a.mx, mx); a.s += avg; a.c++;
      }
      for (const [d, a] of Object.entries(acc)) if (a.c) Object.assign(D(d), { hrmin: Math.round(a.mn), hrmax: Math.round(a.mx), hravg: Math.round(a.s / a.c) });
    } else if (name === "sleep_analysis") {
      for (const r of rows) {
        // aggregated rows: hours; sleep that ends in the morning belongs to that morning's date
        const d = dayOf(r.sleepEnd || r.date); if (!d) continue;
        const asleep = n(r.totalSleep ?? r.asleep) || (n(r.core) + n(r.deep) + n(r.rem));
        if (!asleep) continue;
        const prev = D(d).sleep || 0;
        if (asleep * 60 < prev) continue; // keep the main sleep of the night
        Object.assign(D(d), { sleep: Math.round(asleep * 60), deep: Math.round(n(r.deep) * 60), rem: Math.round(n(r.rem) * 60), core: Math.round(n(r.core) * 60), awake: Math.round(n(r.awake) * 60),
          sleepStart: String(r.sleepStart || r.inBedStart || "").slice(11, 16), sleepEnd: String(r.sleepEnd || r.inBedEnd || "").slice(11, 16) });
      }
    }
  }
  const wos = (body?.data?.workouts || body?.workouts || []).slice(0, 100).map((w: any) => {
    const kcal = n(w.activeEnergyBurned?.qty ?? w.activeEnergy?.qty ?? w.activeEnergy ?? w.totalEnergy?.qty);
    const ku = String(w.activeEnergyBurned?.units ?? w.activeEnergy?.units ?? "kcal").toLowerCase();
    const start = String(w.start || "").slice(0, 19);
    const dur = n(w.duration) > 600 * 60 ? n(w.duration) / 60 : n(w.duration); // seconds (v2) or minutes (v1)
    return { name: String(w.name || "تمرين").slice(0, 60), start, min: Math.round(dur > 300 ? dur / 60 : dur), kcal: Math.round(ku === "kj" ? kcal / 4.184 : kcal),
      hr: Math.round(n(w.avgHeartRate?.qty ?? w.heartRate?.avg?.qty ?? w.avgHeartRate)), dist: r1(n(w.distance?.qty ?? w.distance), 2) };
  }).filter((w: any) => /^\d{4}-\d{2}-\d{2}/.test(w.start));
  return { days, wos };
}
// simple format (e.g. from an iOS Shortcut): {date:"YYYY-MM-DD", steps, active, rhr, hravg, hrmin, hrmax, sleep(min), weight, hrv, spo2}
function parseSimple(body: any) {
  const days: Record<string, any> = {};
  for (const e of (Array.isArray(body?.days) ? body.days : [body]).slice(0, 60)) {
    const d = dayOf(e?.date); if (!d) continue;
    const o: any = {};
    for (const k of ["steps", "active", "basal", "dist", "rhr", "hravg", "hrmin", "hrmax", "sleep", "deep", "rem", "weight", "hrv", "spo2"]) if (e[k] != null && n(e[k])) o[k] = r1(n(e[k]), 1);
    if (Object.keys(o).length) days[d] = o;
  }
  return { days, wos: [] };
}
async function healthPush(req: Request, token: string) {
  if (!TOKEN.test(token)) return J(req, { error: "bad_token" }, 400);
  const raw = await req.text();
  if (raw.length > 6_000_000) return J(req, { error: "too_big" }, 413);
  let body: any; try { body = JSON.parse(raw); } catch { return J(req, { error: "bad_json" }, 400); }
  const { days, wos } = body?.data?.metrics || body?.metrics || body?.data?.workouts ? parseHAE(body) : parseSimple(body);
  const { data, error } = await sb.rpc("qiwam_health_put", { p_key: await sha(token), p_days: days, p_workouts: wos });
  if (error) { console.error("health_put", error.message); return J(req, { error: "db" }, 500); }
  return J(req, { ok: true, days_received: Object.keys(days).length, workouts: wos.length, stored_days: data?.days });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  const ready = !!(Deno.env.get("GEMINI_API_KEY") || Deno.env.get("OPENAI_API_KEY"));
  if (req.method === "GET") return J(req, { ready, v: 4 });
  if (req.method !== "POST") return J(req, { error: "method" }, 405);
  // watch data pushed by Health Auto Export: POST ?op=health&t=<token>  (token may also come in the x-qiwam-token header)
  const u = new URL(req.url);
  if (u.searchParams.get("op") === "health") return await healthPush(req, String(u.searchParams.get("t") || req.headers.get("x-qiwam-token") || "").toLowerCase());
  let body: any;
  try { body = await req.json(); } catch { return J(req, { error: "bad_json" }, 400); }
  const op = String(body?.op || "");
  if (op === "health_get") {
    const t = String(body.token || "").toLowerCase();
    if (!TOKEN.test(t)) return J(req, { error: "bad_token" }, 400);
    const { data } = await sb.rpc("qiwam_health_get", { p_key: await sha(t) });
    return J(req, { ok: true, ...(data || { days: {}, workouts: [], updated_at: null, pushes: 0 }) });
  }
  if (op === "product_get") {
    const code = String(body.code || "");
    if (!CODE.test(code)) return J(req, { error: "bad_code" }, 400);
    const { data } = await sb.rpc("qiwam_product_get", { p_code: code });
    if (!data) await sb.rpc("qiwam_miss", { p_code: code });
    return J(req, { ok: true, product: data || null });
  }
  if (op === "product_put") {
    const code = String(body.code || ""), p = body.product || {};
    const n = cleanN(p.n);
    if (!CODE.test(code) || !str(p.name, 120).trim() || n.k == null) return J(req, { error: "bad_input" }, 400);
    const ip0 = (req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "?").split(",")[0].trim();
    const { data: rl0 } = await sb.rpc("qiwam_hit", { p_ip: ip0, p_op: "put" });
    if (rl0 && rl0.ok === false) return J(req, { error: "rate" }, 429);
    const src = ["label", "user"].includes(p.source) ? p.source : "user";
    const { data } = await sb.rpc("qiwam_product_put", { p_code: code, p: { name: str(p.name, 120), brand: str(p.brand, 80), qty: str(p.qty, 40), n, serving: nv(p.serving, 5000), serving_text: str(p.serving_text, 60), liquid: !!p.liquid, source: src } });
    return J(req, { ok: true, ...(data || {}) });
  }
  if (!ready) return J(req, { error: "not_ready" }, 503);
  if (!["meal", "suggest", "coach", "label", "barcode_web"].includes(op)) return J(req, { error: "bad_op" }, 400);
  const ip = (req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "?").split(",")[0].trim();
  const { data: rl } = await sb.rpc("qiwam_hit", { p_ip: ip, p_op: op });
  if (rl && rl.ok === false) return J(req, { error: "rate", why: rl.why }, 429);
  try {
    if (op === "meal") {
      const text = str(body.text, 600).trim();
      const imgs: Img[] = (Array.isArray(body?.images) ? body.images : []).slice(0, 2)
        .filter((i: any) => typeof i?.data === "string" && /^image\/(jpeg|png|webp)$/.test(i?.mime) && i.data.length < 2_800_000);
      if (!text && !imgs.length) return J(req, { error: "bad_input" }, 400);
      const o = await ai(`${MEAL}\n\nWhat the person wrote: ${text || "(photo only)"}`, imgs, FAST);
      const items = (Array.isArray(o.json?.items) ? o.json.items : []).slice(0, 12).map(food).filter((i: any) => i.name_ar && i.kcal > 0);
      return J(req, { ok: true, items, note_ar: str(o.json?.note_ar, 300), model: o.model });
    }
    if (op === "barcode_web") {
      const code = String(body.code || "");
      if (!CODE.test(code)) return J(req, { error: "bad_code" }, 400);
      const w = await webLookup(code);
      if (!w.results.length) return J(req, { ok: true, found: false, why: "no_results", used: w.used });
      const ctx = "SEARCH RESULTS:\n" + w.results.map((x, i) => `${i + 1}. ${x.title}\n${x.url}\n${x.snippet}`).join("\n\n") + (w.pages.length ? "\n\nPAGE TEXTS:\n" + w.pages.map((p) => `### ${p.url}\n${p.text}`).join("\n\n") : "");
      const o = await ai(WEB.replace("{CODE}", code) + "\n\n" + ctx, [], FAST);
      const r = o.json || {};
      const n = cleanN(r.n);
      if (!(r.found === true && str(r.name_ar || r.name_en, 120).trim() && n.k != null && num(r.confidence, 100) >= 50)) return J(req, { ok: true, found: false, why: "not_matched" });
      const est = r.n_source !== "page";
      const prod = { name: str(r.name_ar || r.name_en, 120).replace(/[«»"]/g, "").trim(), brand: str(r.brand, 80), qty: str(r.qty, 40), n, serving: nv(r.serving_g, 5000), serving_text: str(r.serving_text, 60), liquid: !!r.liquid, source: "web", estimate: est };
      await sb.rpc("qiwam_product_put", { p_code: code, p: prod });
      return J(req, { ok: true, found: true, product: { code, ...prod, name_en: str(r.name_en, 120), confidence: num(r.confidence, 100), url: str(r.source_url, 300) || w.results[0]?.url || "" }, model: o.model });
    }
    if (op === "label") {
      const imgs: Img[] = (Array.isArray(body?.images) ? body.images : []).slice(0, 2)
        .filter((i: any) => typeof i?.data === "string" && /^image\/(jpeg|png|webp)$/.test(i?.mime) && i.data.length < 2_800_000);
      if (!imgs.length) return J(req, { error: "no_image" }, 400);
      const o = await ai(LABEL, imgs, FAST);
      const r = o.json || {}; const f = (x: any, m = 2000) => Math.max(0, Math.min(m, Math.round((Number(x) || 0) * 10) / 10));
      return J(req, { ok: r.ok !== false, name_ar: str(r.name_ar, 80), brand: str(r.brand, 60), basis: r.basis === "serving" ? "serving" : "100g", serving_g: f(r.serving_g, 2000), serving_text: str(r.serving_text, 60),
        kcal: f(r.kcal, 1000), p: f(r.p, 100), c: f(r.c, 100), f: f(r.f, 100), sugar: f(r.sugar, 100), fiber: f(r.fiber, 100), satfat: f(r.satfat, 100), sodium_mg: f(r.sodium_mg, 10000), liquid: !!r.liquid, confidence: num(r.confidence, 100), model: o.model });
    }
    if (op === "suggest") {
      const ctx = { remaining_kcal: num(body.kcal, 5000), remaining_protein_g: num(body.p, 400), meal: str(body.meal, 20), dislikes: str(body.dislikes, 200), eaten_today: (Array.isArray(body.eaten) ? body.eaten : []).slice(0, 20).map((x: any) => str(x, 60)) };
      const o = await ai(`${SUGGEST}\n\nContext: ${JSON.stringify(ctx)}`, [], SMART);
      const r = o.json || {};
      return J(req, { ok: true, title_ar: str(r.title_ar, 80), why_ar: str(r.why_ar, 240), items: (Array.isArray(r.items) ? r.items : []).slice(0, 8).map(food), steps_ar: (Array.isArray(r.steps_ar) ? r.steps_ar : []).slice(0, 6).map((s: any) => str(s, 200)), total: food(r.total || {}), model: o.model });
    }
    const data = JSON.stringify(body.data || {}).slice(0, 8000);
    const o = await ai(`${COACH}\n\nDATA: ${data}`, [], SMART);
    const r = o.json || {};
    const L = (x: any, n = 4) => (Array.isArray(x) ? x : []).slice(0, n).map((s: any) => str(s, 220));
    return J(req, { ok: true, headline_ar: str(r.headline_ar, 200), score: num(r.score, 100), wins_ar: L(r.wins_ar), fixes_ar: L(r.fixes_ar, 3), tomorrow_ar: L(r.tomorrow_ar, 3), tip_ar: str(r.tip_ar, 260), model: o.model });
  } catch (e) {
    console.error("qiwam", op, String(e).slice(0, 600));
    return J(req, { error: "ai_failed", detail: op === "barcode_web" ? String(e).replace(/key=[^&\s]+/g, "").slice(0, 300) : undefined }, 502);
  }
});
