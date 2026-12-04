/* ==== kzflush-1027.js ==== */
;try {
/* Oct 27 · no in-between frames.
   Many add-ons tidy the screen after the app redraws it: they watch for changes (MutationObserver, or the app's
   kz:changed / kz:step events) and fix things up on the next frame (requestAnimationFrame). When the app redraws
   from a timer, or one fix-up triggers another, the phone could paint the half-fixed screen for a frame or three —
   the "other screen for a few milliseconds" after a check-off (Quit jumping above Goals, a heading flipping).
   This file loads first. A frame callback asked for while reacting to a change now runs right away, before the
   phone paints, so the whole chain of fixes lands together. Animation loops that re-arm themselves keep one step per
   frame, and the chain is capped so nothing can spin. */
(function () {
  var W = window; if (W.__kzFlush) return; W.__kzFlush = 1;
  var rRAF = W.requestAnimationFrame && W.requestAnimationFrame.bind(W), rCAF = W.cancelAnimationFrame && W.cancelAnimationFrame.bind(W), RMO = W.MutationObserver;
  if (!rRAF || !rCAF || !RMO || typeof queueMicrotask !== 'function') return;
  var inMO = 0, inFlush = 0, q = [], scheduled = false, passes = 0, map = {}, current = null, MAX = 10;
  function flush() {
    scheduled = false; if (!q.length) return;
    if (passes++ === 0) rRAF(function () { passes = 0; });
    var list = q; q = []; inFlush++;
    for (var i = 0; i < list.length; i++) {
      var e = list[i]; if (e.done) continue; e.done = true; delete map[e.id]; rCAF(e.id);
      var prev = current; current = e;
      try { e.cb(performance.now()); } catch (err) { setTimeout(function () { throw err; }, 0); }
      current = prev;
    }
    inFlush--;
  }
  W.requestAnimationFrame = function (cb) {
    var e = { cb: cb, done: false }, id = rRAF(function (t) { if (e.done) return; e.done = true; delete map[id]; var prev = current; current = e; try { cb(t); } finally { current = prev; } });
    e.id = id; map[id] = e;
    if ((inMO || inFlush) && passes < MAX && !(current && current.cb === cb)) { q.push(e); if (!scheduled) { scheduled = true; queueMicrotask(flush); } }
    return id;
  };
  W.cancelAnimationFrame = function (id) { var e = map[id]; if (e) { e.done = true; delete map[id]; } rCAF(id); };
  var MO = function (cb) { return new RMO(function (a, b) { inMO++; try { return cb.call(this, a, b); } finally { inMO--; } }); };
  MO.prototype = RMO.prototype;
  try { W.MutationObserver = MO; } catch (e) {}
  try {
    var ET = W.EventTarget && W.EventTarget.prototype, rDE = ET && ET.dispatchEvent;
    if (rDE) ET.dispatchEvent = function (ev) { var kz = ev && typeof ev.type === 'string' && ev.type.indexOf('kz:') === 0; if (kz) inMO++; try { return rDE.call(this, ev); } finally { if (kz) inMO--; } };
  } catch (e) {}
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzsimple-1114.js ==== */
;try {
/* Nov 15 (smoother): on Today the new list is the only list, from the very first frame: the class is set before the old
   page code runs, so the old hidden list is never drawn at all */
(function(){ try{ var p=location.pathname; if(p==='/'||/\/index\.html$/.test(p)) document.documentElement.classList.add('kzt2-on'); }catch(e){} })();
/* Nov 14 · "Simple" (James: "too much going on … make this super simplified").
   1. To-dos are one list. Morning / Afternoon / Evening / Night / Anytime are gone: every to-do (plan items in kz_plans and
      one-off tasks in kz_todos) is saved as "any", so every list shows one plain list with no time labels. This is done once,
      where the app reads and writes its saved to-dos, so every older add-on sees the same simple list.
   2. Order: a to-do you add goes on TOP of the list (you used to add one as Anytime and lose it at the bottom). Checking one
      off never moves anything: it dims in place. Done ones sink to the bottom the next time the screen is opened. The order
      is applied with a CSS variable (--kzs-o, see kzsimple-1114.css), so it never fights the add-ons that redraw the list.
   3. Today: the Kaizen 66 goal is a normal row with a gold "Kaizen 66 · Day n of 66" line, so checking it slides it into
      Done today like every other goal. The big mountain card is hidden.
   Loads right after kzflush (before anything reads storage). Styles: kzsimple-1114.css */
(function () {
  if (window.__kzs1114) return; window.__kzs1114 = 1;
  var SP = window.Storage && Storage.prototype;
  var isLS = function (s) { try { return s === window.localStorage; } catch (e) { return false; } };
  // ---------- 1. one list: every to-do is "any" ----------
  function flat(k, raw) {
    var v; try { v = JSON.parse(raw); } catch (e) { return raw; }
    if (!v || typeof v !== 'object') return raw;
    var ch = false, fix = function (x) { if (x && typeof x === 'object' && x.part != null && x.part !== 'any') { x.part = 'any'; ch = true; } };
    if (k === 'kz_todos' && Array.isArray(v)) v.forEach(fix);
    else if (k === 'kz_plans' && !Array.isArray(v)) Object.keys(v).forEach(function (d) { var p = v[d]; if (p && Array.isArray(p.items)) p.items.forEach(fix); });
    return ch ? JSON.stringify(v) : raw;
  }
  if (SP) {
    var og = SP.getItem, os = SP.setItem, memo = {};
    SP.getItem = function (k) {
      var v = og.apply(this, arguments);
      if ((k !== 'kz_plans' && k !== 'kz_todos') || v == null || !isLS(this)) return v;
      var m = memo[k]; if (m && m[0] === v) return m[1];
      var out = flat(k, v); memo[k] = [v, out]; return out;
    };
    SP.setItem = function (k, v) {
      if ((k === 'kz_plans' || k === 'kz_todos') && typeof v === 'string' && isLS(this)) { v = flat(k, v); memo[k] = [v, v]; return os.call(this, k, v); }
      return os.apply(this, arguments);
    };
  }
  // ---------- 2. order: new on top, checked stay put, done sink on the next open ----------
  var LISTS = '#kz-today-s1 ol.kz-plan-list, [data-p="day-list"]';
  var rank = {}, seenAny = {}, top = 0;
  function keyOf(li) {
    if (li.dataset.kzk) return li.dataset.kzk;
    var b = li.querySelector('[data-pid], [data-kzq-pid], [data-todo], [data-tdo], [data-kzq-tid]');
    if (!b) return '';
    var d = b.dataset; return d.pid ? 'p:' + d.pid : d.kzqPid ? 'p:' + d.kzqPid : 't:' + (d.todo || d.tdo || d.kzqTid);
  }
  function order(list) {
    var lis = [].filter.call(list.children, function (x) { return x.tagName === 'LI'; }), lid = list.matches('ol') ? 'T' : 'P';
    var fresh = lis.filter(function (li) { var k = keyOf(li); return k && !((lid + k) in rank); });
    // a whole list appearing at once (the page opening, another day picked) keeps its own order, done ones last;
    // a single new row is something you just added: it goes on top
    var batch = fresh.length > 1 || !seenAny[lid];
    fresh.forEach(function (li, i) { var k = lid + keyOf(li); rank[k] = batch ? (li.classList.contains('done') ? 100000 + i : null) : -1000 - (++top); });
    seenAny[lid] = true;
    lis.forEach(function (li) {
      var k = keyOf(li), r = k ? rank[lid + k] : null, want = r == null ? null : String(r);
      if (li.getAttribute('data-kzs-o') !== want) { if (want == null) { li.removeAttribute('data-kzs-o'); li.style.removeProperty('--kzs-o'); } else { li.setAttribute('data-kzs-o', want); li.style.setProperty('--kzs-o', want); } }
    });
  }
  var oq = 0;
  function orderAll() { oq = 0; [].forEach.call(document.querySelectorAll(LISTS), function (l) { try { order(l); } catch (e) {} }); }
  function orderSoon() { if (!oq) { oq = 1; (window.queueMicrotask || setTimeout)(orderAll); } }
  // ---------- 3. Today: the Kaizen 66 row ----------
  function k66Line() {
    var K = window.KZ, page = document.getElementById('kz-today-s1'); if (!K || !page || !K.k66) return;
    var r = null; try { r = K.k66.state().run; } catch (e) {}
    var live = r && (r.state === 'live' || r.state === 'pending');
    [].forEach.call(page.querySelectorAll('.kz-goal[data-goal]'), function (row) {
      var is = !!(live && row.getAttribute('data-goal') === r.goal), body = row.querySelector('.kz-gbody'), tag = row.querySelector('.kzs-66');
      if (row.classList.contains('kzs-is66') !== is) row.classList.toggle('kzs-is66', is);
      if (!is) { if (tag) tag.remove(); return; }
      var txt = r.state === 'pending' ? 'Kaizen 66 · starts tomorrow' : 'Kaizen 66 · Day ' + r.day + ' of 66';
      if (!tag && body) { tag = document.createElement('span'); tag.className = 'kzs-66'; body.insertBefore(tag, body.firstChild); }
      if (tag && tag.textContent !== txt) tag.textContent = txt;
    });
  }
  var q = 0; function soon() { if (q) return; q = 1; setTimeout(function () { q = 0; try { k66Line(); } catch (e) {} }, 30); }
  function setup() {
    var main = document.getElementById('kz-main') || document.body;
    orderAll();
    new MutationObserver(function (ms) {
      var lists = false, goals = false;
      for (var i = 0; i < ms.length; i++) {
        var t = ms[i].target; if (t.nodeType !== 1 || !t.closest) continue;
        if (t.closest('.kzs-66')) continue;
        if (t.matches(LISTS) || t.closest(LISTS)) lists = true;
        if (t.closest('#kz-today-s1')) goals = true;
      }
      if (lists) orderSoon();
      if (goals) soon();
    }).observe(main, { childList: true, subtree: true });
    if (document.getElementById('kz-today-s1')) {
      soon();
      ['kz:step', 'kz:changed', 'kz:goals', 'kz:k66', 'kz:sync'].forEach(function (ev) { document.addEventListener(ev, soon); });
    }
  }
  // ---------- the check: a satisfying pop, nothing moves ----------
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.kz-pcheck, .kzq-chk'); if (!b) return;
    var li = b.closest('li'); if (!li) return;
    li.classList.remove('kzs-pop'); void li.offsetWidth; li.classList.add('kzs-pop');
    setTimeout(function () { li.classList.remove('kzs-pop'); }, 520);
  }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
/* Journal (Nov 14 b): tap an entry to edit it, like opening a note */
(function () {
  if (window.__kzjn) return; window.__kzjn = 1;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.kz-j2 article.kz-j2-entry'); if (!a) return;
    if (e.target.closest('.kz-jform, button, a, textarea, input')) return;
    var f = a.querySelector('.kz-jform'); if (f && !f.hidden) return;
    var b = a.querySelector('.kz-j2-edit'); if (b) b.click();
  });
})();
/* Nov 14 e · goal page: an obvious Edit and Delete (James). A strict Quit habit can't be edited (it can still be deleted). */
(function () {
  if (window.__kzgact) return; window.__kzgact = 1;
  var K = {};   // this file loads before the app's core: look KZ up when it's needed
  ['goals', 'quitStrict', 'archiveGoal', 'removeGoal'].forEach(function (f) { K[f] = function () { var Z = window.KZ; return Z && Z[f] ? Z[f].apply(Z, arguments) : (f === 'goals' ? [] : undefined); }; });
  Object.defineProperty(K, 'goalSheet', { get: function () { return window.KZ && window.KZ.goalSheet; } });
  var gid = function () { try { return new URLSearchParams(location.search).get('id') || ''; } catch (e) { return ''; } };
  var goal = function (id) { return (K.goals ? K.goals() : []).filter(function (x) { return x.id === id; })[0]; };
  var strict = function (g) { return !!(g && g.quit && (K.quitStrict ? K.quitStrict(g) : g.slipMode !== 'keep')); };
  function bar() {
    var main = document.getElementById('kz-main'), anchor = main && [].filter.call(main.querySelectorAll('h1'), function (h) { return !h.classList.contains('kz-sr') && h.getClientRects().length; })[0];   // right under the goal's name
    if (!anchor || !/\/pages\/goal/.test(location.pathname)) return;
    var g = goal(gid()), b = main.querySelector('.kzg-act');
    if (!g) { if (b) b.remove(); return; }
    var want = (strict(g) ? 's' : 'e') + g.id;
    if (b && b.dataset.k === want && b.isConnected) return;
    if (!b) { b = document.createElement('div'); b.className = 'kzg-act'; }
    b.dataset.k = want;
    b.innerHTML = (strict(g) ? '<span class="kzg-lock">Strict mode: this one can’t be edited</span>' : '<button type="button" class="kzg-edit">Edit</button>') +
      '<button type="button" class="kzg-del">Delete</button>' +
      '<div class="kzg-ask" hidden><p>Delete “' + String(g.name).replace(/[&<>"]/g, '') + '”?<small>Archive keeps its progress. Delete erases it for good.</small></p><div><button type="button" class="kzg-arch">Archive</button><button type="button" class="kzg-kill">Delete</button></div><button type="button" class="kzg-no">Cancel</button></div>';
    if (!b.isConnected) anchor.parentNode.insertBefore(b, anchor.nextSibling);
    try { var od = getComputedStyle(anchor).order; if (b.style.order !== od) b.style.order = od; } catch (e) {}   // the page sorts its blocks with flex order
  }
  var q = 0; function soon() { if (q) return; q = 1; setTimeout(function () { q = 0; try { bar(); } catch (e) {} }, 40); }
  function leave() { try { if (history.length > 1) { history.back(); return; } } catch (e) {} location.replace('/pages/my-goals'); }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.kzg-act button'); if (!t) return;
    var id = gid(), box = t.closest('.kzg-act'), ask = box.querySelector('.kzg-ask');
    if (t.classList.contains('kzg-edit')) { if (K.goalSheet) K.goalSheet.open({ mode: 'edit', id: id }); return; }
    if (t.classList.contains('kzg-del')) { ask.hidden = false; return; }
    if (t.classList.contains('kzg-no')) { ask.hidden = true; var k = box.querySelector('.kzg-kill'); k.textContent = 'Delete'; k.classList.remove('sure'); return; }
    if (t.classList.contains('kzg-arch')) { K.archiveGoal(id); document.dispatchEvent(new CustomEvent('kz:changed')); leave(); return; }
    if (t.classList.contains('kzg-kill')) { if (!t.classList.contains('sure')) { t.classList.add('sure'); t.textContent = 'Delete for good'; return; } K.removeGoal(id); document.dispatchEvent(new CustomEvent('kz:changed')); leave(); }
  });
  function setup() { soon(); var m = document.getElementById('kz-main'); if (m) new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { if (ms[i].target.closest && ms[i].target.closest('.kzg-act')) continue; soon(); return; } }).observe(m, { childList: true, subtree: true }); ['kz:changed', 'kz:goals', 'popstate'].forEach(function (ev) { (ev === 'popstate' ? window : document).addEventListener(ev, soon); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
/* Nov 14 f · Growth (James: "sometimes it glitches"): the mountain photo is drawn with the first frame instead of
   decoding a beat later, so a refreshed Growth never shows the trail without its mountain. */
(function () {
  if (window.__kzphs) return; window.__kzphs = 1;
  function fix(root) { [].forEach.call((root || document).querySelectorAll ? (root || document).querySelectorAll('img.kzmx-ph:not([data-kzs])') : [], function (i) { i.setAttribute('data-kzs', '1'); i.decoding = 'sync'; i.setAttribute('decoding', 'sync'); try { i.fetchPriority = 'high'; } catch (e) {} }); }
  if (!/\/pages\/(profile|goal|growth)/.test(location.pathname)) return;   // only the pages with the mountain
  var q = 0; new MutationObserver(function () { if (q) return; q = 1; (window.queueMicrotask || setTimeout)(function () { q = 0; fix(document); }); }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState !== 'loading') fix(document); else document.addEventListener('DOMContentLoaded', function () { fix(document); });
})();
/* Nov 14 g · the sky over the mountain follows the real time of day (James: "when it's nighttime it's nighttime, when it's
   daytime it's daytime; the sun actually moves with the actual time where you are").
   The sun's position is worked out for today's date at the phone's own clock and time zone (latitude ~40°N, Pennsylvania;
   longitude from the time zone). Day: a soft daylight wash with the sun along its arc. Sunrise/sunset: a warm glow low on
   that side. Night: the photo goes dark blue, a moon and a few stars come out. Re-checked every minute. */
(function () {
  if (window.__kzsky) return; window.__kzsky = 1;
  if (!/\/pages\/(profile|goal|growth)/.test(location.pathname)) return;
  var LAT = 40.3 * Math.PI / 180;
  function sun(d) {
    var start = new Date(d.getFullYear(), 0, 0), doy = Math.floor((d - start) / 864e5);
    var g = 2 * Math.PI / 365 * (doy - 1 + (d.getHours() - 12) / 24);
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var tz = -d.getTimezoneOffset() / 60, lon = tz * 15;   // the middle of the phone's time zone
    var mins = d.getHours() * 60 + d.getMinutes() + eq + 4 * lon - 60 * tz;
    var ha = (mins / 4 - 180) * Math.PI / 180;
    var alt = Math.asin(Math.sin(LAT) * Math.sin(dec) + Math.cos(LAT) * Math.cos(dec) * Math.cos(ha));
    var h0 = Math.acos(Math.max(-1, Math.min(1, (Math.sin(-0.0145) - Math.sin(LAT) * Math.sin(dec)) / (Math.cos(LAT) * Math.cos(dec)))));
    var noonAlt = Math.PI / 2 - Math.abs(LAT - dec);
    return { alt: alt * 180 / Math.PI, x: ha / h0, max: noonAlt * 180 / Math.PI };   // x: -1 at sunrise, 0 at noon, 1 at sunset
  }
  function paint(sc) {
    var s = sun(new Date()), sky = sc.querySelector(':scope > .kzs-sky');
    if (!sky) { sky = document.createElement('div'); sky.className = 'kzs-sky'; sky.innerHTML = '<i class="kzs-body"></i><b class="kzs-stars"></b>'; var ph = sc.querySelector(':scope > img.kzmx-ph'); sc.insertBefore(sky, ph ? ph.nextSibling : sc.firstChild); }
    var mode = s.alt > 6 ? 'day' : s.alt > -4 ? 'gold' : s.alt > -10 ? 'dusk' : 'night';
    var x = Math.max(-1.1, Math.min(1.1, s.x)), px = 50 + x * 42;
    var py = mode === 'day' ? 34 - 26 * Math.max(0, Math.min(1, s.alt / Math.max(10, s.max))) : 30;
    if (mode === 'night' || mode === 'dusk') { px = 72; py = 12; }   // the moon sits high on the right
    sc.setAttribute('data-kzsky', mode);
    sky.style.setProperty('--sx', px.toFixed(1) + '%'); sky.style.setProperty('--sy', py.toFixed(1) + '%');
    sky.style.setProperty('--warm', mode === 'gold' ? '1' : mode === 'day' ? Math.max(0, 1 - s.alt / 25).toFixed(2) : '0');
  }
  function all() { [].forEach.call(document.querySelectorAll('.kzmx-sc'), function (sc) { try { paint(sc); } catch (e) {} }); }
  var q = 0; function soon() { if (q) return; q = 1; setTimeout(function () { q = 0; all(); }, 50); }
  function setup() {
    all(); setInterval(all, 60000);
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzs-sky')) continue; if (t.classList && (t.classList.contains('kzmx-sc') || t.querySelector && t.querySelector('.kzmx-sc:not(:has(> .kzs-sky))'))) { soon(); return; } } }).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) all(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
/* Nov 14 h · Growth's mountain fills the screen's width by zooming the whole drawn scene (photo, trail, flag, sky together),
   so nothing drifts off the photo the way it did when only the box was stretched. */
(function () {
  if (window.__kzzoom) return; window.__kzzoom = 1;
  if (!/\/pages\/profile/.test(location.pathname)) return;
  function fit() {
    var hero = document.querySelector('#kzmx-g a.kzv1-hero'), sc = hero && hero.querySelector('.kzmx-sc'), sv = sc && sc.querySelector('svg.kzmx-rt');
    if (!sc || !sv) return;
    var vb = (sv.getAttribute('viewBox') || '').split(/\s+/), w = +vb[2] || sv.getBoundingClientRect().width; if (!w) return;
    var avail = hero.getBoundingClientRect().width || window.innerWidth, z = (avail / w).toFixed(4);
    if (sc.style.zoom !== z) { sc.style.width = w + 'px'; sc.style.height = (+vb[3] || 0) + 'px'; sc.style.zoom = z; }
  }
  var q = 0; function soon() { if (q) return; q = 1; requestAnimationFrame(function () { q = 0; fit(); }); }
  function setup() { fit(); new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); window.addEventListener('resize', soon); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
/* Nov 14 h · the trail starts somewhere (James: "it looks like it just spawns in"): it used to begin below the picture's bottom
   edge. Now it begins a little inside the picture, at a start ring drawn like the checkpoints. */
(function () {
  if (window.__kzstart) return; window.__kzstart = 1;
  if (!/\/pages\/(profile|goal|growth)/.test(location.pathname)) return;
  function pts(d) { var a = [], re = /[ML]\s*(-?[\d.]+)[ ,](-?[\d.]+)/g, m; while ((m = re.exec(d))) a.push([+m[1], +m[2]]); return a; }
  function fix(sv) {
    if (sv.getAttribute('data-kzstart')) return;
    var vb = (sv.getAttribute('viewBox') || '').split(/\s+/), H = +vb[3]; if (!H) return;
    var done = sv.querySelector('path.kzmx-ln-done'); if (!done) return;
    var p = pts(done.getAttribute('d') || ''); if (p.length < 3) return;
    var lim = H - 22, i = 0; while (i < p.length - 2 && p[i][1] > lim) i++;
    if (i > 0) {
      var keep = p.slice(i), d = 'M' + keep.map(function (q) { return q[0] + ' ' + q[1]; }).join('L');
      [].forEach.call(sv.querySelectorAll('path.kzmx-ln-dcase, path.kzmx-ln-glow, path.kzmx-ln-done'), function (el) { el.setAttribute('d', d); });
    }
    var s = p[i], sc = sv.closest('.kzmx-sc');
    sv.setAttribute('data-kzstart', '1');
    if (sc && !sc.querySelector('.kzs-start')) { var c = document.createElement('span'); c.className = 'kzmx-cp kzs-start'; c.style.left = s[0] + 'px'; c.style.top = s[1] + 'px'; sv.parentNode.insertBefore(c, sv.nextSibling); }
  }
  function all() { [].forEach.call(document.querySelectorAll('.kzmx-sc svg.kzmx-rt'), function (sv) { try { fix(sv); } catch (e) {} }); }
  var q = 0; function soon() { if (q) return; q = 1; requestAnimationFrame(function () { q = 0; all(); }); }
  function setup() { all(); new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();

/* Nov 14 i · Notes tab like Apple Notes: first line is the title, date + the rest underneath; tap opens the editor */
(function(){ if(window.__kzn)return; window.__kzn=1; if(!/\/pages\/journal/.test(location.pathname))return;
 function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
 function split(t){ t=String(t||'').replace(/\r/g,'').trim(); var i=t.indexOf('\n'), head, rest;
  if(i>0){ head=t.slice(0,i).trim(); rest=t.slice(i+1).trim(); }
  else { var m=t.match(/^(.{8,80}?[.!?])\s+(.+)$/); if(m){ head=m[1]; rest=m[2]; } else { head=t; rest=''; } }
  return [head, rest.replace(/\s+/g,' ') || 'No additional text']; }
 function deco(){ var L=document.getElementById('kz-nlist'); if(!L)return;
  [].forEach.call(L.querySelectorAll('article.kznt-card'), function(a){ var p=a.querySelector('.kznt-p'), tm=a.querySelector('.kznt-meta time'); if(!p)return;
   var key=p.textContent+'|'+(tm?tm.textContent:''); if(a.getAttribute('data-kzn')===key)return;
   var old=a.querySelector('.kznx-row'); if(old)old.remove();
   var sp=split(p.textContent), d=tm?tm.textContent.split(' · ')[0]:'';
   var r=document.createElement('div'); r.className='kznx-row'; r.innerHTML='<b class="kznx-t">'+esc(sp[0])+'</b><span class="kznx-s"><time>'+esc(d)+'</time>'+esc(sp[1])+'</span>';
   a.insertBefore(r,a.firstChild); a.setAttribute('data-kzn',key); }); }
 document.addEventListener('click',function(e){ var a=e.target.closest&&e.target.closest('#kz-nlist article.kznt-card'); if(!a||e.target.closest('.kznt-edit'))return;
  var b=a.querySelector('.kznt-edit'); if(b){ e.preventDefault(); b.click(); } },true);
 var q=0; function soon(){ if(q)return; q=1; requestAnimationFrame(function(){ q=0; try{deco();}catch(e){} }); }
 function start(){ deco(); new MutationObserver(soon).observe(document.body,{childList:true,subtree:true,characterData:true}); }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start); else start();
})();

/* Nov 14 i · Reminders: show what this phone really has scheduled, a "Send a test" button, and no more random note reminders
   (a note gets reminded only when you give that note a time) */
(function(){ if(window.__kzrst)return; window.__kzrst=1;
 var post=function(m){ try{ window.webkit.messageHandlers.kaizen.postMessage(m); }catch(e){} };
 function KZ(){ return window.KZ; }
 // the old "a different note each time" reminder is switched off for good
 function killRandom(){ var K=KZ(); if(!K||!K.get)return; try{ var c=K.get('noterem',null); if(c&&c.on){ c.on=0; K.set('noterem',c); if(K.notifySync)K.notifySync(); } }catch(e){} }
 function fmtNext(ms){ if(!ms)return ''; var d=new Date(ms), now=new Date(), t=d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});
  var same=d.toDateString()===now.toDateString(), tm=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1).toDateString()===d.toDateString();
  return (same?'today ':tm?'tomorrow ':d.toLocaleDateString([], {weekday:'short'})+' ')+t; }
 function paint(){ var sh=document.querySelector('.kzn-sheet.on .kzsw-acts, .kzn-sheet .kzsw-acts'); if(!sh)return;
  var st=sh.parentElement.querySelector('.kzx-st');
  if(!st){ st=document.createElement('div'); st.className='kzx-st'; st.innerHTML='<span></span><button type="button" class="kzx-test">Send a test</button>'; sh.parentElement.insertBefore(st,sh); }
  var s=window.__kzNotifyStatus, sp=st.querySelector('span'); st.classList.remove('bad');
  if(!s){ sp.textContent=window.webkit&&window.webkit.messageHandlers?'Checking this phone…':'Reminders only go off in the iPhone app.'; return; }
  if(s.auth==='denied'){ st.classList.add('bad'); sp.textContent='Notifications are off for Kaizen. Turn them on in iPhone Settings → Kaizen.'; return; }
  sp.innerHTML=s.pending? '<b>'+s.pending+'</b> scheduled on this phone'+(s.next?' · next '+fmtNext(s.next):'') : 'Nothing scheduled on this phone right now'; }
 document.addEventListener('kz:nstatus',paint);
 document.addEventListener('click',function(e){ var t=e.target.closest&&e.target.closest('.kzx-test'); if(!t)return; e.preventDefault(); if(t.__cd)return; post({type:'notifyTest'}); var n=5; t.__cd=1; t.textContent='Sent · arrives in '+n+' s';
  var iv=setInterval(function(){ n--; if(n>0){ t.textContent='Sent · arrives in '+n+' s'; } else { clearInterval(iv); t.textContent='Should be here now'; setTimeout(function(){ t.textContent='Send a test'; t.__cd=0; },2500); } },1000); },true);
 var q=0; function soon(){ if(q)return; q=1; setTimeout(function(){ q=0; var open=document.querySelector('.kzn-sheet.on'); if(open&&!open.__kzx){ open.__kzx=1; killRandom(); post({type:'notifyStatus'}); } if(!open){ var o=document.querySelector('.kzn-sheet'); if(o)o.__kzx=0; } try{paint();}catch(e){} },60); }
 function start(){ killRandom(); new MutationObserver(soon).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']}); }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start); else setTimeout(start,0);
})();

/* Nov 15 b (James) · summit flag: silver pole with a ball, an orange flag that sways in the wind with the Kaizen mark
   (the open triangle), no circle. The pole's foot stands on the trail's last dot. */
(function(){ if(window.__kzflag)return; window.__kzflag=1;
 var D1='M6 6.2C11 4.4 15.5 8 20.5 6.6 24 5.6 27 5.2 30.5 6.4V21.6C27 20.4 24 20.8 20.5 21.8 15.5 23.2 11 19.6 6 21.4Z';
 var D2='M6 6.2C11 7.4 15.5 4.4 20.5 5.6 24 6.5 27 7.4 30.5 6.6V21.8C27 22.6 24 21.7 20.5 20.8 15.5 19.6 11 22.6 6 21.4Z';
 var D3='M6 6.2C10.5 5.2 15 6.6 20 5.8 24 5.2 27.5 6.2 30.5 5.6V20.8C27.5 21.4 24 20.4 20 21 15 21.8 10.5 20.4 6 21.4Z';
 var SVG='<svg viewBox="0 0 32 40" aria-hidden="true" data-kzf="3"><defs>'+
  '<linearGradient id="kzfp" x1="0" x2="1"><stop offset="0" stop-color="#8A8F98"/><stop offset=".45" stop-color="#F4F6F8"/><stop offset="1" stop-color="#7C818A"/></linearGradient>'+
  '<radialGradient id="kzfb" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#C9CDD3"/><stop offset="1" stop-color="#7C818A"/></radialGradient>'+
  '<linearGradient id="kzff" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1A1A1D"/><stop offset=".35" stop-color="#3A3A3F"/><stop offset=".7" stop-color="#121214"/><stop offset="1" stop-color="#2E2E33"/>'+
   '<animate attributeName="x1" values="0;.15;0" dur="2.6s" repeatCount="indefinite"/></linearGradient></defs>'+
  '<rect x="4" y="5" width="2" height="35" rx="1" fill="url(#kzfp)"/>'+
  '<circle cx="5" cy="3.4" r="2.4" fill="url(#kzfb)"/>'+
  '<path d="'+D1+'" fill="url(#kzff)" stroke="rgba(255,255,255,.22)" stroke-width=".35"><animate attributeName="d" values="'+D1+';'+D2+';'+D3+';'+D1+'" keyTimes="0;.4;.7;1" dur="2.6s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1"/></path>'+
  '<path d="M16.2 14.5L18.4 10.6 22.6 17.7H13.9" fill="none" stroke="#fff" stroke-width="1.15" stroke-linejoin="miter" stroke-linecap="butt">'+
   '<animateTransform attributeName="transform" type="translate" values="0 0;0 -.45;0 .2;0 0" keyTimes="0;.4;.7;1" dur="2.6s" repeatCount="indefinite"/></path></svg>';
 function fix(){ [].forEach.call(document.querySelectorAll('.kzmx-sbadge'),function(b){
   if(!b.querySelector('svg[data-kzf="3"]'))b.innerHTML=SVG;
   // stand the pole on the trail's last dot (the summit point and the dot can sit a few px apart)
   var sm=b.closest('.kzmx-summit'), sc=b.closest('.kzmx-sc'), sv=sc&&sc.querySelector('svg.kzmx-rt'); if(!sm||!sv)return;
   var dots=[].slice.call(sv.querySelectorAll('circle.kzmx-ft')), top=null;
   dots.forEach(function(c){ var y=+c.getAttribute('cy'); if(top===null||y<+top.getAttribute('cy'))top=c; });
   var L=parseFloat(sm.style.left)||0, T=parseFloat(sm.style.top)||0, tx=0, ty=0;
   if(top){ var cx=+top.getAttribute('cx'), cy=+top.getAttribute('cy'), r=+(top.getAttribute('r')||1);
     var vb=(sv.getAttribute('viewBox')||'0 0 0 0').split(/\s+/).map(Number), w=sv.getBoundingClientRect().width, sw=sc.getBoundingClientRect().width, k=vb[2]&&w&&sw?(w/sw)*(parseFloat(sc.style.width)||sw)/vb[2]:1;
     tx=cx*k-L; ty=(cy-r)*k-T; if(Math.abs(tx)>40||Math.abs(ty)>40){ tx=0; ty=0; } }
   var v='translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px)'; if(b.style.transform!==v)b.style.setProperty('transform',v,'important'); }); }
 var q=0; function soon(){ if(q)return; q=1; requestAnimationFrame(function(){ q=0; try{fix();}catch(e){} }); }
 function start(){ fix(); new MutationObserver(soon).observe(document.body,{childList:true,subtree:true}); window.addEventListener('resize',soon); }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start); else start();
})();

/* Nov 14 l · Pick dates: tap any number of days, tap again to unpick; each picked day gets its own to-do */
(function(){ if(window.__kzpk)return; window.__kzpk=1;
 var picked=[]; function K(){ return window.KZ; }
 function pickOn(){ var b=[].find.call(document.querySelectorAll('[data-w="pick"][aria-pressed="true"]'),function(x){ return x.getBoundingClientRect().width>0; }); return !!b; }
 function f(k){ return new Date(k+'T12:00:00').toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'}); }
 function paint(){ if(!document.querySelector('.kz-mcal-g button[data-cal]')||!pickOn())return;
  [].forEach.call(document.querySelectorAll('.kz-mcal-g button[data-cal]'),function(b){ var on=picked.indexOf(b.getAttribute('data-cal'))>=0; b.classList.toggle('kzx-pk',on); b.classList.remove('end','in'); b.setAttribute('aria-pressed',String(on)); });
  [].forEach.call(document.querySelectorAll('#trange, [data-t="trange"]'),function(t){ if(!t.getBoundingClientRect().width)return; var s=picked.slice().sort();
   var txt=!s.length?'Tap the days you want. Tap a day again to unpick it.':s.length===1?'Shows on Today on '+f(s[0])+'.':'One to-do on each of '+s.length+' days: '+s.map(function(k){ return new Date(k+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'}); }).join(', ')+'.';
   if(t.textContent!==txt)t.textContent=txt; }); }
 document.addEventListener('click',function(e){
  var w=e.target.closest&&e.target.closest('[data-w]'); if(w){ picked=[]; setTimeout(paint,30); return; }
  var c=e.target.closest&&e.target.closest('.kz-mcal-g button[data-cal]'); if(!c||c.disabled||!pickOn())return;
  e.preventDefault(); e.stopImmediatePropagation();
  var k=c.getAttribute('data-cal'), i=picked.indexOf(k); if(i>=0)picked.splice(i,1); else picked.push(k);
  try{ window.webkit.messageHandlers.kaizen.postMessage({type:'haptic',n:1}); }catch(er){}
  paint(); },true);
 // saving: one to-do per picked day
 function wrap(){ var k=K(); if(!k||!k.addTodo||k.addTodo.__kzpk)return; var orig=k.addTodo;
  k.addTodo=function(o){ if(o&&picked.length&&pickOn()){ var s=picked.slice().sort(), first=null; picked=[];
    s.forEach(function(d){ var c={}; for(var x in o)c[x]=o[x]; c.from=d; c.to=''; var id=orig.call(k,c); if(!first)first=id; }); return first; }
   return orig.apply(k,arguments); };
  k.addTodo.__kzpk=1; }
 var q=0; function soon(){ wrap(); if(q)return; q=1; requestAnimationFrame(function(){ q=0; try{paint();}catch(e){} }); }
 function start(){ wrap(); new MutationObserver(soon).observe(document.body,{childList:true,subtree:true}); }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start); else setTimeout(start,0);
})();

/* Nov 14 m (James) · Balance: each area's dot in its own colour, the shape filled with all the colours blended */
(function(){ if(window.__kzbal)return; window.__kzbal=1;
 var NS='http://www.w3.org/2000/svg';
 function el(n,a){ var e=document.createElementNS(NS,n); for(var k in a)e.setAttribute(k,a[k]); return e; }
 function mix(sv){ var shape=sv.querySelector('path.shape'); if(!shape)return; var d=shape.getAttribute('d')||'';
  var dots=[].slice.call(sv.querySelectorAll('circle.dot')); if(!dots.length)return;
  var sig=d+'|'+dots.map(function(c){ return c.getAttribute('fill')+c.getAttribute('cx')+c.getAttribute('cy'); }).join(',');
  if(sv.__kzmix===sig && sv.querySelector('.kzx-mix'))return; sv.__kzmix=sig;
  var old=sv.querySelector('.kzx-mix'); if(old)old.remove(); var od=sv.querySelector('#kzx-mixdefs'); if(od)od.remove();
  dots.forEach(function(c){ var f=c.getAttribute('fill'); if(f){ c.style.setProperty('fill',f,'important'); c.style.setProperty('stroke','#000','important'); c.style.setProperty('stroke-width','1.5','important'); } });
  [].forEach.call(sv.querySelectorAll('text.lab:not(.empty)'),function(t){ t.style.setProperty('fill','#fff','important'); });
  var defs=el('defs',{id:'kzx-mixdefs'});
  var cp=el('clipPath',{id:'kzx-clip'}); cp.appendChild(el('path',{d:d})); defs.appendChild(cp);
  var fl=el('filter',{id:'kzx-blur',x:'-50%',y:'-50%',width:'200%',height:'200%'}); fl.appendChild(el('feGaussianBlur',{stdDeviation:'16'})); defs.appendChild(fl);
  var g=el('g',{'class':'kzx-mix','clip-path':'url(#kzx-clip)'}), inner=el('g',{filter:'url(#kzx-blur)'});
  var cx=150, cy=150; var bb=null; try{ bb=shape.getBBox(); cx=bb.x+bb.width/2; cy=bb.y+bb.height/2; }catch(e){}
  // centre: every colour mixed (their average), then each area's colour pulled out toward its point
  var rgb=dots.map(function(c){ var h=(c.getAttribute('fill')||'#FF6A1A').replace('#',''); if(h.length===3)h=h.replace(/./g,'$&$&'); return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]; });
  var avg=[0,1,2].map(function(i){ return Math.round(rgb.reduce(function(s,v){ return s+v[i]; },0)/rgb.length); });
  inner.appendChild(el('rect',{x:-80,y:-20,width:460,height:360,fill:'rgb('+avg.join(',')+')',opacity:'.85'}));
  dots.forEach(function(c){ var x=+c.getAttribute('cx'), y=+c.getAttribute('cy'), r=Math.max(38, Math.hypot(x-cx,y-cy)*0.9);
   inner.appendChild(el('circle',{cx:x,cy:y,r:r,fill:c.getAttribute('fill')||'#FF6A1A',opacity:'.95'})); });
  g.appendChild(inner);
  sv.insertBefore(defs, sv.firstChild); shape.parentNode.insertBefore(g, shape);
  shape.style.setProperty('fill','none','important'); shape.style.setProperty('stroke','rgba(255,255,255,.55)','important'); shape.style.setProperty('stroke-width','1.5','important');
  var gl=sv.querySelector('path.glow'); if(gl)gl.style.setProperty('display','none','important');
  g.style.opacity='.8'; }
 function run(){ [].forEach.call(document.querySelectorAll('svg.kzwl-svg'),function(s){ try{ mix(s); }catch(e){} }); }
 var q=0; function soon(){ if(q)return; q=1; requestAnimationFrame(function(){ q=0; run(); }); }
 function start(){ run(); new MutationObserver(soon).observe(document.body,{childList:true,subtree:true}); }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start); else setTimeout(start,0);
})();

/* Nov 15 a (James) · 9 PM quit check-in: once a night, opening Today after 9 PM with a Quit still unanswered shows a small
   prompt (Clean today / I slipped). Quit also moves to the top of Today (kztoday2). The buttons are the same check-in
   buttons the Quit rows use, so the count is kept the same way. */
(function(){ if(window.__kzqp)return; window.__kzqp=1;
 if(!(location.pathname==='/'||/index\.html$/.test(location.pathname)))return;
 function K(){ return window.KZ; }
 function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
 function now(){ var k=K(); return new Date(k&&k.now?k.now():Date.now()); }
 function tkey(){ var k=K(); return k.key(k.today()); }
 function open(){ var k=K(); if(!k||!k.goals)return [];
  var t=tkey(); return k.goals().filter(function(g){ return (k.isQuit?k.isQuit(g):g.quit) && !g.archived && !k.isDone(g.id) && (g.slips||[]).indexOf(t)<0; }); }
 function seen(){ try{ return localStorage.getItem('kzq_prompt')===tkey(); }catch(e){ return false; } }
 function mark(){ try{ localStorage.setItem('kzq_prompt',tkey()); }catch(e){} }
 function busy(){ if(document.documentElement.classList.contains('kz-setup'))return true; return [].some.call(document.querySelectorAll('.kz-sheet49, [role="dialog"]:not(#kzqp), .kz-tmodal, [aria-modal="true"]:not(#kzqp)'),function(e){ if(e.hidden)return false; var r=e.getBoundingClientRect(), s=getComputedStyle(e); return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&+s.opacity>0.05; }); }
 var el=null;
 function close(){ if(!el)return; var e=el; el=null; mark(); e.classList.remove('on'); setTimeout(function(){ e.remove(); },240); }
 function paint(){ if(!el)return; var list=el.__ids.map(function(id){ var k=K(), g=(k.goals()||[]).filter(function(x){ return x.id===id; })[0]; if(!g)return '';
    var t=tkey(), done=k.isDone(id), sl=(g.slips||[]).indexOf(t)>=0;
    return '<div class="kzqp-r"><b>'+esc(g.name)+'</b>'+(done?'<em>Clean today ✓</em><button type="button" class="kzqp-sl" data-q-undo="'+esc(id)+'">Change</button>':sl?'<em>Slip noted</em><button type="button" class="kzqp-sl" data-q-unslip="'+esc(id)+'">Change</button>':'<button type="button" class="kzqp-sl" data-q-slip="'+esc(id)+'">I slipped</button><button type="button" class="kzqp-ok" data-q-clean="'+esc(id)+'">Clean today</button>')+'</div>'; }).join('');
  var box=el.querySelector('.kzqp-list'); if(box.__h!==list){ box.__h=list; box.innerHTML=list; }
  var lt=el.querySelector('.kzqp-later'); if(lt) lt.textContent=open().filter(function(g){ return el.__ids.indexOf(g.id)>=0; }).length?'Later':'Done'; }
 function hr(){ var d=now(), h=d.getHours(), rk=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); return h<3&&rk!==tkey()?h+24:h; }
 function show(){ if(el||seen()||hr()<21||busy())return; var q=open(); if(!q.length)return;
  el=document.createElement('div'); el.id='kzqp'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label','Quit check-in');
  el.__ids=q.map(function(g){ return g.id; });
  el.innerHTML='<div class="kzqp-c"><h2>Quit check-in</h2><p>How did today go?</p><div class="kzqp-list"></div><button type="button" class="kzqp-later">Later</button></div>';
  document.body.appendChild(el); paint(); requestAnimationFrame(function(){ el&&el.classList.add('on'); });
  el.addEventListener('click',function(e){ if(e.target===el||e.target.closest('.kzqp-later')){ close(); return; } setTimeout(paint,60); setTimeout(paint,400); }); }
 ['kz:quit','kz:changed','kz:step','kz:goals'].forEach(function(ev){ document.addEventListener(ev,function(){ if(el)setTimeout(paint,30); }); });
 function tryLater(n){ setTimeout(function(){ if(busy()&&(n||0)<20){ tryLater((n||0)+1); return; } show(); }, n?1500:1800); }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){ tryLater(0); }); else tryLater(0);
 document.addEventListener('visibilitychange',function(){ if(!document.hidden)tryLater(0); });
 setInterval(function(){ if(!document.hidden)show(); },60000);
})();

/* Nov 15 h (James) · quotes from real people: the daily quote is a line someone actually said, signed "— Name", with the date
   under it. Today's question (the journal prompt) stays as it was. */
(function(){ if(window.__kzrq)return; window.__kzrq=1;
 var R=[
  ["Well done is better than well said.","Benjamin Franklin"],["Little strokes fell great oaks.","Benjamin Franklin"],["Lost time is never found again.","Benjamin Franklin"],["Diligence is the mother of good luck.","Benjamin Franklin"],
  ["Do not let what you cannot do interfere with what you can do.","John Wooden"],["Be quick, but don't hurry.","John Wooden"],
  ["Waste no more time arguing what a good man should be. Be one.","Marcus Aurelius"],["The impediment to action advances action. What stands in the way becomes the way.","Marcus Aurelius"],
  ["First say to yourself what you would be; and then do what you have to do.","Epictetus"],["No man is free who is not master of himself.","Epictetus"],
  ["While we are postponing, life speeds by.","Seneca"],["It is not that we have a short time to live, but that we waste a lot of it.","Seneca"],["Difficulties strengthen the mind, as labor does the body.","Seneca"],
  ["Nothing will work unless you do.","Maya Angelou"],["Do the best you can until you know better. Then when you know better, do better.","Maya Angelou"],
  ["I am the master of my fate, I am the captain of my soul.","William Ernest Henley"],["Hard work beats talent when talent doesn't work hard.","Tim Notke"],["Discipline equals freedom.","Jocko Willink"],
  ["You miss 100% of the shots you don't take.","Wayne Gretzky"],["Amateurs sit and wait for inspiration, the rest of us just get up and go to work.","Stephen King"],["The best way out is always through.","Robert Frost"],
  ["Success is the sum of small efforts, repeated day in and day out.","Robert Collier"],["Motivation is what gets you started. Habit is what keeps you going.","Jim Ryun"],
  ["You do not rise to the level of your goals. You fall to the level of your systems.","James Clear"],["Every action you take is a vote for the type of person you wish to become.","James Clear"],
  ["Don't count the days, make the days count.","Muhammad Ali"],["Champions keep playing until they get it right.","Billie Jean King"],["The only way to do great work is to love what you do.","Steve Jobs"],
  ["Perfection is not attainable, but if we chase perfection we can catch excellence.","Vince Lombardi"],["The harder the conflict, the more glorious the triumph.","Thomas Paine"],
  ["Do what you can, with what you have, where you are.","Theodore Roosevelt"],["Far and away the best prize that life offers is the chance to work hard at work worth doing.","Theodore Roosevelt"],
  ["Knowing is not enough; we must apply. Willing is not enough; we must do.","Johann Wolfgang von Goethe"],["The journey of a thousand miles begins with one step.","Lao Tzu"],
  ["I never dreamed about success. I worked for it.","Estée Lauder"],["Don't watch the clock; do what it does. Keep going.","Sam Levenson"],
  ["Someone's sitting in the shade today because someone planted a tree a long time ago.","Warren Buffett"],["Genius is one percent inspiration and ninety-nine percent perspiration.","Thomas Edison"],
  ["Our greatest glory is not in never falling, but in rising every time we fall.","Oliver Goldsmith"],["We must all suffer one of two things: the pain of discipline or the pain of regret.","Jim Rohn"],
  ["Success is nothing more than a few simple disciplines, practiced every day.","Jim Rohn"],["Don't wish it were easier. Wish you were better.","Jim Rohn"],["Small deeds done are better than great deeds planned.","Peter Marshall"],
  ["I've failed over and over and over again in my life. And that is why I succeed.","Michael Jordan"],["Start where you are. Use what you have. Do what you can.","Arthur Ashe"],["Hard choices, easy life. Easy choices, hard life.","Jerzy Gregorek"]
 ];
 function idx(d){ var t=Date.UTC(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10)); return Math.floor(t/864e5)%R.length; }
 function fix(Q){ try{ (Q&&Q.all||[]).forEach(function(e){ if(!e||e.__kzr||!e.d)return; var r=R[idx(e.d)]; e.q=r[0]; e.a=r[1]; e.__kzr=1; }); }catch(x){} return Q; }
 var v=window.KZQ; if(v)fix(v); else { try{ Object.defineProperty(window,'KZQ',{configurable:true,enumerable:true,get:function(){ return v; },set:function(x){ v=fix(x); }}); }catch(e){} }
 // the card: the date under the name
 function dateLine(){ var c=document.querySelector('.kz-qcard .kz-qc-front'); if(!c||c.querySelector('.kzx-qd'))return; var K=window.KZ, d=K&&K.today?K.today():new Date();
  var s=document.createElement('span'); s.className='kzx-qd'; s.textContent=d.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}); c.appendChild(s); }
 var q=0; function soon(){ if(q)return; q=1; requestAnimationFrame(function(){ q=0; dateLine(); }); }
 function start(){ new MutationObserver(soon).observe(document.body,{childList:true}); }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start); else start();
})();
/* Nov 15 h · suggestions row: a sideways swipe scrolls the row instead of dragging the sheet */
(function(){ if(window.__kzpkr)return; window.__kzpkr=1;
 function arm(p){ if(p.__kzpk)return; p.__kzpk=1;
  p.addEventListener('touchstart',function(e){ p.__x=e.touches[0].clientX; p.__y=e.touches[0].clientY; p.__h=null; e.stopPropagation(); },{passive:true});
  p.addEventListener('touchmove',function(e){ if(p.__h===null){ var dx=Math.abs(e.touches[0].clientX-p.__x), dy=Math.abs(e.touches[0].clientY-p.__y); if(dx+dy>4)p.__h=dx>=dy; } if(p.__h!==false)e.stopPropagation(); },{passive:true});
  p.addEventListener('touchend',function(e){ e.stopPropagation(); },{passive:true}); }
 // Nov 15 j (James): always leave the next suggestion visibly cut off at the right edge, so it's clear the row scrolls.
 // The order of the first few suggestions is picked so the first one past the edge shows 56-110 px.
 function peek(p,force){ var kids=[].slice.call(p.children); if(kids.length<3)return; var ts=kids.map(function(k){ return k.textContent; }).slice().sort().join('|'); if(p.__pkT===ts)return;   // nothing new: no measuring
  if(!force&&p.__pkZ===ts)return; var W=p.clientWidth; if(!W){ p.__pkZ=ts; return; }
  var sig=ts+'@'+W; if(p.__pk===sig)return;
  var cs=getComputedStyle(p), pad=parseFloat(cs.paddingLeft)||0, gap=parseFloat(cs.columnGap||cs.gap)||8;
  var w=kids.map(function(k){ return k.getBoundingClientRect().width; }); if(!w[0])return;
  function vis(order){ var x=pad; for(var i=0;i<order.length;i++){ var r=x+w[order[i]]; if(r>W){ var v=W-x; return v>=0?{v:v,cw:w[order[i]]}:null; } x=r+gap; } return null; }
  var n=kids.length, k=Math.min(4,n), idx=[]; for(var i=0;i<n;i++)idx.push(i);
  var best=null, bestS=1e9;
  (function perm(a,l){ if(l===k){ var o=a.concat(idx.filter(function(i){ return a.indexOf(i)<0; })), r=vis(o); if(!r)return; var lo=56, hi=Math.min(110,r.cw-24), s=r.v<lo?(lo-r.v)*3:r.v>hi?(r.v-hi):Math.abs(r.v-80)/10; if(s<bestS){ bestS=s; best=o; } return; }
    for(var j=0;j<Math.min(n,6);j++){ if(a.indexOf(j)<0){ perm(a.concat([j]),l+1); if(bestS===0)return; } } })([],0);
  if(best && best.some(function(v,i){ return v!==i; })) best.forEach(function(i){ p.appendChild(kids[i]); });
  p.__pk=sig; p.__pkT=ts; p.scrollLeft=0; }
 var q=0; function scan(force){ q=0; [].forEach.call(document.querySelectorAll('.kzp-picks, .kzq-picks'),function(p){ arm(p); try{ peek(p,force===true); }catch(e){} }); }
 function start(){ scan(); new MutationObserver(function(){ if(!q){ q=1; requestAnimationFrame(scan); } }).observe(document.body,{childList:true,subtree:true}); document.addEventListener('click',function(e){ if(e.target.closest&&e.target.closest('.kz-addsheet, .kz-hadd'))[80,300,600].forEach(function(t){ setTimeout(function(){ scan(true); },t); }); },true); }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start); else start();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzbridge-1028.js ==== */
;try {
/* Oct 28 · the tab bar never blinks between two pop-ups. When one sheet closes and the next opens (notes → Note to self),
   the page said "show the tab bar" and "hide it" a moment apart, so it faded in and straight back out. A "show" now waits
   180 ms and is dropped if a "hide" arrives first. Loads right after kzflush, before anything posts. */
(function () {
  var w = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.kaizen; if (!w || w.__kzb) return;
  var orig = w.postMessage, timer = 0;
  try {
    w.postMessage = function (m) {
      if (m && m.type === 'pageScroll') {
        if (m.on === false) { if (timer) { clearTimeout(timer); timer = 0; } return orig.call(w, m); }
        if (timer) clearTimeout(timer);
        timer = setTimeout(function () { timer = 0; orig.call(w, m); }, 180);
        return;
      }
      return orig.call(w, m);
    };
    w.__kzb = 1;
  } catch (e) {}
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzdefer-1028.js ==== */
;try {
/* Oct 28 · taps that answer at once. The Quit buttons (Clean, Undo, Yes, unslip) and a Plan/to-do tick
   change one row, then announce kz:changed / kz:plan, and every listener (the goal lists redraw, headers, counts, Kaizen 66,
   the grove…) ran inside the tap, so the phone showed nothing for 200–400 ms (4× slowed test). Now, while such a tap is
   being handled, those announcements wait until the tapped row has been painted; they then run together in the very next
   frame, so the rest of the screen still changes all at once. Loads right after kzflush (it wraps the same dispatch). */
(function () {
  var W = window; if (W.__kzdefer) return; W.__kzdefer = 1;
  var ET = W.EventTarget && W.EventTarget.prototype, rDE = ET && ET.dispatchEvent; if (!rDE) return;
  // (an un-check on Today is left out: the goal then slid back a moment later, and a quick second tap could land where it was)
  var SEL = '[data-q-clean], [data-q-undo], [data-q-unslip], [data-q-y], .kzq-chk, [data-tdo]';
  var on = false, q = [];
  function flush() { var l = q; q = []; for (var i = 0; i < l.length; i++) { try { rDE.call(l[i][0], l[i][1]); } catch (e) { setTimeout(function () { throw e; }, 0); } } }
  ET.dispatchEvent = function (ev) {
    // every kz: announcement made during the tap waits, all of them in their order (holding back only some let the others
    // run on half-updated state: a Quit row showed its old buttons for a frame)
    if (on && ev && typeof ev.type === 'string' && ev.type.indexOf('kz:') === 0 && (this === document || this === W)) { q.push([this, ev]); return true; }
    return rDE.call(this, ev);
  };
  W.addEventListener('click', function (e) {
    if (!e.isTrusted || !e.target.closest || !e.target.closest(SEL)) return;
    on = true;
    // the tap's own handlers (and their 0 ms timers) run first; the frame is painted; then the announcements go out
    requestAnimationFrame(function () { on = false; setTimeout(flush, 0); });
  }, true);
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzgate-1106.js ==== */
;try {
/* Nov 6 (James: "get rid of the chance to ever see old visuals"): copy of kzgate-1028 that waits up to 3 s (was 1.5 s) for a slow page to finish before it shows. */
/* Oct 28 · Stage A of the clean-up (James: "the app just feels glitchy"). A page draws in steps while its add-ons start
   up (some land ~1 s in), and the app showed it as soon as it was quiet for 90 ms, so you saw those late steps happen.
   Now the page stays invisible until nothing on it has changed for 160 ms (at most 1.5 s after it loaded), then fades in
   over 120 ms. The app swaps a refreshed tab in, and slides a new screen in, only after that, so every screen you see
   is already finished. Loads right after kzflush/kzbridge. Styles: kzgate-1028.css. */
(function () {
  var de = document.documentElement; if (window.__kzGate) return; window.__kzGate = 1;
  var QUIET = 160, CAP = 3000, last = Date.now(), t0 = 0, done = false, mo = null;
  function open() {
    if (done) return; done = true; if (mo) mo.disconnect();
    de.classList.add('kz-dressed');
    try { document.dispatchEvent(new CustomEvent('kz:dressed')); } catch (e) {}
  }
  function check() {
    if (done) return; var now = Date.now();
    var old = document.getElementById('kz-gate') && !de.classList.contains('kz-shown');   // Today's older gate (skeleton) must be done too
    if ((now - last >= QUIET && !old) || now - t0 >= CAP) { open(); return; }
    setTimeout(check, Math.max(16, QUIET - (now - last)));
  }
  function start() {
    t0 = Date.now(); last = t0;
    try {
      mo = new (window.MutationObserver)(function (ms) {
        for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t === de && ms[i].attributeName === 'class') continue; if (t.closest && t.closest('.kz-leafp, .kzlf')) continue; last = Date.now(); return; }
      });
      mo.observe(de, { subtree: true, childList: true, attributes: true, characterData: true });
    } catch (e) { open(); return; }
    setTimeout(check, QUIET);
  }
  // never stay hidden: if anything goes wrong, show the page anyway
  setTimeout(open, 5000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }

/* ==== kzsheeth-1201.js ==== */
;try {
/* Dec 1 · James's screen recording: the add sheet jumped when switching Long-term / Daily habit / To-do / Quit (each has a
   different height). The panel now glides to its new height instead of snapping, even if its content arrives in steps. */
(function () {
  if (window.__kzsheeth) return; window.__kzsheeth = 1;
  function top(p) { return p.getBoundingClientRect().top; }
  function nat(p) { return p.offsetTop; }   // position without any running transform
  document.addEventListener('click', function (e) {
    var s = e.target.closest && e.target.closest('.kz-kindseg button, .kz-kindseg [role=tab]'); if (!s) return;
    var p = s.closest('.kz-sheet-in'); if (!p || !p.animate) return;
    var last = nat(p), anim = null, t0 = performance.now(), bg = getComputedStyle(p).backgroundColor, sh = '0 700px 0 0 ' + bg;
    (function watch() {
      var n = nat(p);
      if (n !== last) {
        var d = last - n;   // it was drawn at its old spot until now
        if (anim) { try { d = top(p) - p.parentElement.getBoundingClientRect().top - n; anim.cancel(); } catch (x) {} }   // mid-glide: start from where it is
        if (Math.abs(d) >= 4) { try { anim = p.animate([{ transform: 'translateY(' + d + 'px)', boxShadow: sh }, { transform: 'translateY(0)', boxShadow: sh }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); } catch (x) {} }
        last = n;
      }
      if (performance.now() - t0 < 600) requestAnimationFrame(watch);
    })();
  }, true);
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }

/* ==== kzthemefix-1203.js ==== */
;try {
/* Dec 3 · James (screenshots): pieces still in the old gold/red look.
   - My goals: roadmap checks, bars, rings and labels were gold, "Overdue" red → black/white with the one orange accent.
   - Journal: the "A month ago you wrote" card (orange bar + spaced caps) → a plain card like the rest.
   - Progress page opened with ?only=bals (Me → Statistics: balance of your life) or ?only=ms (Me → Achievements) shows just that part. */
(function () {
  if (window.__kzthemefix) return; window.__kzthemefix = 1;
  var P = location.pathname, OR = '#FF7A2E';
  function rgb(s) { var m = String(s).match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; }
  function gold(c) { return c && c[3] > 0.05 && c[0] > 150 && c[1] > 110 && c[1] < 225 && c[2] < 140 && c[0] - c[2] > 70 && c[0] - c[1] < 90 && c[1] - c[2] > 40; }
  function red(c) { return c && c[3] > 0.05 && c[0] > 220 && c[1] < 120 && c[2] < 110; }
  function hasGold(s) { var re = /rgba?\([^)]*\)/g, m; while ((m = re.exec(s))) if (gold(rgb(m[0]))) return true; return false; }
  function recolor(root) {
    var els = root.querySelectorAll('*');
    for (var i = 0; i < els.length; i++) {
      var e = els[i]; if (e.__kzrc) continue;
      var cs = getComputedStyle(e), st = e.style, hit = false;
      if (gold(rgb(cs.color))) { st.setProperty('color', /uppercase/.test(cs.textTransform) || parseFloat(cs.letterSpacing) > 1 ? '#8E8E93' : '#8E8E93', 'important'); hit = true;
        if (/uppercase/.test(cs.textTransform) || parseFloat(cs.letterSpacing) > 1) { st.setProperty('text-transform', 'none', 'important'); st.setProperty('letter-spacing', '0', 'important'); st.setProperty('font-size', '15px', 'important'); st.setProperty('font-weight', '600', 'important'); } }
      else if (red(rgb(cs.color))) { st.setProperty('color', OR, 'important'); hit = true; }
      if (gold(rgb(cs.backgroundColor)) || hasGold(cs.backgroundImage)) { st.setProperty('background', '#fff', 'important'); hit = true;
        [].forEach.call(e.querySelectorAll('svg, path, polyline'), function (s) { s.style.setProperty('stroke', '#000', 'important'); s.style.setProperty('color', '#000', 'important'); }); e.style.setProperty('color', '#000', 'important'); }
      if (['Top', 'Right', 'Bottom', 'Left'].some(function (k) { return gold(rgb(cs['border' + k + 'Color'])) && parseFloat(cs['border' + k + 'Width']) > 0; })) { st.setProperty('border-color', OR, 'important'); hit = true; }
      if (hasGold(cs.boxShadow)) { st.setProperty('box-shadow', 'none', 'important'); hit = true; }
      if (e instanceof SVGElement) { if (gold(rgb(cs.stroke))) { st.setProperty('stroke', OR, 'important'); hit = true; } if (gold(rgb(cs.fill))) { st.setProperty('fill', OR, 'important'); hit = true; } }
      e.__kzrc = 1;
    }
  }
  function journal() {
    var all = document.querySelectorAll('main *');
    for (var i = 0; i < all.length; i++) {
      var e = all[i]; if (e.children.length || e.__kzjc || !/ago you wrote/i.test(e.textContent)) continue;
      e.__kzjc = 1; var card = e.parentElement;
      e.style.cssText += ';color:#8E8E93!important;letter-spacing:0!important;text-transform:none!important;font-size:13px!important;font-weight:600!important';
      var t = e.textContent.trim(); e.textContent = t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
      if (card) card.style.cssText += ';border:0!important;border-left:0!important;background:#1C1C1E!important;border-radius:16px!important;padding:14px 16px!important;box-shadow:none!important';
      if (card && card.parentElement) { var cs = getComputedStyle(card.parentElement); if (parseFloat(cs.borderLeftWidth) > 0) card.parentElement.style.cssText += ';border-left:0!important'; }
    }
  }
  function report(target) {   // Dec 3 · James picked the "Report card" Balance mockup
    var K = window.KZ; if (!K || !K.pathRates || !K.PATHS) return;
    target.style.setProperty('display', 'none', 'important');
    var box = document.querySelector('.kzrc');
    if (!box) {
      var st = document.createElement('style'), F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
      st.textContent = '.kzrc{order:1;padding:0 0 40px;color:#fff;font-family:' + F + '}' +
        '.kzrc-top{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px}.kzrc-k{background:#111;border-radius:16px;padding:12px;min-width:0}' +
        '.kzrc-k span{display:block;font:400 12px/1.2 ' + F + ';color:#8E8E93}.kzrc-k b{display:block;font:600 26px/1.2 ' + F + ';margin:4px 0 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kzrc-k b.w{font-size:18px;margin:8px 0 4px}.kzrc-k b.or{color:#FF7A2E}' +
        '.kzrc-h{font:700 20px/1.2 ' + F + ';margin:26px 0 4px}.kzrc-p{font:400 13px/1.35 ' + F + ';color:#8E8E93;margin:0 0 12px}' +
        '.kzrc-card{background:#111;border-radius:16px;overflow:hidden}.kzrc-sc{display:flex;gap:14px;align-items:center;padding:13px 14px;border-top:1px solid #1C1C1E;text-decoration:none;color:#fff}.kzrc-sc:first-child{border-top:0}' +
        '.kzrc-gr{flex:none;width:44px;height:44px;border-radius:12px;background:#1f1f22;display:flex;align-items:center;justify-content:center;font:700 20px/1 ' + F + ';color:#fff}.kzrc-gr.or{background:#FF7A2E;color:#000}' +
        '.kzrc-m{flex:1;min-width:0}.kzrc-t{display:flex;justify-content:space-between;align-items:baseline}.kzrc-t b{font:600 16px/1.2 ' + F + '}.kzrc-t span,.kzrc-s{font:400 12px/1.3 ' + F + ';color:#8E8E93}' +
        '.kzrc-bar{height:6px;background:#1f1f22;border-radius:3px;margin:7px 0 5px;overflow:hidden}.kzrc-bar i{display:block;height:100%;background:#fff;border-radius:3px}' +
        '.kzrc-add{flex:none;font:600 14px/1 ' + F + ';color:#FF7A2E}' +
        '.kzrc-don{display:flex;align-items:center;gap:18px;padding:16px}.kzrc-lg{display:flex;align-items:center;gap:8px;font:400 13px/1.2 ' + F + ';color:#EBEBF5;padding:3px 0}.kzrc-lg i{flex:none;width:10px;height:10px;border-radius:3px}.kzrc-lg b{margin-left:auto;font-weight:600;padding-left:10px}';
      document.head.appendChild(st);
      box = document.createElement('section'); box.className = 'kzrc'; box.__kzkeep = 1;
      target.parentNode.insertBefore(box, target.nextSibling);
    }
    var now = K.pathRates(28), all = K.pathRates(56), sig = JSON.stringify([now, all]);
    if (box.__sig === sig) return; box.__sig = sig;
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var grade = function (r) { return r >= 90 ? 'A' : r >= 75 ? 'B' : r >= 60 ? 'C' : r >= 40 ? 'D' : 'F'; };
    var rows = now.map(function (p, i) {
      var q = all[i] || {}, pd = (q.due || 0) - (p.due || 0), pdn = (q.done || 0) - (p.done || 0);
      return { p: p, r: p.due ? Math.round(100 * p.done / p.due) : null, prev: pd > 0 ? Math.round(100 * pdn / pd) : null };
    });
    var live = rows.filter(function (x) { return x.p.goals && x.r != null; }).sort(function (a, b) { return b.r - a.r; });
    var miss = rows.filter(function (x) { return !x.p.goals; });
    var score = live.length ? Math.round(live.reduce(function (s, x) { return s + x.r; }, 0) / live.length) : 0;
    var best = live[0], worst = live[live.length - 1];
    var h = '<div class="kzrc-top"><div class="kzrc-k"><span>Balance score</span><b>' + (live.length ? score : '–') + '</b><span>' + (live.length ? 'Grade ' + grade(score) : 'No data yet') + '</span></div>' +
      '<div class="kzrc-k"><span>Strongest</span><b class="w">' + (best ? esc(best.p.name) : '–') + '</b><span>' + (best ? best.r + '% done' : '') + '</span></div>' +
      '<div class="kzrc-k"><span>Needs you</span><b class="w or">' + (miss.length ? esc(miss[0].p.name) : worst && worst !== best ? esc(worst.p.name) : '–') + '</b><span>' + (miss.length ? 'Nothing tracked' : worst && worst !== best ? worst.r + '% done' : '') + '</span></div></div>';
    h += '<h2 class="kzrc-h">Report card</h2><p class="kzrc-p">How much of what was due got done in each area, last 4 weeks.</p><div class="kzrc-card">' +
      live.map(function (x) {
        var g = grade(x.r), d = x.prev == null ? 'new this month' : x.r - x.prev > 0 ? 'up ' + (x.r - x.prev) + ' vs last month' : x.r - x.prev < 0 ? 'down ' + (x.prev - x.r) + ' vs last month' : 'same as last month';
        return '<div class="kzrc-sc"><div class="kzrc-gr' + (g === 'A' || g === 'B' ? ' or' : '') + '">' + g + '</div><div class="kzrc-m"><div class="kzrc-t"><b>' + esc(x.p.name) + '</b><span>' + x.r + '%</span></div><div class="kzrc-bar"><i style="width:' + x.r + '%"></i></div><span class="kzrc-s">' + x.p.goals + (x.p.goals === 1 ? ' goal' : ' goals') + ' · ' + d + '</span></div></div>';
      }).join('') +
      miss.map(function (x) { return '<a class="kzrc-sc" href="/pages/my-goals#add"><div class="kzrc-gr">–</div><div class="kzrc-m"><b style="font:600 16px/1.2 inherit">' + esc(x.p.name) + '</b><div class="kzrc-s">Nothing tracked here yet</div></div><span class="kzrc-add">Add</span></a>'; }).join('') + '</div>';
    var tot = now.reduce(function (s, p) { return s + (p.done || 0); }, 0);
    if (tot) {
      var cols = ['#FF7A2E', '#EBEBF5', '#AEAEB2', '#8E8E93', '#636366', '#48484A', '#3A3A3C'], C = 2 * Math.PI * 52, off = 0, arcs = '', lg = '';
      now.filter(function (p) { return p.done; }).sort(function (a, b) { return b.done - a.done; }).forEach(function (p, i) {
        var f = p.done / tot, len = Math.max(0, C * f - 2), c = cols[Math.min(i, cols.length - 1)];
        arcs += '<circle cx="70" cy="70" r="52" fill="none" stroke="' + c + '" stroke-width="18" stroke-dasharray="' + len.toFixed(1) + ' ' + C.toFixed(1) + '" stroke-dashoffset="' + (-off).toFixed(1) + '" transform="rotate(-90 70 70)"/>';
        off += C * f; lg += '<div class="kzrc-lg"><i style="background:' + c + '"></i>' + esc(p.name) + '<b>' + Math.round(100 * f) + '%</b></div>';
      });
      h += '<h2 class="kzrc-h">Where your effort goes</h2><p class="kzrc-p">Share of your check-offs by area, last 4 weeks.</p><div class="kzrc-card kzrc-don"><svg width="140" height="140" viewBox="0 0 140 140" aria-hidden="true">' + arcs +
        '<text x="70" y="74" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-weight="600" font-size="20" fill="#fff">' + tot + '</text><text x="70" y="91" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-size="10" fill="#8E8E93">check-offs</text></svg><div style="flex:1;min-width:0">' + lg + '</div></div>';
    }
    box.innerHTML = h;
  }
  function showcase(target) {   // Dec 4 · James picked mockup 2: Achievements as a roadmap, flat and orange like My goals
    var K = window.KZ; if (!K) return;
    var M = (K.MILESTONES || []).filter(function (m) { return m[0] !== 66; }), days = []; try { days = (K.shownDays ? K.shownDays() : []).slice().sort(); } catch (e) {}
    var n = days.length; try { n = K.daysShownUp ? K.daysShownUp() : n; } catch (e) {}
    var got = M.filter(function (m) { return n >= m[0]; }), fut = M.filter(function (m) { return n < m[0]; }), next = fut[0];
    var when = function (m) { var k = days[m[0] - 1]; return k ? new Date(k + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ''; };
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var pl = function (v, w) { return v + ' ' + w + (v === 1 ? '' : 's'); };
    target.style.setProperty('display', 'none', 'important');
    var box = document.querySelector('.kzsc');
    if (!box) {
      var F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)', st = document.createElement('style');
      st.textContent = '.kzsc{order:6;margin:6px 0 40px;color:#fff;font-family:' + F + '}' +
        '.kzsc-hero{background:linear-gradient(135deg,#3a1d0b,#1c0f07 55%,#141414);border:1px solid rgba(255,122,46,.38);border-radius:20px;padding:16px}' +
        '.kzsc-top{display:flex;justify-content:space-between;align-items:baseline}.kzsc-lb{font:700 12px/1 ' + F + ';letter-spacing:.08em;color:#FF7A2E}.kzsc-top em{font:400 13px/1 ' + F + ';font-style:normal;color:#8E8E93}' +
        '.kzsc-n{font:800 34px/1.1 ' + F + ';margin:8px 0 2px}.kzsc-n span{font:600 18px/1 ' + F + ';color:#8E8E93}' +
        '.kzsc-s{font:400 14px/1.3 ' + F + ';color:#8E8E93;margin-bottom:12px}' +
        '.kzsc-bar{height:6px;border-radius:3px;background:#2C2C2E;overflow:hidden}.kzsc-bar i{display:block;height:100%;background:#FF7A2E;border-radius:3px}' +
        '.kzsc-h{font:700 20px/1.2 ' + F + ';margin:24px 0 12px}' +
        '.kzsc-card{background:#1C1C1E;border-radius:20px;padding:4px 16px}' +
        '.kzsc-rm{display:flex;align-items:center;gap:14px;padding:12px 0}.kzsc-rm+.kzsc-rm{border-top:1px solid #2C2C2E}.kzsc-rm.fut{opacity:.5}.kzsc-rm.fut2{opacity:.35}' +
        '.kzsc-d{flex:0 0 30px;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:700 12px/1 ' + F + ';font-style:normal;border:2px solid #3A3A3C;color:#8E8E93}' +
        '.kzsc-rm.nx .kzsc-d{border-color:#FF7A2E;color:#FF7A2E;box-shadow:0 0 0 5px rgba(255,122,46,.15)}.kzsc-rm.ok .kzsc-d{background:#fff;border-color:#fff;color:#000}' +
        '.kzsc-rm b{display:block;font:600 16px/1.25 ' + F + '}.kzsc-rm span{font:400 13px/1.3 ' + F + ';color:#8E8E93}.kzsc-rm.nx span{color:#FF7A2E}' +
        '.kzsc-more{display:block;width:100%;background:none;border:0;color:#8E8E93;font:500 14px/1 ' + F + ';padding:14px 0 0;text-align:center}' +
        '.kzsc-cat{background:#1C1C1E;border-radius:20px;padding:14px 16px;margin-bottom:10px}.kzsc-ch{display:flex;justify-content:space-between;align-items:baseline}.kzsc-ch b{font:700 17px/1.2 ' + F + '}.kzsc-ch em{font:500 13px/1 ' + F + ';font-style:normal;color:#8E8E93}' +
        '.kzsc-cs{font:400 13px/1.3 ' + F + ';color:#8E8E93;margin:3px 0 10px}.kzsc-cs b{color:#FF7A2E;font-weight:600}' +
        '.kzsc-dots{display:flex;gap:6px;margin-top:10px}.kzsc-dots i{flex:1;height:6px;border-radius:3px;background:#2C2C2E}.kzsc-dots i.on{background:#FF7A2E}.kzsc-dots i.nx{background:rgba(255,122,46,.35)}';
      document.head.appendChild(st);
      box = document.createElement('section'); box.className = 'kzsc'; box.__kzkeep = 1;
      target.parentNode.insertBefore(box, target);
      box.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.kzsc-more'); if (!b) return; box.__open = !box.__open; box.__h = ''; showcase(target); });
    }
    var last = got[got.length - 1], h = '', pct = 100;
    if (next) { var prev = last ? last[0] : 0; pct = Math.round(100 * (n - prev) / Math.max(1, next[0] - prev)); }
    h += '<div class="kzsc-hero"><div class="kzsc-top"><span class="kzsc-lb">STREAK MEDALS</span><em>' + got.length + ' earned</em></div>' +
      '<div class="kzsc-n">' + n + ' <span>' + (n === 1 ? 'day' : 'days') + '</span></div>' +
      '<div class="kzsc-s">' + (next ? 'Next medal at ' + next[0] + ' · ' + pl(next[0] - n, 'day') + ' to go' : 'Every medal earned') + '</div>' +
      '<div class="kzsc-bar"><i style="width:' + Math.max(3, Math.min(100, pct)) + '%"></i></div></div>';
    var rows = '';
    fut.slice(0, 3).reverse().forEach(function (m) {
      var i = fut.indexOf(m);
      rows += '<div class="kzsc-rm ' + (i === 0 ? 'nx' : i === 1 ? 'fut' : 'fut2') + '"><i class="kzsc-d">' + m[0] + '</i><div><b>' + esc(m[1]) + '</b><span>' + (i === 0 ? 'Next · ' : '') + pl(m[0] - n, 'day') + (i === 0 ? '' : ' away') + '</span></div></div>';
    });
    var show = box.__open ? got.slice().reverse() : got.slice().reverse().slice(0, 4);
    show.forEach(function (m) { rows += '<div class="kzsc-rm ok"><i class="kzsc-d">✓</i><div><b>' + esc(m[1]) + '</b><span>' + (when(m) ? 'Earned ' + when(m) : 'Earned') + '</span></div></div>'; });
    if (!rows) rows = '<div class="kzsc-rm"><div><b>Show up once to start</b></div></div>';
    h += '<h2 class="kzsc-h">Roadmap</h2><div class="kzsc-card">' + rows + '</div>';
    if (got.length > 4) h += '<button type="button" class="kzsc-more">' + (box.__open ? 'Show less' : (got.length - 4) + ' more earned ›') + '</button>';
    try {
      var CAT = K.achCats ? K.achCats() : [];
      h += '<h2 class="kzsc-h">More achievements</h2>' + CAT.map(function (c) {
        var lv = c[3], have = lv.filter(function (x) { return c[2] >= x; }).length, nx = lv[have];
        var dots = lv.map(function (x, i) { return '<i class="' + (i < have ? 'on' : i === have ? 'nx' : '') + '"></i>'; }).join('');
        return '<div class="kzsc-cat"><div class="kzsc-ch"><b>' + c[0] + '</b><em>' + have + ' of ' + lv.length + '</em></div><div class="kzsc-cs">' + esc(c[1]) + (nx ? ' · next at <b>' + nx.toLocaleString() + '</b>' : ' · all earned') + '</div><div class="kzsc-dots">' + dots + '</div></div>';
      }).join('');
    } catch (e) {}
    if (box.__h !== h) { box.innerHTML = h; box.__h = h; }
  }
  function only() {
    var m = location.search.match(/[?&]only=(bals|ms)/); if (!m) return;
    var keep = m[1], cls = keep === 'bals' ? 'kzpc-bals' : 'kzpc-ms', title = keep === 'bals' ? 'Balance' : 'Achievements';
    var target = document.querySelector('.' + cls); if (!target) return;
    document.documentElement.classList.add('kzonly');
    var main = document.querySelector('main') || document.body;
    // hide everything in main except the path down to the target (and the page header)
    for (var n = target; n && n !== main; n = n.parentElement) {
      [].forEach.call(n.parentElement ? n.parentElement.children : [], function (sib) { if (sib !== n && !sib.__kzkeep && !/^(H1|HEADER)$/.test(sib.tagName) && !sib.querySelector('h1')) sib.style.setProperty('display', 'none', 'important'); });
    }
    var h = main.querySelector('h1'); if (h && h.textContent !== title) h.textContent = title;
    var hb = document.querySelector('.kz-htitle b'); if (hb && hb.textContent !== title) hb.textContent = title;
    [].forEach.call(target.querySelectorAll('.kzpc-lab button, .kzpc-lab a, .kzpc-link'), function (x) { x.style.setProperty('display', 'none', 'important'); });   // Dec 3 · James: Edit / All don't do anything here
    if (keep === 'bals') report(target);
    if (keep === 'ms') showcase(target);
    if (false && keep === 'ms' && !document.querySelector('.kzall')) {   // Dec 4 · the roadmap shows what's next now
   // Dec 3 · James: every milestone below, the ones not earned yet dimmed
      var K = window.KZ, M = ((K && K.MILESTONES) || []).filter(function (m) { return m[0] !== 66; }), n = 0; try { n = K.daysShownUp(); } catch (e) {}
      if (M.length) {
        var st = document.createElement('style');
        st.textContent = '.kzall-h{order:7}.kzall{order:7;display:grid;grid-template-columns:repeat(3,1fr);gap:18px 10px;margin:22px 0 40px}.kzall div{text-align:center}.kzall div.no{opacity:.35}' +
          '.kzall i{display:flex;align-items:center;justify-content:center;width:64px;height:64px;margin:0 auto 8px;border-radius:50%;background:#1C1C1E;color:#8E8E93;font:700 20px/1 var(--kz-sans,-apple-system,system-ui,sans-serif);font-style:normal}' +
          '.kzall div.yes i{background:#fff;color:#000}.kzall b{display:block;font:600 14px/1.2 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#fff}.kzall span{font:400 12px/1.3 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#8E8E93}' +
          '.kzall-h{font:700 20px/1.2 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#fff;margin:28px 0 0}';
        document.head.appendChild(st);
        var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
        var h = document.createElement('h2'); h.className = 'kzall-h'; h.textContent = 'Still to earn';
        var g = document.createElement('div'); g.className = 'kzall';
        g.innerHTML = M.filter(function (m) { return n < m[0]; }).map(function (m) { var ok = n >= m[0]; return '<div class="' + (ok ? 'yes' : 'no') + '"><i>' + m[0] + '</i><b>' + esc(m[1]) + '</b><span>' + (ok ? 'Earned' : (m[0] - n) + ' days to go') + '</span></div>'; }).join('');
        h.__kzkeep = g.__kzkeep = 1; target.parentNode.insertBefore(g, target.nextSibling); target.parentNode.insertBefore(h, g);
        // Dec 3 · James: "in still to earn show alllll the more achievements": every kind's medals you don't have yet, below the days ones
        try {
          var cats = K.achCats ? K.achCats() : [], unit = { 'Streak': 'in a row', 'Check-offs': 'check-offs', 'Perfect days': 'perfect days', 'Journal': 'entries', 'Goal steps': 'steps', 'Clean days': 'clean days' };
          var first = document.createElement('p'); first.className = 'kzall-s'; first.textContent = 'Days you showed up'; first.__kzkeep = 1; target.parentNode.insertBefore(first, g);
          var after = g;
          cats.forEach(function (c) {
            var left = c[3].filter(function (x) { return c[2] < x; }); if (!left.length) return;
            var sh = document.createElement('p'); sh.className = 'kzall-s'; sh.textContent = c[0]; sh.__kzkeep = 1;
            var cg = document.createElement('div'); cg.className = 'kzall'; cg.__kzkeep = 1;
            cg.innerHTML = left.map(function (x) { var lab = x >= 1000 ? (x / 1000) + 'k' : x; return '<div class="no"><i>' + lab + '</i><b>' + x.toLocaleString() + ' ' + (unit[c[0]] || '') + '</b><span>' + (x - c[2]).toLocaleString() + ' to go</span></div>'; }).join('');
            after.parentNode.insertBefore(sh, after.nextSibling); sh.parentNode.insertBefore(cg, sh.nextSibling); after = cg;
          });
          st.textContent += '.kzall-s{order:7;font:600 15px/1.2 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#8E8E93;margin:22px 0 0}.kzall-s + .kzall{margin-top:14px}';
        } catch (e) {}
        [].forEach.call(target.querySelectorAll('.kzpc-link'), function (x) { x.style.display = 'none'; });   // the "All" toggle isn't needed here
      }
    }
    try { document.title = title; } catch (e) {}
  }
  var busy = 0;
  function run() {
    busy = 0;
    if (/goals/.test(P)) { var r = document.querySelector('main') || document.body; recolor(r); }
    if (/journal/.test(P)) journal();
    if (/calendar/.test(P)) only();
  }
  if (!/goals|journal|calendar/.test(P)) return;
  new MutationObserver(function () { if (busy) return; busy = 1; setTimeout(run, 60); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', run); window.addEventListener('load', run); setTimeout(run, 300);
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }

/* ==== kzswtext-1203.js ==== */
;try {
/* Dec 3 · James: swipe actions are words only, centred in the pill. */
(function () {
  if (window.__kzswt) return; window.__kzswt = 1;
  var Q = ''; for (var i = 0; i < 40; i++) Q += ':not(#Q)';
  var s = document.createElement('style');
  s.textContent = '.kz-gswipe button svg' + Q + '{display:none!important}' +
    '.kz-gswipe button' + Q + '{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:center!important;gap:0!important;text-align:center!important;line-height:1!important;padding-top:0!important;padding-bottom:0!important}';
  (document.head || document.documentElement).appendChild(s);
})();
} catch (kzswtErr) {}

/* ==== kzwordfix-1203.js ==== */
;try {
/* Dec 3 · leftover mountain wording in pop-ups (the reminders prompt said "Keep your mountain alive") */
(function () {
  if (window.__kzwf) return; window.__kzwf = 1;
  var MAP = [[/^Keep your (mountain|tree) alive$/, 'Keep your streak alive'], [/^Every check-off climbs your mountain\.$/, 'Every check-off counts.']];
  function fix(root) {
    var rt = document.getElementById('kz-rem-t'); if (rt && /mountain|tree/.test(rt.textContent)) rt.textContent = 'Keep your streak alive';
    var w = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { var s = n.nodeValue.trim(); if (!s || s.length > 60) continue; for (var i = 0; i < MAP.length; i++) if (MAP[i][0].test(s)) { n.nodeValue = n.nodeValue.replace(s, MAP[i][1]); break; } }
  }
  var go = function () { if (!document.body) return; fix(document.body); var p = 0; new MutationObserver(function () { if (p) return; p = 1; requestAnimationFrame(function () { p = 0; fix(document.body); }); }).observe(document.body, { childList: true, subtree: true, characterData: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
} catch (kzwfErr) {}

/* ==== kznotrees-1203.js ==== */
;try {
/* Dec 3 · James: "check every page for these old images". The Kaizen 66 picker showed old tree pictures beside each habit;
   they're now a plain orange ring, like the rest of the app. */
(function () {
  if (window.__kznt) return; window.__kznt = 1;
  var Q = ''; for (var i = 0; i < 30; i++) Q += ':not(#Q)';
  var s = document.createElement('style');
  s.textContent = 'html body .kzsw-gt img' + Q + '{display:none!important}' +
    'html body .kzsw-gt' + Q + '{flex:none!important;width:34px!important;height:34px!important;border-radius:50%!important;background:#1C1C1E!important;box-shadow:inset 0 0 0 2px #FF7A2E!important;overflow:hidden!important}';
  (document.head || document.documentElement).appendChild(s);
})();
} catch (kzntErr) {}

/* ==== kzshine-1203.js ==== */
;try {
/* Dec 3 · James: every medal you've earned gets a looping shine streak (Achievements row and the medal moment). */
(function () {
  if (window.__kzshine) return; window.__kzshine = 1;
  var Q = ''; for (var i = 0; i < 30; i++) Q += ':not(#Q)';
  var M = 'html body .kzpc-mi.on .kzpc-md' + Q;
  var s = document.createElement('style');
  s.textContent = M + '{position:relative!important;overflow:hidden!important;isolation:isolate}' +
    M + '::after{content:""!important;position:absolute!important;inset:-25%!important;z-index:3!important;border-radius:0!important;pointer-events:none!important;' +
      'background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.85) 50%,transparent 60%)!important;transform:translateX(-130%);' +
      'animation:kzShine 3.6s ease-in-out infinite!important;animation-iteration-count:infinite!important}' +
    'html body .kzpc-mi.on:nth-child(3n+2) .kzpc-md' + Q + '::after{animation-delay:.6s!important}' +
    'html body .kzpc-mi.on:nth-child(3n) .kzpc-md' + Q + '::after{animation-delay:1.2s!important}' +
    'html body .kz-p3-coin' + Q + '{position:relative;overflow:hidden}' +
    'html body .kz-p3-coin' + Q + '::after{content:"";position:absolute;inset:-25%;pointer-events:none;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.8) 50%,transparent 60%);transform:translateX(-130%);animation:kzShine 3s ease-in-out 1s infinite}' +
    '@keyframes kzShine{0%,55%{transform:translateX(-130%)}85%,100%{transform:translateX(130%)}}' +
    '@media (prefers-reduced-motion: reduce){' + M + '::after{animation:none!important}}';
  (document.head || document.documentElement).appendChild(s);
})();
} catch (kzshErr) {}

/* ==== kzachcats-1203.js ==== */
;try {
/* Dec 3 · the kinds of achievements (Streak, Check-offs, Perfect days, Journal, Goal steps, Clean days), shared by the
   Achievements page and the medal pop-ups on Today, so both always agree. */
(function install() {
  var K = window.KZ; if (!K) { setTimeout(install, 30); return; } if (K.achCats) return;   // the data layer loads after this file
  K.achCats = function () {
    var days = []; try { days = (K.shownDays ? K.shownDays() : []).slice().sort(); } catch (e) {}
    var done = K.get('done', {}) || {}, gl = (K.goals ? K.goals() : []) || [], tk0 = K.key(K.today());
    var best = 0, run = 0, pv = null; days.forEach(function (k) { var d = new Date(k + 'T12:00:00'); run = pv && Math.round((d - pv) / 864e5) === 1 ? run + 1 : 1; pv = d; if (run > best) best = run; });
    var checks = 0; Object.keys(done).forEach(function (g) { Object.keys(done[g] || {}).forEach(function (k) { if (done[g][k]) checks++; }); });
    var habits = gl.filter(function (g) { return !g.archived && g.kind !== 'long' && g.kind !== 'todo' && !g.quit && g.kind !== 'quit'; });
    var perfect = 0; days.forEach(function (k) { var due = habits.filter(function (g) { return !g.created || g.created <= k; }); if (due.length && due.every(function (g) { return done[g.id] && done[g.id][k]; })) perfect++; });
    var jr = K.get('journal', {}) || {}, notes = Object.keys(jr).filter(function (k) { return String(jr[k] || '').trim(); }).length;
    var steps = 0; gl.forEach(function (g) { (g.ms || []).forEach(function (m) { if (m.d) steps++; }); });
    var clean = 0; gl.filter(function (g) { return g.quit || g.kind === 'quit'; }).forEach(function (g) { var c = 0; try { c = K.quitStats ? (K.quitStats(g.id) || {}).clean || 0 : 0; } catch (e) {} if (!c) { var dm = done[g.id] || {}, sl = g.slips || [], k = dm[tk0] ? tk0 : K.key(K.addDays(K.today(), -1)); for (var i = 0; i < 3000; i++) { var kk = K.key(K.addDays(new Date(k + 'T12:00:00'), -i)); if (dm[kk] && sl.indexOf(kk) < 0) c++; else if (sl.indexOf(kk) < 0) break; } } if (c > clean) clean = c; });
    var CAT = [
      ['Streak', 'Days in a row you showed up · best ' + best, best, [3, 7, 14, 21, 30, 50, 66, 100, 150, 200, 365], 'd'],
      ['Check-offs', checks + ' things checked off', checks, [10, 25, 50, 100, 250, 500, 750, 1000, 2500, 5000], ''],
      ['Perfect days', perfect + ' days with every habit done', perfect, [1, 3, 7, 14, 30, 50, 100, 200], 'd'],
      ['Journal', notes + ' journal entries', notes, [1, 5, 10, 25, 50, 100, 200, 365], ''],
      ['Goal steps', steps + ' roadmap steps done', steps, [1, 3, 5, 10, 25, 50, 100], ''],
      ['Clean days', 'Best quit · ' + clean + ' clean days', clean, [7, 14, 30, 66, 100, 180, 365], 'd']
    ];
    return CAT;
  };
})();
} catch (kzacErr) {}

/* ==== kzareas-1203.js ==== */
;try {
/* Dec 3 · James: "make it so you can add or edit the area … if you have something under it and you choose to delete it, it asks
   if you're sure, says you have ___ habits under it and names them, and you can either reassign them or delete them. That carries
   into everything, live." An "Edit areas" chip sits after the area chips in every add / edit sheet. It opens a sheet to rename,
   add (up to 8) or delete areas. Saving goes through the app's own area store (kz_pillars), so every screen and colour updates. */
(function () {
  if (window.__kzareas) return; window.__kzareas = 1;
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var css = document.createElement('style');
  css.textContent = 'html body .kzbd-add:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q){color:#FF7A2E!important}' +   // Dec 3 · James: no yellow on "+ Add a milestone"
    '.kzar-edit{border-style:dashed!important;color:#FF7A2E!important}' +
    '.kzar{position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;opacity:0;transition:opacity .2s;font-family:' + F + '}.kzar.on{opacity:1}' +
    '.kzar-in{width:100%;max-height:88vh;overflow:auto;background:#1C1C1E;border-radius:22px 22px 0 0;padding:10px 16px calc(env(safe-area-inset-bottom,0px) + 16px);transform:translateY(100%);transition:transform .28s cubic-bezier(.2,.8,.2,1);color:#fff}.kzar.on .kzar-in{transform:none}' +
    '.kzar-g{display:block;width:36px;height:5px;border-radius:3px;background:#3A3A3C;margin:0 auto 12px}.kzar h2{font:700 22px/1.2 ' + F + ';margin:0 0 4px}.kzar p{font:400 14px/1.4 ' + F + ';color:#8E8E93;margin:0 0 14px}' +
    '.kzar-row{display:flex;align-items:center;gap:12px;background:#2C2C2E;border-radius:14px;padding:6px 6px 6px 14px;margin-bottom:8px}.kzar-row i{flex:none;width:14px;height:14px;border-radius:50%}' +
    '.kzar-row input{flex:1;min-width:0;background:none;border:0;color:#fff;font:500 16px/1.2 ' + F + ';padding:10px 0;outline:0}' +
    '.kzar-row small{flex:none;font:400 12px/1 ' + F + ';color:#8E8E93}' +
    '.kzar-del{flex:none;width:40px;height:40px;border:0;border-radius:12px;background:transparent;color:#FF453A;font-size:18px}.kzar-del:disabled{color:#48484A}' +
    '.kzar-add{display:flex;gap:8px;margin:12px 0 6px}.kzar-add input{flex:1;min-width:0;background:#2C2C2E;border:0;border-radius:14px;color:#fff;font:500 16px/1.2 ' + F + ';padding:13px 14px;outline:0}' +
    '.kzar-btn{border:0;border-radius:14px;padding:13px 16px;font:600 16px/1 ' + F + ';background:#FF7A2E;color:#000}.kzar-btn.ghost{background:#2C2C2E;color:#fff}.kzar-btn.red{background:#FF453A;color:#fff}.kzar-btn:disabled{opacity:.4}' +
    '.kzar-col{display:flex;flex-direction:column;gap:8px;margin-top:14px}.kzar-col .kzar-btn{width:100%}' +
    '.kzar-chips{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 4px}.kzar-chips button{border:1.5px solid #3A3A3C;background:transparent;color:#EBEBF5;border-radius:12px;padding:9px 12px;font:600 14px/1 ' + F + '}.kzar-chips button.on{border-color:#FF7A2E;color:#FF7A2E}' +
    '.kzar-note{font:400 12px/1.3 ' + F + ';color:#8E8E93;margin-top:8px}';
  (document.head || document.documentElement).appendChild(css);
  function K() { return window.KZ; }
  function goalsIn(id) {
    var k = K(), a = []; try { (k.goals() || []).forEach(function (g) { if (k.pathOf(g) === id) a.push(g); }); } catch (e) {}
    var arch = []; try { (k.archived ? k.archived() : []).forEach(function (g) { if (k.pathOf(g) === id) arch.push(g); }); } catch (e) {}
    return { live: a, arch: arch };
  }
  function noun(list) {
    var all = list.every(function (g) { return g.kind !== 'long' && g.kind !== 'todo' && !g.quit && g.kind !== 'quit'; });
    var n = list.length; return n + ' ' + (all ? (n === 1 ? 'habit' : 'habits') : (n === 1 ? 'goal' : 'goals'));
  }
  function names(list) {
    var a = list.map(function (g) { return g.name; });
    return a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  }
  var layer = null;
  function open(onDone) {
    if (layer) return;
    layer = document.createElement('div'); layer.className = 'kzar'; layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-modal', 'true'); layer.setAttribute('aria-label', 'Edit areas');
    layer.innerHTML = '<div class="kzar-in"></div>'; document.body.appendChild(layer); post({ type: 'pageScroll', on: false });
    layer.__done = onDone; listView(); requestAnimationFrame(function () { layer.classList.add('on'); });
    layer.addEventListener('click', function (e) { if (e.target === layer) close(); });
  }
  function close() {
    if (!layer) return; var l = layer, cb = l.__done; layer = null; l.classList.remove('on'); post({ type: 'pageScroll', on: true });
    setTimeout(function () { l.remove(); }, 260); if (cb) try { cb(); } catch (e) {}
  }
  function body(h) {   // a fresh panel each time, so the previous view's tap handlers go with it
    var old = layer.querySelector('.kzar-in'), b = document.createElement('div'); b.className = 'kzar-in'; b.innerHTML = '<i class="kzar-g"></i>' + h;
    if (old) old.replaceWith(b); else layer.appendChild(b); return b;
  }
  function listView() {
    var k = K(), P = k.PATHS || [], min = k.MIN_PILLARS || 2, max = k.MAX_PILLARS || 8;
    var b = body('<h2>Areas</h2><p>Rename an area by tapping its name. Every goal keeps its area.</p>' +
      P.map(function (p) { var n = goalsIn(p.id).live.length; return '<div class="kzar-row" data-id="' + esc(p.id) + '"><i style="background:' + esc(p.c2) + '"></i><input value="' + esc(p.name) + '" maxlength="24" aria-label="Area name"><small>' + n + '</small><button type="button" class="kzar-del" aria-label="Delete ' + esc(p.name) + '"' + (P.length <= min ? ' disabled' : '') + '>✕</button></div>'; }).join('') +
      (P.length < max ? '<div class="kzar-add"><input placeholder="New area" maxlength="24" aria-label="New area name"><button type="button" class="kzar-btn" data-ar="add">Add</button></div>' : '<p class="kzar-note">You have the most areas (' + max + '). Delete one to add another.</p>') +
      '<div class="kzar-col"><button type="button" class="kzar-btn ghost" data-ar="done">Done</button></div>');
    [].forEach.call(b.querySelectorAll('.kzar-row input'), function (inp) {
      var save = function () { var id = inp.closest('.kzar-row').getAttribute('data-id'), v = inp.value.trim(), p = k.pillar(id); if (v && p && v !== p.name) k.updatePillar(id, { name: v }); };
      inp.addEventListener('change', save); inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
    });
    b.addEventListener('click', function (e) {
      var d = e.target.closest('.kzar-del'), a = e.target.closest('[data-ar]');
      if (d && !d.disabled) { [].forEach.call(b.querySelectorAll('.kzar-row input'), function (i) { i.blur(); }); askDelete(d.closest('.kzar-row').getAttribute('data-id')); return; }
      if (!a) return; var w = a.getAttribute('data-ar');
      if (w === 'add') { var ni = b.querySelector('.kzar-add input'), v = ni.value.trim(); if (!v) { ni.focus(); return; } k.addPillar(v); listView(); return; }
      if (w === 'done') { [].forEach.call(b.querySelectorAll('.kzar-row input'), function (i) { i.blur(); }); close(); }
    });
  }
  function askDelete(id) {
    var k = K(), p = k.pillar(id); if (!p) return listView();
    var gi = goalsIn(id), live = gi.live, rest = (k.PATHS || []).filter(function (x) { return x.id !== id; }), to = rest[0] && rest[0].id;
    if (!live.length && !gi.arch.length) {
      var b0 = body('<h2>Delete ' + esc(p.name) + '?</h2><p>Nothing is in this area.</p><div class="kzar-col"><button type="button" class="kzar-btn red" data-ar="del">Delete area</button><button type="button" class="kzar-btn ghost" data-ar="back">Cancel</button></div>');
      b0.onclick = function (e) { var a = e.target.closest('[data-ar]'); if (!a) return; if (a.getAttribute('data-ar') === 'del') k.deletePillar(id, to); listView(); };
      return;
    }
    var all = live.concat(gi.arch);
    var b = body('<h2>Delete ' + esc(p.name) + '?</h2><p>You have ' + noun(live.length ? live : all) + ' under it: <b style="color:#fff">' + esc(names(live.length ? live : all)) + '</b>' + (live.length && gi.arch.length ? ' (plus ' + gi.arch.length + ' archived)' : '') + '.</p>' +
      '<p style="margin:0 0 4px">Move ' + (all.length === 1 ? 'it' : 'them') + ' to:</p><div class="kzar-chips">' + rest.map(function (r) { return '<button type="button" data-to="' + esc(r.id) + '" class="' + (r.id === to ? 'on' : '') + '"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + esc(r.c2) + ';margin-right:6px"></span>' + esc(r.name) + '</button>'; }).join('') + '</div>' +
      '<div class="kzar-col"><button type="button" class="kzar-btn" data-ar="move">Move ' + (all.length === 1 ? 'it' : 'them') + ' and delete ' + esc(p.name) + '</button>' +
      '<button type="button" class="kzar-btn red" data-ar="wipe">Delete ' + esc(p.name) + ' and ' + (all.length === 1 ? 'its ' + noun(all).replace(/^1 /, '') : 'all ' + noun(all)) + '</button>' +
      '<button type="button" class="kzar-btn ghost" data-ar="back">Cancel</button></div><p class="kzar-note">Deleting removes their history too. Moving keeps every check-off.</p>');
    b.onclick = function (e) {
      var c = e.target.closest('[data-to]'); if (c) { to = c.getAttribute('data-to'); [].forEach.call(b.querySelectorAll('[data-to]'), function (x) { x.classList.toggle('on', x === c); }); return; }
      var a = e.target.closest('[data-ar]'); if (!a) return; var w = a.getAttribute('data-ar');
      if (w === 'move') { k.deletePillar(id, to); }
      else if (w === 'wipe') { all.forEach(function (g) { try { k.removeGoal(g.id); } catch (er) {} }); k.deletePillar(id, to); try { document.dispatchEvent(new CustomEvent('kz:goals')); } catch (er) {} }
      listView();
    };
  }
  K.openAreas = open; window.KZopenAreas = open;   // Dec 4: Settings → Areas opens this
  // the "Edit areas" chip after the area chips in any add / edit sheet; the chips repaint live when areas change
  function repaint(box) {
    var k = K(); if (!k || !k.PATHS) return;
    var on = box.querySelector('[data-p][aria-pressed="true"]'), cur = on && on.getAttribute('data-p');
    var ids = k.PATHS.map(function (p) { return p.id; }); if (ids.indexOf(cur) < 0) cur = null;
    var have = [].map.call(box.querySelectorAll('[data-p]'), function (b) { return b.getAttribute('data-p') + ':' + b.textContent.trim(); }).join('|');
    var want = k.PATHS.map(function (p) { return p.id + ':' + p.name; }).join('|');
    if (have !== want) {
      [].forEach.call(box.querySelectorAll('[data-p]'), function (b) { b.remove(); });
      var first = box.firstChild;
      k.PATHS.forEach(function (p) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-p', p.id); b.setAttribute('aria-pressed', String(p.id === cur)); b.style.setProperty('--pc', p.c2); b.textContent = p.name; box.insertBefore(b, first); });
      if (!cur && box.querySelector('[data-p]')) box.querySelector('[data-p]').click();   // the picked area was deleted: pick the first so the goal still has one
    }
  }
  function chips() {
    [].forEach.call(document.querySelectorAll('.kz-chips49'), function (box) {
      if (!box.querySelector('[data-p]')) return;
      var b = box.querySelector(':scope > .kzar-edit');
      if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'kzar-edit'; b.textContent = 'Edit areas';
        b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(function () { repaint(box); }); });
        box.appendChild(b); }
      else if (b !== box.lastElementChild) box.appendChild(b);
    });
  }
  var q = 0; function soon() { if (q) return; q = requestAnimationFrame(function () { q = 0; chips(); }); }
  function start() { chips(); new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.nodeType === 1 && (t.classList.contains('kz-chips49') || (t.closest && t.closest('.kz-addsheet, .kz-editbox, .kz-chips49')))) { soon(); return; } } }).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  document.addEventListener('kz:pillars', function () { [].forEach.call(document.querySelectorAll('.kz-chips49'), function (b) { if (b.querySelector('[data-p]')) repaint(b); }); });
})();
} catch (kzarErr) { setTimeout(function () { throw kzarErr; }, 0); }

/* ==== kzaddv2-1203.js ==== */
;try{(function(){
/* Dec 3 · Add sheet = A's orange kind bar + C's clean list (James). One line of ideas you swipe sideways, the last one cut off
   so you can tell it scrolls; lots of ideas per kind (to-dos get them too); the line hides once you type your own. */
  if (window.__kzaddv2) return; window.__kzaddv2 = 1;
  var OR='#FF7A2E';
  var MORE={
    long:['Save $5,000','Read 20 books','Get a 3.5 GPA','Land an internship','Hit a new PR','Learn 10 songs on guitar','Launch my brand','Surf a bigger wave','Do 20 pull-ups','Visit a new country','Run a half marathon','Make my first $1,000 online','Learn to cook 10 meals','Get a certification','Build an app','Pay off a card'],
    daily:['Meditate 5 min','Walk 8k steps','No phone in bed','Read 10 pages','Journal 3 lines','Drink 3 L water','Stretch 10 min','Make my bed','Cold shower','Study 1 hour','Gym','Creatine','In bed by 11','Gratitude list','No sugar','Plan tomorrow tonight'],
    todo:['Groceries','Book dentist','Pay rent','Email professor','Call mom','Laundry','Clean room','Haircut','Return package','Renew license','Oil change','Plan the week','Back up phone','Pay a bill','Reply to texts','Clean the car'],
    quit:['Social media after 10 PM','Vaping','Late-night snacks','Nicotine','Energy drinks','Doomscrolling','Sugar','Alcohol','Fast food','Snoozing','Gaming on weeknights','Nail biting','Impulse buys','Weed','Caffeine after 2 PM','Skipping workouts']
  };
  var MAX=16;
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]});}
  var Q='';for(var i=0;i<160;i++)Q+=':not(#Q)';
  var S='html body .kz-addsheet'+Q;
  var css=
   S+' .kz-kindseg button[aria-checked="true"]{background:'+OR+'!important;background-image:none!important;color:#000!important;box-shadow:none!important;border-color:transparent!important}'+
   S+' .kzp-box::before,'+S+' .kzq-box::before,'+S+' .kzav-box::before{content:none!important;display:none!important}'+
   S+' .kzp-picks,'+S+' .kzq-picks,'+S+' .kzav-picks{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:hidden!important;gap:8px!important;margin:10px -20px 4px 0!important;padding:0 20px 2px 0!important;-webkit-overflow-scrolling:touch;scrollbar-width:none;max-height:none!important;-webkit-mask-image:none!important;mask-image:none!important}'+
   S+' .kzp-picks::-webkit-scrollbar,'+S+' .kzq-picks::-webkit-scrollbar,'+S+' .kzav-picks::-webkit-scrollbar{display:none}'+
   S+' .kzp-picks::after,'+S+' .kzq-picks::after{content:none!important;display:none!important}'+
   S+' .kzp-picks>button,'+S+' .kzq-picks>button,'+S+' .kzav-picks>button{flex:none!important;white-space:nowrap!important;border:0!important;background:#2C2C2E!important;border-radius:12px!important;padding:9px 13px!important;font-size:14px!important;font-weight:600!important;color:#EBEBF5!important;box-shadow:none!important;margin:0!important;height:auto!important}'+
   S+' .kzp-picks>button.on,'+S+' .kzq-picks>button.on,'+S+' .kzav-picks>button.on{color:'+OR+'!important}'+
   S+'.kzav-typed .kzp-box,'+S+'.kzav-typed .kzav-box,'+S+'.kzav-typed .kzq-picks{display:none!important}'+
   S+' .kzbd-mr>*{grid-row:1!important;align-self:center!important;transform:none!important;top:auto!important;left:auto!important}'+S+' .kzbd-mr{display:grid!important;grid-template-rows:auto!important;grid-template-areas:none!important;min-height:0!important;height:auto!important;grid-template-columns:24px minmax(0,1fr) auto 22px!important;align-items:center!important;gap:8px!important;padding:8px 0!important;border-bottom:1px solid #3A3A3C!important;margin:0!important}'+
   S+' .kzbd-mn{grid-column:1!important;width:24px!important;height:24px!important;border-radius:50%!important;background:#3A3A3C!important;color:#fff!important;font-size:12px!important;font-weight:700!important;display:flex!important;align-items:center!important;justify-content:center!important;margin:0!important}'+
   S+' .kzbd-mr:first-child .kzbd-mn{background:'+OR+'!important;color:#000!important}'+
   S+' .kzbd-mt{grid-column:2!important;width:100%!important;min-width:0!important;background:transparent!important;border:0!important;box-shadow:none!important;padding:4px 0!important;height:auto!important;font-size:15px!important;font-weight:500!important;color:#fff!important;margin:0!important}'+
   S+' .kzbd-mb{grid-column:3!important;width:auto!important;min-width:0!important;max-width:100px!important;background:transparent!important;border:0!important;box-shadow:none!important;padding:4px 0!important;height:auto!important;font-size:13px!important;color:#8E8E93!important;text-align:right!important;margin:0!important}'+
   S+' .kzbd-mx{grid-column:4!important;width:22px!important;height:22px!important;background:transparent!important;border:0!important;color:#8E8E93!important;font-size:18px!important;padding:0!important;margin:0!important;position:static!important}'+
   S+' .kzbd-add{background:transparent!important;border:0!important;box-shadow:none!important;padding:12px 0 2px!important;color:'+OR+'!important;font-size:15px!important;font-weight:600!important;width:auto!important}';
  var st=document.createElement('style');st.id='kzaddv2-css';st.textContent=css;(document.head||document.documentElement).appendChild(st);

  function kindOf(sh){var b=sh.querySelector('.kz-kindseg [aria-checked="true"]');return b?b.getAttribute('data-kind'):'';}
  function nameInput(sh){var k=kindOf(sh);if(k==='todo')return sh.querySelector('.kzta-in');return sh.querySelector('[data-gx="gname"],[data-t="gname"]');}
  function fill(box,attr,list){
    if(!box)return;var have={};[].forEach.call(box.querySelectorAll('button['+attr+']'),function(b){have[b.getAttribute(attr).toLowerCase()]=1;});
    var n=box.querySelectorAll('button['+attr+']').length,h='';
    for(var i=0;i<list.length&&n<MAX;i++){var x=list[i];if(have[x.toLowerCase()])continue;have[x.toLowerCase()]=1;n++;h+='<button type="button" '+attr+'="'+esc(x)+'">'+esc(x)+'</button>';}
    if(h)box.insertAdjacentHTML('beforeend',h);
  }
  function todoBox(sh,show){
    var inp=sh.querySelector('.kzta-in'),field=inp&&inp.closest('label');var box=sh.querySelector('.kzav-box');
    if(!show||!field){if(box&&!box.hidden)box.hidden=true;return;}
    if(!box){box=document.createElement('div');box.className='kzav-box';box.innerHTML='<div class="kzav-picks" role="group" aria-label="Ideas"></div>';}
    if(box.previousElementSibling!==field)field.parentNode.insertBefore(box,field.nextSibling);
    if(box.hidden)box.hidden=false;
    var p=box.querySelector('.kzav-picks');if(!p.children.length)fill(p,'data-kzav-pick',MORE.todo);
  }
  function typed(sh){
    var inp=nameInput(sh),v=inp?inp.value.trim():'';if(!v)return false;
    var picks=sh.querySelectorAll('[data-kzp-pick],[data-q-pick],[data-kzav-pick]');
    for(var i=0;i<picks.length;i++){var b=picks[i];var t=b.getAttribute('data-kzp-pick')||b.getAttribute('data-q-pick')||b.getAttribute('data-kzav-pick');if(t===v)return false;}
    return true;
  }
  function paint(sh){
    var k=kindOf(sh);
    if(k==='long'||k==='daily')fill(sh.querySelector('.kzp-picks'),'data-kzp-pick',MORE[k]);
    if(k==='quit')fill(sh.querySelector('.kzq-picks'),'data-q-pick',MORE.quit);
    var t=sh.querySelector('h2'),fresh=!t||!/^\s*Edit/i.test(t.textContent);
    todoBox(sh,k==='todo'&&fresh);
    var ty=typed(sh);if(sh.classList.contains('kzav-typed')!==ty)sh.classList.toggle('kzav-typed',ty);
  }
  var q=0;function soon(){if(!q)q=requestAnimationFrame(function(){q=0;[].forEach.call(document.querySelectorAll('.kz-addsheet'),function(sh){try{paint(sh)}catch(e){}});});}
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-kzav-pick]');
    if(b){var sh=b.closest('.kz-addsheet'),inp=sh&&sh.querySelector('.kzta-in');if(inp){inp.value=b.getAttribute('data-kzav-pick');inp.dispatchEvent(new Event('input',{bubbles:true}));[].forEach.call(sh.querySelectorAll('[data-kzav-pick]'),function(x){x.classList.toggle('on',x===b)});}return;}
    if(e.target.closest&&e.target.closest('.kz-addsheet'))setTimeout(soon,0);
  });
  document.addEventListener('input',function(e){if(e.target.closest&&e.target.closest('.kz-addsheet'))soon();},true);
  new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var t=ms[i].target;if(t.closest&&t.closest('.kzp-picks,.kzq-picks,.kzav-picks'))continue;if(t.closest&&(t.closest('.kz-addsheet')||(t.classList&&t.classList.contains('kz-addsheet')))){soon();return;}}}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','aria-checked','hidden']});
  soon();
})();}catch(kzavErr){setTimeout(function(){throw kzavErr},0)}

/* ==== kzfab-1203.js ==== */
;try{(function(){
/* Dec 4 · James: no floating + at the bottom. The + lives in the top right of Today and Plan again, kept orange so it's
   easy to see. On Plan it still opens a to-do for the day you're looking at. */
  if (window.__kzfab) return; window.__kzfab = 1;
  var OR='#FF7A2E', Q=''; for (var i=0;i<200;i++) Q+=':not(#Q)';
  function page(){ if (document.querySelector('.kz-planpage')) return 'plan'; if (document.getElementById('kzt2')) return 'today'; return ''; }
  var H='html.kzfab-on body'+Q+' .kz-hadd';
  var css=H+'{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 34px!important;width:34px!important;height:34px!important;min-width:34px!important;max-width:34px!important;min-height:34px!important;max-height:34px!important;aspect-ratio:1/1!important;box-sizing:border-box!important;line-height:0!important;margin-top:0!important;margin-bottom:0!important;border-radius:50%!important;background:'+OR+'!important;background-image:none!important;color:#000!important;border:0!important;box-shadow:0 3px 10px rgba(255,122,46,.3)!important;padding:0!important;opacity:1!important;visibility:visible!important}'+
    H+' svg{width:18px!important;height:18px!important;color:#000!important;stroke:#000!important}'+H+' svg *{stroke:#000!important}'+
    H+'::before,'+H+'::after{display:none!important;content:none!important}'+
    H+':active{transform:scale(.92)!important}';
  function mount(){
    var pg=page(); if(!pg) return;
    if(!document.getElementById('kzfab-css')){var st=document.createElement('style');st.id='kzfab-css';st.textContent=css;(document.head||document.documentElement).appendChild(st);}
    document.documentElement.classList.add('kzfab-on');
    var old=document.getElementById('kzfab'); if(old) old.remove();
  }
  document.addEventListener('click',function(e){
    if(page()!=='plan'||!(e.target.closest&&e.target.closest('.kz-hadd'))) return;
    var sel=document.querySelector('[data-p="week"] [aria-selected="true"]'), day=sel?sel.getAttribute('data-day'):'', tm='';
    try{ tm=KZ.key(KZ.addDays(KZ.today(),1)); }catch(err){}
    var n=0;(function pick(){
      var sh=document.querySelector('.kz-addsheet'), t=sh&&sh.querySelector('[data-kind="todo"]');
      if(!t){ if(n++<20) setTimeout(pick,50); return; }
      if(t.getAttribute('aria-checked')!=='true') t.click();
      if(day&&day===tm) setTimeout(function(){ var c=[].filter.call(sh.querySelectorAll('button'),function(x){return x.textContent.trim()==='Tomorrow'&&x.offsetParent;})[0]; if(c) c.click(); },60);
    })();
  });
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){mount();setTimeout(mount,800);setTimeout(mount,2000);}); else {mount();setTimeout(mount,800);setTimeout(mount,2000);}
})();}catch(kzfabErr){setTimeout(function(){throw kzfabErr},0)}

/* ==== kzgoalword-1204.js ==== */
;try{(function(){
/* Dec 4 · James: "just goal, not long-term goal", everywhere. Every bit of text on screen that says long-term goal now says
   goal ("New long-term goal" → "New goal", the "Long-term" kind button → "Goal"). Labels only: the data still calls it 'long'. */
  if (window.__kzgw) return; window.__kzgw = 1;
  var RX=/\b(L|l)ong[- ]term (goal|climb|card)/g;
  function fix(s){
    if(!s||s.indexOf('ong')<0) return s;
    var t=s.replace(RX,function(m,l,w){ return (l==='L'?w.charAt(0).toUpperCase()+w.slice(1):w); });
    if(/^\s*Long[- ]term\s*$/.test(t)) t=t.replace(/Long[- ]term/,'Goal');
    t=t.replace(/\b(L|l)ong[- ]term\s*·/g,function(m,l){ return (l==='L'?'Goal':'goal')+' ·'; });
    return t;
  }
  function walk(root){
    if(!root) return;
    if(root.nodeType===3){ var v=root.nodeValue, n=fix(v); if(n!==v) root.nodeValue=n; return; }
    if(root.nodeType!==1||root.tagName==='SCRIPT'||root.tagName==='STYLE') return;
    ['aria-label','placeholder','title'].forEach(function(a){ var v=root.getAttribute&&root.getAttribute(a); if(v){ var n=fix(v); if(n!==v) root.setAttribute(a,n); } });
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null), x;
    while((x=w.nextNode())){ var p=x.parentNode; if(p&&(p.tagName==='SCRIPT'||p.tagName==='STYLE')) continue; var v2=x.nodeValue, n2=fix(v2); if(n2!==v2) x.nodeValue=n2; }
  }
  var q=[], sch=0;
  function flush(){ sch=0; var l=q; q=[]; for(var i=0;i<l.length;i++) walk(l[i]); }
  new MutationObserver(function(ms){
    for(var i=0;i<ms.length;i++){ var m=ms[i];
      if(m.type==='characterData'){ q.push(m.target); }
      else for(var j=0;j<m.addedNodes.length;j++) q.push(m.addedNodes[j]); }
    if(q.length&&!sch){ sch=1; (window.queueMicrotask||setTimeout)(flush); }
  }).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
  function all(){ walk(document.body); var t=document.title, n=fix(t); if(n!==t) document.title=n; }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',all); else all();
})();}catch(kzgwErr){setTimeout(function(){throw kzgwErr},0)}

/* ==== kzbtn2-1204.js ==== */
;try{(function(){
/* Dec 4 · James: the orange-outlined buttons ("Add a goal", "+ Add goal", gold Save buttons) get the warm gradient look of the
   new quote cards, and their "+" shows so the label sits centred. */
  if (document.getElementById('kzbtn2-css')) return;
  var OR='#FF7A2E', Q=''; for (var i=0;i<220;i++) Q+=':not(#Q)';
  var SEL=['.kz-btn.gold','.kz66-go','.kz-gnsave','.kztm-btn.gold','.kzo-save','.kznt-new','.kz-p3-go'];   // Dec 4 m · plus New note and the medal pop-up's Keep going   // Dec 4 l · plus Edit task Save   // Dec 4 g · plus timer Start / Pause / Resume / Close   // Dec 4 b · plus "Make this my Kaizen 66" and "Save note"
  function each(suf){ return SEL.map(function(x){ return 'html body '+x+Q+suf; }).join(','); }
  var B=each('');
  var css=B+'{background:linear-gradient(135deg,#3a1d0b 0%,#1c0f07 55%,#141414 100%)!important;background-color:#141414!important;border:1px solid rgba(255,122,46,.38)!important;color:'+OR+'!important;box-shadow:0 6px 20px rgba(255,122,46,.10),inset 0 1px 0 rgba(255,255,255,.05)!important;text-shadow:none!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;font-weight:700!important}'+
    each('::before')+','+each('::after')+'{display:none!important;content:none!important}'+
    each(' svg')+'{display:block!important;flex:none!important;width:18px!important;height:18px!important;color:'+OR+'!important;stroke:'+OR+'!important;opacity:1!important;visibility:visible!important;margin:0!important;position:static!important}'+
    each(' svg *')+'{stroke:'+OR+'!important}'+
    each(':active')+'{transform:scale(.97)!important;background:linear-gradient(135deg,#4a250e 0%,#24130a 55%,#1a1a1a 100%)!important}'+
    'html body'+Q+' #kz-open-add{margin-left:auto!important;margin-right:auto!important;padding-left:26px!important;padding-right:26px!important}';
  var st=document.createElement('style'); st.id='kzbtn2-css'; st.textContent=css; (document.head||document.documentElement).appendChild(st);
})();}catch(kzbtn2Err){setTimeout(function(){throw kzbtn2Err},0)}


/* ==== kzet-1204 ==== */ ;try{(function(){
  /* Dec 4 · James picked Edit task mockup 1: When and Repeat as flat segmented rows (Night folded away),
     "Exact time" becomes Reminder quick picks (None · 8 AM · 12 PM · 9 PM · Custom…), selected = white like Me's chips,
     gradient Save. Works on every page that opens the sheet (Plan and Today). */
  if (window.__kzet1204) return; window.__kzet1204 = 1;
  var Q = ''; for (var i = 0; i < 230; i++) Q += ':not(#Q)';
  var S = 'html body .kzo-sheet' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var seg = function (c) { return S + ' ' + c; };
  var css = [
    // segmented rows
    seg('.kzo-parts') + ',' + seg('.kzer-seg') + ',' + seg('.kzrp-seg') + '{display:flex!important;flex-wrap:nowrap!important;gap:0!important;background:#2C2C2E!important;border-radius:12px!important;padding:3px!important;border:0!important;box-shadow:none!important}',
    seg('.kzo-parts button') + ',' + seg('.kzer-seg button') + ',' + seg('.kzrp-seg button') + '{flex:1 1 0!important;min-width:0!important;margin:0!important;background:none!important;background-image:none!important;border:0!important;box-shadow:none!important;border-radius:9px!important;padding:10px 2px!important;font:600 14px/1 ' + F + '!important;color:#8E8E93!important;-webkit-text-fill-color:#8E8E93!important;white-space:nowrap!important;text-shadow:none!important}',
    seg('.kzo-parts button.on') + ',' + seg('.kzo-parts button.kzet-on') + ',' + seg('.kzer-seg button[aria-pressed="true"]') + ',' + seg('.kzrp-seg button.on') + ',' + seg('.kzrp-seg button[aria-checked="true"]') + ',' + seg('.kzrp-seg button.kzrp-on') + '{background:#48484A!important;color:#fff!important;-webkit-text-fill-color:#fff!important}',
    seg('.kzo-parts button::before') + ',' + seg('.kzo-parts button::after') + ',' + seg('.kzer-seg button::before') + ',' + seg('.kzer-seg button::after') + ',' + seg('.kzrp-seg button::before') + ',' + seg('.kzrp-seg button::after') + '{display:none!important}',
    seg('.kzo-parts [data-part="night"]:not(.on):not(.kzet-on)') + '{display:none!important}',
    // repeat day circles
    seg('.kzer-days button') + ',' + seg('.kzrp-days button') + '{background:#2C2C2E!important;background-image:none!important;box-shadow:none!important;border:0!important;color:#8E8E93!important;-webkit-text-fill-color:#8E8E93!important}',
    seg('.kzer-days button[aria-pressed="true"]') + ',' + seg('.kzrp-days button.on') + ',' + seg('.kzrp-days button[aria-pressed="true"]') + ',' + seg('.kzrp-days button[aria-checked="true"]') + '{background:#fff!important;color:#000!important;-webkit-text-fill-color:#000!important}',
    // reminder chips
    seg('.kzo-timef') + '{display:none!important}',
    seg('.kzo-timef.kzet-custom') + '{display:block!important}',
    seg('.kzet-rem') + '{margin:0 0 4px}',
    seg('.kzer-hint') + '{margin:8px 0 0!important}',
    seg('.kzet-rem > span') + '{display:block;font:500 13px/1.2 ' + F + ';color:#8E8E93;margin:0 0 8px}',
    seg('.kzet-chips') + '{display:flex;flex-wrap:wrap;gap:8px}',
    seg('.kzet-chips button') + '{border:0;background:#2C2C2E;color:#fff;-webkit-text-fill-color:#fff;border-radius:18px;padding:9px 14px;font:600 15px/1 ' + F + ';box-shadow:none;background-image:none}',
    seg('.kzet-chips button.on') + '{background:#fff;color:#000;-webkit-text-fill-color:#000}',
    seg('.kzo-del') + '{color:#FF453A!important;-webkit-text-fill-color:#FF453A!important;background:none!important;border:0!important;box-shadow:none!important}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzet-1204'; st.textContent = css; (document.head || document.documentElement).appendChild(st);

  var PRE = [['', 'None'], ['08:00', '8:00 AM'], ['12:00', '12:00 PM'], ['20:00', '8:00 PM']];
  function fmt(v) { var p = v.split(':'), h = +p[0], m = p[1], ap = h < 12 ? 'AM' : 'PM'; h = h % 12 || 12; return h + ':' + m + ' ' + ap; }
  function partOf(v) { var h = +v.split(':')[0]; return h < 12 ? 'am' : h < 17 ? 'pm' : h < 21 ? 'eve' : 'night'; }
  function enhance(sh) {
    if (sh.__kzet) return; var tf = sh.querySelector('.kzo-timef'), time = sh.querySelector('.kzo-time'); if (!tf || !time) return; sh.__kzet = 1;
    var box = document.createElement('div'); box.className = 'kzo-f kzet-rem';
    box.innerHTML = '<span>Reminder</span><div class="kzet-chips" role="radiogroup" aria-label="Reminder">' +
      PRE.map(function (p) { return '<button type="button" role="radio" data-kzet="' + p[0] + '">' + p[1] + '</button>'; }).join('') +
      '<button type="button" role="radio" data-kzet="custom">Custom…</button></div>';
    tf.parentNode.insertBefore(box, tf);
    var lb = tf.querySelector('span'); if (lb) lb.textContent = 'Custom time';
    var custom = false;
    function paint() {
      var v = time.value || '', hit = false;
      box.querySelectorAll('[data-kzet]').forEach(function (b) {
        var k = b.getAttribute('data-kzet'), on = k === 'custom' ? (custom || (v && !PRE.some(function (p) { return p[0] === v; }))) : (!custom && k === v);
        if (on) hit = true; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on));
        if (k === 'custom') b.textContent = (v && on) ? 'Custom · ' + fmt(v) : 'Custom…';
      });
      tf.classList.toggle('kzet-custom', custom);
      // with a time set the sheet un-highlights When; show the part the time falls in
      var pt = v ? partOf(v) : '';
      sh.querySelectorAll('.kzo-parts [data-part]').forEach(function (b) { b.classList.toggle('kzet-on', !!pt && b.getAttribute('data-part') === pt); });
    }
    function setT(v) { time.value = v; time.dispatchEvent(new Event('input', { bubbles: true })); paint(); }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-kzet]'); if (!b) return; e.stopPropagation();
      var k = b.getAttribute('data-kzet');
      if (k === 'custom') { custom = true; if (!time.value) setT('07:00'); else paint(); setTimeout(function () { try { time.focus(); time.showPicker && time.showPicker(); } catch (x) {} }, 60); }
      else { custom = false; setT(k); }
      try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'tick' }); } catch (x) {}
    });
    time.addEventListener('input', paint); time.addEventListener('change', paint);
    // a picked time is a real reminder: to-dos only notify when remind >= 0 (plan tasks with a time already do)
    var save = sh.querySelector('.kzo-save'), nameI = sh.querySelector('.kzo-name'), wasT = time.value || '';
    if (save) save.addEventListener('click', function () {
      var nm = (nameI && nameI.value || '').trim(), v = time.value || '', K = window.KZ; if (!K || !K.todos || !nm) return;
      setTimeout(function () { try {
        var ch = false, all = K.todos().map(function (t) {
          if (t.txt === nm && (t.time || '') === v && (v ? !(t.remind >= 0) : t.remind >= 0)) { ch = true; return Object.assign({}, t, { remind: v ? 0 : -1 }); }
          return t; });
        if (ch) { K.set('todos', all); if (K.syncReminders) K.syncReminders(!!v); document.dispatchEvent(new CustomEvent('kz:todos')); }
      } catch (x) {} }, 0);
    }, true);
    sh.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-part],[data-kzo="clear"]')) setTimeout(function () { custom = false; paint(); }, 0); });
    custom = !!(time.value && !PRE.some(function (p) { return p[0] === time.value; }));
    paint();
  }
  function watch() { new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) {
      var n = ms[i].addedNodes[j]; if (n.nodeType === 1 && n.classList && n.classList.contains('kzo-sheet')) { (function (s) { requestAnimationFrame(function () { enhance(s); }); })(n); }
    }
  }).observe(document.body, { childList: true }); var ex = document.querySelector('body > .kzo-sheet'); if (ex) enhance(ex); }
  if (document.body) watch(); else document.addEventListener('DOMContentLoaded', watch);   // core loads in <head>, before <body> exists
})();}catch(kzetErr){setTimeout(function(){throw kzetErr},0)}

