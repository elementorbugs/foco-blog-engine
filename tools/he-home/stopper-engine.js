// The Hebrew stopwatch, /he/stopper/. Time is always "now minus start", so a sleeping or background tab never drifts.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var root = $('vt'), html = document.documentElement, KEY = 'foco-stopper-v1', TITLE = document.title;
  var S = { acc: 0, at: 0, laps: [], task: '', guess: '', cs: true, awake: false, beep: 0 };
  try { var o = JSON.parse(localStorage.getItem(KEY) || '{}'); Object.keys(S).forEach(function (k) { if (typeof o[k] === typeof S[k]) S[k] = o[k]; }); } catch (e) {}
  if (!Array.isArray(S.laps)) S.laps = [];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function track(n, p) { try { if (window.gtag) window.gtag('event', n, p || {}); } catch (e) {} }
  function now() { return S.acc + (S.at ? Math.max(0, Date.now() - S.at) : 0); }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function hms(ms) { var s = Math.floor(ms / 1000), h = Math.floor(s / 3600); return (h ? h + ':' : '') + two(Math.floor(s / 60) % 60) + ':' + two(s % 60); }
  function full(ms) { return hms(ms) + '.' + two(Math.floor(ms / 10) % 100); }
  function cells(t) { return t.replace(/\d/g, '<i>$&</i>'); }

  var last = '', lastSec = -1, raf = 0;
  function draw() {
    var ms = now(), m = hms(ms);
    if (m !== last) { $('st-main').innerHTML = cells(m); last = m; $('st-time').classList.toggle('st-long', m.length > 5); }
    $('st-cs').innerHTML = S.cs ? cells('.' + two(Math.floor(ms / 10) % 100)) : '';
    $('st-arc').setAttribute('stroke-dashoffset', String(100 - (ms % 60000) / 600));
    $('st-hand').setAttribute('transform', 'rotate(' + (ms % 60000) * 0.006 + ')');
    var sec = Math.floor(ms / 1000);
    if (sec !== lastSec) {
      if (S.at && S.beep && lastSec >= 0 && Math.floor(sec / (S.beep * 60)) > Math.floor(lastSec / (S.beep * 60))) ding();
      lastSec = sec;
      document.title = ms ? (S.at ? '▶ ' : '⏸ ') + m + ' | סטופר' : TITLE;
      if (S.laps.length) $('st-cur').textContent = full(ms - S.laps[S.laps.length - 1]).slice(0, -3);
    }
  }
  function frame() { draw(); raf = S.at && !document.hidden ? requestAnimationFrame(frame) : 0; }
  // background tabs get no animation frames: a slow tick keeps the tab title and the sound going
  setInterval(function () { if (S.at && document.hidden) draw(); }, 1000);

  function ui() {
    var on = !!S.at, has = now() > 0, hint = false;
    $('st-go').textContent = on ? 'עצירה' : has ? 'המשך' : 'התחלה';
    $('st-lap').hidden = !on; $('st-reset').hidden = on || !has;
    root.classList.toggle('vt-running', on);
    var g = parseFloat(S.guess), line = 'רווח להתחלה ולעצירה, L להקפה, R לאיפוס אחרי עצירה';
    if (has && !on && g > 0) {
      var d = Math.round((now() - g * 60000) / 60000);
      line = 'ניחשתם ' + mins(g) + ', לקח ' + hms(now()) + (d === 0 ? '. כמעט בדיוק כמו שחשבתם.' : ', בערך ' + mins(Math.abs(d)) + (d > 0 ? ' יותר' : ' פחות') + ' ממה שחשבתם.');
    }
    else hint = true;
    $('st-line').textContent = line; $('st-line').classList.toggle('st-keys', hint);
    laps(); draw(); awake();
  }
  function mins(n) { return n === 1 ? 'דקה' : n === 2 ? 'שתי דקות' : n + ' דקות'; }
  function laps() {
    var L = S.laps, box = $('st-laps'); box.hidden = !L.length; if (!L.length) return;
    var parts = L.map(function (t, i) { return t - (i ? L[i - 1] : 0); }), min = Math.min.apply(0, parts), max = Math.max.apply(0, parts), mark = L.length > 2 && min !== max;
    $('st-list').innerHTML = L.map(function (t, i) {
      var tag = mark && parts[i] === min ? '<b class="st-fast">הכי מהירה</b>' : mark && parts[i] === max ? '<b class="st-slow">הכי איטית</b>' : '';
      return '<tr><th scope="row">' + (i + 1) + tag + '</th><td dir="ltr">' + full(parts[i]) + '</td><td dir="ltr">' + full(t) + '</td></tr>';
    }).reverse().join('');
    $('st-cur').textContent = full(now() - L[L.length - 1]).slice(0, -3);
  }
  function start() { unlock(); S.at = Date.now(); lastSec = Math.floor(S.acc / 1000); save(); ui(); if (!raf) frame(); say('הסטופר רץ'); track('stopwatch_start'); }
  function pause() { S.acc = now(); S.at = 0; save(); ui(); say('נעצר על ' + hms(S.acc)); track('stopwatch_stop', { seconds: Math.round(S.acc / 1000) }); }
  function toggle() { S.at ? pause() : start(); }
  function lap() { if (!S.at) return; var t = now(); S.laps.push(t); save(); laps(); say('הקפה ' + S.laps.length + ', ' + hms(t)); track('stopwatch_lap'); }
  function reset() { if (S.at || !now()) return; S.acc = 0; S.laps = []; lastSec = -1; save(); ui(); $('st-go').focus({ preventScroll: true }); say('הסטופר חזר לאפס'); }
  function say(t) { $('vt-live').textContent = t; }

  $('st-go').addEventListener('click', toggle);
  $('st-lap').addEventListener('click', lap);
  $('st-reset').addEventListener('click', reset);
  $('st-copy').addEventListener('click', function () {
    var L = S.laps, rows = L.map(function (t, i) { return (i + 1) + '\t' + full(t - (i ? L[i - 1] : 0)) + '\t' + full(t); });
    var text = (S.task ? S.task + '\n' : '') + 'הקפה\tזמן\tסך הכול\n' + rows.join('\n'), b = $('st-copy');
    function done(ok) { b.textContent = ok ? 'הועתק' : 'ההעתקה לא הצליחה'; setTimeout(function () { b.textContent = 'העתקה'; }, 1800); }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); }); else done(false);
  });

  // task name and guess
  $('vt-step').value = S.task; $('st-guess').value = S.guess;
  function names() { $('st-task').textContent = S.task; }
  $('vt-step').addEventListener('input', function (e) { S.task = e.target.value.slice(0, 48); names(); save(); });
  $('st-guess').addEventListener('input', function (e) { S.guess = e.target.value; save(); ui(); });

  // sound every X minutes
  var ac = null;
  function unlock() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} }
  function ding() {
    if (!ac) return;
    [880, 1320].forEach(function (f, i) { var os = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.12; os.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7); os.connect(g); g.connect(ac.destination); os.start(t); os.stop(t + 0.75); });
  }

  // screen on
  var lock = null;
  function awake() {
    if (S.at && S.awake && 'wakeLock' in navigator && !lock) navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener('release', function () { lock = null; }); if (!S.at || !S.awake) l.release(); }).catch(function () {});
    if ((!S.at || !S.awake) && lock) lock.release().catch(function () {});
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && S.at) { awake(); if (!raf) frame(); } });

  // settings
  var panel = $('vt-settings'), setBtn = $('vt-set-btn');
  function sheet(open) { panel.hidden = !open; setBtn.setAttribute('aria-expanded', String(open)); (open ? $('vt-sheet-done') : setBtn).focus(); }
  setBtn.addEventListener('click', function () { sheet(panel.hidden); });
  $('vt-sheet-done').addEventListener('click', function () { sheet(false); });
  $('st-o-cs').checked = S.cs; $('st-o-awake').checked = S.awake; $('st-o-beep').value = String(S.beep);
  $('st-o-cs').addEventListener('change', function (e) { S.cs = e.target.checked; save(); draw(); });
  $('st-o-awake').addEventListener('change', function (e) { S.awake = e.target.checked; save(); awake(); });
  $('st-o-beep').addEventListener('change', function (e) { S.beep = +e.target.value; save(); unlock(); if (S.beep) ding(); });

  // full screen
  var stage = $('vt-stage');
  function toggleFull() {
    if (html.classList.contains('vt-pseudo-full')) { html.classList.remove('vt-pseudo-full'); return; }
    if (document.fullscreenElement) { document.exitFullscreen().catch(function () {}); return; }
    if (stage.requestFullscreen && document.fullscreenEnabled) stage.requestFullscreen().catch(function () { html.classList.add('vt-pseudo-full'); });
    else html.classList.add('vt-pseudo-full');
  }
  $('vt-full-btn').addEventListener('click', toggleFull);

  // keys go by position (e.code), so they also work with a Hebrew keyboard
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if (e.key === 'Escape') { if (!panel.hidden) sheet(false); else if (html.classList.contains('vt-pseudo-full')) toggleFull(); return; }
    if (tag === 'input' || tag === 'select' || e.metaKey || e.ctrlKey || e.altKey || e.repeat || !panel.hidden) return;
    if (e.code === 'Space') { if (tag === 'button' || tag === 'a' || tag === 'summary') return; e.preventDefault(); toggle(); }
    else if (e.code === 'KeyL') lap();
    else if (e.code === 'KeyR') reset();
    else if (e.code === 'KeyF') toggleFull();
  });

  // after a mouse or touch click the button lets go of the focus, so the space bar starts and stops the clock
  document.addEventListener('click', function (e) { var b = document.activeElement; if (e.detail && b && b.tagName === 'BUTTON' && panel.hidden) b.blur(); });

  // FAQ: index + one answer on wide screens, accordion on phones (same as the timer page)
  var pane = $('vt-faq-pane'), faq = document.querySelector('.vt-faq'), wide = window.matchMedia('(min-width: 901px)');
  var qs = Array.prototype.slice.call(document.querySelectorAll('.vt-faq-q'));
  function pick(i) {
    qs.forEach(function (q, k) { q.setAttribute('aria-expanded', String(k === i)); });
    if (wide.matches) pane.innerHTML = $('vt-faq-a' + i).innerHTML;
    else qs.forEach(function (q, k) { $('vt-faq-a' + k).hidden = k !== i; });
  }
  function faqMode() { faq.classList.toggle('has-pane', wide.matches); qs.forEach(function (q, k) { $('vt-faq-a' + k).hidden = false; }); pick(0); }
  qs.forEach(function (q, i) { q.addEventListener('click', function () { pick(i); }); q.addEventListener('mouseenter', function () { if (wide.matches) pick(i); }); q.addEventListener('focus', function () { if (wide.matches) pick(i); }); });
  faqMode(); if (wide.addEventListener) wide.addEventListener('change', faqMode);

  // entrances
  var rise = Array.prototype.slice.call(document.querySelectorAll('.vt-how .vt-h2, .vt-steps li, .vt-read-col > *, .vt-faq-list, .vt-faq-pane, .vt-cta-text > *, .vt-cta-fig'));
  rise.forEach(function (el, i) { el.classList.add('vt-rise'); el.style.setProperty('--d', (i % 4) * 75 + 'ms'); });
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -8% 0px' }); rise.forEach(function (el) { io.observe(el); }); }
  else rise.forEach(function (el) { el.classList.add('is-in'); });
  document.querySelectorAll('#get-ios, #get-android').forEach(function (a) { a.addEventListener('click', function () { track('foco_cta_click', { store: a.id }); }); });

  names(); ui(); if (S.at) frame();
  requestAnimationFrame(function () { root.classList.add('vt-ready'); });
})();
