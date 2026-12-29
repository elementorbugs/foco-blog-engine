// Responsive HTML twins of the showcase-card look, for content that must stay readable on a phone:
// dayHtml (an example day as color blocks, same spec as scripts/day-schedule-figure.js), gridHtml (2-4 tinted cards,
// optional green "fix" chip) and firstThenHtml (first-then board rows). Columns stack under 700px.
// Light articles force text colours with !important, so every colour here is !important too (inline ink included).
// CSS is one line: wpautop() puts <br/> into multi-line <style> blocks.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const A = '.blog-single article ';

const CSS = [
  `${A}.vsd{background:#FAF8FD;background-image:linear-gradient(rgba(22,15,34,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(22,15,34,.03) 1px,transparent 1px);background-size:32px 32px;border:1px solid #E7E0F5;border-radius:18px;padding:22px;margin:28px 0;color:#1E1733!important}`,
  `${A}.vsd-head{display:flex;justify-content:space-between;align-items:flex-end;gap:14px;flex-wrap:wrap;margin-bottom:16px}`,
  `${A}.vsd-badge{display:inline-block;color:#fff!important;font-size:12px;font-weight:800;letter-spacing:1px;text-transform:uppercase;padding:5px 11px;border-radius:999px;margin-bottom:8px}`,
  `${A}.vsd-title{display:block;font-size:26px;font-weight:800;color:#160F22!important;letter-spacing:-.5px;line-height:1.15}`,
  `${A}.vsd-must{background:linear-gradient(135deg,#7C3AED,#9F67FA);border-radius:14px;padding:10px 16px;box-shadow:0 10px 24px -12px rgba(91,33,182,.55)}`,
  `${A}.vsd-mk{display:block;font-size:11px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#EDE4FF!important}`,
  `${A}.vsd-mv{display:block;font-size:17px;font-weight:800;color:#fff!important}`,
  `${A}.vsd-cols{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:10px;align-items:stretch}`,
  `${A}.vsd-col{border-radius:16px;padding:12px 10px;display:flex;flex-direction:column;gap:7px;border:1px solid rgba(30,23,51,.06)}`,
  `${A}.vsd-lab{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:1px;margin:0 2px 2px}`,
  `${A}.vsd-it{background:rgba(255,255,255,.92);border-radius:11px;padding:8px 9px;display:flex;gap:8px;align-items:flex-start}`,
  `${A}.vsd-e{font-size:20px;line-height:1.15;flex:none}`,
  `${A}.vsd-t{display:block;font-size:11px;font-weight:800;color:#6D28D9!important}`,
  `${A}.vsd-x{display:block;font-size:13.5px;font-weight:700;color:#1E1733!important;line-height:1.3}`,
  `${A}.vsd-n{display:block;font-size:12px;color:#5B5370!important;line-height:1.35;margin-top:2px}`,
  `${A}.vsd-buf{border-radius:9px;padding:6px 10px;font-size:11px;font-weight:800;color:#9A4A0B!important;letter-spacing:.6px;text-transform:uppercase;background:repeating-linear-gradient(-45deg,#FFE7CC 0 9px,#FFF4E6 9px 18px)}`,
  `${A}.vsd-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}`,
  `${A}.vsd-tile{background:rgba(255,255,255,.92);border-radius:11px;padding:9px 4px 7px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:4px}`,
  `${A}.vsd-tile .vsd-e{font-size:26px}`,
  `${A}.vsd-tile .vsd-x{font-size:12px}`,
  `${A}.vsd-tip{display:block;margin-top:14px;font-size:14px;font-weight:600;color:#4A4560!important}`,
  `${A}.vsg{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:12px;margin:22px 0}`,
  `${A}.vsg-c{border-radius:16px;padding:16px;border:1px solid rgba(30,23,51,.06)}`,
  `${A}.vsg-h{display:flex;gap:10px;align-items:center;font-size:16px;font-weight:800;line-height:1.25}`,
  `${A}.vsg-h .vsd-e{font-size:26px}`,
  `${A}.vsg-p{display:block;font-size:14.5px;line-height:1.45;margin-top:8px;color:#3A3350!important}`,
  `${A}.vsg-fix{display:inline-block;margin-top:10px;font-size:13px;font-weight:700;color:#166534!important;background:#E7F7EE;border-radius:999px;padding:5px 11px}`,
  `${A}.vsft{display:flex;flex-direction:column;gap:10px}`,
  `${A}.vsft-row{display:flex;align-items:stretch;gap:10px}`,
  `${A}.vsft-card{flex:1;border-radius:16px;padding:14px 10px;display:flex;flex-direction:column;align-items:center;gap:6px;border:1px solid rgba(30,23,51,.06);text-align:center}`,
  `${A}.vsft-k{font-size:12px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase}`,
  `${A}.vsft-card .vsd-e{font-size:40px;line-height:1}`,
  `${A}.vsft-card .vsd-x{font-size:16px}`,
  `${A}.vsft-arrow{align-self:center;font-size:26px;font-weight:800;color:#7C3AED!important}`,
  `@media (max-width:700px){${A}.vsd{padding:16px}${A}.vsd-cols,${A}.vsg{grid-template-columns:1fr}${A}.vsd-title{font-size:22px}${A}.vsd-tiles{grid-template-columns:repeat(4,1fr)}${A}.vsd-x{font-size:15px}${A}.vsd-n{font-size:13px}${A}.vsd-e{font-size:22px}}`,
].join('');

