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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  const ready = !!(Deno.env.get("GEMINI_API_KEY") || Deno.env.get("OPENAI_API_KEY"));
  if (req.method === "GET") return J(req, { ready, v: 3 });
  if (req.method !== "POST") return J(req, { error: "method" }, 405);
  let body: any;
  try { body = await req.json(); } catch { return J(req, { error: "bad_json" }, 400); }
  if (!ready) return J(req, { error: "not_ready" }, 503);
  const op = String(body?.op || "");
  if (!["meal", "suggest", "coach"].includes(op)) return J(req, { error: "bad_op" }, 400);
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
    return J(req, { error: "ai_failed" }, 502);
  }
});
