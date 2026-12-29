// RevenueCat buyers export: node analytics/rc-buyers.js  -> analytics/rc-buyers.json (gitignored data, no emails)
// Lists every customer, fetches subscriptions for each, keeps only customers who ever had one.
const fs = require("fs"), path = require("path"), https = require("https");
const env = fs.readFileSync(path.join(__dirname, "..", ".env"), "utf8");
const KEY = env.match(/^REVENUECAT_SECRET_KEY=["']?([^"'\r\n]+)/m)[1];
const P = "proj466844a2";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = (url) => new Promise((res, rej) => {
  https.get(url, { headers: { Authorization: `Bearer ${KEY}` } }, (s) => {
    let d = ""; s.on("data", (c) => (d += c));
    s.on("end", () => (s.statusCode === 429 ? res({ retry: +(s.headers["retry-after"] || 5) }) : s.statusCode < 300 ? res(JSON.parse(d)) : rej(new Error(`${s.statusCode} ${d.slice(0, 300)}`))));
  }).on("error", rej);
});
const fetchJ = async (url) => {
  for (let tries = 0; ; tries++) {
    let r;
    try { r = await get(url); } catch (e) { if (tries >= 5 || !/ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket/i.test(e.message)) throw e; await sleep(2000 * (tries + 1)); continue; }
    if (!r.retry) return r; await sleep(r.retry * 1000);
  }
};

(async () => {
  const customers = [];
  let next = `https://api.revenuecat.com/v2/projects/${P}/customers?limit=1000`;
  while (next) { const r = await fetchJ(next); customers.push(...r.items); next = r.next_page; }
  console.error(`customers: ${customers.length}`);
  const buyers = [];
  for (let i = 0; i < customers.length; i++) {
    const c = customers[i];
    const s = await fetchJ(`https://api.revenuecat.com/v2/projects/${P}/customers/${encodeURIComponent(c.id)}/subscriptions?limit=50`);
    if (s.items && s.items.length) {
      buyers.push({
        id: c.id, country: c.last_seen_country, platform: c.last_seen_platform,
        first_seen: new Date(c.first_seen_at).toISOString().slice(0, 10),
        last_seen: new Date(c.last_seen_at).toISOString().slice(0, 10),
        subs: s.items.map((x) => ({
          product: x.product_id, store: x.store, status: x.status, gives_access: x.gives_access,
          auto_renewal: x.auto_renewal_status, start: x.starts_at && new Date(x.starts_at).toISOString().slice(0, 10),
          period_type: x.current_period?.type || x.pending_changes?.type || null,
          revenue_usd: x.total_revenue_in_usd?.gross ?? null, sandbox: x.environment === "sandbox",
        })),
      });
    }
    if (i % 200 === 0) console.error(`${i}/${customers.length}, buyers so far ${buyers.length}`);
    await sleep(130); // stay under ~480 req/min
  }
  fs.writeFileSync(path.join(__dirname, "rc-buyers.json"), JSON.stringify(buyers, null, 1));
  console.error(`done: ${buyers.length} customers with subscriptions -> analytics/rc-buyers.json`);
})().catch((e) => { console.error(e.message); process.exit(1); });