const style = () => `<!-- wp:html --><style>${CSS}</style><!-- /wp:html -->`;

// fig: one entry of a day-schedule-figure.js spec (badge, title, mustdo, tip, tiles, columns[])
function dayHtml(fig) {
  const cols = fig.columns.map(c => {
    const body = fig.tiles
      ? `<div class="vsd-tiles">${c.items.map(i => `<div class="vsd-tile"><span class="vsd-e">${i.emoji}</span><span class="vsd-x">${esc(i.text)}</span></div>`).join('')}</div>`
      : c.items.map(i => i.buffer
        ? `<div class="vsd-buf">Buffer · ${esc(i.text || '15 min')}</div>`
        : `<div class="vsd-it"><span class="vsd-e">${i.emoji}</span><span>${i.time ? `<span class="vsd-t">${i.time}</span>` : ''}<span class="vsd-x">${esc(i.text)}</span>${i.note ? `<span class="vsd-n">${esc(i.note)}</span>` : ''}</span></div>`).join('');
    return `<div class="vsd-col" style="background:${c.bg}"><div class="vsd-lab" style="color:${c.ink} !important">${c.emoji} ${esc(c.label)}</div>${body}</div>`;
  }).join('');
  const must = fig.mustdo ? `<div class="vsd-must"><span class="vsd-mk">Today's one must-do</span><span class="vsd-mv">${esc(fig.mustdo)}</span></div>` : '';
  return `<!-- wp:html --><div class="vsd"><div class="vsd-head"><div><span class="vsd-badge" style="background:${fig.badgeColor || '#6D28D9'}">${esc(fig.badge)}</span><span class="vsd-title">${esc(fig.title)}</span></div>${must}</div><div class="vsd-cols" style="--n:${fig.columns.length}">${cols}</div>${fig.tip ? `<span class="vsd-tip">💡 ${esc(fig.tip)}</span>` : ''}</div><!-- /wp:html -->`;
}

// cards: [{ emoji, head, text, fix?, bg, ink }]
function gridHtml(cards, cols = cards.length) {
  const cs = cards.map(c => `<div class="vsg-c" style="background:${c.bg}"><div class="vsg-h" style="color:${c.ink} !important"><span class="vsd-e">${c.emoji}</span>${esc(c.head)}</div><span class="vsg-p">${esc(c.text)}</span>${c.fix ? `<span class="vsg-fix">✓ ${esc(c.fix)}</span>` : ''}</div>`).join('');
  return `<!-- wp:html --><div class="vsg" style="--n:${cols}">${cs}</div><!-- /wp:html -->`;
}

// rows: [[firstEmoji, firstText, thenEmoji, thenText]]
function firstThenHtml(rows, { badge = 'First-then board', title = 'One hard thing, then a good thing' } = {}) {
  const rs = rows.map(([fe, ft, te, tt]) => `<div class="vsft-row"><div class="vsft-card" style="background:#DBEAFE"><span class="vsft-k" style="color:#1E40AF !important">First</span><span class="vsd-e">${fe}</span><span class="vsd-x">${esc(ft)}</span></div><span class="vsft-arrow">→</span><div class="vsft-card" style="background:#FEF3C7"><span class="vsft-k" style="color:#92400E !important">Then</span><span class="vsd-e">${te}</span><span class="vsd-x">${esc(tt)}</span></div></div>`).join('');
  return `<!-- wp:html --><div class="vsd"><div class="vsd-head"><div><span class="vsd-badge" style="background:#047857">${esc(badge)}</span><span class="vsd-title">${esc(title)}</span></div></div><div class="vsft">${rs}</div></div><!-- /wp:html -->`;
}

module.exports = { style, dayHtml, gridHtml, firstThenHtml };
