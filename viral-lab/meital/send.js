// Email a Meital video to Adi (Gmail app password or Resend from the project .env, same as foco-video/carousel/send.js).
//   node viral-lab/meital/send.js <video.mp4> ["subject"] ["note"]
// Re-encodes to ~18 MB so it fits Gmail's 25 MB limit; the full-quality file stays where it is.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const FV = path.join(__dirname, "..", "..", "foco-video", "node_modules");
const nodemailer = require(path.join(FV, "nodemailer"));
const [src, subjectArg, note = ""] = process.argv.slice(2);
if (!src || !fs.existsSync(src)) { console.error("usage: node send.js <video.mp4> [subject] [note]"); process.exit(1); }

const env = {};
const envFile = path.join(__dirname, "..", "..", ".env");
if (fs.existsSync(envFile)) for (const l of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) { const m = l.match(/^([A-Z_]+)\s*=\s*"?(.+?)"?\s*$/); if (m) env[m[1]] = m[2]; }
const E = (k) => process.env[k] || env[k];
const user = E("GMAIL_USER"), pass = E("GMAIL_APP_PASSWORD"), resendKey = E("RESEND_API_KEY"), to = E("MAIL_TO") || user;
if (!to || (!pass && !resendKey)) { console.error("need GMAIL_USER + GMAIL_APP_PASSWORD (or RESEND_API_KEY) in .env"); process.exit(1); }

const dur = +cp.execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src]).toString().trim();
const kbps = Math.floor((18 * 8192) / dur) - 128;
const mailFile = src.replace(/\.mp4$/, "-email.mp4");
cp.execFileSync("ffmpeg", ["-y", "-v", "error", "-i", src, "-c:v", "libx264", "-b:v", `${kbps}k`, "-maxrate", `${kbps}k`, "-bufsize", `${kbps * 2}k`, "-c:a", "aac", "-b:a", "128k", mailFile]);
const when = new Date().toLocaleString("en-GB", { timeZone: "Asia/Jerusalem", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const mail = { to, subject: `${subjectArg || "Meital video: " + path.basename(src, ".mp4")} ${when}`, text: note || "הסרטון מצורף.", attachments: [{ filename: path.basename(src), path: mailFile }] };

(async () => {
  if (pass) {
    let host = "smtp.gmail.com";
    try { host = (await require("dns").promises.resolve4("smtp.gmail.com"))[0]; } catch {}
    for (const [port, secure] of [[465, true], [587, false]]) {
      try {
        const t = nodemailer.createTransport({ host, port, secure, auth: { user, pass }, connectionTimeout: 15000, tls: { servername: "smtp.gmail.com" } });
        const info = await t.sendMail({ ...mail, from: `FOCO Meital <${user}>` });
        console.log("sent via gmail", port, info.messageId, (fs.statSync(mailFile).size / 1e6).toFixed(1) + "MB"); return;
      } catch (e) { console.error(`gmail ${port} failed: ${e.message}`); }
    }
  }
  if (!resendKey) process.exit(1);
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: "FOCO Meital <onboarding@resend.dev>", to: [to], subject: mail.subject, text: mail.text,
      attachments: [{ filename: path.basename(src), content: fs.readFileSync(mailFile).toString("base64") }] }) });
  console.log("resend", r.status, JSON.stringify(await r.json()));
})();