/* ==== kztonight-1204 ==== */ ;try{(function(){
  /* Dec 4 · James picked journal ideas 1+2+3: one evening flow. K.openTonight() opens "How was today?" (five faces,
     one tap is enough) with tonight's question and an optional answer under it. Saves mood to K 'mood' {day: 1-5}
     and the answer to K 'journal' {day: text} (same place the question sheet always saved). Opened from the Tonight
     card on Today and from the 8 PM reminder. */
  var K;
  function init() { K = window.KZ; if (!K || K.openTonight) return;
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var FACES = [[1, '😞', 'Rough'], [2, '😕', 'Meh'], [3, '😐', 'Okay'], [4, '🙂', 'Good'], [5, '😄', 'Great']];
  function day() { return K.key(K.today()); }
  K.tonightQ = function (dk) {
    // pages without the quote list (My goals, goal page…) read the copy the other pages keep for the next 8 days
    dk = dk || day(); var Q = window.KZQ, cache = K.get('tnq', {}) || {};
    if (!Q) return String(cache[dk] || '').trim();
    var all = Q.all || [], by = {}; for (var i = 0; i < all.length; i++) by[all[i].d] = all[i];
    var t0 = K.today(), keep = {}, ch = false;
    for (var d = 0; d < 8; d++) { var k = K.key(K.addDays(t0, d)), it = by[k] || (d === 0 ? Q.today : null), n = it && it.n ? String(it.n).trim() : ''; if (n) { keep[k] = n; if (cache[k] !== n) ch = true; } }
    if (ch || Object.keys(cache).length !== Object.keys(keep).length) K.set('tnq', keep);
    var hit = by[dk] || (dk === day() ? Q.today : null);
    return String((hit && hit.n) || keep[dk] || '').trim();
  };
  K.tonightState = function (dk) {
    dk = dk || day(); var m = (K.get('mood', {}) || {})[dk] || 0, j = String((K.get('journal', {}) || {})[dk] || '').trim();
    return { mood: m, text: j, done: !!(m || j) };
  };
  var css = '.kztn-back{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.55);opacity:0;transition:opacity .22s}' +
    '.kztn-back.in{opacity:1}' +
    '.kztn{position:fixed;left:0;right:0;bottom:0;z-index:91;background:#1C1C1E;border-radius:26px 26px 0 0;padding:10px 20px calc(22px + env(safe-area-inset-bottom));transform:translateY(100%);transition:transform .32s cubic-bezier(.2,.8,.2,1);font-family:' + F + ';color:#fff;max-height:92vh;overflow:auto}' +
    '.kztn.in{transform:none}' +
    '.kztn-grab{width:40px;height:5px;border-radius:3px;background:#48484A;margin:0 auto 16px}' +
    '.kztn-top{display:flex;justify-content:space-between;align-items:center}.kztn-top span{font:700 12px/1 ' + F + ';letter-spacing:.08em;color:#FF7A2E}' +
    '.kztn-x{background:none;border:0;color:#8E8E93;font-size:22px;line-height:1;padding:4px}' +
    '.kztn h3{font:700 24px/1.2 ' + F + ';margin:8px 0 14px}' +
    '.kztn-faces{display:flex;justify-content:space-between;gap:6px;margin-bottom:18px}' +
    '.kztn-faces button{flex:1;max-width:62px;aspect-ratio:1;border-radius:50%;border:0;background:#2C2C2E;font-size:28px;line-height:1;display:flex;align-items:center;justify-content:center;transition:transform .15s}' +
    '.kztn-faces button.on{background:#fff;box-shadow:0 0 0 3px #FF7A2E;transform:scale(1.06)}' +
    '.kztn-q{font:600 17px/1.35 ' + F + ';margin:0 0 4px}.kztn-qs{font:400 13px/1.3 ' + F + ';color:#8E8E93;margin:0 0 10px}' +
    '.kztn textarea{width:100%;min-height:110px;box-sizing:border-box;background:#2C2C2E;border:1px solid #2C2C2E;border-radius:14px;color:#fff;font:400 16px/1.4 ' + F + ';padding:12px 14px;resize:none;outline:none}' +
    '.kztn textarea:focus{border-color:#FF7A2E}' +
    '.kztn-save{display:block;width:100%;margin-top:14px;border-radius:16px;padding:15px;font:700 17px/1 ' + F + ';color:#FF7A2E;background:linear-gradient(135deg,#3a1d0b,#1c0f07 55%,#141414);border:1px solid rgba(255,122,46,.38)}' +
    '.kztn-save:disabled{opacity:.45}' +
    '.kztn-note{text-align:center;color:#8E8E93;font:400 13px/1.3 ' + F + ';margin:12px 0 0}';
  var st = document.createElement('style'); st.id = 'kztonight-1204'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var open = null;
  K.openTonight = function () {
    if (open) return; var dk = day(), s = K.tonightState(dk), q = K.tonightQ(dk), mood = s.mood;
    var back = document.createElement('div'); back.className = 'kztn-back';
    var el = document.createElement('div'); el.className = 'kztn'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Tonight');
    el.innerHTML = '<div class="kztn-grab"></div><div class="kztn-top"><span>TONIGHT</span><button type="button" class="kztn-x" aria-label="Close">✕</button></div>' +
      '<h3>How was today?</h3><div class="kztn-faces" role="radiogroup" aria-label="How was today">' +
      FACES.map(function (f) { return '<button type="button" role="radio" data-m="' + f[0] + '" aria-label="' + f[2] + '">' + f[1] + '</button>'; }).join('') + '</div>' +
      (q ? '<p class="kztn-q">' + esc(q) + '</p><p class="kztn-qs">Optional. Private to you.</p>' : '<p class="kztn-q">Anything to add?</p><p class="kztn-qs">Optional. Private to you.</p>') +
      '<textarea maxlength="2000" placeholder="A line is plenty."></textarea>' +
      '<button type="button" class="kztn-save">Save</button><p class="kztn-note">Just the face is fine.</p>';
    document.body.appendChild(back); document.body.appendChild(el); open = el;
    var ta = el.querySelector('textarea'), save = el.querySelector('.kztn-save');
    ta.value = s.text;
    function paint() {
      el.querySelectorAll('[data-m]').forEach(function (b) { var on = +b.getAttribute('data-m') === mood; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
      save.disabled = !mood && !ta.value.trim();
    }
    function close() {
      if (!open) return; open = null; el.classList.remove('in'); back.classList.remove('in');
      setTimeout(function () { el.remove(); back.remove(); }, 320); post({ type: 'pageScroll', on: true });
      try { document.dispatchEvent(new CustomEvent('kz:tonight')); } catch (e) {}
    }
    el.querySelector('.kztn-faces').addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; mood = +b.getAttribute('data-m'); paint(); post({ type: 'tick' }); });
    ta.addEventListener('input', paint);
    save.addEventListener('click', function () {
      var m = K.get('mood', {}) || {}, j = K.get('journal', {}) || {}, v = ta.value.trim();
      if (mood) m[dk] = mood; K.set('mood', m);
      if (v) j[dk] = v; else delete j[dk]; K.set('journal', j);
      try { K.track && K.track('kz_tonight_saved', { mood: mood, text: !!v }); } catch (e) {}
      post({ type: 'haptic', n: 2 });
      try { if (K.notifySync) K.notifySync(false); } catch (e) {}   // tonight answered: the 8 PM line drops the question
      close();
    });
    el.querySelector('.kztn-x').addEventListener('click', close); back.addEventListener('click', close);
    var y0 = null; el.addEventListener('touchstart', function (e) { y0 = el.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
    el.addEventListener('touchend', function (e) { if (y0 != null && e.changedTouches[0].clientY - y0 > 90) close(); y0 = null; }, { passive: true });
    paint(); post({ type: 'pageScroll', on: false });
    requestAnimationFrame(function () { back.classList.add('in'); el.classList.add('in'); });
    try { K.track && K.track('kz_tonight_open'); } catch (e) {}
  };
  }
  if (window.KZ) init(); else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init, 0);
})();}catch(kztnErr){setTimeout(function(){throw kztnErr},0)}


/* ==== kzntstyle-1204 ==== */ ;try{(function(){
  /* Dec 4 · James: note sheet and medal pop-up still had orange outlines and gold. Same rules as the rest of the app now:
     selected = white with black text, everything else flat grey, orange only for actions (Save, Add another time) and the
     bell once a reminder is set; the medal pop-up's gold becomes white/orange with the gradient button. */
  if (window.__kzntstyle) return; window.__kzntstyle = 1;
  var Q = ''; for (var i = 0; i < 240; i++) Q += ':not(#Q)';
  var N = 'html body .kznt-sheet' + Q, P = 'html body .kz-p3' + Q, OR = '#FF7A2E', F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var flat = 'background:#2C2C2E!important;background-image:none!important;border:0!important;box-shadow:none!important;color:#fff!important;-webkit-text-fill-color:#fff!important;';
  var css = [
    // toolbar: dictate, Area, Remind me
    N + ' .kzntc-mic,' + N + ' .kzntc-area,' + N + ' .kzntc-rem{' + flat + 'border-radius:20px!important;font:600 15px/1 ' + F + '!important}',
    N + ' .kzntc-area[aria-expanded="true"],' + N + ' .kzntc-rem[aria-expanded="true"],' + N + ' .kzntc-mic[aria-pressed="true"]{background:#48484A!important}',
    N + ' .kzntc-rem svg{color:#8E8E93!important;stroke:currentColor!important}',
    N + ' .kzntc-rem.kzntc-set svg{color:' + OR + '!important}',
    // chips (Area, How often)
    N + ' .kznt-chip{' + flat + 'border-radius:18px!important;font:600 14px/1 ' + F + '!important}',
    N + ' .kznt-chip.on,' + N + ' .kznt-chip[aria-pressed="true"]{background:#fff!important;color:#000!important;-webkit-text-fill-color:#000!important}',
    // reminder card
    N + ' .kznrp-row{background:#2C2C2E!important;border:0!important;box-shadow:none!important;border-radius:16px!important}',
    N + ' .kznrp-row .kznt-chip{background:#3A3A3C!important}',
    N + ' .kznrp-row .kznt-chip.on,' + N + ' .kznrp-row .kznt-chip[aria-pressed="true"]{background:#fff!important}',
    N + ' .kznrp-at{background:#3A3A3C!important;border:0!important;box-shadow:none!important;color:#fff!important;border-radius:14px!important}',
    N + ' .kznrp-add{color:' + OR + '!important;-webkit-text-fill-color:' + OR + '!important;background:none!important;border:0!important}',
    N + ' .kznt-lab{color:#8E8E93!important}',
    // medal pop-up
    P + ' .kz-p3-big{color:#fff!important;-webkit-text-fill-color:#fff!important;background:none!important;text-shadow:0 2px 24px rgba(255,122,46,.35)!important}',
    P + ' .kz-p3-k{color:' + OR + '!important;-webkit-text-fill-color:' + OR + '!important}',
    P + ' .kz-p3-art{filter:saturate(0) brightness(.85)!important}',
    P + ' .kz-p3-art .kz-p3-big{filter:none!important}',
    P + ' .kz-p3-share{color:#8E8E93!important}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzntstyle-1204'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();}catch(kzntErr){setTimeout(function(){throw kzntErr},0)}
