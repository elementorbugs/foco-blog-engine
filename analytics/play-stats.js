// Play Console bulk reports: node analytics/play-stats.js [list <prefix> | get <object>]
const fs = require("fs"), path = require("path"), crypto = require("crypto"), https = require("https");
const SA = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "ga4-service-account.json"), "utf8"));
const BUCKET = "pubsite_prod_5557243325601749732";
const b64 = (o) => Buffer.from(typeof o === "string" ? o : JSON.stringify(o)).toString("base64url");
const req = (method, host, p, body, headers) => new Promise((res, rej) => {
  const r = https.request({ host, path: p, method, headers }, (s) => { const c = []; s.on("data", (d) => c.push(d)); s.on("end", () => { const b = Buffer.concat(c); s.statusCode < 300 ? res(b) : rej(new Error(`${s.statusCode} ${b.toString().slice(0, 400)}`)); }); });
  r.on("error", rej); r.end(body);
});
(async () => {
  const now = Math.floor(Date.now() / 1000);
  const u = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({ iss: SA.client_email, scope: "https://www.googleapis.com/auth/devstorage.read_only", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 })}`;
  const sig = crypto.createSign("RSA-SHA256").update(u).sign(SA.private_key, "base64url");
  const t = JSON.parse(await req("POST", "oauth2.googleapis.com", "/token", `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${u}.${sig}`, { "Content-Type": "application/x-www-form-urlencoded" })).access_token;
  const H = { Authorization: `Bearer ${t}` };
  const [cmd, arg = ""] = process.argv.slice(2);
  if (cmd === "get") {
    const b = await req("GET", "storage.googleapis.com", `/storage/v1/b/${BUCKET}/o/${encodeURIComponent(arg)}?alt=media`, null, H);
    process.stdout.write(b[0] === 0xff && b[1] === 0xfe ? b.slice(2).toString("utf16le") : b.toString());
    return;
  }
  const l = JSON.parse(await req("GET", "storage.googleapis.com", `/storage/v1/b/${BUCKET}/o?prefix=${encodeURIComponent(arg)}`, null, H));
  for (const o of l.items || []) console.log(o.updated, o.name);
})().catch((e) => { console.error(e.message); process.exit(1); });
