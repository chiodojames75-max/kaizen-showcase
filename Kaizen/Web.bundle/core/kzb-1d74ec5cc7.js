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
