#!/usr/bin/env node
// Keeps a "Code Snippets" plugin snippet and its file in the repo in step, so a deploy never wipes
// a change that was made somewhere else (the room snippet had live-only edits on 2026-12-18).
//
//   node scripts/snippet-sync.js fetch  <id> <file>   save the live code to <file> and its hash to <file>.base
//   node scripts/snippet-sync.js deploy <id> <file>   push <file>, but only if live still matches <file>.base
//
// <file> holds the PHP the plugin stores (no leading "<?php"). deploy refuses when the live code has
// changed since the last fetch or deploy, so fetch, fold the live change in, then deploy. --force skips it.
// Credentials come from .env or the environment (WP_HOST, WP_USER, WP_APP_PASSWORD).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const env = { WP_HOST: process.env.WP_HOST, WP_USER: process.env.WP_USER, WP_APP_PASSWORD: process.env.WP_APP_PASSWORD };
if (fs.existsSync(path.join(root, '.env'))) {
  for (const raw of fs.readFileSync(path.join(root, '.env'), 'utf8').split('\n')) {
    const line = raw.trim(); const eq = line.indexOf('=');
    if (line && !line.startsWith('#') && eq > 0) env[line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
  }
}
const host = (env.WP_HOST || 'www.tryfoco.com').replace(/^https?:\/\//, '').replace(/\/$/, '');
const headers = { Authorization: 'Basic ' + Buffer.from(`${env.WP_USER}:${env.WP_APP_PASSWORD}`).toString('base64') };
const [cmd, id, file] = process.argv.slice(2);
const FORCE = process.argv.includes('--force');
const sha = (s) => crypto.createHash('sha256').update(s.replace(/\r\n/g, '\n').trim()).digest('hex');

async function getJson(url, opts = {}) {
  for (let i = 0; i < 3; i++) {
    const res = await fetch(url, { ...opts, headers: { ...headers, ...(opts.headers || {}) } });
    const text = await res.text();
    try { return { status: res.status, json: JSON.parse(text) }; } catch (e) { /* bot check page: wait and retry */ }
    await new Promise((r) => setTimeout(r, 15000));
  }
  throw new Error('no JSON from ' + url + ' (bot protection?)');
}

(async () => {
  if (!['fetch', 'deploy'].includes(cmd) || !/^\d+$/.test(id || '') || !file) {
    console.error('Usage: node scripts/snippet-sync.js fetch|deploy <id> <file> [--force]'); process.exit(1);
  }
  const abs = path.join(root, file);
  const api = `https://${host}/wp-json/code-snippets/v1/snippets/${id}`;
  const live = await getJson(api);
  if (live.status !== 200) throw new Error(`GET snippet ${id}: HTTP ${live.status}`);
  const liveCode = live.json.code || '';

  if (cmd === 'fetch') {
    fs.writeFileSync(abs, liveCode.replace(/\r\n/g, '\n').trimEnd() + '\n');
    fs.writeFileSync(abs + '.base', sha(liveCode) + '\n');
    console.log(`Saved snippet #${id} "${live.json.name}" (active ${live.json.active}) to ${file}`);
    return;
  }

  const code = fs.readFileSync(abs, 'utf8');
  const base = fs.existsSync(abs + '.base') ? fs.readFileSync(abs + '.base', 'utf8').trim() : '';
  if (!FORCE) {
    if (!base) throw new Error(`no ${file}.base: run fetch first`);
    if (sha(liveCode) !== base) throw new Error(`live snippet #${id} changed since the last fetch/deploy. Run fetch, fold the change in, then deploy`);
  }
  const put = await getJson(api, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, active: true }) });
  console.log(`snippet #${id}: HTTP ${put.status} | active ${put.json.active} | code_error ${JSON.stringify(put.json.code_error)}`);
  if (put.status >= 300 || put.json.code_error) throw new Error('deploy failed');
  fs.writeFileSync(abs + '.base', sha(put.json.code || code) + '\n');
  console.log(`Deployed ${file} to snippet #${id}`);
})().catch((e) => { console.error('FAILED:', e.message); process.exit(1); });
