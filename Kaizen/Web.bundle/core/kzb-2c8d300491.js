
/* ==== kzdictsafe-1221 ==== */ ;try{(function(){
/* Dec 21 · the founder: dictating a Quick note, a pause must never erase what's already there. Words only get added while you talk;
   deleting is only ever you, with the keyboard. Apple's recognizer sometimes starts its running text over after a pause without
   marking the earlier words as final; when the new text is shorter and doesn't pick up where the old one was, the old words are
   kept first. If you type or delete while it listens, your edit stays and the talking continues after it. */
  if (window.KZdict) return;
  function words(s){ return String(s || '').toLowerCase().split(/[^a-z0-9\u00c0-\u024f']+/).filter(Boolean); }
  // Dec 22 · the founder: "it still deletes stuff when I pause". The old check only looked at length, so "Milk" (pause) "eggs" replaced Milk.
  // Now: new text that shares less than half of the old words is a new start, and the old words are kept.
  function near(x, y){ return x === y || (x.length > 2 && y.length > 2 && (x.indexOf(y) === 0 || y.indexOf(x) === 0)); }
  function shared(a, b){ var p = [], i, j; for (i = 0; i <= b.length; i++) p.push(0); for (i = 0; i < a.length; i++) { var d = 0; for (j = 0; j < b.length; j++) { var t = p[j + 1]; p[j + 1] = near(a[i], b[j]) ? d + 1 : Math.max(p[j + 1], p[j]); d = t; } } return p[b.length]; }
  function starts(l, h){ if (!h.length || h.length > l.length) return false; for (var i = 0; i < h.length; i++) if (!near(h[i], l[i])) return false; return true; }
  function restarted(a, b, pause){ if (!a.length) return false; if (!b.length) return true; if (starts(b, a)) return false; if (a.length === 1) return pause && b[0].charAt(0) !== a[0].charAt(0); if (b.length <= a.length - 3) return true; if (pause && b.length < a.length && a.length > 2 && shared(a, b) < a.length - 1) return true; return shared(a, b) / a.length < .5; }
  // Dec 21 · the founder: the text box follows your words while you speak, so the newest line never runs off the bottom.
  // It lets go while your finger is on the text, so you can still scroll back to read.
  window.KZfollow = window.KZfollow || function (ta) {
    if (!ta.__kzfl) { ta.__kzfl = 1; ta.addEventListener('touchstart', function () { ta.__kzhold = 1; }, { passive: true }); ['touchend', 'touchcancel'].forEach(function (e) { ta.addEventListener(e, function () { ta.__kzhold = 0; }, { passive: true }); }); }
    var go = function () { if (!ta.__kzhold) ta.scrollTop = ta.scrollHeight; }; go(); requestAnimationFrame(function () { go(); requestAnimationFrame(go); });
  };
  // rec.__exact: Apple's new engine says itself what is final, so nothing is guessed. rec.__from: where the spoken part starts.
  // rec.__fmt: Quick note shows the finished part tidied (lists and all) while you talk. rec.__raw: the spoken words as heard.
  window.KZdict = function (rec, ta, base, fin, mid) {
    if (rec.__shown != null && ta.value !== rec.__shown) {   // you edited the text while it was listening: your edit is the new starting point
      var v = ta.value, old0 = rec.__mid || '';
      base = old0 && v.slice(-old0.length) === old0 ? v.slice(0, v.length - old0.length) : v;
      if (base && !/\s$/.test(base)) base += ' ';
      rec.__mid = ''; rec.__com = []; if (rec.__from != null) rec.__from = base.length;
    }
    var now = Date.now(), pause = now - (rec.__at || now) > 700, old = rec.__mid || '', a = words(old), com = rec.__com = rec.__com || [];
    if (fin || mid) rec.__at = now;
    // Apple may repeat words that were already kept: take the kept copy out, the new text holds them
    var again = function (t) { if (rec.__exact) return; var w = words(t), k, had; for (k = 0; k < com.length; k++) { had = com.slice(k); var hw = words(had.join(' ')); if (hw.length > 1 && starts(w, hw)) { var tail = had.join(' ') + ' '; if (base.slice(-tail.length) === tail) { base = base.slice(0, base.length - tail.length); com.length = k; } return; } } };
    var keep = function (t) { t = t.trim(); if (!t) return; base += t + ' '; com.push(t); };
    if (fin) { if (!rec.__exact && old.trim() && restarted(a, words(fin), pause)) keep(old); again(fin); keep(fin); old = ''; a = []; }
    if (mid) { if (!rec.__exact && old.trim() && restarted(a, words(mid), pause)) keep(old); again(mid); }
    rec.__mid = mid || (fin ? '' : old);
    var from = rec.__from, pre = from != null ? base.slice(0, from) : '', said = from != null ? base.slice(from) : '';
    rec.__raw = said + rec.__mid;
    ta.value = rec.__fmt && window.KZtidy && said.trim() ? pre + window.KZtidy(said) + (rec.__mid ? ' ' + rec.__mid.replace(/^\s+/, '') : ' ') : base + rec.__mid;
    rec.__shown = rec.__last = ta.value; window.KZfollow(ta);
    return base;
  };
  // the words to listen for: names of habits, goals, to-dos and areas, so Apple's recognizer spells them right
  window.KZhints = function () {
    var K = window.KZ, o = ['Kaizen', 'bullet point', 'to-do'], add = function (t) { t = String(t || '').trim(); if (t && t.length <= 40 && o.indexOf(t) < 0) o.push(t); };
    try { add(K.get('name', '')); (K.PATHS || []).forEach(function (p) { add(p.name); }); (K.get('goals', []) || []).forEach(function (g) { if (!g.archived) add(g.name); }); (K.get('todos', []) || []).slice(-30).forEach(function (t) { add(t.txt); }); } catch (e) {} return o.slice(0, 80);
  };
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzsame-1211 ==== */ ;try{(function(){
  // Dec 11 · smoother check-offs and less battery: many add-ons re-apply inline styles after every change on the page. The browser
  // stores values in its own form (#000 reads back as rgb(0, 0, 0)), so their "is it already set?" checks never matched and every
  // pass wrote again. Each write counts as a page change, which woke every watcher, which wrote again (about 140 writes every 5 s
  // with the app just sitting open, hundreds per check-off). A write that repeats the last value set for that property, which is
  // still in place, changes nothing; it's skipped here, once for the whole app.
  var P = CSSStyleDeclaration.prototype; if (P.__kzsame) return; P.__kzsame = 1;
  var SP = P.setProperty, memo = new WeakMap();
  P.setProperty = function (k, v, pr) {
    if (v == null || v === '') return SP.apply(this, arguments);
    var val = String(v), pri = pr || '', m = memo.get(this), e = m && m[k];
    if (e && e[0] === val && e[1] === pri && this.getPropertyValue(k) === e[2] && this.getPropertyPriority(k) === pri) return;
    var r = SP.call(this, k, v, pr);
    if (!m) { m = {}; memo.set(this, m); }
    m[k] = [val, pri, this.getPropertyValue(k)];
    return r;
  };
})();}catch(e){}
/* ==== kzgate-1211 ==== */ ;try{(function(){
  /* Dec 11 · the founder: "the app is so heavy… drains your battery". Every tab and a few prebuilt pages stay alive behind the one
     you see, and each used to keep its repeating timers and animations running. Now:
     1. A page that isn't on screen rests: its repeating timers stop and its animations pause. The app tells each page when it
        is or isn't the one in front (window.__kzSetActive). When it comes back, every timer runs once right away, then resumes.
     2. KZwatch(fn): instead of checking the page every 150-400 ms, add-ons run their check only when something on the page
        actually changed (or on scroll, tap, resize), at most once a frame, plus a slow 1.5 s safety check. */
  var W = window; if (W.__kzRestGate) return; W.__kzRestGate = 1;   // Dec 11: own name (__kzGate belongs to the page fade-in gate, kzgate-1106)
  var SI = W.setInterval, CI = W.clearInterval, RAF = W.requestAnimationFrame ? W.requestAnimationFrame.bind(W) : function (f) { return setTimeout(f, 16); };
  var active = true, regs = {}, next = 9000000;
  W.setInterval = function (f, t) {
    if (typeof f !== 'function') return SI.apply(W, arguments);
    var args = [].slice.call(arguments, 2), id = ++next, r = { t: t, h: 0 };
    r.run = function () { try { f.apply(W, args); } catch (e) { setTimeout(function () { throw e; }, 0); } };
    regs[id] = r; if (active) r.h = SI.call(W, r.run, t);
    return id;
  };
  W.clearInterval = function (id) { var r = regs[id]; if (r) { if (r.h) CI.call(W, r.h); delete regs[id]; return; } return CI.call(W, id); };
  var st = null, held = [];
  /* Polish · the pause used to be a class on <html> matched by every element (html.kz-rest *), so resting and waking made the
     phone restyle the whole page: 10 to 100 ms on each tab switch, on the page you were opening too. Now only the elements
     that are animating get the class, and only they are restyled. Same pause, same CSS. */
  function rest(on) {
    var H = document.documentElement; if (!H) return;
    if (!st) { st = document.createElement('style'); st.id = 'kzgate-css'; st.textContent = 'html .kz-restp,html .kz-restp::before,html .kz-restp::after{animation-play-state:paused!important}';   /* same weight as the old html.kz-rest * */ (document.head || H).appendChild(st); }
    if (on) {
      held.forEach(function (e) { e.classList.remove('kz-restp'); }); held = [];
      try { document.getAnimations().forEach(function (a) { var e = a.effect && a.effect.target; if (!e || !a.animationName || held.indexOf(e) > -1) return; held.push(e); }); } catch (e) {}
      held.forEach(function (e) { e.classList.add('kz-restp'); });
    } else { held.forEach(function (e) { e.classList.remove('kz-restp'); }); held = []; }
  }
  /* Dec 13 · the founder ("when switching tabs it bumps down a little"): a tab rebuilt behind the one you see was told to rest
     right away, so the parts drawn by add-ons (the header row, the feed list) waited until you switched to it and then
     popped in, pushing the page down. A page now finishes its first 2.5 s of drawing before it rests. */
  var boot0 = Date.now(), want = null;
  W.__kzSetActive = function (on) {
    on = !!on; want = on;
    if (!on && Date.now() - boot0 < 2500) { setTimeout(function () { if (want === false) W.__kzSetActive(false); }, 2600 - (Date.now() - boot0)); return; }
    if (on === active) return; active = on;
    Object.keys(regs).forEach(function (id) { var r = regs[id];
      if (on) { if (!r.h) { r.h = SI.call(W, r.run, r.t); setTimeout(r.run, 0); } }
      else if (r.h) { CI.call(W, r.h); r.h = 0; } });
    /* Dec 12 · the founder ("it still shows old page switch animations"): a page that rests while its one-time animations are
       still going (a tab rebuilt behind the one you see) kept them frozen at the start, so they played the moment you
       switched to it. One-time animations are now jumped to their end; only the looping ones pause. */
    try { if (document.getAnimations) document.getAnimations().forEach(function (a) { try { if (isFinite(a.effect.getComputedTiming().iterations) && a.playState !== 'finished') a.finish(); } catch (e) {} }); } catch (e) {}
    try { rest(!on); } catch (e) {}
    if (on) { soon(); try { W.dispatchEvent(new Event('kzactive')); } catch (e) {} }
  };
  W.__kzIsActive = function () { return active; };
  W.__kzFront = function () { return want === true || (want === null && !(W.webkit && W.webkit.messageHandlers && W.webkit.messageHandlers.kaizen)); };   // Polish · the app's last word: is this page the one in front (also in the first 2.5 s, before it rests). Not told yet counts as no in the app.
  W.__kzRawRAF = RAF;   // a plain next-frame callback (runs before that frame paints), for add-ons that only need to run once per frame
  // ---- KZwatch ----
  var fns = [], q = 0, started = false;
  function runAll() { q = 0; if (!active) return; for (var i = 0; i < fns.length; i++) { try { fns[i](); } catch (e) { setTimeout(function () { throw e; }, 0); } } }
  function soon() { if (!q && fns.length) q = RAF(runAll); }
  function start() {
    if (started) return; started = true;
    var go = function () {
      new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'open', 'aria-hidden', 'aria-expanded'] });
      ['resize', 'pageshow', 'focus'].forEach(function (ev) { W.addEventListener(ev, soon, { passive: true, capture: true }); });
      // Dec 21 · QA 4 (the founder: scrolling must feel smooth): every check ran on every frame of a scroll, though scrolling changes
      // nothing they look at. With 100 rows that was most of the slow frames. Now they run once, when the scroll stops.
      // The two that follow the scroll (kztopblur, kztourpages) listen to it themselves.
      var sT = 0; W.addEventListener('scroll', function () { clearTimeout(sT); sT = setTimeout(soon, 140); }, { passive: true, capture: true });
      ['click', 'touchend', 'visibilitychange'].forEach(function (ev) { document.addEventListener(ev, soon, { passive: true, capture: true }); });
      W.setInterval(soon, 1500);   // safety net for anything that changes without touching the page (rests with the page)
    };
    if (document.documentElement) go(); else setTimeout(go, 0);
  }
  W.KZwatch = function (fn) { if (typeof fn !== 'function') return; fns.push(fn); start(); soon(); };
  // the app sets this when the tab bar shows or hides; checks that depend on it run right away
  try { var bar; Object.defineProperty(W, '__kzBarOn', { configurable: true, get: function () { return bar; }, set: function (v) { bar = v; soon(); } }); } catch (e) {}
})();}catch(e){setTimeout(function(){throw e},0)}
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
/* Nov 14 · "Simple" (the founder: "too much going on … make this super simplified").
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
    // Dec 15 · the founder: to-dos keep the part of the day you give them (Morning, Afternoon, Evening, Night). This used to turn every one into Anytime.
    var ch = false, fix = function () {};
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
  var LISTS = '#kz-today-s1 ol.kz-plan-list';   // Dec 15 · the founder: the To-dos list sorts by part of the day (Morning to Night, Anytime last); a new to-do no longer jumps to the top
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
      var txt = r.state === 'pending' ? 'Kaizen 66 · starts tomorrow' : 'Kaizen 66 · Day ' + (r.covered || 0) + ' of 66';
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
/* Nov 14 e · goal page: an obvious Edit and Delete (the founder). A strict Quit habit can't be edited (it can still be deleted). */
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
/* Nov 14 f · Growth (the founder: "sometimes it glitches"): the mountain photo is drawn with the first frame instead of
   decoding a beat later, so a refreshed Growth never shows the trail without its mountain. */
(function () {
  if (window.__kzphs) return; window.__kzphs = 1;
  function fix(root) { [].forEach.call((root || document).querySelectorAll ? (root || document).querySelectorAll('img.kzmx-ph:not([data-kzs])') : [], function (i) { i.setAttribute('data-kzs', '1'); i.decoding = 'sync'; i.setAttribute('decoding', 'sync'); try { i.fetchPriority = 'high'; } catch (e) {} }); }
  if (!/\/pages\/(profile|goal|growth)/.test(location.pathname)) return;   // only the pages with the mountain
  var q = 0; new MutationObserver(function () { if (q) return; q = 1; (window.queueMicrotask || setTimeout)(function () { q = 0; fix(document); }); }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState !== 'loading') fix(document); else document.addEventListener('DOMContentLoaded', function () { fix(document); });
})();
/* Nov 14 g · the sky over the mountain follows the real time of day (the founder: "when it's nighttime it's nighttime, when it's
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
/* Nov 14 h · the trail starts somewhere (the founder: "it looks like it just spawns in"): it used to begin below the picture's bottom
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
   var ttl=''; try{ var nid=a.getAttribute('data-nt-id'), nl=(window.KZ&&KZ.get('notes',[]))||[]; for(var ni=0;ni<nl.length;ni++){ if(nl[ni]&&nl[ni].id===nid){ ttl=String(nl[ni].title||'').trim(); break; } } }catch(e){}   // Dec 6: a note's title, when it has one, is the bold line
   var key=p.textContent+'|'+(tm?tm.textContent:'')+'|'+ttl; if(a.getAttribute('data-kzn')===key)return;
   var old=a.querySelector('.kznx-row'); if(old)old.remove();
   var sp=ttl?[ttl, String(p.textContent||'').replace(/\s+/g,' ').trim()||'No additional text']:split(p.textContent), d=tm?tm.textContent.split(' · ')[0]:'';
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

/* Nov 15 b (the founder) · summit flag: silver pole with a ball, an orange flag that sways in the wind with the Kaizen mark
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

/* Nov 14 m (the founder) · Balance: each area's dot in its own colour, the shape filled with all the colours blended */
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
  var rgb=dots.map(function(c){ var h=(c.getAttribute('fill')||'#EBBC46').replace('#',''); if(h.length===3)h=h.replace(/./g,'$&$&'); return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]; });
  var avg=[0,1,2].map(function(i){ return Math.round(rgb.reduce(function(s,v){ return s+v[i]; },0)/rgb.length); });
  inner.appendChild(el('rect',{x:-80,y:-20,width:460,height:360,fill:'rgb('+avg.join(',')+')',opacity:'.85'}));
  dots.forEach(function(c){ var x=+c.getAttribute('cx'), y=+c.getAttribute('cy'), r=Math.max(38, Math.hypot(x-cx,y-cy)*0.9);
   inner.appendChild(el('circle',{cx:x,cy:y,r:r,fill:c.getAttribute('fill')||'#EBBC46',opacity:'.95'})); });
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

/* Nov 15 a (the founder) · 9 PM quit check-in: once a night, opening Today after 9 PM with a Quit still unanswered shows a small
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

/* Nov 15 h (the founder) · quotes from real people: the daily quote is a line someone actually said, signed "— Name", with the date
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
  ["You do not rise to the level of your goals. You fall to the level of your systems.","the founder Clear"],["Every action you take is a vote for the type of person you wish to become.","the founder Clear"],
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
 window.KZquoteAt=function(d){ var r=R[idx(d)]; return {d:d,q:r[0],a:r[1]}; };   // Dec 22: the Home Screen widget gets the days ahead from here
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
 // Nov 15 j (the founder): always leave the next suggestion visibly cut off at the right edge, so it's clear the row scrolls.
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
/* Nov 6 (the founder: "get rid of the chance to ever see old visuals"): copy of kzgate-1028 that waits up to 3 s (was 1.5 s) for a slow page to finish before it shows. */
/* Oct 28 · Stage A of the clean-up (the founder: "the app just feels glitchy"). A page draws in steps while its add-ons start
   up (some land ~1 s in), and the app showed it as soon as it was quiet for 90 ms, so you saw those late steps happen.
   Now the page stays invisible until nothing on it has changed for 160 ms (at most 1.5 s after it loaded), then fades in
   over 120 ms. The app swaps a refreshed tab in, and slides a new screen in, only after that, so every screen you see
   is already finished. Loads right after kzflush/kzbridge. Styles: kzgate-1210.css. */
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
        for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t === de && ms[i].attributeName === 'class') continue; if (t.closest && t.closest('.kz-leafp, .kzlf, .kztp, .kztour, .kzr5-dot, .kzfd-tour')) continue;   /* Dec 15 · the founder: the tour's own layer moving kept Journal black for 3 s */ last = Date.now(); return; }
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
/* Dec 1 · the founder's screen recording: the add sheet jumped when switching Long-term / Daily habit / To-do / Quit (each has a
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
/* Dec 3 · the founder (screenshots): pieces still in the old gold/red look.
   - My goals: roadmap checks, bars, rings and labels were gold, "Overdue" red → black/white with the one orange accent.
   - Journal: the "A month ago you wrote" card (orange bar + spaced caps) → a plain card like the rest.
   - Progress page opened with ?only=bals (Me → Statistics: balance of your life) or ?only=ms (Me → Achievements) shows just that part. */
(function () {
  if (window.__kzthemefix) return; window.__kzthemefix = 1;
  var P = location.pathname, OR = '#EBC055';
  function rgb(s) { var m = String(s).match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; }
  function gold(c) { return c && c[3] > 0.05 && c[0] > 150 && c[1] > 110 && c[1] < 225 && c[2] < 140 && c[0] - c[2] > 70 && c[0] - c[1] < 90 && c[1] - c[2] > 40; }
  function red(c) { return c && c[3] > 0.05 && c[0] > 220 && c[1] < 120 && c[2] < 110; }
  function hasGold(s) { var re = /rgba?\([^)]*\)/g, m; while ((m = re.exec(s))) if (gold(rgb(m[0]))) return true; return false; }
  function recolor(root) {
    var els = root.querySelectorAll('*');
    for (var i = 0; i < els.length; i++) {
      var e = els[i]; if (e.__kzrc) continue;
      if (e.closest('.kz-btn.gold, .kzsw-btn.gold, .kzgp-go, .kzmc-empty a')) continue;   // Dec 22: gold buttons stay gold glass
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
  function report(target) {   // Dec 3 · the founder picked the "Report card" Balance mockup
    var K = window.KZ; if (!K || !K.pathRates || !K.PATHS) return;
    target.style.setProperty('display', 'none', 'important');
    var box = document.querySelector('.kzrc');
    if (!box) {
      var st = document.createElement('style'), F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
      st.textContent = '.kzrc{order:1;padding:0 0 40px;color:#fff;font-family:' + F + '}' +
        '.kzrc-top{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px}.kzrc-k{background:#111;border-radius:16px;padding:12px;min-width:0}' +
        '.kzrc-k span{display:block;font:400 12px/1.2 ' + F + ';color:#8E8E93}.kzrc-k b{display:block;font:600 26px/1.2 ' + F + ';margin:4px 0 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kzrc-k b.w{font-size:18px;margin:8px 0 4px}.kzrc-k b.or{color:#EBC055}' +
        '.kzrc-h{font:700 20px/1.2 ' + F + ';margin:26px 0 4px}.kzrc-p{font:400 13px/1.35 ' + F + ';color:#8E8E93;margin:0 0 12px}' +
        '.kzrc-card{background:#111;border-radius:16px;overflow:hidden}.kzrc-sc{display:flex;gap:14px;align-items:center;padding:13px 14px;border-top:1px solid #1C1C1E;text-decoration:none;color:#fff}.kzrc-sc:first-child{border-top:0}' +
        '.kzrc-gr{flex:none;width:44px;height:44px;border-radius:12px;background:#1f1f22;display:flex;align-items:center;justify-content:center;font:700 20px/1 ' + F + ';color:#fff}.kzrc-gr.or{background:#EBC055;color:#000}' +
        '.kzrc-m{flex:1;min-width:0}.kzrc-t{display:flex;justify-content:space-between;align-items:baseline}.kzrc-t b{font:600 16px/1.2 ' + F + '}.kzrc-t span,.kzrc-s{font:400 12px/1.3 ' + F + ';color:#8E8E93}' +
        '.kzrc-bar{height:6px;background:#1f1f22;border-radius:3px;margin:7px 0 5px;overflow:hidden}.kzrc-bar i{display:block;height:100%;background:#fff;border-radius:3px}' +
        '.kzrc-add{flex:none;font:600 14px/1 ' + F + ';color:#EBC055}' +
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
      var cols = ['#EBC055', '#EBEBF5', '#AEAEB2', '#8E8E93', '#636366', '#48484A', '#3A3A3C'], C = 2 * Math.PI * 52, off = 0, arcs = '', lg = '';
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
  function showcase(target) {   // Dec 4 · the founder picked mockup 2: Achievements as a roadmap, flat and orange like My goals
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
        '.kzsc-hero{background:linear-gradient(135deg,#352C14,#1c0f07 55%,#141414);border:1px solid rgba(235,192,85,.38);border-radius:20px;padding:16px}' +
        '.kzsc-top{display:flex;justify-content:space-between;align-items:baseline}.kzsc-lb{font:700 12px/1 ' + F + ';letter-spacing:.08em;color:#EBC055}.kzsc-top em{font:400 13px/1 ' + F + ';font-style:normal;color:#8E8E93}' +
        '.kzsc-n{font:800 34px/1.1 ' + F + ';margin:8px 0 2px}.kzsc-n span{font:600 18px/1 ' + F + ';color:#8E8E93}' +
        '.kzsc-s{font:400 14px/1.3 ' + F + ';color:#8E8E93;margin-bottom:12px}' +
        '.kzsc-bar{height:6px;border-radius:3px;background:#2C2C2E;overflow:hidden}.kzsc-bar i{display:block;height:100%;background:#EBC055;border-radius:3px}' +
        '.kzsc-h{font:700 20px/1.2 ' + F + ';margin:24px 0 12px}' +
        '.kzsc-card{background:#1C1C1E;border-radius:20px;padding:4px 16px}' +
        '.kzsc-rm{display:flex;align-items:center;gap:14px;padding:12px 0}.kzsc-rm+.kzsc-rm{border-top:1px solid #2C2C2E}.kzsc-rm.fut{opacity:.5}.kzsc-rm.fut2{opacity:.35}' +
        '.kzsc-d{flex:0 0 30px;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:700 12px/1 ' + F + ';font-style:normal;border:2px solid #3A3A3C;color:#8E8E93}' +
        '.kzsc-rm.nx .kzsc-d{border-color:#EBC055;color:#EBC055;box-shadow:0 0 0 5px rgba(235,192,85,.15)}.kzsc-rm.ok .kzsc-d{background:#fff;border-color:#fff;color:#000}' +
        '.kzsc-rm b{display:block;font:600 16px/1.25 ' + F + '}.kzsc-rm span{font:400 13px/1.3 ' + F + ';color:#8E8E93}.kzsc-rm.nx span{color:#EBC055}' +
        '.kzsc-more{display:block;width:100%;background:none;border:0;color:#8E8E93;font:500 14px/1 ' + F + ';padding:14px 0 0;text-align:center}' +
        '.kzsc-cat{background:#1C1C1E;border-radius:20px;padding:14px 16px;margin-bottom:10px}.kzsc-ch{display:flex;justify-content:space-between;align-items:baseline}.kzsc-ch b{font:700 17px/1.2 ' + F + '}.kzsc-ch em{font:500 13px/1 ' + F + ';font-style:normal;color:#8E8E93}' +
        '.kzsc-cs{font:400 13px/1.3 ' + F + ';color:#8E8E93;margin:3px 0 10px}.kzsc-cs b{color:#EBC055;font-weight:600}' +
        '.kzsc-dots{display:flex;gap:6px;margin-top:10px}.kzsc-dots i{flex:1;height:6px;border-radius:3px;background:#2C2C2E}.kzsc-dots i.on{background:#EBC055}.kzsc-dots i.nx{background:rgba(235,192,85,.35)}';
      document.head.appendChild(st);
      box = document.createElement('section'); box.className = 'kzsc'; box.__kzkeep = 1;
      target.parentNode.insertBefore(box, target);
      box.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.kzsc-more'); if (!b) return; box.__open = !box.__open; box.__h = ''; showcase(target); });
    }
    var last = got[got.length - 1], h = '', pct = 100;
    if (next) { var prev = last ? last[0] : 0; pct = Math.round(100 * (n - prev) / Math.max(1, next[0] - prev)); }
    h += '<div class="kzsc-hero"><div class="kzsc-top"><span class="kzsc-lb">DAYS SHOWED UP</span><em>' + got.length + ' earned</em></div>' +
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
    var keep = m[1], cls = keep === 'bals' ? 'kzpc-bals' : 'kzpc-ms', title = keep === 'bals' ? 'Balance' : 'Growth';
    var target = document.querySelector('.' + cls); if (!target) return;
    document.documentElement.classList.add('kzonly');
    var main = document.querySelector('main') || document.body;
    // hide everything in main except the path down to the target (and the page header)
    for (var n = target; n && n !== main; n = n.parentElement) {
      [].forEach.call(n.parentElement ? n.parentElement.children : [], function (sib) { if (sib !== n && !sib.__kzkeep && !/^(H1|HEADER)$/.test(sib.tagName) && !sib.querySelector('h1')) (sib.style.getPropertyValue('display') !== 'none' || sib.style.getPropertyPriority('display') !== 'important') && sib.style.setProperty('display', 'none', 'important'); });   /* Dec 16 · write only when it changes: a same-value write still counts as a change and woke every page watcher on each scroll */
    }
    var K0 = window.KZ || {}, h = main.querySelector('h1'); if (h && h.textContent !== title) h.textContent = title;
    var hb = document.querySelector('.kz-htitle b'); if (hb && hb.textContent !== title) hb.textContent = title;
    [].forEach.call(target.querySelectorAll('.kzpc-lab button, .kzpc-lab a, .kzpc-link'), function (x) { if (x.style.getPropertyValue('display') !== 'none' || x.style.getPropertyPriority('display') !== 'important') x.style.setProperty('display', 'none', 'important'); });   // Dec 3 · the founder: Edit / All don't do anything here
    if (keep === 'bals') report(target);
    if (keep === 'ms') { target.style.setProperty('display', 'none', 'important'); if (K0.openGrowth) K0.openGrowth(target); }   // Dec 21: Growth replaced Achievements
    if (false && keep === 'ms' && !document.querySelector('.kzall')) {   // Dec 4 · the roadmap shows what's next now
   // Dec 3 · the founder: every milestone below, the ones not earned yet dimmed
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
        // Dec 3 · the founder: "in still to earn show alllll the more achievements": every kind's medals you don't have yet, below the days ones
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
    try { if (document.title !== title) document.title = title; } catch (e) {}   // Dec 11: only when it differs (it rewrote 50x a second)
  }
  var busy = 0;
  function run() {
    busy = 0;
    if (/goals/.test(P)) { var r = document.querySelector('main') || document.body; if (r) recolor(r); }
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
/* Dec 3 · the founder: swipe actions are words only, centred in the pill. */
(function () {
  if (window.__kzswt) return; window.__kzswt = 1;
  var Q = ''; Q += ':not(' + Array(41).join('#Q') + ')';   /* Dec 11 · same priority as 40 separate :not(#Q), checked in one step */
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
/* Dec 3 · the founder: "check every page for these old images". The Kaizen 66 picker showed old tree pictures beside each habit;
   they're now a plain orange ring, like the rest of the app. */
(function () {
  if (window.__kznt) return; window.__kznt = 1;
  var Q = ''; Q += ':not(' + Array(31).join('#Q') + ')';   /* Dec 11 · same priority as 30 separate :not(#Q), checked in one step */
  var s = document.createElement('style');
  s.textContent = 'html body .kzsw-gt img' + Q + '{display:none!important}' +
    'html body .kzsw-gt' + Q + '{flex:none!important;width:34px!important;height:34px!important;border-radius:50%!important;background:#1C1C1E!important;box-shadow:inset 0 0 0 2px #EBC055!important;overflow:hidden!important}';
  (document.head || document.documentElement).appendChild(s);
})();
} catch (kzntErr) {}

/* ==== kzshine-1203.js ==== */
;try {
/* Dec 3 · the founder: every medal you've earned gets a looping shine streak (Achievements row and the medal moment). */
(function () {
  if (window.__kzshine) return; window.__kzshine = 1;
  var Q = ''; Q += ':not(' + Array(31).join('#Q') + ')';   /* Dec 11 · same priority as 30 separate :not(#Q), checked in one step */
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
      ['Check-offs', checks + (checks === 1 ? ' thing' : ' things') + ' checked off', checks, [10, 25, 50, 100, 250, 500, 750, 1000, 2500, 5000], ''],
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
/* Dec 3 · the founder: "make it so you can add or edit the area … if you have something under it and you choose to delete it, it asks
   if you're sure, says you have ___ habits under it and names them, and you can either reassign them or delete them. That carries
   into everything, live." An "Edit areas" chip sits after the area chips in every add / edit sheet. It opens a sheet to rename,
   add (up to 8) or delete areas. Saving goes through the app's own area store (kz_pillars), so every screen and colour updates. */
(function () {
  if (window.__kzareas) return; window.__kzareas = 1;
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var css = document.createElement('style');
  css.textContent = 'html body .kzbd-add:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q){color:#EBC055!important}' +   // Dec 3 · the founder: no yellow on "+ Add a milestone"
    '.kzar-edit{border-style:dashed!important;color:#EBC055!important}' +
    '.kzar{position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;opacity:0;transition:opacity .2s;font-family:' + F + '}.kzar.on{opacity:1}' +
    '.kzar-in{width:100%;max-height:88vh;overflow:auto;background:#1C1C1E;border-radius:22px 22px 0 0;padding:10px 16px calc(env(safe-area-inset-bottom,0px) + 16px);transform:translateY(100%);transition:transform .28s cubic-bezier(.2,.8,.2,1);color:#fff}.kzar.on .kzar-in{transform:none}' +
    '.kzar-g{display:block;width:36px;height:5px;border-radius:3px;background:#3A3A3C;margin:0 auto 12px}.kzar h2{font:700 22px/1.2 ' + F + ';margin:0 0 4px}.kzar p{font:400 14px/1.4 ' + F + ';color:#8E8E93;margin:0 0 14px}' +
    '.kzar-row{display:flex;align-items:center;gap:12px;background:#2C2C2E;border-radius:14px;padding:6px 6px 6px 14px;margin-bottom:8px}.kzar-row i{flex:none;width:14px;height:14px;border-radius:50%}' +
    '.kzar-row input{flex:1;min-width:0;background:none;border:0;color:#fff;font:500 16px/1.2 ' + F + ';padding:10px 0;outline:0}' +
    '.kzar-row small{flex:none;font:400 12px/1 ' + F + ';color:#8E8E93}' +
    '.kzar-del{flex:none;width:40px;height:40px;border:0;border-radius:12px;background:transparent;color:#FF453A;font-size:18px}.kzar-del:disabled{color:#48484A}' +
    '.kzar-add{display:flex;gap:8px;margin:12px 0 6px}.kzar-add input{flex:1;min-width:0;background:#2C2C2E;border:0;border-radius:14px;color:#fff;font:500 16px/1.2 ' + F + ';padding:13px 14px;outline:0}' +
    '.kzar-btn{border:0;border-radius:14px;padding:13px 16px;font:600 16px/1 ' + F + ';background:#EBC055;color:#000}.kzar-btn.ghost{background:#2C2C2E;color:#fff}.kzar-btn.red{background:#FF453A;color:#fff}.kzar-btn:disabled{opacity:.4}' +
    '.kzar-col{display:flex;flex-direction:column;gap:8px;margin-top:14px}.kzar-col .kzar-btn{width:100%}' +
    '.kzar-chips{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 4px}.kzar-chips button{border:1.5px solid #3A3A3C;background:transparent;color:#EBEBF5;border-radius:12px;padding:9px 12px;font:600 14px/1 ' + F + '}.kzar-chips button.on{border-color:#EBC055;color:#EBC055}' +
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
      if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'kzar-edit'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M14 6l4 4"/></svg><span>Edit areas</span>';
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
/* Dec 3 · Add sheet = A's orange kind bar + C's clean list (the founder). One line of ideas you swipe sideways, the last one cut off
   so you can tell it scrolls; lots of ideas per kind (to-dos get them too); the line hides once you type your own. */
  if (window.__kzaddv2) return; window.__kzaddv2 = 1;
  var OR='#EBC055';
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
  /* Dec 13 · the founder: To-do has no ideas at all, and quit ideas only show on Quit */
  css+=S+':not([data-kzk="quit"]) .kzsh-qwrap,'+S+'[data-kzk="todo"] .kzav-box,'+S+'[data-kzk="todo"] .kzp-box,'+S+'[data-kzk="todo"] .kzsh-qwrap{display:none!important}';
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
    if(sh.getAttribute('data-kzk')!==k)sh.setAttribute('data-kzk',k);   /* Dec 13 · the founder: quit ideas stayed on To-do; the sheet now says which kind is showing */
    /* Dec 10: goal and habit ideas now scroll, so extras from other areas would show; each area's own list is enough */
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
/* Dec 4 · the founder: no floating + at the bottom. The + lives in the top right of Today and Plan again, kept orange so it's
   easy to see. On Plan it still opens a to-do for the day you're looking at. */
  if (window.__kzfab) return; window.__kzfab = 1;
  var OR='#EBC055', Q=''; for (var i=0;i<200;i++) Q+=':not(#Q)';
  function page(){ if (document.querySelector('.kz-planpage')) return 'plan'; if (document.getElementById('kzt2')) return 'today'; return ''; }
  var H='html.kzfab-on body'+Q+' .kz-hadd';
  var css=H+'{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 34px!important;width:34px!important;height:34px!important;min-width:34px!important;max-width:34px!important;min-height:34px!important;max-height:34px!important;aspect-ratio:1/1!important;box-sizing:border-box!important;line-height:0!important;margin-top:0!important;margin-bottom:0!important;border-radius:50%!important;background:'+OR+'!important;background-image:none!important;color:#000!important;border:0!important;box-shadow:0 3px 10px rgba(235,192,85,.3)!important;padding:0!important;opacity:1!important;visibility:visible!important}'+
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
    return;   // Dec 11 · the founder: Plan's plus opens the same sheet as Today's (on Goal), so no jump to To-do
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
/* Dec 4 · the founder: "just goal, not long-term goal", everywhere. Every bit of text on screen that says long-term goal now says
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
/* Dec 4 · the founder: the orange-outlined buttons ("Add a goal", "+ Add goal", gold Save buttons) get the warm gradient look of the
   new quote cards, and their "+" shows so the label sits centred. */
  if (document.getElementById('kzbtn2-css')) return;
  var OR='#EBC055', Q=''; for (var i=0;i<220;i++) Q+=':not(#Q)';
  var SEL=['.kz-btn.gold','.kz66-go','.kz-gnsave','.kztm-btn.gold','.kzo-save','.kznt-new','.kz-p3-go'];   // Dec 4 m · plus New note and the medal pop-up's Keep going   // Dec 4 l · plus Edit task Save   // Dec 4 g · plus timer Start / Pause / Resume / Close   // Dec 4 b · plus "Make this my Focus Habit" and "Save note"
  function each(suf){ return SEL.map(function(x){ return 'html body '+x+Q+suf; }).join(','); }
  var B=each('');
  var css=B+'{background:linear-gradient(135deg,#352C14 0%,#1c0f07 55%,#141414 100%)!important;background-color:#141414!important;border:1px solid rgba(235,192,85,.38)!important;color:'+OR+'!important;box-shadow:0 6px 20px rgba(235,192,85,.10),inset 0 1px 0 rgba(255,255,255,.05)!important;text-shadow:none!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;font-weight:700!important}'+
    each('::before')+','+each('::after')+'{display:none!important;content:none!important}'+
    each(' svg')+'{display:block!important;flex:none!important;width:18px!important;height:18px!important;color:'+OR+'!important;stroke:'+OR+'!important;opacity:1!important;visibility:visible!important;margin:0!important;position:static!important}'+
    each(' svg *')+'{stroke:'+OR+'!important}'+
    each(':active')+'{transform:scale(.97)!important;background:linear-gradient(135deg,#443819 0%,#24130a 55%,#1a1a1a 100%)!important}'+
    'html body'+Q+' #kz-open-add{margin-left:auto!important;margin-right:auto!important;padding-left:26px!important;padding-right:26px!important}';
  var st=document.createElement('style'); st.id='kzbtn2-css'; st.textContent=css; (document.head||document.documentElement).appendChild(st);
})();}catch(kzbtn2Err){setTimeout(function(){throw kzbtn2Err},0)}


/* ==== kzet-1204 ==== */ ;try{(function(){
  /* Dec 4 · the founder picked Edit task mockup 1: When and Repeat as flat segmented rows (Night folded away),
     "Exact time" becomes Reminder quick picks (None · 8 AM · 12 PM · 9 PM · Custom…), selected = white like Me's chips,
     gradient Save. Works on every page that opens the sheet (Plan and Today). */
  if (window.__kzet1204) return; window.__kzet1204 = 1;
  var Q = ''; Q += ':not(' + Array(231).join('#Q') + ')';   /* Dec 11 · same priority as 230 separate :not(#Q), checked in one step */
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
  /* Dec 4 · the founder picked journal ideas 1+2+3: one evening flow. K.openTonight() opens "How was today?" (five faces,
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
    '.kztn{position:fixed;left:0;right:0;bottom:0;z-index:91;background:#0B0B0C;box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 -12px 40px rgba(0,0,0,.6);border-radius:26px 26px 0 0;padding:10px 20px calc(22px + env(safe-area-inset-bottom));transform:translateY(100%);transition:transform .32s cubic-bezier(.2,.8,.2,1);font-family:' + F + ';color:#fff;max-height:92vh;overflow:auto}' +
    '.kztn.in{transform:none}' +
    '.kztn-grab{width:40px;height:5px;border-radius:3px;background:#3A3A3C;margin:0 auto 16px}' +
    '.kztn-top{display:flex;justify-content:space-between;align-items:center}.kztn-top span{font:700 12px/1 ' + F + ';letter-spacing:.1em;color:#EBC976}' +
    '.kztn-x{background:none;border:0;color:#8E8E93;font-size:22px;line-height:1;padding:4px}' +
    '.kztn h3{font:800 26px/1.2 ' + F + ';letter-spacing:-.4px;margin:10px 0 16px;color:#fff}' +
    '.kztn-faces{display:flex;justify-content:space-between;gap:6px;margin-bottom:18px}' +
    '.kztn-faces button{flex:1;max-width:62px;aspect-ratio:1;border-radius:50%;border:0;background:#1C1C1E;font-size:28px;line-height:1;display:flex;align-items:center;justify-content:center;transition:transform .2s cubic-bezier(.2,1.3,.4,1),background .2s,box-shadow .2s;-webkit-tap-highlight-color:transparent}' +
    '.kztn-faces button.on{background:rgba(235,192,85,.16);box-shadow:inset 0 0 0 2px #EBC055;transform:scale(1.08)}' +
    '.kztn-q{font:700 19px/1.35 ' + F + ';color:#EBC976;margin:4px 0 4px}.kztn-qs{font:500 13px/1.3 ' + F + ';color:#8E8E93;margin:0 0 6px}' +
    '.kztn textarea{width:100%;min-height:120px;box-sizing:border-box;background:transparent;border:0;border-top:1px solid rgba(255,255,255,.08);border-radius:0;color:#D4D4D8;caret-color:#EBC055;font:500 18px/1.55 ' + F + ';padding:14px 0 6px;resize:none;outline:none;-webkit-appearance:none}.kztn textarea::placeholder{color:#636366}' +
    '.kztn textarea:focus{border-top-color:rgba(235,192,85,.45)}' +
    '.kztn-save{display:block;width:100%;margin-top:14px;border-radius:16px;padding:15px;font:700 17px/1 ' + F + ';color:#EBC976;-webkit-text-fill-color:#EBC976;background:linear-gradient(135deg,rgba(235,192,85,.16),rgba(235,192,85,.05) 60%,#141414);border:1px solid rgba(235,192,85,.4);box-shadow:0 6px 22px rgba(235,192,85,.12)}' +
    '.kztn-save:disabled{opacity:.4;box-shadow:none}' +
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
      save.disabled = !mood && !ta.value.trim() && !s.mood && !s.text;   // Dec 10 · clearing a saved answer can be saved too
    }
    function close() {
      if (!open) return; open = null; el.classList.remove('in'); back.classList.remove('in');
      setTimeout(function () { el.remove(); back.remove(); }, 320); post({ type: 'pageScroll', on: true });
      try { document.dispatchEvent(new CustomEvent('kz:tonight')); } catch (e) {}
    }
    el.querySelector('.kztn-faces').addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; var v = +b.getAttribute('data-m'); mood = mood === v ? 0 : v; paint(); post({ type: 'tapFeel' }); /* Dec 10 · the founder: tap the picked face again to clear it */ });
    ta.addEventListener('input', paint);
    save.addEventListener('click', function () {
      var m = K.get('mood', {}) || {}, j = K.get('journal', {}) || {}, v = ta.value.trim();
      if (mood) m[dk] = mood; else delete m[dk]; K.set('mood', m);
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
  /* Dec 4 · the founder: note sheet and medal pop-up still had orange outlines and gold. Same rules as the rest of the app now:
     selected = white with black text, everything else flat grey, orange only for actions (Save, Add another time) and the
     bell once a reminder is set; the medal pop-up's gold becomes white/orange with the gradient button. */
  if (window.__kzntstyle) return; window.__kzntstyle = 1;
  var Q = ''; Q += ':not(' + Array(241).join('#Q') + ')';   /* Dec 11 · same priority as 240 separate :not(#Q), checked in one step */
  var N = 'html body .kznt-sheet' + Q, P = 'html body .kz-p3' + Q, OR = '#EBC055', F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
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
    P + ' .kz-p3-big{color:#fff!important;-webkit-text-fill-color:#fff!important;background:none!important;text-shadow:0 2px 24px rgba(235,192,85,.35)!important}',
    P + ' .kz-p3-k{color:' + OR + '!important;-webkit-text-fill-color:' + OR + '!important}',
    P + ' .kz-p3-art{filter:saturate(0) brightness(.85)!important}',
    P + ' .kz-p3-art .kz-p3-big{filter:none!important}',
    P + ' .kz-p3-share{color:#8E8E93!important}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzntstyle-1204'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();}catch(kzntErr){setTimeout(function(){throw kzntErr},0)}

/* ==== kzntitle-1206 ==== */ ;try{(function(){
  // Dec 6 · the founder: "make it so you can add a title to your notes". A Title field sits above the note text in the note
  // sheet (every screen's copy of it). Saved as note.title; Journal → Notes and the list on Me show it in bold.
  var K;   // KZ doesn't exist yet when this shared file runs: start once it does
  function boot(){ K=window.KZ; if(!K){ if(document.readyState!=='complete') return setTimeout(boot,30); return; } if(K.__kzntitle) return; K.__kzntitle=1; init(); }
  function init(){
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';';});};
  var curId=null;
  function notes(){ var a=K.get('notes',[]); return Array.isArray(a)?a:[]; }
  function setTitle(id){
    var inp=document.querySelector('.kznt-back .kznt-title'); if(!id||!inp) return;
    var t=inp.value.trim().slice(0,120), l=notes(), n=l.filter(function(x){return x&&x.id===id;})[0]; if(!n) return;
    if((n.title||'')===t) return; if(t) n.title=t; else delete n.title;
    K.set('notes',l); document.dispatchEvent(new CustomEvent('kz:notes'));
  }
  function addField(){
    var body=document.querySelector('.kznt-back .kznt-body'); if(!body||body.querySelector('.kznt-title')) return;
    var ta=body.querySelector('.kznt-txt'); if(!ta) return;
    var n=curId?notes().filter(function(x){return x&&x.id===curId;})[0]:null;
    var inp=document.createElement('input'); inp.type='text'; inp.className='kznt-title'; inp.maxLength=120; inp.placeholder='Title'; inp.setAttribute('aria-label','Title');
    inp.value=n&&n.title?n.title:'';
    inp.addEventListener('input',function(){ var sv=document.querySelector('.kznt-back [data-nt="save"]'); if(sv&&curId&&ta.value.trim()) sv.disabled=false; });
    inp.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); try{ ta.focus(); }catch(er){} } });
    body.insertBefore(inp,ta);
    if(!curId){ try{ inp.focus({preventScroll:true}); }catch(e){} }
  }
  function wrap(){
    if(K.openNote&&!K.openNote.__kztitle){ var o=K.openNote; K.openNote=function(id){ curId=id||null; var r=o.apply(this,arguments); try{ addField(); }catch(e){} return r; }; K.openNote.__kztitle=1; }
    if(K.addNote&&!K.addNote.__kztitle){ var a=K.addNote; K.addNote=function(){ var n=a.apply(this,arguments); try{ if(n&&n.id) setTitle(n.id); }catch(e){} return n; }; K.addNote.__kztitle=1; }
    if(K.updateNote&&!K.updateNote.__kztitle){ var u=K.updateNote; K.updateNote=function(id){ var r=u.apply(this,arguments); try{ setTitle(id); }catch(e){} return r; }; K.updateNote.__kztitle=1; }
  }
  function paint(){
    var map={}; notes().forEach(function(n){ if(n&&n.id) map[n.id]=n.title||''; });
    [].forEach.call(document.querySelectorAll('.kznt-card[data-nt-id]'),function(c){
      var t=c.closest('#kz-nlist')?'':(map[c.getAttribute('data-nt-id')]||''), b=c.querySelector(':scope > .kznt-ttl');   // Journal's list shows the title itself (kznx row)
      if(!t){ if(b) b.remove(); return; }
      if(!b){ b=document.createElement('b'); b.className='kznt-ttl'; var m=c.querySelector('.kznt-meta'); if(m&&m.nextSibling) c.insertBefore(b,m.nextSibling); else c.appendChild(b); }
      if(b.textContent!==t) b.textContent=t;
    });
  }
  var Q=''; for(var i=0;i<330;i++) Q+=':not(#Q)';
  var F='var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var css='html body'+Q+' .kznt-back .kznt-title,html body'+Q+' .kznt-back .kznt-title:focus{display:block!important;width:100%!important;box-sizing:border-box!important;background:transparent!important;border:0!important;outline:0!important;box-shadow:none!important;padding:4px 2px 8px!important;margin:0 0 4px!important;font:700 22px/1.25 '+F+'!important;color:#fff!important;-webkit-appearance:none!important;border-radius:0!important;height:auto!important}'+
    'html body'+Q+' .kznt-back .kznt-title::placeholder{color:#636366}'+
    'html body'+Q+' .kznt-card .kznt-ttl{display:block;margin:6px 0 2px;font:700 16px/1.3 '+F+';color:#fff}';
  var st=document.createElement('style'); st.id='kzntitle-1206'; st.textContent=css; (document.head||document.documentElement).appendChild(st);
  wrap(); paint(); document.addEventListener('DOMContentLoaded',function(){ wrap(); paint(); }); window.addEventListener('load',wrap);
  var q=0; new MutationObserver(function(ms){ for(var i=0;i<ms.length;i++){ var t=ms[i].target; if(t.closest&&t.closest('.kznt-ttl,.kznt-back')) continue; if(!q) q=requestAnimationFrame(function(){ q=0; wrap(); paint(); }); return; } }).observe(document.documentElement,{childList:true,subtree:true});
  document.addEventListener('kz:notes',function(){ requestAnimationFrame(paint); });
  }
  boot();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzntunlock-1206 ==== */ ;try{(function(){
  // Dec 6 (later) · the founder took the note lock back out ("what if their password gets lost"). Any note locked in the
  // meantime is unlocked and the saved passcode is cleared, so nothing stays hidden.
  function run(){ var K=window.KZ; if(!K){ if(document.readyState!=='complete') return setTimeout(run,30); return; }
    try{ if(K.get('notepin',null)) K.set('notepin',null);
      var l=K.get('notes',[]), ch=false; if(Array.isArray(l)) l.forEach(function(n){ if(n&&n.locked){ delete n.locked; ch=true; } });
      if(ch){ K.set('notes',l); document.dispatchEvent(new CustomEvent('kz:notes')); } }catch(e){} }
  run();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzdegold-1206 ==== */ ;try{(function(){
  // Dec 6 · the founder: "fix that yellow to fit the theme" (View goal in the goal menu, Save in Your name) and "all other old looks".
  // The old gold lived in dozens of older files. Any button still painted gold is repainted with the app's orange gradient,
  // gold focus glows go neutral. Area colours (a yellow area dot) are data, not buttons, and are left alone.
  if(window.__kzdegold) return; window.__kzdegold=1;
  var Q=''; for(var i=0;i<330;i++) Q+=':not(#Q)';
  var Q2=''; for(var j=0;j<460;j++) Q2+=':not(#Q)';   // some old dot colours sit at 400 ids
  var B2='html body'+Q2, B='html body'+Q, G='linear-gradient(135deg,#EBC35F,#EBBC46)';
  var css=B+' .kz-dg:not(.kze-ock){background:'+G+'!important;background-color:#EBBE4F!important;color:#fff!important;border-color:transparent!important;box-shadow:none!important;text-shadow:none!important}'+
    B+' .kz-dg *{color:#fff!important}'+B+' .kz-dg svg{stroke:#fff!important}'+
    B+' :is(input,textarea):focus{box-shadow:none!important}'+
    // the old green done-dots and red missed-dots (My goals rows, goal calendars): done = white like the 14-day strip, a missed day / slip = an orange ring (needs attention)
    // Dec 6 · the founder: "Edit areas" looked like one more area. Now a dashed, grey action with a pencil
    B2+' .kz-chips49 > .kzar-edit{display:inline-flex!important;align-items:center!important;gap:6px!important;background:transparent!important;border:1.5px dashed #48484A!important;box-shadow:none!important;color:#8E8E93!important;font-weight:600!important}'+
    B2+' .kz-chips49 > .kzar-edit svg{width:15px!important;height:15px!important;stroke:#8E8E93!important;flex:none!important}'+
    B2+' .kz-chips49 > .kzar-edit span{color:#8E8E93!important}'+
    // Dec 6 · the founder: the Kaizen 66 block at the bottom of a goal page looked unfinished (underlined button in a tall box)
    B2+' section.kz66-gp{background:#111!important;border:0!important;border-radius:18px!important;padding:16px!important;margin:6px 0 0!important;box-shadow:none!important}'+
    B2+' section.kz66-gp h3{font:700 12px/1 var(--kz-sans,-apple-system,system-ui,sans-serif)!important;letter-spacing:.12em!important;text-transform:uppercase!important;color:#EBC055!important;margin:0 0 10px!important}'+
    B2+' section.kz66-gp .kz66-st{display:flex!important;flex-direction:column!important;gap:4px!important;margin:0!important}'+
    B2+' section.kz66-gp .kz66-st b{font:700 20px/1.2 var(--kz-sans,-apple-system,system-ui,sans-serif)!important;color:#fff!important}'+
    B2+' section.kz66-gp .kz66-st span{font:500 14px/1.35 var(--kz-sans,-apple-system,system-ui,sans-serif)!important;color:#8E8E93!important}'+
    B2+' section.kz66-gp .kz66-quit{display:inline-flex!important;align-items:center!important;justify-content:center!important;height:38px!important;min-height:0!important;padding:0 16px!important;margin:14px 0 0!important;border-radius:19px!important;border:0!important;background:#1C1C1E!important;box-shadow:none!important;color:#FF453A!important;font:600 14px/1 var(--kz-sans,-apple-system,system-ui,sans-serif)!important;text-decoration:none!important;width:auto!important}'+
    // shields are gone (Dec 6): hide their icons and explainers wherever older files still draw them
    B2+' :is(.kz66-sh,[data-kz-shields],[data-p="shields"],.kzo-how){display:none!important}'+
    B2+' .kz-gdots i.on{background:#fff!important;border-color:#fff!important}'+
    B2+' .kz-g1dot.full i{background:#fff!important;box-shadow:none!important}'+B2+' .kz-g1dot.full{background:transparent!important;box-shadow:none!important}'+
    B2+' .kz-g1dot.setback i{background:transparent!important;box-shadow:inset 0 0 0 2px rgba(235,192,85,.75)!important;border-color:transparent!important}';
  var st=document.createElement('style'); st.id='kzdegold-1206'; st.textContent=css; (document.head||document.documentElement).appendChild(st);
  function hsl(r,g,b){r/=255;g/=255;b/=255;var mx=Math.max(r,g,b),mn=Math.min(r,g,b),h=0,s=0,l=(mx+mn)/2;if(mx!==mn){var d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;}return [h,s,l];}
  function gold(str){ var m,re=/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/g; while((m=re.exec(str))){ if(m[4]!==undefined&&+m[4]<.35) continue; var x=hsl(+m[1],+m[2],+m[3]); if(x[0]>=38&&x[0]<=58&&x[1]>.45&&x[2]>.35&&x[2]<.8) return true; } return false; }
  var last=0, t=0;
  function scan(){
    t=0; last=Date.now();
    // specificity tops out (very long selectors tie), so these rules also need to come last: keep the style at the end
    var hd=document.head||document.documentElement; if(st.parentNode!==hd||hd.lastElementChild!==st) hd.appendChild(st);
    // Dec 11 · same result, done in three passes (measure all, clear all, read all, then mark): it used to clear and re-read
    // one button at a time, which made the phone restyle the page twice per gold button.
    var els=document.querySelectorAll('button,a,[role=button],.kz-btn'), vis=[];
    for(var i=0;i<els.length;i++){ var r=els[i].getBoundingClientRect(); if(r.width>=20&&r.height>=20) vis.push(els[i]); }
    for(var i2=0;i2<vis.length;i2++) if(vis[i2].classList.contains('kz-dg')) vis[i2].classList.remove('kz-dg');   // re-check (a chip can stop being gold when it's deselected); no paint happens in between
    var mark=[];
    for(var i3=0;i3<vis.length;i3++){ var cs=getComputedStyle(vis[i3]); if(gold(cs.backgroundColor)||gold(cs.backgroundImage)) mark.push(vis[i3]); }
    for(var i4=0;i4<mark.length;i4++) mark[i4].classList.add('kz-dg');
  }
  function soon(){ if(t) return; t=setTimeout(scan, Math.max(0,250-(Date.now()-last))); }
  var norm=function(c){ return String(c||'').replace(/\bkz-dg\b/g,'').replace(/\s+/g,' ').trim(); };
  new MutationObserver(function(ms){ for(var i=0;i<ms.length;i++){ var m=ms[i];
      if(m.type==='attributes'&&m.attributeName==='class'&&norm(m.oldValue)===norm(m.target.getAttribute('class'))) continue;   // our own re-check
      if(m.target===document.documentElement||(m.target.classList&&m.target.classList.contains('kztb'))) continue;   // Dec 16 · scrolling flips the top bar fade (html.kztb-on, .kztb.on); no button changes colour from that
      soon(); return; } }).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeOldValue:true,attributeFilter:['class','aria-pressed','aria-selected']});
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',scan); else scan();
})();}catch(e){setTimeout(function(){throw e},0)}


/* ==== kznoshield-1206 ==== */ ;try{(function(){
  // Dec 6 · the founder: "take away the shield function". Earning is switched off in every copy of the Kaizen 66 code; this
  // removes the shield wording that older files still write (in many places), as it appears and before it's painted.
  if(window.__kznoshield) return; window.__kznoshield=1;
  var R=[
    [/ · earns a shield/g,''],
    [/\b(\d+|no) (streak )?shields?( ready| left| used)? · /gi,''],
    [/ · (\d+|no) (streak )?shields?( ready| left| used)?/gi,''],
    [/\bshield in (\d+ days?)/g,'checkpoint in $1'],
    [/Day 66 ([A-Z][a-z]{2} \d{1,2}) without a miss/g,'Day 66 on $1'],
    [/ each earn a shield\./g,'.']
  ];
  function fix(t){ var s=t; R.forEach(function(r){ s=s.replace(r[0],r[1]); });
    if(/shield/i.test(s)){ s=s.split(/(?<=[.!?])\s+/).filter(function(x){ return !/shield/i.test(x); }).join(' '); }
    return s; }
  function skip(n){ var p=n.parentNode; return !p||/^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(p.nodeName)||(p.closest&&p.closest('.kze,.kze-mom,.kzsu,[contenteditable],.kznt-p,.kzfd-tx,.kz-jtext')); }
  function walk(root){
    if(!root) return; if(root.nodeType===3){ one(root); return; }
    if(root.nodeType!==1) return; if(!/shield/i.test(root.textContent||'')) return;
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null), n; while((n=w.nextNode())) one(n);
  }
  function one(n){ var t=n.nodeValue; if(!t||!/shield/i.test(t)||skip(n)) return; var v=fix(t); if(v!==t) n.nodeValue=v; }
  function attrs(root){ if(root.nodeType!==1) return; [root].concat([].slice.call(root.querySelectorAll('[aria-label*="hield"]'))).forEach(function(e){ var a=e.getAttribute&&e.getAttribute('aria-label'); if(a&&/shield/i.test(a)) e.setAttribute('aria-label',fix(a)); }); }
  new MutationObserver(function(ms){ ms.forEach(function(m){ if(m.type==='characterData') one(m.target); else [].forEach.call(m.addedNodes,function(x){ walk(x); if(x.nodeType===1) attrs(x); }); }); })
    .observe(document.documentElement,{childList:true,subtree:true,characterData:true});
  function all(){ if(document.body){ walk(document.body); attrs(document.body); } }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',all); else all();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kznomtn-1206 ==== */ ;try{(function(){
  // Dec 6 · the founder: "the mountain isn't the point of the app anymore ... get rid of all the tree and mountain remnants".
  // Older files still draw mountain pictures and write tree / mountain / climbing words (screens, onboarding, VoiceOver
  // labels). Pictures are hidden; the words are rewritten as they appear, before they're painted. What you type
  // (notes, goal names, journal) is never touched.
  if(window.__kznomtn) return; window.__kznomtn=1;
  var Q=''; for(var i=0;i<460;i++) Q+=':not(#Q)';
  var B='html body'+Q;
  var css=B+' :is(img.kzob-hero,.kz-w-fstage,.kzg-hero,.kzgp-art,img[src*="/art/mtn/"],img[src*="/art/trees/"],img[src*="#oldart/"],img[src*="/art/animals"]){display:none!important}'+
    B+' .kzob-tri{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);width:150px;height:130px;pointer-events:none;opacity:.9}'+
    B+' .kzob-tri path{fill:none;stroke:#fff;stroke-width:5;stroke-linejoin:round;stroke-linecap:round;stroke-dasharray:420;stroke-dashoffset:420;animation:kzobTri .9s ease-in-out .15s forwards}'+
    '@keyframes kzobTri{to{stroke-dashoffset:0}}'+
    B+' svg.kz-mark path:not([fill]){stroke:#fff!important}'+
    B+' .kz-welcome :is(.kz-chip,.kz-wl-pchip):is([aria-pressed="true"],.on){background:#fff!important;color:#000!important;-webkit-text-fill-color:#000!important;border-color:#fff!important;box-shadow:none!important}'+   // selected = white, like the rest of the app
   // the onboarding logo was still the old gold

    // onboarding's main buttons use the app's gradient like every other primary button
    B+' .kz-welcome .kz-btn{background:linear-gradient(135deg,#EBC35F,#EBBC46)!important;color:#fff!important;border:0!important;box-shadow:none!important}'+B+' .kz-welcome .kz-btn *{color:#fff!important}'+B+' .kz-welcome .kz-btn:disabled{background:#2C2C2E!important;color:#636366!important}';
  var st=document.createElement('style'); st.id='kznomtn-1206'; st.textContent=css; (document.head||document.documentElement).appendChild(st);
  var TXT=[
    // whole sentences first, written by hand so they read naturally (Dec 6, second pass)
    [/One check-off keeps the climb going\./g,'One check-off keeps it going.'],
    [/You’re climbing well\./g,'You’re doing well.'],
    [/You’re climbing in all /g,'You’re moving in all '],[/You’re climbing in /g,'You’re moving in '],
    [/Your mountains keep every foot you’ve climbed\./g,'Every check-off you’ve made still counts.'],
    [/which is why you never slide back down\. Your climb just waits for you\./g,'which is why nothing ever resets. It just waits for you.'],
    [/One year\. Your tree is ancient now\./g,'One year. That’s a habit for life.'],
    [/After day 66 you can keep climbing\. A missed day costs nothing; you never slide back\./g,'After day 66 you can keep going. A missed day costs nothing; nothing resets.'],
    [/Check it off and you climb your first 131 ft\./g,'Check it off for your first day.'],
    [/Each check-off climbs 131 ft\. Day 66 is the top\./g,'Each check-off is one day. Day 66 makes it a habit.'],
    [/Every check-off climbs your mountain\./g,'Every check-off counts.'],
    [/Every goal is its own mountain\. Each check-off climbs 131 ft\. Day 66 is the top, and the habit is yours\./g,'Each check-off is one day. Reach day 66 and the habit is yours.'],
    [/^Every goal is a mountain\.$/,'One small step a day.'],[/^Check it off and you climb 131 ft\. Day 66 is the top\.$/,'Check it off every day. Day 66 makes it a habit.'],
    [/^Days you climbed$/,'Days you showed up'],[/^Feet climbed$/,'Check-offs'],
    [/^Choose: keep climbing or stop here$/,'Choose: keep going or stop here'],
    [/^Stop here · keep the habit, no more climbing$/,'Stop here · keep the habit'],
    [/^No climb running$/,'No Kaizen 66 running'],
    [/It becomes your mountain for 66 days\./g,'You do it every day for 66 days.'],
    [/^CLIMBING NOW$/,'IN PROGRESS'],[/^Climbing now\. Hold one to move it\.$/,'In progress. Hold one to move it.'],
    [/^Everything’s done\. Nice climb\.$/,'Everything’s done. Nice work.'],
    [/^Other climbs$/,'Other goals'],
    [/ of 66 on my climb: /g,' of 66 on my Kaizen 66: '],[/ Start your own climb:/g,' Start your own:'],
    [/^The climb$/,'Progress'],[/^Your other mountains$/,'Your other goals'],[/^The mountain for /,''],
    [/^Your mountains: /,'Your goals: '],[/\bon mountain (\d+)/g,'on goal $1'],
    [/\bThe top in (\d+ days?)/g,'Day 66 in $1'],
    // Dec 6 audit
    [/^Another goal has the Kaizen 66 run right now\. One at a time\.$/,'Your focus habit is on another habit. Switching ends that run and starts this one at day 1.'],
    [/\bYour tree, /g,''],/* Dec 21: the focus habit has a tree again, so "your tree" stays */[/^Next tree, unlocks at [\d,]+ XP$/,''],
    [/: [A-Z][a-z]+ (Tree|Birch|Oak|Pine|Maple|Willow|Cherry|Cedar), /g,': '],[/, Tap to grow$/,''],[/\bat the base\b/g,'getting started'],
    [/Every goal is a mountain\. Every day you show up, you climb\./g,'Pick what matters and do one small step for it every day.'],
    [/^Start climbing$/,'Get started'],
    [/^Which area does it grow\?$/,'Which area is it for?'],
    [/You climb again tomorrow\./g,'Back at it tomorrow.'],
    [/ is your first mountain\./g,' is your first goal.'],
    [/take your first step up\./g,'take your first step.'],
    [/Tag it with a branch to find it later\./g,'Tag it with an area to find it later.'],
    [/ still counts on your skill tree\./g,' still counts.'],
    [/every branch with goals/g,'every area with goals'],
    [/^Your growth$/,'Your progress'],
    [/\b(\d[\d,]*) (feet|ft) climbed\b/g,'$1 check-offs'],
    [/,? *(of )?[\d,]+ feet( \d+ in)?( tall)?/g,''],[/, \d+% water/g,''],
    [/ · [\d,]+ ft\b/g,''],
    [/\b[\d,]+ ft\b/g,''],
    [/\bdays climbed\b/g,'days done'],[/\bday climbed\b/g,'day done'],
    [/^Climbing$/,'In progress'],
    [/^At the top$/,'Done'],[/^At the base$/,'Getting started'],
    [/\bthe top in (\d+ days?)/g,'day 66 in $1'],[/\bto the top\b/gi,'to day 66'],
    [/\bmade it to the top\b/g,'finished'],
    [/^(\d+) DAYS TO THE TOP$/,'$1 DAYS TO GO'],
    [/\bYour mountains\b/g,'Your goals'],[/\byour mountains\b/g,'your goals'],
    [/\bYour mountain\b/g,'Your goal'],[/\byour mountain\b/g,'your goal'],
    [/\bmountains\b/g,'goals'],[/\bmountain\b/g,'goal'],[/\bMountains\b/g,'Goals'],[/\bMountain\b/g,'Goal'],
    [/\bclimb again\b/g,'go again'],[/\bthe climb\b/gi,'the run'],[/\bclimbing\b/g,'going'],[/\bclimbed\b/g,'done'],[/\bclimb\b/g,'run'],
    [/\bbranches\b/g,'areas'],[/\bbranch\b/g,'area'],[/\bBranches\b/g,'Areas'],[/\bBranch\b/g,'Area'],
    [/\bFog over the goals\b/g,'']
  ];
  var TEST=/mountain|climb|tree|branch|\bft\b|feet|the top|the base|growth|grow\?/i;
  function fix(s){ var o=s; TXT.forEach(function(r){ o=o.replace(r[0],r[1]); }); return o; }
  function mine(p){ return !p||/^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION)$/.test(p.nodeName)||(p.closest&&p.closest('.kze,.kze-mom,.kzsu,[contenteditable],.kznt-p,.kznx-t,.kznx-s,.kzfd-tx,.kzfd-ti,.kz-jtext,.kz-gname,.kz-g1name,.kzt-name,.kzpu-row b,.kz-jbody')); }
  function one(n){ var t=n.nodeValue; if(!t||!TEST.test(t)||mine(n.parentNode)) return; var v=fix(t); if(v!==t) n.nodeValue=v; }
  function attr(e){ ['aria-label','alt','title'].forEach(function(a){ var v=e.getAttribute&&e.getAttribute(a); if(v&&TEST.test(v)){ var w=fix(v); if(w!==v) e.setAttribute(a,w); } }); }
  function walk(root){
    if(!root) return; if(root.nodeType===3){ one(root); return; } if(root.nodeType!==1) return;
    attr(root); [].forEach.call(root.querySelectorAll('[aria-label],[alt],[title]'),attr);
    if(!TEST.test(root.textContent||'')) return;
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null), n; while((n=w.nextNode())) one(n);
  }
  function k66btn(){ [].forEach.call(document.querySelectorAll('.kz66-gp .kzsw-make'),function(b){ if(b.textContent!=='Switch Focus Habit to this') b.textContent='Switch Focus Habit to this'; }); }
  function tri(){
    return;   // the big triangle sat behind every step; the intro's own small logo is enough
    var h=document.querySelector('img.kzob-hero'); if(!h) return; var p=h.parentNode; if(!p||p.querySelector('.kzob-tri')) return;
    var s=document.createElementNS('http://www.w3.org/2000/svg','svg'); s.setAttribute('class','kzob-tri'); s.setAttribute('viewBox','0 0 150 130'); s.setAttribute('aria-hidden','true');
    s.innerHTML='<path d="M8 122 L75 8 L142 122 Z"/>'; p.insertBefore(s,h);
  }
  new MutationObserver(function(ms){ ms.forEach(function(m){ if(m.type==='characterData') one(m.target); else if(m.type==='attributes') attr(m.target); else [].forEach.call(m.addedNodes,walk); }); tri(); k66btn(); })
    .observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-label','alt','title']});
  function all(){ if(document.body) walk(document.body); tri(); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',all); else all();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzqcblack-1207.js ==== */
;try{(function(){
/* Dec 7 · quote of the day card: black, not gold. Back of the card = black with the white/grey faceted mark (like the app icon),
   grey border; front label grey. Loaded on every page so the card looks the same wherever it opens. */
  if (window.__kzqcblack) return; window.__kzqcblack = 1;
  var Q=''; for (var i=0;i<400;i++) Q+=':not(#Q)'; var M='html body'+Q;
  var css=M+' .kz-qc-back{background:radial-gradient(circle at 50% 38%,#1C1C1E,#000 72%)!important;border-color:#3A3A3C!important;box-shadow:none!important}'+
    M+' .kz-qc-back b{color:#fff!important}'+
    M+' .kz-qc-back stop:nth-child(1){stop-color:#FFFFFF!important}'+M+' .kz-qc-back stop:nth-child(2){stop-color:#D1D1D6!important}'+
    M+' .kz-qc-back stop:nth-child(3){stop-color:#8E8E93!important}'+M+' .kz-qc-back stop:nth-child(4){stop-color:#F2F2F7!important}'+
    M+' .kz-qc-back stop:nth-child(5){stop-color:#C7C7CC!important}'+
    M+' .kz-qc-back svg{filter:none!important}'+M+' .kz-qc-back svg path{stroke:#F2F2F7!important}'+
    M+' .kz-qc-front{border-color:#3A3A3C!important}'+
    M+' .kz-qc-l{color:#8E8E93!important}';
  var st=document.createElement('style'); st.id='kzqcblack-css'; st.textContent=css; (document.head||document.documentElement).appendChild(st);
})();}catch(kzqcbErr){setTimeout(function(){throw kzqcbErr},0)}


/* ==== kzpolish-1207 ==== */ ;try{(function(){
  // Dec 7 final check on the phone (the founder): no text highlighting when you press and drag, the + keeps each tab's own look (orange on Today/Plan, gray on Me), long habit names end in "…" on Progress instead of running into the week boxes, done habits get the same
  // line-through as done to-dos.
  if (window.__kzpolish1207) return; window.__kzpolish1207 = 1;
  var Q = ''; Q += ':not(' + Array(121).join('#Q') + ')';   /* Dec 11 · same priority as 120 separate :not(#Q), checked in one step */
  var css = [
    'html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}',
    'input,textarea,select,[contenteditable],[contenteditable] *{-webkit-user-select:text!important;user-select:text!important;-webkit-touch-callout:default!important}',
    'html body' + Q + ' .kzpu-row{gap:12px!important}',
    'html body' + Q + ' .kzpu-row > b{flex:1 1 auto!important;min-width:0!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important}',
    'html body' + Q + ' .kzpu-row > b{display:block!important;line-height:1.3!important}',
    'html body' + Q + ' .kzpu-row > b > .kzpa-dot{display:inline-block!important;vertical-align:middle!important;margin:-2px 10px 0 0!important}',
    'html body' + Q + ' .kzpu-row > .kzpu-dots,html body' + Q + ' .kzpu-row > em{flex:0 0 auto!important}',
    'html body' + Q + ' #kzt2 .kzt-done li.is-done .kzt-tx b{text-decoration:line-through!important;text-decoration-color:rgba(142,142,147,.8)!important}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzpolish-1207'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();}catch(kzpolErr){setTimeout(function(){throw kzpolErr},0)}


/* ==== kzlt-1207 ==== */ ;try{(function(){
  // Dec 7 · the founder: every detail page uses the same header as My goals, Journal and Settings: back arrow, a big
  // title under it, and only the timer on the right (the quote and + stay on Today, Plan and Me). Progress, Achievements
  // and Balance get that big title here; the small one in the bar fades in once you scroll, like iOS.
  if (window.__kzlt1207) return; window.__kzlt1207 = 1;
  var path = location.pathname; if (path !== '/pages/profile' && path !== '/pages/calendar') return;
  var de = document.documentElement, Q = ''; Q += ':not(' + Array(61).join('#Q') + ')';   /* Dec 11 · same priority as 60 separate :not(#Q), checked in one step */
  var css = [
    'html.kzlt-on body' + Q + ' .kzlt-title{display:flex!important;flex-direction:column!important;margin:2px 20px 12px!important;padding:0!important;visibility:visible!important;opacity:1!important;height:auto!important}',
    'html.kzlt-on body' + Q + ' .kzlt-title b{font:700 34px/1.05 var(--kz-sans,-apple-system,system-ui,sans-serif);letter-spacing:-.02em;color:#fff}',
    'html.kzlt-on body' + Q + ' header#kz-header .kz-htitle{opacity:0!important;transition:opacity .18s ease!important}',
    'html.kzlt-on.kz-scrolled body' + Q + Q + ' header#kz-header .kz-htitle{opacity:1!important}',
    'html.kzlt-on body' + Q + ' header#kz-header .kz-hright .kzdy-q,html.kzlt-on body' + Q + ' header#kz-header .kz-hright .kz-hadd{display:none!important}',
    'html.kzlt-on body' + Q + ' #kz-main .kzp-title{display:none!important}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzlt-1207'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function paint() {
    var main = document.getElementById('kz-main'), hb = document.querySelector('#kz-header .kz-htitle b'); if (!main || !hb) return;
    var t = (hb.textContent || '').trim(); if (!t) return;
    // outside #kz-main: the Progress page hides every direct child of main it didn't build
    var box = document.querySelector('.kzlt-title');
    if (!box) { box = document.createElement('div'); box.className = 'kzlt-title'; box.setAttribute('aria-hidden', 'true'); box.innerHTML = '<b></b>'; }
    if (main.previousElementSibling !== box) main.parentNode.insertBefore(box, main);
    if (box.firstChild.textContent !== t) box.firstChild.textContent = t;
    de.classList.add('kzlt-on');
  }
  var q = 0;
  function boot() { paint(); new MutationObserver(function () { if (q) return; q = 1; requestAnimationFrame(function () { q = 0; paint(); }); }).observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();}catch(kzltErr){setTimeout(function(){throw kzltErr},0)}


/* ==== kzsheetfill-1208 ==== */ ;try{(function(){
  // Dec 8 · the founder: with the keyboard up, black showed in the keyboard's rounded top corners under the note
  // sheet. The sheet's own gray now carries on down behind the keyboard, so the corners match.
  if (window.__kzsheetfill) return; window.__kzsheetfill = 1;
  var Q = ''; Q += ':not(' + Array(61).join('#Q') + ')';   /* Dec 11 · same priority as 60 separate :not(#Q), checked in one step */
  var st = document.createElement('style'); st.id = 'kzsheetfill-1208';
  st.textContent = 'html body' + Q + ' .kznt-sheet{position:relative!important}' +
    'html body' + Q + ' .kznt-sheet::after{content:""!important;position:absolute!important;left:0!important;right:0!important;top:calc(100% - 1px)!important;height:480px!important;background:inherit!important;background-color:rgb(18,18,20)!important;pointer-events:none!important;display:block!important}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(kzsfErr){setTimeout(function(){throw kzsfErr},0)}


/* ==== kz66wide-1208 ==== */ ;try{(function(){
  // Dec 8 · the founder: the Kaizen 66 card at the bottom of a goal page sat narrow in the middle. It now runs the full
  // width like the cards above it (left aligned, same margins).
  if (window.__kz66wide) return; window.__kz66wide = 1;
  var Q = ''; Q += ':not(' + Array(201).join('#Q') + ')';   /* Dec 11 · same priority as 200 separate :not(#Q), checked in one step */
  var st = document.createElement('style'); st.id = 'kz66wide-1208';
  st.textContent = 'html body' + Q + ' section.kz66-gp{width:100%!important;max-width:none!important;align-self:stretch!important;box-sizing:border-box!important;margin-left:0!important;margin-right:0!important;text-align:left!important}' +
    'html body' + Q + ' section.kz66-gp .kz66-quit{align-self:flex-start!important}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(kz66wErr){setTimeout(function(){throw kz66wErr},0)}


/* ==== kzforge-1208 ==== */ ;try{(function(){
  /* Dec 8 · the founder picked the "forge" unlock: no card. A ring of light draws itself, the medal flashes in with a flip,
     rays turn behind it, sparks fly, then "+ Gold medal" and the text come in. Medals ramp up by tier (bronze → Kaizen). */
  if (window.__kzforge) return; window.__kzforge = 1;
  // Tiered medal SVG generator. Each tier ramps up: more rings, more spikes, more glow.
// Dec 13 · the founder: "add more variants so there aren't more than 3 achievements in a row with the same rarity", and make them
// look better. 20 tiers now, each holding at most 3 milestones. Shapes change as you climb: round coins, scalloped,
// cut gems (hex), star bursts, then flame crowns. Every medal has a bevelled rim, an engraved sunburst face and a gloss.
var TIERS = {
  wood:      { a:'#E3CD97', b:'#A88C52', c:'#4D3E1E', rim:'#5E4C26', glow:'rgba(0,0,0,0)', name:'Wood', shape:'round', spikes:0, rings:1, grain:true, ink:'#3A2F14' },
  stone:     { a:'#E2E0DA', b:'#8F8C86', c:'#46443F', rim:'#55524C', glow:'rgba(0,0,0,0)', name:'Stone', shape:'round', spikes:0, rings:1, speck:true, ink:'#2C2B28' },
  bronze:    { a:'#F2C79A', b:'#B0703A', c:'#5A3318', rim:'#7A4822', glow:'rgba(205,127,50,.18)', name:'Bronze', shape:'round', spikes:0, rings:2, ink:'#4A2810' },
  silver:    { a:'#FFFFFF', b:'#B4BCC8', c:'#5B6370', rim:'#717A88', glow:'rgba(200,215,235,.28)', name:'Silver', shape:'round', spikes:0, rings:2, ink:'#3E4652' },
  gold:      { a:'#FFF3B0', b:'#F5B82E', c:'#8E6A15', rim:'#A9862E', glow:'rgba(255,190,60,.45)', name:'Gold', shape:'scallop', spikes:14, rings:2, ink:'#6B4E0C' },
  emerald:   { a:'#C9FFE2', b:'#2FC57A', c:'#0B5A33', rim:'#16804A', glow:'rgba(47,197,122,.45)', name:'Emerald', shape:'scallop', spikes:16, rings:2, gem:'#9BFFD0', ink:'#063A20' },
  platinum:  { a:'#F2FBFF', b:'#9FD6E8', c:'#3D6E86', rim:'#4F8CA8', glow:'rgba(140,220,255,.5)', name:'Platinum', shape:'scallop', spikes:18, rings:3, gem:'#7DF3FF', ink:'#20465A' },
  diamond:   { a:'#FFFFFF', b:'#BFE9FF', c:'#4C8FC4', rim:'#6FB0E0', glow:'rgba(170,225,255,.7)', name:'Diamond', shape:'hex', spikes:0, rings:2, gem:'#FFFFFF', facets:true, ink:'#1D4E78' },
  sapphire:  { a:'#BFD4FF', b:'#3D6BFF', c:'#122C8A', rim:'#2446C4', glow:'rgba(70,110,255,.6)', name:'Sapphire', shape:'hex', spikes:0, rings:2, gem:'#D6E4FF', facets:true, ink:'#EAF0FF' },
  ruby:      { a:'#FFC2CC', b:'#E8264A', c:'#6E0A1E', rim:'#A8142F', glow:'rgba(232,38,74,.6)', name:'Ruby', shape:'hex', spikes:0, rings:2, gem:'#FFD6DD', facets:true, ink:'#FFF0F2' },
  amethyst:  { a:'#F0D6FF', b:'#A452F0', c:'#46157A', rim:'#6C2BB0', glow:'rgba(164,82,240,.6)', name:'Amethyst', shape:'hex', spikes:0, rings:3, gem:'#F5E6FF', facets:true, ink:'#FAF2FF' },
  obsidian:  { a:'#8A86A8', b:'#23202E', c:'#07060B', rim:'#3A2F5C', glow:'rgba(130,90,255,.7)', name:'Obsidian', shape:'star', spikes:20, rings:3, gem:'#FF3B6B', ink:'#EDE8FF' },
  jade:      { a:'#E2FFE9', b:'#5FBF8A', c:'#1E5A3C', rim:'#2E7A54', glow:'rgba(95,191,138,.6)', name:'Jade', shape:'star', spikes:22, rings:3, gem:'#FFFFFF', ink:'#0F3524' },
  aurora:    { a:'#B6FFF1', b:'#36C8C2', c:'#5B2BA6', rim:'#3A6FB0', glow:'rgba(80,230,210,.65)', name:'Aurora', shape:'star', spikes:24, rings:3, gem:'#E6FFFA', sheen:['#5CFFD8','#6A8CFF','#C66BFF'], ink:'#F2FFFC' },
  nebula:    { a:'#FFC6F3', b:'#8B3DD6', c:'#1A0B3A', rim:'#4A1F8A', glow:'rgba(200,90,255,.7)', name:'Nebula', shape:'star', spikes:26, rings:3, gem:'#FFFFFF', stars:true, sheen:['#FF7AD9','#8B5CFF','#3AA0FF'], ink:'#FFF2FD' },
  kaizen:    { a:'#FFE1B8', b:'#EBC055', c:'#705719', rim:'#B28B27', glow:'rgba(235,189,73,.85)', name:'Kaizen', shape:'star', spikes:24, rings:4, gem:'#FFD60A', flame:true, ink:'#4A3608' },
  celestial: { a:'#FFFFFF', b:'#9EC9FF', c:'#24356E', rim:'#E9D38A', glow:'rgba(180,215,255,.85)', name:'Celestial', shape:'star', spikes:28, rings:4, gem:'#FFFFFF', stars:true, flame:true, fl:['#9EC9FF','#E3F0FF','#FFFFFF'], ink:'#14204A' },
  phoenix:   { a:'#FFE08A', b:'#FF6A30', c:'#7A1408', rim:'#C93A12', glow:'rgba(255,106,48,.9)', name:'Phoenix', shape:'star', spikes:30, rings:4, gem:'#FFF3B0', flame:true, fl:['#F44860','#FF6A30','#FFD64A'], ink:'#FFF6E6' },
  eternal:   { a:'#FFFFFF', b:'#E9E4FF', c:'#6A5FB8', rim:'#FFD64A', glow:'rgba(255,240,200,.95)', name:'Eternal', shape:'star', spikes:32, rings:4, gem:'#FFD64A', flame:true, stars:true, fl:['#FFD64A','#FFF3B0','#FFFFFF'], sheen:['#FFD64A','#FFFFFF','#B9A8FF'], ink:'#2A2160' },
  legend:    { a:'#FFF6D0', b:'#FFB800', c:'#1A1206', rim:'#FFD64A', glow:'rgba(255,200,40,1)', name:'Legend', shape:'star', spikes:36, rings:5, gem:'#FFFFFF', flame:true, stars:true, fl:['#FF6A30','#FFA82E','#FFD64A'], sheen:['#FFD64A','#FF6A30','#FFF3B0'], ink:'#2A1C02' }
};
var LADDER = [[1460,'legend'],[900,'eternal'],[650,'phoenix'],[500,'celestial'],[365,'kaizen'],[330,'nebula'],[250,'aurora'],[210,'jade'],[180,'obsidian'],[150,'amethyst'],[120,'ruby'],[90,'sapphire'],[66,'diamond'],[50,'platinum'],[40,'emerald'],[25,'gold'],[14,'silver'],[6,'bronze'],[3,'stone'],[0,'wood']];
function tierFor(d){ for (var i = 0; i < LADDER.length; i++) if (d >= LADDER[i][0]) return LADDER[i][1]; return 'wood'; }
var _mid=0;
function medal(tier, label, size, opts){
  opts=opts||{}; var T=TIERS[tier]||TIERS.gold, id='m'+(++_mid), s=size||120, L=String(label), P=function(n){return n.toFixed(1)};
  var stops=function(cs){ return cs.map(function(c,i){ return '<stop offset="'+(i/(cs.length-1)).toFixed(2)+'" stop-color="'+c+'"/>'; }).join(''); };
  var outer='';
  if(T.shape==='scallop'){ var n=T.spikes, d='', i; for(i=0;i<=n*8;i++){ var a=2*Math.PI*i/(n*8)-Math.PI/2, r=48+3.2*Math.cos(n*a); d+=(i?'L':'M')+P(60+r*Math.cos(a))+' '+P(60+r*Math.sin(a)); } outer='<path d="'+d+'Z" fill="url(#'+id+'r)"/>'; }
  else if(T.shape==='star'){ var n2=T.spikes, pts=[]; for(var j=0;j<n2*2;j++){ var rr=j%2?46:(j%4===0?55:52), aa=Math.PI*j/n2-Math.PI/2; pts.push(P(60+rr*Math.cos(aa))+','+P(60+rr*Math.sin(aa))); } outer='<polygon points="'+pts.join(' ')+'" fill="url(#'+id+'r)"/>'; }
  var hex=function(r){ var q=[]; for(var k=0;k<6;k++){ var a=Math.PI/3*k-Math.PI/2; q.push(P(60+r*Math.cos(a))+','+P(60+r*Math.sin(a))); } return q.join(' '); };
  var flame='';
  if(T.flame){ var fc=T.fl||['#EBB734','#EBBD4A','#FFE66B'];
    flame='<path d="M60 0 C68 10 76 9 75 1 C88 12 92 26 86 36 L34 36 C28 26 32 12 45 1 C44 9 52 10 60 0Z" fill="url(#'+id+'f)" opacity=".95"/>';
    flame+='<path d="M60 0 C68 10 76 9 75 1 C88 12 92 26 86 36 L34 36 C28 26 32 12 45 1 C44 9 52 10 60 0Z" fill="url(#'+id+'f)" opacity=".55" transform="rotate(180 60 60)"/>'; }
  var hexShape=T.shape==='hex';
  var body = hexShape
    ? '<polygon points="'+hex(53)+'" fill="'+T.rim+'"/><polygon points="'+hex(50)+'" fill="url(#'+id+'r)"/><polygon points="'+hex(42)+'" fill="url(#'+id+'s)"/>'
    : '<circle cx="60" cy="60" r="44" fill="'+T.rim+'"/><circle cx="60" cy="60" r="42" fill="url(#'+id+'r)"/><circle cx="60" cy="60" r="36" fill="url(#'+id+'s)"/>';
  var face = hexShape ? '<polygon points="'+hex(42)+'"/>' : '<circle cx="60" cy="60" r="36"/>';
  // engraved sunburst on the face
  var burst=''; for(var b2=0;b2<24;b2++){ var ab=Math.PI*b2/12; burst+='<line x1="60" y1="60" x2="'+P(60+40*Math.cos(ab))+'" y2="'+P(60+40*Math.sin(ab))+'"/>'; }
  burst='<g clip-path="url(#'+id+'c)" stroke="'+T.a+'" stroke-opacity=".16" stroke-width="2.2">'+burst+'</g>';
  var facets = T.facets ? '<g clip-path="url(#'+id+'c)" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1"><polygon points="'+hex(26)+'"/><path d="M60 18 L60 34 M96.4 39 L82.5 47 M96.4 81 L82.5 73 M60 102 L60 86 M23.6 81 L37.5 73 M23.6 39 L37.5 47"/></g>' : '';
  var sheen = T.sheen ? '<g clip-path="url(#'+id+'c)" opacity=".55" style="mix-blend-mode:screen"><rect x="0" y="0" width="120" height="120" fill="url(#'+id+'au)"/></g>' : '';
  var rings=''; for(var k=1;k<T.rings;k++) rings+=hexShape?'<polygon points="'+hex(42-k*5)+'" fill="none" stroke="'+T.c+'" stroke-opacity=".3" stroke-width="1"/>':'<circle cx="60" cy="60" r="'+(36-k*4.5)+'" fill="none" stroke="'+T.c+'" stroke-opacity=".3" stroke-width="1"/>';
  var gem = T.gem ? '<path d="M60 '+(hexShape?14:19)+' l5.5 5.5 -5.5 5.5 -5.5 -5.5z" fill="'+T.gem+'" filter="url(#'+id+'g)"/>' : '';
  if (T.grain) gem += '<g clip-path="url(#'+id+'c)" fill="none" stroke="'+T.c+'" stroke-linecap="round" stroke-opacity=".35" stroke-width="1.5"><path d="M14 38 C34 32 48 44 66 37 S96 30 108 36"/><path d="M12 56 C30 50 44 62 62 55 S94 48 110 54"/><path d="M14 76 C32 70 50 82 68 75 S96 70 108 76"/></g>';
  if (T.speck){ var sp=''; for(var z=0;z<26;z++){ var zx=Math.sin(z*91.7)*43758.5; zx-=Math.floor(zx); var zy=Math.sin(z*37.3)*12345.6; zy-=Math.floor(zy); sp+='<circle cx="'+P(28+zx*64)+'" cy="'+P(28+zy*64)+'" r="'+(0.6+(z%3)*0.5)+'"/>'; } gem+='<g clip-path="url(#'+id+'c)" fill="'+T.c+'" opacity=".35">'+sp+'</g>'; }
  var stars=''; if(T.stars){ [[30,36,1.3],[88,40,1],[84,86,1.4],[36,84,.9],[60,28,.8]].forEach(function(q){ stars+='<path d="M'+q[0]+' '+P(q[1]-3*q[2])+' L'+P(q[0]+.8*q[2])+' '+P(q[1]-.8*q[2])+' L'+P(q[0]+3*q[2])+' '+q[1]+' L'+P(q[0]+.8*q[2])+' '+P(q[1]+.8*q[2])+' L'+q[0]+' '+P(q[1]+3*q[2])+' L'+P(q[0]-.8*q[2])+' '+P(q[1]+.8*q[2])+' L'+P(q[0]-3*q[2])+' '+q[1]+' L'+P(q[0]-.8*q[2])+' '+P(q[1]-.8*q[2])+'Z"/>'; }); stars='<g fill="#fff" opacity=".85">'+stars+'</g>'; }
  var gloss='<g clip-path="url(#'+id+'c)"><ellipse cx="48" cy="36" rx="34" ry="18" fill="#fff" opacity=".16" transform="rotate(-24 48 36)"/></g>';
  var bevel = hexShape ? '<polygon points="'+hex(50)+'" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>' : '<circle cx="60" cy="60" r="41.5" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1"/><circle cx="60" cy="60" r="36" fill="none" stroke="'+T.c+'" stroke-opacity=".55" stroke-width="1.2"/>';
  var lock = opts.locked, fs = L.length>3?19:L.length>2?24:28;
  var svg='<svg class="medal'+(lock?' locked':'')+' t-'+tier+'" width="'+s+'" height="'+s+'" viewBox="0 0 120 120" style="overflow:visible;'+(lock?'':'filter:drop-shadow(0 0 '+(/,0\)$|,\.0\)$/.test(T.glow)?0:Math.round(s/8))+'px '+T.glow+')')+'">'+
  '<defs><linearGradient id="'+id+'r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+T.a+'"/><stop offset=".5" stop-color="'+T.b+'"/><stop offset="1" stop-color="'+T.c+'"/></linearGradient>'+
  '<radialGradient id="'+id+'s" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="'+T.a+'"/><stop offset=".55" stop-color="'+T.b+'"/><stop offset="1" stop-color="'+T.c+'"/></radialGradient>'+
  '<linearGradient id="'+id+'f" x1="0" y1="1" x2="0" y2="0">'+stops(T.fl||['#EBB734','#EBBD4A','#FFE66B'])+'</linearGradient>'+
  (T.sheen?'<linearGradient id="'+id+'au" x1="0" y1="0" x2="1" y2="1">'+stops(T.sheen)+'</linearGradient>':'')+
  '<filter id="'+id+'g"><feGaussianBlur stdDeviation="1.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'+
  '<linearGradient id="'+id+'sh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'+
  '<clipPath id="'+id+'c">'+face+'</clipPath></defs>'+
  flame+outer+body+burst+sheen+facets+rings+gem+stars+bevel+gloss+
  '<text x="60" y="'+(60+fs*0.36).toFixed(1)+'" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-weight="900" font-size="'+fs+'" letter-spacing="-.5" fill="'+(T.ink||T.c)+'" style="paint-order:stroke" stroke="'+T.a+'" stroke-opacity=".35" stroke-width="1">'+L+'</text>'+
  (opts.noshine?'':'<g clip-path="url(#'+id+'c)"><rect class="shine" x="-60" y="0" width="40" height="120" fill="url(#'+id+'sh)" transform="skewX(-20)"/></g>')+
  '</svg>';
  return svg;
}

  window.KZmedal = { medal: medal, tierFor: tierFor, TIERS: TIERS };
  var MAP = { brz: 'bronze', slv: 'silver', gld: 'gold', emb: 'platinum', aur: 'kaizen' };
  var Q = ''; Q += ':not(' + Array(161).join('#Q') + ')';   /* Dec 11 · same priority as 160 separate :not(#Q), checked in one step */
  var P = 'html body .kz-p3.kzf' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var css = [
    P + '{background:radial-gradient(60% 40% at 50% 38%,rgba(0,0,0,.5),rgba(0,0,0,.94))!important;backdrop-filter:blur(6px)!important;-webkit-backdrop-filter:blur(6px)!important}',
    P + ' .kz-p3-in{background:none!important;border:0!important;box-shadow:none!important;overflow:visible!important;padding-top:0!important}',
    P + ' .kz-p3-in::before,' + P + ' .kz-p3-in::after{display:none!important}',
    P + ' .kz-p3-x{opacity:0;animation:kzfIn .4s 2.4s forwards}',
    P + ' .kz-p3-art{filter:none!important;position:relative!important;width:220px!important;height:220px!important;margin:0 auto 18px!important;display:block!important;background:none!important;overflow:visible!important}',
    P + ' .kzf-rays{position:absolute;left:50%;top:50%;width:640px;height:640px;margin:-320px 0 0 -320px;opacity:0;pointer-events:none;background:repeating-conic-gradient(from 0deg,var(--kzf-ray) 0 6deg,transparent 6deg 18deg);-webkit-mask:radial-gradient(circle,#000 10%,transparent 60%);mask:radial-gradient(circle,#000 10%,transparent 60%);animation:kzfIn 1s 1.4s forwards,kzfRot 16s 1.4s linear infinite}',
    P + ' .kzf-draw{position:absolute;left:50%;top:50%;width:236px;height:236px;margin:-118px 0 0 -118px;overflow:visible}',
    P + ' .kzf-draw circle{fill:none;stroke:var(--kzf-c);stroke-width:3;stroke-dasharray:720;stroke-dashoffset:720;filter:drop-shadow(0 0 8px var(--kzf-c));transform-origin:center;animation:kzfDraw 1s .15s cubic-bezier(.6,0,.2,1) forwards,kzfOut .5s 1.3s forwards}',
    P + ' .kzf-m{position:absolute;left:50%;top:50%;width:200px;height:200px;margin:-100px 0 0 -100px;opacity:0;animation:kzfMat 1s 1s cubic-bezier(.2,1.4,.4,1) forwards}',
    P + ' .kzf-m svg{display:block}',
    P + ' .kzf-m .shine{animation:kzfSh 1.2s 1.8s ease-out}',
    P + ' .kzf-p{position:absolute;left:50%;top:50%;width:8px;height:8px;border-radius:2px;opacity:0;pointer-events:none}',
    P + ' .kz-p3-k,' + P + ' .kz-p3-t,' + P + ' .kz-p3-p,' + P + ' .kz-p3-nx,' + P + ' .kzf-plus{opacity:0;animation:kzfUp .6s 1.8s ease-out forwards}',
    P + ' .kz-p3-act{opacity:0;animation:kzfUp .6s 2.3s ease-out forwards}',
    P + ' .kzf-plus{display:inline-block;margin:10px auto 4px;font:800 16px/1 ' + F + ';padding:9px 16px;border-radius:20px;background:var(--kzf-bg);color:var(--kzf-c)}',
    P + ' .kz-p3-k{color:var(--kzf-c)!important;-webkit-text-fill-color:var(--kzf-c)!important;letter-spacing:2px!important}',
    '@keyframes kzfIn{to{opacity:1}}@keyframes kzfRot{to{transform:rotate(360deg)}}@keyframes kzfDraw{to{stroke-dashoffset:0}}@keyframes kzfOut{to{opacity:0;transform:scale(1.4)}}',
    '@keyframes kzfMat{0%{opacity:0;transform:rotateY(-180deg) scale(.3);filter:brightness(4) blur(6px)}60%{opacity:1;filter:brightness(1.6) blur(0)}100%{opacity:1;transform:rotateY(0) scale(1);filter:none}}',
    '@keyframes kzfSh{from{transform:skewX(-20deg) translateX(0)}to{transform:skewX(-20deg) translateX(240px)}}',
    '@keyframes kzfUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}',
    '@media (prefers-reduced-motion:reduce){' + P + ' *{animation-duration:.01s!important;animation-delay:0s!important}}'
  ].join('');
  var st = document.createElement('style'); st.id = 'kzforge-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var COL = { wood: ['#D0BB85', 'rgba(208,187,133,.14)', 'rgba(208,187,133,.09)'], bronze: ['#E0C789', 'rgba(224,199,137,.15)', 'rgba(224,199,137,.10)'], silver: ['#E4EAF2', 'rgba(228,234,242,.13)', 'rgba(228,234,242,.12)'], gold: ['#FFD66B', 'rgba(255,214,107,.15)', 'rgba(255,200,80,.18)'], platinum: ['#9FE6FF', 'rgba(159,230,255,.14)', 'rgba(140,220,255,.2)'], diamond: ['#C9A8FF', 'rgba(201,168,255,.16)', 'rgba(170,120,255,.24)'], obsidian: ['#B9A6FF', 'rgba(130,90,255,.18)', 'rgba(130,90,255,.26)'], kaizen: ['#EBC669', 'rgba(235,192,85,.18)', 'rgba(235,191,80,.28)'] };
  function haptic(n) { try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'haptic', n: n }); } catch (e) {} }
  function forge(o) {
    if (o.__kzf) return; var coin = o.querySelector('.kz-p3-medal .kz-p3-coin'); if (!coin) return; o.__kzf = 1;
    var lab = coin.textContent.trim(), cls = (coin.className.match(/t-(\w+)/) || [])[1], tier = MAP[cls] || 'gold';
    var kk = o.querySelector('.kz-p3-k'), num = parseInt(lab, 10);
    if (kk && /day\s+\d+/i.test(kk.textContent) && num) tier = tierFor(num);   // days-showed-up medals use the six-tier ramp
    var C = COL[tier] || (function (T) { var h = T.b; return [T.a === '#FFFFFF' ? T.b : T.a, h + '29', h + '3D']; })(TIERS[tier] || TIERS.gold); o.classList.add('kzf'); o.style.setProperty('--kzf-c', C[0]); o.style.setProperty('--kzf-bg', C[1]); o.style.setProperty('--kzf-ray', C[2]);
    var art = coin.parentNode;
    art.innerHTML = '<div class="kzf-rays"></div><svg class="kzf-draw" viewBox="0 0 236 236"><circle cx="118" cy="118" r="115"/></svg><div class="kzf-m">' + medal(tier, lab, 200) + '</div>';
    art.style.setProperty('filter', 'none', 'important'); var ms = art.querySelector('.kzf-m svg'); if (ms) ms.style.setProperty('opacity', '1', 'important');
    var t = o.querySelector('.kz-p3-t'); if (t) { var pl = document.createElement('div'); pl.style.cssText = 'text-align:center;margin:6px 0 16px'; pl.innerHTML = '<span class="kzf-plus">+ ' + TIERS[tier].name + ' medal</span>'; t.parentNode.insertBefore(pl, t.nextSibling); }
    var cols = [C[0], '#FFFFFF', '#EBBD4A', C[0], '#FFF3B0'], n = 14 + Math.round(66 * Math.max(0, Object.keys(TIERS).indexOf(tier)) / 19);
    for (var i = 0; i < n; i++) { var p = document.createElement('i'); p.className = 'kzf-p'; var a = Math.random() * Math.PI * 2, r = 120 + Math.random() * 170; p.style.background = cols[i % 5]; art.appendChild(p);
      if (p.animate) p.animate([{ opacity: 1, transform: 'translate(0,0) rotate(0)' }, { opacity: 1, offset: .7, transform: 'translate(' + Math.cos(a) * r + 'px,' + Math.sin(a) * r + 'px) rotate(400deg)' }, { opacity: 0, transform: 'translate(' + Math.cos(a) * r * 1.1 + 'px,' + (Math.sin(a) * r + 80) + 'px) rotate(540deg)' }], { duration: 1400 + Math.random() * 600, delay: 1500, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'forwards' }); }
    setTimeout(function () { haptic(1); }, 300); setTimeout(function () { haptic(3); }, 1500);
  }
  function scan() { var l = document.querySelectorAll('.kz-p3.kz-p3-ms'); for (var i = 0; i < l.length; i++) forge(l[i]); }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  window.KZforgePreview = function (lab, cls, kind) {   // for checking the look: KZforgePreview(45,'gld','day')
    var o = document.createElement('div'); o.className = 'kz-p3 kz-p3-ms'; o.setAttribute('role', 'dialog');
    o.innerHTML = '<div class="kz-p3-in"><button type="button" class="kz-p3-x" aria-label="Close" onclick="this.closest(\'.kz-p3\').remove()">✕</button><div class="kz-p3-art kz-p3-medal"><i class="kz-p3-coin t-' + (cls || 'gld') + '">' + lab + '</i></div><span class="kz-p3-k">' + (kind === 'day' ? 'Medal earned · day ' + lab : 'Streak medal') + '</span><h2 class="kz-p3-t">' + lab + ' days</h2><p class="kz-p3-p">You showed up ' + lab + ' days. That is who you are now.</p><div class="kz-p3-act"><button type="button" class="kz-btn kz-p3-go" onclick="this.closest(\'.kz-p3\').remove()">Keep going</button></div></div>';
    document.body.appendChild(o);
  };
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzclimb-1208 ==== */ ;try{(function(){
  // Dec 8 · on the Achievements page, keep the first frame blank until the climb is placed on your number (max 0.9s)
  /* Dec 8 · the founder picked "The climb": the Achievements roadmap becomes a path you walk up. Footsteps are white where
     you've been and faint gray ahead, your day count sits in a circle where you are, medals get bigger and richer by tier
     (Bronze → Silver → Gold → Platinum → Diamond → Obsidian → Kaizen at 365), the sky warms as you climb. */
  if (window.__kzclimb) return; window.__kzclimb = 1;
  var F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)', Q = ''; Q += ':not(' + Array(61).join('#Q') + ')';   /* Dec 11 · same priority as 60 separate :not(#Q), checked in one step */
  var H = 'html body .kzsc' + Q;
  var css = [
    H + ' > .kzsc-hero,' + H + ' > .kzsc-card,' + H + ' > .kzsc-more,' + H + ' > h2.kzsc-h:first-of-type{display:none!important}',
    '.kzcl{position:relative;margin:4px -16px 8px;border-radius:0;overflow:hidden;font-family:' + F + ';color:#fff;background:#000}',
    '.kzcl-hd{display:flex;justify-content:space-between;align-items:baseline;padding:14px 20px 0;font:700 14px ' + F + ';color:#A1A1AA;position:relative;z-index:2}.kzcl-hd b{color:#fff;font-size:17px}.kzcl-hd em{font-style:normal;color:#F5B82E}',
    '.kzcl svg.kzcl-steps{position:absolute;left:0;top:0;pointer-events:none}',
    '.kzcl-n{position:absolute;transform:translate(-50%,-50%);text-align:center;pointer-events:none}',
    '.kzcl-n svg.medal{display:block;margin:0 auto}',
    '.kzcl-n b{display:block;font:700 13px/1.2 ' + F + ';color:#E4E4E7;margin-top:2px;white-space:nowrap}.kzcl-n span{display:block;font:600 11px/1.3 ' + F + ';color:#71717A;white-space:nowrap}',
    '.kzcl-n.nx span{color:#F5B82E}',
    '.kzcl-n .locked{filter:saturate(.75) brightness(.55)!important;opacity:.7}',
    '.kzcl-n b i{font-style:normal;color:var(--tc)}.kzcl-n:not(.ok):not(.nx) b{color:#A1A1AA}',
    '.kzcl-hw + .kzcl{margin-top:104px!important}',
    '.kzcl-hw{position:sticky;top:calc(env(safe-area-inset-top,0px) + 58px);z-index:5;margin:0 -16px;height:0;overflow:visible}',
    '.kzcl-hero{position:relative;z-index:2;margin:8px 16px 0;padding:14px 16px;border-radius:22px;display:flex;align-items:center;gap:14px;background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.12);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 12px 30px rgba(0,0,0,.45)}',
    '.kzcl-hero .medal{flex:none}.kzcl-hero > div{flex:1;min-width:0}.kzcl-hero small{display:block;font:700 11px/1 ' + F + ';letter-spacing:1.4px;text-transform:uppercase;color:var(--tc)}',
    '.kzcl-hero strong{display:block;font:800 26px/1.1 ' + F + ';color:#fff;margin-top:6px}.kzcl-hero strong em{font:600 15px ' + F + ';font-style:normal;color:#A1A1AA;margin-left:4px}',
    '.kzcl-hero p{margin:6px 0 0;font:600 12.5px/1.3 ' + F + ';color:#A1A1AA}.kzcl-hero p b{color:var(--nc)}',
    '.kzcl-hero .bar{height:6px;border-radius:3px;background:rgba(255,255,255,.1);margin-top:9px;overflow:hidden}.kzcl-hero .bar i{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,var(--tc),var(--nc));box-shadow:0 0 10px var(--nc)}',
    '.kzcl-n.nx svg.medal{animation:kzclPulse 2.4s ease-in-out infinite}',
    '@keyframes kzclPulse{50%{transform:scale(1.06)}}',
    '.kzcl-me{position:absolute;transform:translate(-50%,-50%);width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:#000;color:#fff;font:900 16px ' + F + ';border:2.5px solid #fff;box-shadow:0 0 0 5px rgba(255,255,255,.12),0 0 22px rgba(255,255,255,.35);z-index:3}',
    '.kzcl-step{opacity:0;animation:kzclStep .3s forwards}@keyframes kzclStep{to{opacity:1}}'
  ].join('');
  var st = document.createElement('style'); st.id = 'kzclimb-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var SZ = {}; Object.keys(window.KZmedal.TIERS).forEach(function (k, i) { SZ[k] = Math.round(54 + i * 3.6); });   // Dec 13 · 20 tiers, each a little bigger
  var last = '';
  function build() {
    var K = window.KZ, MD = window.KZmedal, box = document.querySelector('.kzsc'); if (!K || !MD || !box) return;
    var M = K.MILESTONES || [], days = []; try { days = (K.shownDays ? K.shownDays() : []).slice().sort(); } catch (e) {}
    var n = days.length; try { n = K.daysShownUp ? K.daysShownUp() : n; } catch (e) {}
    var got = M.filter(function (m) { return n >= m[0]; }), fut = M.filter(function (m) { return n < m[0]; });
    var SKIP = { 1: 1, 2: 1, 4: 1, 5: 1, 6: 1 }; var upto = fut.filter(function (m) { return m[0] <= 365; }); var nodes = got.filter(function (m) { return !SKIP[m[0]]; }).concat(upto.length >= 3 ? upto : fut.slice(0, 3));   // Dec 11 · the founder: every medal up to a year shows (it jumped from 80 to 365) if (!nodes.length || nodes[0][0] > 3) { var b0 = M.filter(function (m) { return m[0] === 3; })[0]; if (b0 && nodes.indexOf(b0) < 0) nodes.unshift(b0); }
    if (n < 365 && !nodes.some(function (m) { return m[0] === 365; })) { var y1 = M.filter(function (m) { return m[0] === 365; })[0]; if (y1) nodes.push(y1); }
    var W = Math.max(300, box.clientWidth + 32), sig = n + '|' + W + '|' + nodes.length;
    var el = box.querySelector('.kzcl');
    if (el && last === sig) { var hw0 = box.querySelector(':scope > .kzcl-hw'); if (hw0 && hw0 !== box.firstElementChild) box.insertBefore(hw0, box.firstChild); if (el.previousElementSibling !== hw0) box.insertBefore(el, hw0 ? hw0.nextSibling : box.firstChild); return; }
    last = sig;
    var when = function (m) { var k = days[m[0] - 1]; return k ? new Date(k + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ''; };
    var X = [0.5, 0.28, 0.7, 0.32, 0.68, 0.3, 0.72, 0.34, 0.66];
    var gap = 150, top = 70, pos = [], y = 0;
    nodes.forEach(function (m, i) { var t = MD.tierFor(m[0]), s = SZ[t]; y += (i ? gap + s * 0.35 : 0); pos.push({ m: m, t: t, s: s, x: Math.round(W * X[i % X.length]), y: y }); });
    var Ht = y + top + 140;
    pos.forEach(function (p) { p.y = Ht - 90 - p.y; });   // bottom-up
    // Dec 11 · the founder picked the mountain trail: a night sky over mountain ridges, pines at the base, and one trail that
    // switchbacks up through the medals. Walked part is solid orange, the part ahead is a faint dotted line.
    var nextM = fut[0], meX = 0, meY = 0, steps = '';
    var bz = function (a, b, t) { var my = (a.y + b.y) / 2, u = 1 - t, P = [[a.x, a.y], [a.x, my], [b.x, my], [b.x, b.y]];
      return [u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0], u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1]]; };
    var seg = function (a, b) { var my = ((a.y + b.y) / 2).toFixed(1); return ' C ' + a.x + ' ' + my + ', ' + b.x + ' ' + my + ', ' + b.x + ' ' + b.y.toFixed(1); };
    var part = function (a, b, t) { var my = (a.y + b.y) / 2, P = [[a.x, a.y], [a.x, my], [b.x, my], [b.x, b.y]], L = function (p, q) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
      var q0 = L(P[0], P[1]), q1 = L(P[1], P[2]), q2 = L(P[2], P[3]), r0 = L(q0, q1), r1 = L(q1, q2), e = L(r0, r1), f2 = function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); };
      return ' C ' + f2(q0) + ', ' + f2(r0) + ', ' + f2(e); };
    var full = 'M ' + pos[0].x + ' ' + Ht + ' L ' + pos[0].x + ' ' + pos[0].y.toFixed(1), walk = n > 0 ? full : '';
    for (var s = 0; s < pos.length - 1; s++) {
      var a = pos[s], b = pos[s + 1]; full += seg(a, b);
      if (b.m[0] <= n) walk += seg(a, b);
      else if (a.m[0] <= n) { var ft = Math.max(.42, Math.min(.66, (n - a.m[0]) / (b.m[0] - a.m[0]))), pt = bz(a, b, ft); meX = pt[0]; meY = pt[1]; walk += part(a, b, ft); }
    }
    var rnd = function (k) { var x = Math.sin(k * 127.1) * 43758.5; return x - Math.floor(x); };
    var ridge = function (y0, amp, seed, col, peakX, peak) { var d = 'M 0 ' + y0.toFixed(0), x;
      for (x = 0; x <= W; x += 12) { var v = Math.sin((x + seed) * .021) * amp + Math.sin((x + seed * 3) * .053) * amp * .45 - (peak ? Math.max(0, 1 - Math.abs(x - peakX) / 170) * peak : 0); d += ' L ' + x + ' ' + (y0 + v).toFixed(1); }
      return '<path d="' + d + ' L ' + W + ' ' + Ht + ' L 0 ' + Ht + ' Z" fill="' + col + '"/><path d="' + d + '" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="1.5"/>'; };
    var topY = pos[pos.length - 1].y, sky = '', k2;
    for (k2 = 0; k2 < 60; k2++) sky += '<circle cx="' + (rnd(k2) * W).toFixed(0) + '" cy="' + (rnd(k2 + 99) * (topY + 120)).toFixed(0) + '" r="' + (.4 + (k2 % 3) * .4) + '" fill="#fff" opacity="' + (.15 + (k2 % 5) * .12).toFixed(2) + '"/>';
    var mts = ridge(topY + 60, 26, 0, '#1a1b22', pos[pos.length - 1].x, 170), bands = Math.max(3, Math.round((Ht - topY) / 520)), cols = ['#16171d', '#121318', '#17181e', '#111216', '#15161b', '#101114', '#131417'];
    for (k2 = 1; k2 <= bands; k2++) mts += ridge(topY + 60 + k2 * (Ht - topY - 160) / (bands + 1), 34 - k2, k2 * 97, cols[k2 % cols.length], 0, 0);
    var trees = ''; for (k2 = 0; k2 < Math.ceil(W / 12); k2++) { var tx = k2 * 12 + rnd(k2 + 7) * 9, th = 26 + rnd(k2 + 3) * 24, ty = Ht - 70 - rnd(k2 + 5) * 26; trees += '<path d="M' + tx.toFixed(0) + ' ' + ty.toFixed(0) + ' l' + (th * .32).toFixed(1) + ' ' + th.toFixed(0) + ' h' + (-th * .64).toFixed(1) + 'z" fill="#13241a"/>'; }
    steps = '<defs><linearGradient id="kzclSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0e18"/><stop offset=".25" stop-color="#050507"/><stop offset="1" stop-color="#000"/></linearGradient>' +
      '<linearGradient id="kzclWalk" gradientUnits="userSpaceOnUse" x1="0" y1="' + Ht + '" x2="0" y2="' + (meY || topY) + '"><stop offset="0" stop-color="#EBC055" stop-opacity=".55"/><stop offset="1" stop-color="#EBC055"/></linearGradient>' +
      '<linearGradient id="kzclFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".55" stop-color="#000" stop-opacity=".7"/><stop offset="1" stop-color="#000"/></linearGradient></defs>' +
      '<rect width="' + W + '" height="' + Ht + '" fill="url(#kzclSky)"/>' + sky + mts + trees +
      // Dec 14 · the founder: no trail line linking the medals
      '<rect y="' + (Ht - 90) + '" width="' + W + '" height="90" fill="url(#kzclFade)"/>';   // Dec 11 · the founder: soft fade from the pines into the black page below
    // Dec 13 · the founder: make the page look better. A glass card on top: your latest medal, days shown up, and a bar to the next medal.
    var lastM = got[got.length - 1], curT = lastM ? MD.tierFor(lastM[0]) : 'wood', nxT = nextM ? MD.tierFor(nextM[0]) : curT, TC = function (t) { var T = MD.TIERS[t]; return T.a === '#FFFFFF' || /^#F[0-9A-F]F/.test(T.a) ? T.b : T.a; };
    var pc = nextM ? Math.max(4, Math.round(100 * (n - (lastM ? lastM[0] : 0)) / Math.max(1, nextM[0] - (lastM ? lastM[0] : 0)))) : 100, dd = nextM ? nextM[0] - n : 0;
    var hero = '<div class="kzcl-hero" style="--tc:' + TC(curT) + ';--nc:' + TC(nxT) + '">' + MD.medal(curT, lastM ? (lastM[0] >= 1000 ? (lastM[0] / 1000).toFixed(lastM[0] % 1000 ? 1 : 0) + 'k' : lastM[0]) : '0', 64, { locked: !lastM, noshine: 1 }) +
      '<div><small>' + (lastM ? MD.TIERS[curT].name + ' medal' : 'No medal yet') + '</small><strong>' + n + '<em>' + (n === 1 ? 'day shown up' : 'days shown up') + '</em></strong>' +
      (nextM ? '<p>' + (dd === 1 ? 'Tomorrow' : dd + ' days to') + ' <b>' + MD.TIERS[nxT].name + ' · ' + nextM[0] + '</b></p><div class="bar"><i style="width:' + pc + '%"></i></div>' : '<p>Every medal earned</p>') + '</div></div>';
    var h = '' +
      '<svg class="kzcl-steps" width="' + W + '" height="' + Ht + '">' + steps + '</svg>';
    pos.forEach(function (p) {
      var ok = p.m[0] <= n, nx = nextM && p.m[0] === nextM[0], d = p.m[0] - n;
      h += '<div class="kzcl-n' + (nx ? ' nx' : '') + (ok ? ' ok' : '') + '" style="left:' + p.x + 'px;top:' + (p.y + 14) + 'px">' + MD.medal(p.t, p.m[0] >= 1000 ? (p.m[0] / 1000).toFixed(p.m[0] % 1000 ? 1 : 0) + 'k' : p.m[0], p.s, { locked: !ok, noshine: 1 })   /* Dec 15 · the founder: the next medal is dim too until you earn it */  +
        '<b style="--tc:' + (MD.TIERS[p.t].a === '#FFFFFF' || /^#F[0-9A-F]F/.test(MD.TIERS[p.t].a) ? MD.TIERS[p.t].b : MD.TIERS[p.t].a) + '"><i>' + MD.TIERS[p.t].name + '</i> · ' + (p.m[0] === 1 ? '1 day' : p.m[1]) + '</b><span>' + (ok ? (when(p.m) ? 'Earned ' + when(p.m) : 'Earned') : nx ? (d === 1 ? 'Tomorrow' : d + ' days away') : d + ' days away') + '</span></div>';
    });
    // Dec 14 · the founder: no "you are here" circle on the trail
    if (!el) { el = document.createElement('div'); el.className = 'kzcl'; }
    el.style.height = (Ht + 20) + 'px'; el.innerHTML = h;
    box.insertBefore(el, box.firstChild);
    var hw = box.querySelector(':scope > .kzcl-hw'); if (!hw) { hw = document.createElement('div'); hw.className = 'kzcl-hw'; } hw.innerHTML = hero; box.insertBefore(hw, box.firstChild); box.insertBefore(el, hw.nextSibling);
    if (!el.__scrolled) { el.__scrolled = 1;
      // Dec 10 · the founder: the climb starts at the bottom of the screen (you climb up from there), and scrolling no longer
      // glitches: it's placed once before the first frame, then only nudged while the page settles, never after you touch it.
      try { history.scrollRestoration = 'manual'; } catch (e) {}
      var you = false;
      function mine() { you = true; } addEventListener('touchstart', mine, { once: true, passive: true }); addEventListener('wheel', mine, { once: true, passive: true });
      function target() {
        // Dec 11 · the founder: open with your latest medal in the middle of the screen (no medal yet: the first one)
        var cur = document.querySelector('.kzcl'); if (cur) el = cur;
        var ok = el.querySelectorAll('.kzcl-n.ok'), ns = el.querySelectorAll('.kzcl-n'), pick = ok.length ? ok[ok.length - 1] : ns[0], r;
        if (pick) { var md = pick.querySelector('svg.medal') || pick; r = md.getBoundingClientRect(); return scrollY + r.top + r.height / 2 - innerHeight / 2; }
        var me = el.querySelector('.kzcl-me'), low = ns[0];
        if (me) { r = me.getBoundingClientRect(); return scrollY + r.top + r.height / 2 - innerHeight * 0.6; }
        if (!low) return 0; r = low.getBoundingClientRect(); return scrollY + r.bottom - (innerHeight - 120);
      }
      function place() { if (you) return; var y = Math.max(0, Math.min(target(), document.documentElement.scrollHeight - innerHeight)); if (Math.abs(scrollY - y) < 1) return;
        try { window.scrollTo({ top: y, behavior: 'instant' }); } catch (e) { window.scrollTo(0, y); } }
      place(); requestAnimationFrame(function () { place(); document.documentElement.classList.remove('kzcl-wait'); });
      window.__kzOnShow = function () { you = false; place(); requestAnimationFrame(place); setTimeout(place, 120); };   // the app opens this page here (prebuilt pages used to open at the top)
      [120, 400].forEach(function (d) { setTimeout(place, d); }); }
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(function () { q = 0; build(); }); }
  new MutationObserver(function (l) { for (var i = 0; i < l.length; i++) { var t = l[i].target; if (t.closest && t.closest('.kzcl')) continue; soon(); return; } }).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener('resize', soon); soon();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzsheet-1208 ==== */ ;try{(function(){
  /* Dec 8 · the founder approved: Area moves right under the name as chips (nothing picked; the add button asks once instead
     of filing it under Health), and Quit's "Strict mode" switch becomes "If I slip: Start over / Keep going". The same choice
     can be changed later from an existing quit's expanded view. */
  if (window.__kzsheet) return; window.__kzsheet = 1;
  var Q = ''; Q += ':not(' + Array(121).join('#Q') + ')';   /* Dec 11 · same priority as 120 separate :not(#Q), checked in one step */
  var S = 'html body .kz-addsheet' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var css = [
    S + ' .kzab-area{display:block!important;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;margin:14px 0 4px!important}',
    S + ' .kzab-area > .kzab-ah{display:none!important}',
    S + ' .kzab-area > .kz-label49{display:flex!important;justify-content:space-between;align-items:baseline;font:700 12px ' + F + '!important;letter-spacing:1px!important;text-transform:uppercase;color:#8E8E93!important;margin:0 0 8px!important;height:auto!important;position:static!important;width:auto!important;clip:auto!important;overflow:visible!important}',
    S + ' .kzab-area > .kz-label49 em{font-style:normal;letter-spacing:0;text-transform:none;color:#EBC976;font-weight:700;opacity:0;transition:opacity .25s}',
    S + '.kzsh-need .kzab-area > .kz-label49 em{opacity:1}',
    S + ' .kzab-area > .kz-chips49{display:flex!important;flex-wrap:wrap!important;gap:8px!important;max-height:none!important;overflow:visible!important;opacity:1!important;margin:0!important}',
    S + ' .kzab-area .kz-chips49 > button[data-p]{display:inline-flex!important;align-items:center!important;gap:7px!important;padding:9px 13px 9px 11px!important;border-radius:12px!important;background:#2C2C2E!important;border:0!important;box-shadow:none!important;color:#E4E4E7!important;font:700 14px/1 ' + F + '!important;height:auto!important;transition:background .2s,box-shadow .2s!important}',
    S + ' .kzab-area .kz-chips49 > button[data-p]::before{content:"";width:9px;height:9px;border-radius:50%;background:var(--pc,#8E8E93);flex:none}',
    S + ' .kzab-area .kz-chips49 > button[data-p][aria-pressed="true"]{background:color-mix(in srgb,var(--pc,#8E8E93) 18%,#1C1C1E)!important;box-shadow:inset 0 0 0 1.5px var(--pc,#8E8E93)!important;color:#fff!important}',
    S + '.kzsh-need .kzab-area .kz-chips49{animation:kzshNudge .4s}',
    '@keyframes kzshNudge{20%{transform:translateX(-6px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}80%{transform:translateX(2px)}}',
    S + '.kzsh-need button[type="submit"]{opacity:.45!important}',
    S + ' .kzq-strict{display:none!important}',
    '.kzslip{margin:14px 0 6px;font-family:' + F + '}',
    '.kzslip > span{display:block;font:700 12px ' + F + ';letter-spacing:1px;color:#8E8E93;margin-bottom:8px}',
    '.kzslip > div{display:flex;gap:8px}',
    '.kzslip button{flex:1;text-align:left;border-radius:16px;background:#111;border:1.5px solid transparent;padding:13px 13px 12px;color:#fff;font:inherit;-webkit-tap-highlight-color:transparent;transition:border-color .2s,background .2s}',
    '.kzslip button.on{border-color:#EBC055;background:linear-gradient(135deg,rgba(235,192,85,.16),#111 70%)}',
    '.kzslip button i{display:block;font-style:normal;font-size:17px;margin-bottom:5px;color:#EBC976}',
    '.kzslip button b{display:block;font:800 15px ' + F + '}',
    '.kzslip button small{display:block;font:500 12px/1.35 ' + F + ';color:#A1A1AA;margin-top:3px}',
    '.kzslip.mini{margin:10px 0 4px}.kzslip.mini button{padding:10px 12px}.kzslip.mini button small{display:none}'
  ].join('');
  var st = document.createElement('style'); st.id = 'kzsheet-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function post(m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} }
  var SLIP = '<button type="button" data-slip="reset"><i>↺</i><b>Start over</b><small>Count goes back to 0. Your best stays saved.</small></button>' +
    '<button type="button" data-slip="keep"><i>→</i><b>Keep going</b><small>A slip shows as a red day. Your count isn’t erased.</small></button>';
  function vis(e) { return !!(e && !e.hidden && e.getClientRects().length); }
  function areaOf(sh) { return sh.querySelector('.kzab-area'); }
  function isEdit(sh) { var t = sh.querySelector('.kz-sheet-top h2'); return !!(t && /edit/i.test(t.textContent)); }
  function run() {
    q = 0;
    [].forEach.call(document.querySelectorAll('.kz-addsheet'), function (sh) {
      var open = vis(sh) && !sh.classList.contains('out');
      if (open && !sh.__kzshOpen) { sh.__kzshOpen = 1; sh.__kzpick = 1;   /* Dec 21 · QA 2: Save always saves. The sheet starts on your last used Area (Personal the first time), so there is nothing to block. */ sh.classList.remove('kzsh-need'); sh.__kzslipSet = 0; }
      if (!open) { sh.__kzshOpen = 0; return; }
      var area = areaOf(sh);
      if (area) {
        var name = [].filter.call(sh.querySelectorAll('.kz-field49'), function (l) { return vis(l) && l.querySelector(':scope > input[type="text"], :scope > input:not([type])') && (sh.classList.contains('kzk-todo') ? !!l.closest('.kzta-box') : !l.closest('.kzta-box')) && !l.closest('.kz-moregrp'); })[0];
        // Dec 10 (speed): the Ideas block may sit between the name and the areas (kzsheet2 puts it there). Moving the areas back
        // started a tug of war that rebuilt the sheet every frame while it was open.
        var nx = name && name.nextElementSibling; while (nx && nx !== area && (nx.classList.contains('kzp-box') || nx.classList.contains('kzsh-qwrap') || nx.classList.contains('kzav-box'))) nx = nx.nextElementSibling;
        if (name && nx !== area) name.parentNode.insertBefore(area, name.nextSibling);
        var lab = area.querySelector(':scope > .kz-label49'); if (lab && lab.textContent !== 'Area') lab.textContent = 'Area';
        if (!sh.__kzpick) [].forEach.call(area.querySelectorAll('[data-p][aria-pressed="true"]'), function (b) { b.setAttribute('aria-pressed', 'false'); b.classList.remove('on'); });
      }
      var strict = sh.querySelector('.kzq-strict');
      if (strict) {
        var box = sh.querySelector('.kzslip:not(.mini)');
        if (!box) { box = document.createElement('div'); box.className = 'kzslip'; box.innerHTML = '<span>IF I SLIP</span><div>' + SLIP + '</div>'; strict.parentNode.insertBefore(box, strict); }
        if (!sh.__kzslipSet && !isEdit(sh)) { sh.__kzslipSet = 1; strict.setAttribute('aria-checked', 'true'); }
        var on = strict.getAttribute('aria-checked') === 'true';
        [].forEach.call(box.querySelectorAll('button'), function (b) { var want = (b.getAttribute('data-slip') === 'reset') === on; if (b.classList.contains('on') !== want) b.classList.toggle('on', want); });
      }
    });
    // existing quits: change it later from the expanded view
    [].forEach.call(document.querySelectorAll('#kz-main .kz-goal.kzmg2-q .kz-gx'), function (gx) {
      var id = gx.closest('.kz-goal').getAttribute('data-goal'), K = window.KZ; if (!id || !K || !K.quitStrict) return;
      var box = gx.querySelector('.kzslip.mini');
      if (!box) { box = document.createElement('div'); box.className = 'kzslip mini'; box.setAttribute('data-goal', id); box.innerHTML = '<span>IF I SLIP</span><div>' + SLIP + '</div>'; var v = gx.querySelector('.kz-gxview'); gx.insertBefore(box, v || null); }
      var on = K.quitStrict(id);
      [].forEach.call(box.querySelectorAll('button'), function (b) { var want = (b.getAttribute('data-slip') === 'reset') === on; if (b.classList.contains('on') !== want) b.classList.toggle('on', want); });
    });
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    var sh = t.closest('.kz-addsheet');
    var chip = t.closest('.kzab-area [data-p]'); if (chip && sh) { sh.__kzpick = 1; if (e.isTrusted) try { localStorage.setItem('kz_lastarea', chip.getAttribute('data-p')); } catch (x) {} var pv = chip.getAttribute('data-p'), one = function () { [].forEach.call(sh.querySelectorAll('.kzab-area [data-p]'), function (x) { var me = x.getAttribute('data-p') === pv; if ((x.getAttribute('aria-pressed') === 'true') !== me) { x.setAttribute('aria-pressed', String(me)); x.classList.toggle('on', me); } }); }; setTimeout(one, 0); setTimeout(one, 120); sh.classList.remove('kzsh-need'); soon(); return; }
    var sb = t.closest('.kzslip button[data-slip]');
    if (sb) {
      e.preventDefault(); e.stopPropagation(); var reset = sb.getAttribute('data-slip') === 'reset';
      var mini = sb.closest('.kzslip.mini');
      if (mini) {
        var K = window.KZ, id = mini.getAttribute('data-goal'), all = K.get('goals', []) || [];
        all.forEach(function (g) { if (g.id === id) g.slipMode = reset ? 'reset' : 'keep'; }); K.set('goals', all);
        try { document.dispatchEvent(new CustomEvent('kz:changed')); } catch (x) {}
      } else if (sh) { var s = sh.querySelector('.kzq-strict'); if (s) { s.setAttribute('aria-checked', String(reset)); var sm = s.querySelector('small'); if (sm) sm.textContent = reset ? 'A slip resets your count to 0' : 'Off: a slip doesn’t end your run'; } }
      post({ type: 'haptic', n: 1 }); soon(); return;
    }
    var sub = t.closest('button[type="submit"]');
    if (sub && sh && !sh.__kzpick && vis(areaOf(sh))) { e.preventDefault(); e.stopImmediatePropagation(); sh.classList.remove('kzsh-need'); void sh.offsetWidth; sh.classList.add('kzsh-need'); post({ type: 'haptic', n: 3 }); var a = areaOf(sh); if (a && a.scrollIntoView) a.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  }, true);
  document.addEventListener('submit', function (e) { var sh = e.target.closest && e.target.closest('.kz-addsheet'); if (sh && !sh.__kzpick && vis(areaOf(sh))) { e.preventDefault(); e.stopImmediatePropagation(); sh.classList.add('kzsh-need'); } }, true);
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzslip')) continue; soon(); return; } })
    .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'aria-checked'] });
  document.addEventListener('kz:changed', soon); soon();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzarlook-1208 ==== */ ;try{(function(){
  /* Dec 8 · the founder: Edit areas + its delete screen look better and move. Panels slide in (forward into Delete,
     back to the list), rows stagger in, counts read "2 goals", the red ✕ becomes a quiet trash button, "Move them to"
     chips use each area's colour, Move is the main button and Delete-everything is a red outline. */
  if (window.__kzarlook) return; window.__kzarlook = 1;
  var Q = ''; Q += ':not(' + Array(31).join('#Q') + ')';   /* Dec 11 · same priority as 30 separate :not(#Q), checked in one step */
  var A = 'html body .kzar' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var TR = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>';
  var css = [
    A + ' .kzar-in{animation:kzarIn .38s cubic-bezier(.2,1,.3,1) both}',
    A + ' .kzar-in.kzar-fwd{animation-name:kzarFwd}',
    '@keyframes kzarIn{from{opacity:0;transform:translateX(-24px)}to{opacity:1;transform:none}}',
    '@keyframes kzarFwd{from{opacity:0;transform:translateX(28px)}to{opacity:1;transform:none}}',
    A + ' .kzar-in h2{font:800 26px/1.15 ' + F + '!important}',
    A + ' .kzar-row{background:#232325!important;border-radius:16px!important;padding:4px 4px 4px 14px!important;animation:kzarRow .4s cubic-bezier(.2,1,.3,1) both}',
    '@keyframes kzarRow{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}',
    A + ' .kzar-row > i{width:12px!important;height:12px!important;box-shadow:0 0 10px currentColor}',
    A + ' .kzar-row small{font:700 12px/1 ' + F + '!important;color:#A1A1AA!important;background:#2F2F32;border-radius:8px;padding:6px 8px}',
    A + ' .kzar-row input:focus{color:#fff}',
    A + ' .kzar-del{color:#8E8E93!important;width:40px!important;height:40px!important;border-radius:12px!important;display:grid!important;place-items:center!important;transition:background .2s,color .2s,transform .15s!important}',
    A + ' .kzar-del:active{background:rgba(255,69,58,.15)!important;color:#FF453A!important;transform:scale(.9)}',
    A + ' .kzar-del:disabled{opacity:.25!important}',
    A + ' .kzar-row.kzar-going{animation:kzarGo .28s ease-in forwards}',
    '@keyframes kzarGo{30%{transform:translateX(-6px)}100%{opacity:.4;transform:translateX(10px)}}',
    A + ' .kzar-zap{width:52px;height:52px;border-radius:16px;display:grid;place-items:center;margin-bottom:12px;background:rgba(255,69,58,.12);color:#FF453A;animation:kzarZap .5s cubic-bezier(.2,1.6,.4,1) both}',
    '@keyframes kzarZap{from{transform:scale(.4) rotate(-20deg);opacity:0}to{transform:none;opacity:1}}',
    A + ' .kzar-gl{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 14px}',
    A + ' .kzar-gl span{font:700 13px ' + F + ';padding:7px 10px;border-radius:10px;background:#2C2C2E;color:#fff;animation:kzarRow .35s cubic-bezier(.2,1,.3,1) both}',
    A + ' .kzar-chips button{border:0!important;background:#2C2C2E!important;border-radius:12px!important;padding:10px 13px!important;font:700 14px ' + F + '!important;color:#E4E4E7!important;transition:all .2s!important;animation:kzarRow .35s cubic-bezier(.2,1,.3,1) both}',
    A + ' .kzar-chips button.on{background:color-mix(in srgb,var(--pc,#EBC055) 18%,#1C1C1E)!important;box-shadow:inset 0 0 0 1.5px var(--pc,#EBC055)!important;color:#fff!important;transform:scale(1.04)}',
    A + ' .kzar-btn:not(.ghost):not(.red){background:linear-gradient(180deg,#EBC462,#EBBC46)!important;color:#000!important;box-shadow:0 8px 24px rgba(235,192,85,.35)!important}',
    A + ' .kzar-btn.red{background:transparent!important;color:#FF453A!important;box-shadow:inset 0 0 0 1.5px rgba(255,69,58,.6)!important}',
    A + ' .kzar-btn.ghost{background:transparent!important;color:#A1A1AA!important}',
    A + ' .kzar-btn{transition:transform .15s!important}', A + ' .kzar-btn:active{transform:scale(.97)}',
    A + ' .kzar-note{font-size:12px!important;color:#71717A!important;text-align:center}',
    A + ' .kzar-add input{background:#232325!important}'
  ].join('');
  var st = document.createElement('style'); st.id = 'kzarlook-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function dress(b) {
    if (!b || b.__kzar) return; b.__kzar = 1;
    var del = /^Delete /.test((b.querySelector('h2') || {}).textContent || '');
    if (del) {
      b.classList.add('kzar-fwd');
      var h = b.querySelector('h2'), z = document.createElement('div'); z.className = 'kzar-zap'; z.innerHTML = TR.replace('width="18" height="18"', 'width="26" height="26"'); h.parentNode.insertBefore(z, h);
      var bold = b.querySelector('p b');
      if (bold) { var ns = bold.textContent.split(/, | and /).filter(Boolean), gl = document.createElement('div'); gl.className = 'kzar-gl'; gl.innerHTML = ns.map(function (n, i) { return '<span style="animation-delay:' + (0.1 + i * 0.05) + 's">' + n.replace(/[&<>]/g, '') + '</span>'; }).join(''); var p = bold.parentNode; bold.remove(); p.innerHTML = p.innerHTML.replace(/:\s*\.?\s*$/, ':').replace(/:\s*(\(plus[^)]*\))?\.$/, ': $1'); p.parentNode.insertBefore(gl, p.nextSibling); }
      [].forEach.call(b.querySelectorAll('.kzar-chips button'), function (c, i) { var s = c.querySelector('span'); if (s) c.style.setProperty('--pc', s.style.background); c.style.animationDelay = (0.15 + i * 0.05) + 's'; });
    } else {
      [].forEach.call(b.querySelectorAll('.kzar-row'), function (r, i) {
        r.style.animationDelay = (0.04 + i * 0.05) + 's';
        var dot = r.querySelector(':scope > i'); if (dot) dot.style.color = dot.style.background;
        var sm = r.querySelector('small'); if (sm && /^\d+$/.test(sm.textContent)) { var n = +sm.textContent; sm.textContent = n ? n + (n === 1 ? ' goal' : ' goals') : 'empty'; }
        var d = r.querySelector('.kzar-del'); if (d && d.textContent.trim() === '✕') d.innerHTML = TR;
      });
    }
  }
  document.addEventListener('click', function (e) { var d = e.target.closest && e.target.closest('.kzar-del'); if (d && !d.disabled) { var r = d.closest('.kzar-row'); if (r) r.classList.add('kzar-going'); } }, true);
  new MutationObserver(function () { var b = document.querySelector('.kzar .kzar-in'); if (b && !b.__kzar) dress(b); }).observe(document.documentElement, { childList: true, subtree: true });
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzrem-1208 ==== */ ;try{(function(){
  /* Dec 8 · the founder: the reminders screen looks better and moves. The bell rings in, two live previews show exactly
     what will land on the lock screen (the morning one follows the time you set; the evening one dims when it's off),
     rows get sun / moon icons, the time ticks when you change it, and everything slides in once. */
  if (window.__kzrem) return; window.__kzrem = 1;
  var Q = ''; Q += ':not(' + Array(41).join('#Q') + ')';   /* Dec 11 · same priority as 40 separate :not(#Q), checked in one step */
  var R = 'html body .kzrem2' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var css = [
    R + ' > *{animation:kzremUp .5s cubic-bezier(.2,1,.3,1) both}',
    R + ' > *:nth-child(2){animation-delay:.05s}' + R + ' > *:nth-child(3){animation-delay:.1s}' + R + ' > *:nth-child(4){animation-delay:.15s}' + R + ' > *:nth-child(5){animation-delay:.2s}' + R + ' > *:nth-child(6){animation-delay:.25s}' + R + ' > *:nth-child(7){animation-delay:.3s}' + R + ' > *:nth-child(8){animation-delay:.35s}' + R + ' > *:nth-child(9){animation-delay:.4s}',
    '@keyframes kzremUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}',
    R + ' .kz-bell{position:relative;animation:kzremUp .5s both,kzremRing 1s .45s ease-in-out both!important;transform-origin:50% 10%}',
    '@keyframes kzremRing{0%,100%{rotate:0deg}15%{rotate:14deg}30%{rotate:-12deg}45%{rotate:9deg}60%{rotate:-6deg}75%{rotate:3deg}}',
    R + ' .kz-bell::before,' + R + ' .kz-bell::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:0 0 0 2px rgba(235,192,85,.6);animation:kzremWave 2.4s 1s ease-out infinite;pointer-events:none}',
    R + ' .kz-bell::after{animation-delay:2.2s}',
    '@keyframes kzremWave{from{opacity:.9;transform:scale(1)}to{opacity:0;transform:scale(1.6)}}',
    R + ' .kzrem-pv{display:flex;flex-direction:column;gap:8px;margin:4px 0 6px;text-align:left}',
    R + ' .kzrem-n{display:flex;gap:10px;align-items:flex-start;background:rgba(60,60,64,.55);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-radius:18px;padding:11px 13px;transition:opacity .3s,filter .3s;animation:kzremDrop .55s cubic-bezier(.2,1.2,.3,1) both}',
    R + ' .kzrem-n:nth-child(2){animation-delay:.6s}', R + ' .kzrem-n:first-child{animation-delay:.45s}',
    '@keyframes kzremDrop{from{opacity:0;transform:translateY(-22px) scale(.96)}to{opacity:1;transform:none}}',
    R + ' .kzrem-n.off{opacity:.35;filter:grayscale(1)}',
    R + ' .kzrem-n .ic{width:34px;height:34px;border-radius:9px;background:#000 url(' + 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAIAAABMXPacAAAMO0lEQVR4Xu2ce2wU1RfHZ+bOvtiWXdhtSi1EW0hDoBZd1LQ+QgkxSxABiakIUgs1Yv0DYotWjGgx5VHoCokJiRILahPoH6YpiI/GQCKQIErCy4AajWmq/UPcbrKluzNzH7+Ug/Ob7MJ2LbvdGbif/8oOu7Pne+455557ZgWBw+FwOBwOh8PhcDgcDofD4XA4HA6Hw+FwOBwOh8PhcDgcDocjCKIocjNw7lZEUbTZbOJ17lYb5AhJkgRBePDBB/ft2ycIN/7kjB+SJImi+N577zHGFi5cKAgCQmj8Pv4uB9x/3rx5R48ejUQily5dstlsIIlFLTPyfayCKIqMMZfLtXr1aozx0NDQ7NmzX3nlFUopCGNFrHTfkiQxxpYvX37vvffG43FZlimlmzdvLiwsZIxZVAPLCCBJEqW0qKjomWeeGRoaQghJkkQIKSgoaGlpoZRaNApZRgBBEBhjtbW1+fn5hBAwN0JIUZT6+vpAIEAIsWI2toYA4P5z5syprq4G94dwL4oipdRms7W3t1sxAYyU0Va5b4TQmjVrGGPGGxZFUZZlRVHmz59fU1NjxUVgAQHA/YPBYHl5+fDwcHKyhXWwfft2t9vNGLNWMjC7AFB6Tpw4ceXKlQnW1w0tSZKqqqWlpRs3brRcSWoNAZ5//vkpU6aoqqobPcHNEUIY440bN5aUlFhLA1MLAMGnpKTkqaeeikajKYocURQxxnl5edu3b7dWFDK1AMCaNWscDgelNHW9IMuyqqrPPfdcdXW1hbKxeQUA96+qqqqsrIxGo8m5FySBjrSxL93e3g5rxRLZ2KQCgO0cDkddXZ2qqtBuE0VRuo4oigghl8uVUJUihFRVnTt37ksvvUQIsURzwqQCgPsvXbp0xowZiqIghHQfh37cH3/8EQqFoEZK2BkQQrZs2eLz+SyRDMwoANT1BQUFNTU1w8PDsiwbTQxb356eni1btly5cgVacvoFkiRhjAsLCzdv3myJcsikAkDbZ9KkSZqmJVg/Ly/v7Nmz3333nSAITU1NyYEeStKGhoby8nLzZ2PTCQDBZ9asWU8++WRy6SmKIxGmo6MDYyzL8pdffvnFF1/YbDa9Pac3iOx2uyUaRKYTAI556+vrk+M7ISQ/P7+3t/fy5ctwNiCK4uuvvw5JAv7Uu6SqqgaDwaVLl5p8EZhLAHD/BQsWPPDAA9euXTOWMYwxm80WDoc/++wz0AbqnCtXrnzwwQcIIUKI3iIFGGM7d+50Op1mzsYmEgBMlpeXV1tbG4/HE4pISkeif1dX19WrV8H9BWHkHyVJ2rp168DAQEI2RghpmlZWVrZhwwYzZ2MTCQBmrampKS4uVhTF2PZhjE2YMOGXX345fPgwrBJwdjiJjEQib7/9tq6KDiyLTZs2FRcXm1YDswgA54vTpk1btmyZMffqMthsto6ODlVVwe66lTHGCKEDBw788MMPkI31lyBjezyebdu2mTYKmUUAYO3atS6XC4yoZ1RCSF5e3vHjx7///nuj+yeUp42NjclzWrIsY4xXr15dVVVlzmxsCgHArJWVlU888QScOOqOD7l3cHBw7969yXURAJY9efLkwYMH9XJIlwd8//333zdnayj3AoBd7HZ7XV0dbLuMlqKUut3ugwcPhsPh5CifYOU333xzaGgI/rv+JpCNKysra2trCSEJ++qck3sBwP2ffvrpsrKyWCxmbPpTSl0u188//3zkyJFbBR8AcmxfX19bWxukE2N/FHobW7du9Xg8ZhtgybEAYBq/379ixYpr164lH7nIstzR0QErI6HvlgBoEAqFfv/9d4QQGBrWATSIiouL33rrLbOVQ7kXgDH2wgsvTJ48WdM0Y/CB3Hvy5MkzZ86kdn+9JBVFMRaLvfHGG3q2MO6NCSHr168vKyszlQa5FADMOnPmzGAwGI1GE6IzQigWi3V0dKQfpiEbf/7558eOHdP3xnpKoJQ6nc5du3aZqiTNpQCQKuvr65OzK7R9enp6+vr6IJ6kL4MgCI2NjRhjPWrpDSJN05YsWbJw4ULzlKQ5EwDMOn/+/EAgkND2oXSkl/nnn38eOnQIkkT61gfLnj9/ft++fbpyCZvq9vZ2u91uknWQGwHArG63+8UXX4S2j24jSJ4ej+fTTz+FmjJ17k0G+hPvvPPOP//8o+tnzMazZ89uaGiglJphljRnAjDGnn322WnTphnbPoQQh8Nht9t3797d29ubTu5NBiS8evXqu+++mxzc4D1hqN0M2TgHD5aAUe655569e/dCmIZahRAyceLE/v7+UCh04cKFMfi+jn6Cf/bs2YqKCohLeijDGNvt9o8++mjdunXGPnZOyM0KYIzV1dW53W7YMVFKGWNer/fEiRMbNmy4cOECdBTGbBEQFWPc1NSU/CbQIFq7dq0ZhtrHWwCIAIFAYN68edD1hLDjcDg+/PDDlpaWSCQCW9kxWx8Ar//222+7u7vhU4ybDMaYLMuhUOg2P+X2Ge8QBIM9e/bsmTFjRiwWg8HbgYGBUCh07tw5iE634/tG4N1KS0svXrzocDgSjAWBaMWKFV1dXTkMROO6AiAQL1q0aNasWVDheL3eU6dOrV+//ty5c/BqpqwPDSKE0G+//bZ79+7kVWXpofaxAInR6/UeOnSop6fn6NGjX3311cqVK+G9sjTFBsN0+fn5fX19hBBN08i/YIzj8ThjrKWl5a542BhM/Oqrr/b29n7zzTednZ2BQMB48JIloNhftWoVY0xVVaMAmqZhjKPRaElJCUiVpXvIPfDdSktLDx8+fOzYsdbWVp/PN25+BxqcOHFC1wD/i6IojLGurq5xu5ncAAK0tbUdP34822EnGRDg4Ycf1qOQLgDGWFVVxlh1dfUdqwFYPxgMdnd3z507dxzCzq00+PjjjxljiqIYBVAUhVL6448/ouuY8+Ry7EDu9fv9jY2NRUVFufIyKH+LiorC4TDGN6K/DmTjl19+OVe3l0XAofx+v91uz161kw5w3tDU1HTTRYAxHhgY8Pl8lv7pj1HI7eqGOsfhcPz000+UUlVVYQVo14Fd4Z49e+7ARZCToH9TIBsvWrQIyiGjAOp1FEUpLy+/MzUwCaDBkSNH9EAEK0DTNMgEX3/9NRcgi0CInzlzZjwe17QRx9cF0DQNtgVLlizhGmQRWARwOh+LxRIEIIRcvnzZ6XTeydk4t0A29nq9/f39GI/sA4waDA8PM8aam5v5IsgisAjg51cgFgGQhzVNGxwcnDp16h3eIMot8Jtbp0+f1jWAQkhVVVgEn3zyCV8EWQQWwWOPPUYpBa/XBVBVNR6PE0KqqqruNA3+/7sCJgD2xp2dnYyx4eFhowCwLzt16pQkSWaYXskAxnFlU1FcXByJRKAGTdagtrZWEG60MbLBOJ0J64euLpfLPAPicDSvKEpzc3NraytMKBlHxBBCf/31V0VFRTQazeBhtZHxEACs7/P5tm3bVlFRoShKirOnLPWLUh81E0JKS0v9fr/T6dQHMhhjmqa53e4dO3Zs2rQpSwf32RUAHIpS+uijj+7atWv69On6GGgKQ2dWg9Sm11+Nx+MIIZ/P5/F4GGMwHqDPFwUCgV9//fW/DqqmQxYF0F2moaGhubkZEp0xoY1q6FEvSE2apgdgEI8xlp+f7/f74QcnYLrL7XZ3d3cvX748G4sgWwLAvfr9/ra2tsWLFw8ODt7014VHNfGoF9yUdGZbbnUNpVSW5YKCAhjcg/EWl8sVDAZ7e3szrkHmBdCHqx5//PGdO3fed999g4ODKY760jRxOpelY3dg1KedBEHwer2TJ08WRVHTNKfTefHixUceeQRjnNlsnOFBDH246rXXXuvs7JwyZUo4HE590Jrm94HLUpNOzE39cXrcF0UxHA739/fHYjG73R6LxebMmbNu3bqMD1RncgVAGJ06deqOHTsWLFiQEHZGdeFRL7hNRl0fyRdAxTxp0iSPxyPLcjgcvv/++//++++xzc3flIwJAKfeixcvbm1tLSwsjEQiyY6fjonTuWYMjMH6OoSQCRMmeL1el8u1f/9+eKbq9seHbyT/MXyZW2Gz2R566CFKaSwWu53noTOuwajWTw08u4AQgl/PPHPmzH96aopjajK5AnI7dTIOQJLj7s/hcDgcDofD4XA4HA6Hw+FwOBwOh8PhcDgcDofD4XA4HA7HtPwPYqKFWKlrWqwAAAAASUVORK5CYII=' + ') center/cover no-repeat;flex:none;font-size:0;color:transparent;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}',
    R + ' .kzrem-n .tx{flex:1;min-width:0}',
    R + ' .kzrem-n .h{display:flex;justify-content:space-between;font:600 12px ' + F + ';color:#A1A1AA}',
    R + ' .kzrem-n b{display:block;font:700 14px/1.3 ' + F + ';color:#fff;margin-top:1px}',
    R + ' .kzrem-n span.m{display:block;font:500 13px/1.3 ' + F + ';color:#D4D4D8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    R + ' .kz-steprow{border-radius:16px!important;background:#111!important;border:0!important}',
    R + ' .kz-steprow > span:first-child,' + R + ' .kz-switchrow strong{display:flex!important;align-items:center;gap:8px}',
    R + ' .kzrem-i{font-size:17px;line-height:1}',
    R + ' [data-kz-time-v].tick{animation:kzremTick .35s cubic-bezier(.2,1.6,.4,1)}',
    '@keyframes kzremTick{from{transform:translateY(-8px);opacity:.2}to{transform:none;opacity:1}}',
    R + ' [data-kz-rem-go]{background:linear-gradient(180deg,#EBC462,#EBBC46)!important;color:#000!important;-webkit-text-fill-color:#000!important;border:0!important;box-shadow:0 8px 26px rgba(235,192,85,.4)!important}'
  ].join('');
  var st = document.createElement('style'); st.id = 'kzrem-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function names() { var K = window.KZ, a = []; try { a = (K.goals() || []).filter(function (g) { return !g.archived && g.kind !== 'todo'; }).map(function (g) { return g.name; }); } catch (e) {} return a; }
  function dress(sh) {
    if (sh.__kzrem) return; sh.__kzrem = 1; sh.classList.add('kzrem2');
    var how = sh.querySelector('[data-kz-rem-how]'), nm = names(), tv = sh.querySelector('[data-kz-time-v]'), eve = sh.querySelector('[data-kz-rem-eve]');
    var pv = document.createElement('div'); pv.className = 'kzrem-pv';
    pv.innerHTML = '<div class="kzrem-n" data-n="am"><div class="ic"></div><div class="tx"><div class="h"><span>KAIZEN</span><span data-pv-t>' + esc(tv ? tv.textContent : '7:30 AM') + '</span></div><b>Today’s plan: ' + nm.length + ' things</b><span class="m">' + esc(nm.slice(0, 3).join(', ') || 'Your first step is waiting') + '</span></div></div>' +
      '<div class="kzrem-n" data-n="pm"><div class="ic"></div><div class="tx"><div class="h"><span>KAIZEN</span><span>8:00 PM</span></div><b>2 left today</b><span class="m">Finish them before bed and keep the streak.</span></div></div>';
    if (how) how.parentNode.insertBefore(pv, how.nextSibling);
    var mr = sh.querySelector('.kz-steprow:not(.kz-switchrow) > span'); if (mr && !mr.querySelector('.kzrem-i')) mr.insertAdjacentHTML('afterbegin', '<i class="kzrem-i">☀️</i>');
    var er = sh.querySelector('.kz-switchrow strong'); if (er && !er.querySelector('.kzrem-i')) er.insertAdjacentHTML('afterbegin', '<i class="kzrem-i">🌙</i>');
    var go = sh.querySelector('[data-kz-rem-go]'); if (go) { go.style.setProperty('background', 'linear-gradient(180deg,#EBC462,#EBBC46)', 'important'); go.style.setProperty('color', '#000', 'important'); go.style.setProperty('-webkit-text-fill-color', '#000', 'important'); go.style.setProperty('border', '0', 'important'); go.style.setProperty('box-shadow', '0 8px 26px rgba(235,192,85,.4)', 'important'); }
    var pm = pv.querySelector('[data-n="pm"]'); function sync() { if (eve && pm) pm.classList.toggle('off', !eve.checked); } sync();
    if (eve) eve.addEventListener('change', sync);
    if (tv) new MutationObserver(function () { var t = pv.querySelector('[data-pv-t]'); if (t) t.textContent = tv.textContent; tv.classList.remove('tick'); void tv.offsetWidth; tv.classList.add('tick'); }).observe(tv, { childList: true, characterData: true, subtree: true });
  }
  var remQ = 0; new MutationObserver(function () { if (remQ) return; remQ = requestAnimationFrame(function () { remQ = 0; remRun(); }); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });   // Dec 10 (speed): once per frame
  function remRun() { var t = document.getElementById('kz-rem-t'); if (!t) return; var sh = t.closest('.kz-sheet-in'); if (!sh) return; if (!sh.__kzrem && t.closest('[hidden]')) return;   /* Dec 11: plainly closed (hidden): nothing to measure */ var vis = sh.getClientRects().length; if (vis && !sh.__kzrem) dress(sh); if (!vis && sh.__kzrem) { sh.__kzrem = 0; sh.classList.remove('kzrem2'); var pv = sh.querySelector('.kzrem-pv'); if (pv) pv.remove(); } }
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzflow-1222 ==== */ ;try{(function(){
  /* Dec 22 · the founder: "take the way Wispr Flow creates audio to text and apply that to quick notes". These rules run on every iPhone, at
     once, on words that were spoken (never typed). When it isn't clear, the words stay as said. See rebuild/FLOW_NOTES_PROMPT.md */
  if (window.KZtidy) return;
  var DET = 'a|an|the|this|that|these|my|our|your|his|her|their|each|every|another|one|any|in|of|as|with', NUM = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
  var VERB = 'call|text|email|buy|get|grab|pick|go|do|make|finish|start|send|clean|wash|book|pay|order|write|read|fix|check|ask|schedule|plan|cook|walk|run|study|review|submit|print|pack|return|cancel|update|post|film|edit|workout|train|stretch|take|drop|meet|message|follow|set|put|move|organize|research|practice|apply';
  function cap(s) { return s.replace(/^(["'(]*)([a-z])/, function (m, a, b) { return a + b.toUpperCase(); }); }
  function trimP(s) { return s.replace(/^[\s,.;:\-\u2013\u2014]+/, '').replace(/[\s,;:.\-\u2013\u2014]+$/, '').trim(); }
  function item(s) { return cap(trimP(trimP(s).replace(/^(?:and then|and|then|also)[,\s]+/i, '').replace(/[,\s]+(?:and then|and|then)$/i, ''))); }
  function before(t, i) { var m = /([A-Za-z']+)([^A-Za-z']*)$/.exec(t.slice(0, i)); return { w: m ? m[1].toLowerCase() : '', edge: !m || /[.!?:;,\n]/.test(m[2]) }; }
  function isDet(w) { return new RegExp('^(?:' + DET + ')$').test(w); }

  function fillers(t) {
    t = t.replace(/(^|[\s,.!?])(?:u+m+|u+h+|uhm+|e+rm+|hmm+)(?=[\s,.!?]|$)[,.]?/gi, '$1');
    t = t.replace(/,\s*(?:you know|like|I mean)\s*,\s*/g, ' ').replace(/(^|[.!?]\s+)(?:you know|I mean|like),\s*/gi, '$1');
    t = t.replace(/\b([A-Za-z']+)(?:,?\s+\1\b)+/gi, function (m, w) { return /^(?:had|that|very|really|no|bye|so|ha|knock|go|yes|yeah|many|long|far|way|one|two|three|four|five|six|seven|eight|nine|ten)$/i.test(w) ? m : w; });
    return t.replace(/\b([A-Za-z']+ [A-Za-z']+)(?:,?\s+\1\b)+/gi, '$1');
  }
  function backtrack(t) {
    // "scratch that": the thought before it goes
    var re = /[,.;]?\s*\b(?:scratch that|strike that|delete that|(?:oh |no )?never ?mind)\b(?=\s*[,.!?;]|\s*$)[,.!?;]*\s*/i, m, n = 0;
    while (n++ < 20 && (m = re.exec(t))) { if (/^\s*[a-z]/i.test(m[0]) && /never/i.test(m[0]) && before(t, m.index + m[0].search(/\S/)).w && !/^[,.;]/.test(m[0])) break; var a = t.slice(0, m.index).replace(/[\s,.!?;]+$/, ''), c = Math.max(a.lastIndexOf('. '), a.lastIndexOf('! '), a.lastIndexOf('? '), a.lastIndexOf('\n')); a = c < 0 ? '' : a.slice(0, c + 1); t = (a ? a.replace(/\s*$/, a.slice(-1) === '\n' ? '' : ' ') : '') + cap(t.slice(m.index + m[0].length)); }
    // "at 2 actually 3", "Tuesday, no, Wednesday": only the same kind of thing is swapped
    var T = '(?:\\d{1,2}(?::\\d{2})?(?:\\s?[ap]\\.?m\\.?)?|' + NUM.join('|') + '|eleven|twelve|noon|midnight)', D = '(?:mon|tues|wednes|thurs|fri|satur|sun)day|today|tomorrow|tonight', W = '\\s*[,.]?\\s*(?:no,? wait|wait,? no|wait|no|sorry|actually|I mean|make that|or actually)(?:,? (?:actually|make that|I mean))?\\s*,?\\s*';
    [T, D].forEach(function (k) { t = t.replace(new RegExp('\\b(' + k + ')' + W + '(?:at |on |for )?(' + k + ')(?![\\w:])', 'gi'), '$2'); });
    return t;
  }
  function spoken(t) {
    var free = function (off, s) { return !/^(?:a|an|the|this|that|my|our|your|remove|add|no|each|every|new|in|of)$/.test(before(s, off).w) || /[.!?,]\s*$/.test(s.slice(0, off)); };
    t = t.replace(/[,.]?\s*\b(?:start a )?new paragraph\b[,.]?\s*/gi, function (m, o, s) { return /start a/i.test(m) || free(o + m.search(/new/i), s) ? (/^[.]/.test(m) ? '.' : '') + '\n\n' : m; });
    t = t.replace(/[,.]?\s*\b(?:new line|next line|line break|skip a line)\b(?!\s+(?:of|for|in|item)\b)[,.]?\s*/gi, function (m, o, s) { return free(o + m.search(/[a-z]/i), s) ? (/^[.]/.test(m) ? '.' : '') + '\n' : m; });
    [['question mark', '?'], ['exclamation (?:point|mark)', '!'], ['full stop', '.'], ['semicolon', ';']].forEach(function (x) { t = t.replace(new RegExp('[,.?!]?\\s*\\b' + x[0] + '\\b[.,?!]?', 'gi'), function (m, o, s) { return free(o + m.search(/[a-z]/i), s) ? x[1] : m; }); });
    t = t.replace(/\s+comma\b,?(?=\s+\S)/gi, function (m, o, s) { return free(o + 1, s) ? ',' : m; });
    return t.replace(/\s+period(?=\s*(?:[.\n]|$|[A-Z]))[.]?/g, function (m, o, s) { return free(o + 1, s) ? '.' : m; });
  }
  // marks: [{ s: start, e: end }] of the spoken list words. Everything before the first is the lead-in.
  function build(t, marks, num) {
    var lead = t.slice(0, marks[0].s).trim(), out = [], tail = '';
    marks.forEach(function (m, i) {
      var x = t.slice(m.e, i + 1 < marks.length ? marks[i + 1].s : t.length);
      if (i === marks.length - 1) { var br = /\n/.exec(x.replace(/^\s+/, '')); x = x.replace(/^\s+/, ''); if (br) { tail = x.slice(br.index).trim(); x = x.slice(0, br.index); } else { var c = /^([^.!?]{2,}[.!?])\s+(?=[A-Z])/.exec(x); if (c) { tail = x.slice(c[0].length); x = c[1]; } } }
      x = item(x); if (x) out.push(x);
    });
    if (out.length < 2 && num) return null; if (!out.length) return null;
    lead = lead.replace(/[\s,;:]+$/, '').replace(/[,\s]+(?:and|so|okay|ok)$/i, ''); if (lead && !/[.!?:\n]$/.test(lead)) lead += ':';
    return (lead ? lead + '\n' : '') + out.map(function (x, i) { return (num ? (i + 1) + '. ' : '\u2022 ') + x; }).join('\n') + (tail ? '\n\n' + cap(tail) : '');
  }
  function lists(t) {
    var m, a = [], re = /\b(?:(?:new|next|another) )?bullet(?:[ -]?points?)?\b(?! (?:proof|train|journal|list|format|form))[,.:]?/gi, k;
    while ((m = re.exec(t))) { var b = before(t, m.index); if (/^(?:new|next|another)/i.test(m[0]) || b.edge || !isDet(b.w)) a.push({ s: m.index, e: re.lastIndex }); }
    if (a.length > 1 || (a.length === 1 && before(t, a[0].s).edge)) return build(t, a, false);
    // one, two, three / number one / first, second. In order, from the start.
    var kinds = [[function (i) { return '(?:(?:number|step) (?:' + NUM[i] + '|' + (i + 1) + ')|#' + (i + 1) + ')'; }, 2], [function (i) { return '(?:the )?(?:' + ORD[i] + '|' + (i ? 'next|last' : 'first') + ') (?:thing|one|task|item)(?: (?:is|was|I need to do is|I have to do is|on the list is))?'; }, 2], [function (i) { return ORD[i] + '(?:ly| of all)?'; }, 2], [function (i) { return '(?:' + NUM[i] + '|' + (i + 1) + ')'; }, 3]];
    for (k = 0; k < kinds.length; k++) {
      a = []; var at = 0, all = true;
      for (var i = 0; i < 10; i++) {
        var r = new RegExp('(^|[^\\w:$])(' + kinds[k][0](i) + ')(?![\\w:%])(?!\\s+(?:time|times|day|days|week|year|place|half|hour|hours|minute|minutes|thing|things|of (?:the|my|them|us)|or|to|percent|more|people|and a)\\b)(?![.,]\\d)[.,:)]*', 'gi'), hit = null; r.lastIndex = at;
        while ((m = r.exec(t))) { var s = m.index + m[1].length, q = before(t, s), edge = q.edge || /^(?:#|number|step)/i.test(m[2]) || /^(?:and|then|okay|ok|so|is|are)$/.test(q.w); if (!isDet(q.w) && (i > 0 || edge)) { hit = { s: s, e: r.lastIndex }; if (!edge) all = false; break; } r.lastIndex = m.index + 1; }
        if (!hit || (a.length && /\n\n/.test(t.slice(at, hit.s)))) break; a.push(hit); at = hit.e;
      }
      if (a.length >= 3 || (a.length >= kinds[k][1] && all)) { var o = build(t, a, true); if (o) return o; }
    }
    // "shopping list: milk, eggs and bread", "things to do today are call mom, go to the gym and clean my room"
    m = /^((?:[\s\S]*[.!?\n]\s+)?[^.!?\n]*?\b(?:list|things?|groceries|following|tasks|to-?dos|to dos|ideas|goals|steps|ingredients|errands|reasons|priorities)\b[^.,!?:\n]{0,40}?)(?::|,|\s(?:is|are|were|include|includes)[,:]?)\s+([^.!?\n]+)[.!?]?(?:\s+([\s\S]+))?$/i.exec(t);
    if (m) { var parts = m[2].split(/\s*,\s*(?:and\s+)?/); if (parts.length > 1) { var l = parts.pop(), z = /^(.{2,40}?)\s+and\s+(.{2,40})$/.exec(l); if (z && parts.length < 5 && !/,\s*and\s+[^,]*$/.test(m[2])) parts.push(z[1], z[2]); else parts.push(l); }
      parts = parts.map(item).filter(Boolean); if (parts.length >= 3 && parts.every(function (x) { return x.split(/\s+/).length <= 7 && !/^(?:but|because|which|who|so|I|he|she|we|they|it)\b/i.test(x); })) return m[1].replace(/\s+$/, '') + ':\n' + parts.map(function (x) { return '\u2022 ' + x; }).join('\n') + (m[3] ? '\n\n' + cap(m[3]) : ''); }
    // "I need to get milk, eggs, bread and butter"
    m = /^((?:[\s\S]*[.!?\n]\s+)?(?:[^.!?,\n]*?\b(?:need|want|have|got|going|remember|don't forget|gotta)(?: to)?\s+)?(?:buy|get|grab|pick up|pack|bring|order|need))\s+([^.!?\n]+)[.!?]?$/i.exec(t);
    if (m) { var q2 = m[2].split(/\s*,\s*(?:and\s+)?/); if (q2.length > 1) { var l2 = q2.pop(), z2 = /^(.{2,30}?)\s+and\s+(.{2,30})$/.exec(l2); if (z2 && !/,\s*and\s+[^,]*$/.test(m[2])) q2.push(z2[1], z2[2]); else q2.push(l2); q2 = q2.map(item).filter(Boolean); if (q2.length >= 3 && q2.every(function (x) { return x.split(/\s+/).length <= 4 && !/^(?:but|because|which|who|so|I|he|she|we|they|it|to|then|when|if)\b/i.test(x); })) return m[1].trim() + ':\n' + q2.map(function (x) { return '\u2022 ' + x; }).join('\n'); } }
    // three or more short things to do, one after another
    var ss = t.split(/[.!;\n]+\s*/).map(item).filter(Boolean), v = new RegExp('^(?:' + VERB + ')\\b', 'i');
    if (ss.length >= 3 && !/\?/.test(t) && ss.every(function (x) { return v.test(x) && x.split(/\s+/).length <= 8; })) return ss.map(function (x) { return '\u2022 ' + x; }).join('\n');
    return null;
  }
  function neat(t) {
    return t.split('\n').map(function (l) {
      l = l.replace(/[ \t]+/g, ' ').replace(/\s+([,.!?;:])/g, '$1').replace(/,\s*([.!?])/g, '$1').replace(/([,;])\1+/g, '$1').replace(/^[\s,.;]+/, '').trim().replace(/\bi(?=$|[\s,.!?;]|'(?:m|ll|ve|d)\b)/g, 'I');
      return cap(l).replace(/([.!?]\s+)([a-z])/g, function (m, a, b, o, s) { return /\b(?:[ap]\.m|vs|etc|dr|mr|mrs|ms)\.\s+$/i.test(s.slice(0, o) + a) ? m : a + b.toUpperCase(); });
    }).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  window.KZtidy = function (raw, lang) {
    var t = String(raw || '').replace(/[ \t]+/g, ' ').trim(); if (!t || !/^en/i.test(lang || navigator.language || 'en')) return t;
    try {
      var b = backtrack(neat(fillers(t))), o = spoken(b), l = lists(o); o = neat(l || o); if (!o) return /scratch|strike|delete|never/i.test(t) ? '' : t;
      if (!l && !/[.!?:\u2026"')]$/.test(o) && o.split(/\s+/).length > 3) o += '.';
      return o;
    } catch (e) { return t; }
  };
  // what the phone's own model sends back: same bullets, and never a list turned back into one line
  window.KZflowPick = function (ai, tidy) {
    if (!ai) return tidy; var o = String(ai).replace(/^[ \t]*[-*\u2022][ \t]+/gm, '\u2022 ').replace(/\*\*/g, '').trim(), li = /^(?:\u2022|\d+\.) /m;
    return !o || (li.test(tidy) && !li.test(o)) ? tidy : o;
  };
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzpolish-1215 ==== */ ;try{(function(){
  /* Dec 15 · the founder: like Wispr Flow. When you stop talking, what you just said is cleaned up on the phone (punctuation,
     sentence breaks, no ums or repeated words). Typed text is never touched, and the words are never deleted: if the
     cleanup can't run, or you typed meanwhile, the text stays exactly as heard. A tap on "Undo" brings back the raw words. */
  if (window.KZpolishAfter) return;
  var n = 0, cbs = {};
  window.__kzpolish = function (d) { var cb = d && cbs[d.id]; if (!cb) return; delete cbs[d.id]; cb(d.text || null); };
  function ask(text, cb, note) {
    var H = null; try { H = window.webkit.messageHandlers.kaizen; } catch (e) {}
    if (!H || text.split(/\s+/).filter(Boolean).length < 4) { cb(null); return; }
    var id = 'p' + (++n); cbs[id] = cb;
    setTimeout(function () { if (cbs[id]) { delete cbs[id]; cb(null); } }, 8000);
    try { H.postMessage({ type: 'polish', id: id, text: text, note: !!note }); } catch (e) { delete cbs[id]; cb(null); }
  }
  // rec: the recognizer that was just stopped. field: the text box. from: where this round of talking started in it.
  // state(s): 'busy' while cleaning, 'done' when cleaned (field.__kzundo holds the raw words), null otherwise. then(): after.
  window.KZpolishAfter = function (rec, field, from, state, then, note) {   // note: Quick note, which gets lists and the instant rules (kzflow-1222)
    var went = false;
    function go() {
      if (went) return; went = true;
      var before = field.value; if (note && rec && rec.__from != null) from = rec.__from;
      var seg = (note && rec && rec.__raw != null && rec.__last === before ? rec.__raw : before.slice(from || 0)).trim();   // the words as heard, not the tidied ones
      if (!seg) { state && state(null); then && then(); return; }
      var pre0 = before.slice(0, from || 0), tidy = note && window.KZtidy ? window.KZtidy(seg) : null, put = function (t) { field.value = pre0 + (pre0 && !/\s$/.test(pre0) ? ' ' : '') + t + (t ? ' ' : ''); try { field.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} };
      if (tidy != null) {   // the rules first, at once; the phone's own model may do better a moment later
        put(tidy); var shown = field.value, ch = tidy !== seg; field.__kzundo = ch ? pre0 + seg : null; state && state(ch ? 'done' : null);
        ask(seg, function (out) { if (out && field.value === shown) { var o = window.KZflowPick(out, tidy); if (o !== tidy) { put(o); field.__kzundo = pre0 + seg; state && state('done'); } } then && then(); }, true); return;
      }
      state && state('busy');
      ask(seg, function (out) {
        if (out && field.value === before) {
          var pre = before.slice(0, from || 0); field.__kzundo = before;
          field.value = pre + (pre && !/\s$/.test(pre) ? ' ' : '') + out + ' ';
          try { field.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
          state && state('done');
        } else state && state(null);
        then && then();
      });
    }
    if (rec) { var oe = rec.onend; rec.onend = function () { try { oe && oe.apply(this, arguments); } catch (e) {} setTimeout(go, 60); }; }
    setTimeout(go, 1800);   // the last words arrive within 1.5 s of stopping
  };
  window.KZpolishUndo = function (field) { if (field && field.__kzundo != null) { field.value = field.__kzundo; field.__kzundo = null; try { field.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} return true; } return false; };
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzvoicenote-1208 ==== */ ;try{(function(){
  /* Dec 8 · the founder picked "Voice first" for Quick note: it opens to a glowing mic that starts listening, your words
     appear as you talk with a live wave, then area chips fade in and Done saves it ("Saved to Health"). "Type instead"
     drops to the keyboard. Where speech isn't available it opens straight to typing. Saves through the normal note sheet. */
  if (window.__kzvn) return; window.__kzvn = 1;
  var F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var css = '.kzvn{position:fixed;inset:0;z-index:2147482000;background:radial-gradient(70% 50% at 50% 42%,#2a1205,#000 72%);color:#fff;font-family:' + F + ';opacity:0;transition:opacity .16s ease-out;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + 14px) 22px calc(env(safe-area-inset-bottom,0px) + 18px)}.kzvn.on{opacity:1}' +
    '.kzvn-tb{display:flex;justify-content:space-between;align-items:center;font:600 16px ' + F + '}.kzvn-tb button{background:none;border:0;color:#A1A1AA;font:inherit;padding:8px 0}.kzvn-tb .go{color:#EBC976;font-weight:800}.kzvn-tb .st{font:700 13px ' + F + ';color:rgba(255,255,255,.5);letter-spacing:.5px}' +
    '.kzvn textarea{margin-top:18px;flex:1 1 0;min-height:90px;max-height:none;background:none;border:0;outline:0;resize:none;color:#fff;font:600 24px/1.4 ' + F + ';caret-color:#EBC055}.kzvn textarea::placeholder{color:#52525B}' +
    '.kzvn-mid{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;min-height:0;margin:12px 0 4px}' +   /* Dec 11 · the founder: the mic sits lower and smaller so the note has room */
    '.kzvn-orb{position:relative;width:128px;height:128px;border-radius:50%;border:0;background:radial-gradient(circle at 35% 30%,#EBD08B,#EBC055 55%,#A9862C);box-shadow:0 0 60px rgba(235,192,85,.55);display:grid;place-items:center;transition:transform .4s cubic-bezier(.3,1.4,.5,1),width .4s,height .4s;-webkit-tap-highlight-color:transparent}' +
    '.kzvn-orb svg{width:40px;height:40px}.kzvn.listen .kzvn-orb::before,.kzvn.listen .kzvn-orb::after{content:"";position:absolute;inset:-14px;border-radius:50%;border:2px solid rgba(235,192,85,.5);animation:kzvnWv 1.8s ease-out infinite}.kzvn.listen .kzvn-orb::after{animation-delay:.9s}' +
    '@keyframes kzvnWv{from{transform:scale(.9);opacity:1}to{transform:scale(1.5);opacity:0}}' +
    '.kzvn:not(.listen) .kzvn-orb{width:72px;height:72px;box-shadow:0 0 24px rgba(235,192,85,.35)}.kzvn:not(.listen) .kzvn-orb svg{width:28px;height:28px}' +
    '.kzvn .kzvn-orb{width:92px!important;height:92px!important}.kzvn .kzvn-orb svg{width:30px!important;height:30px!important}.kzvn:not(.listen) .kzvn-orb{width:60px!important;height:60px!important}.kzvn:not(.listen) .kzvn-orb svg{width:22px!important;height:22px!important}.kzvn.listen .kzvn-orb::before,.kzvn.listen .kzvn-orb::after{inset:-10px}' +
    '.kzvn-bot{display:flex;justify-content:space-between;align-items:center;margin-top:12px}.kzvn-bot .kzvn-type{margin-top:0}' +
    '.kzvn-ah{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:12px;padding:9px 12px;background:#1F1F22;color:#E4E4E7;font:700 14px ' + F + '}.kzvn-ah .d{width:9px;height:9px;border-radius:50%;background:var(--c,#636366)}.kzvn-ah b{color:#8E8E93;transition:transform .25s}.kzvn.aopen .kzvn-ah b{transform:rotate(-90deg)}' +
    '.kzvn:not(.aopen) .kzvn-chips{display:none!important}.kzvn.aopen .kzvn-chips{margin-top:10px;flex:none;opacity:1!important;transform:none!important;pointer-events:auto!important}' +   /* areas at the bottom, folded until you open them */
    '.kzvn-wave{display:none!important}' +   /* Dec 10 · the founder: the bars looped the same way whatever you said; gone */
    '.kzvn-wave{height:46px;display:flex;align-items:center;gap:4px;transition:opacity .3s}.kzvn:not(.listen) .kzvn-wave{opacity:0}.kzvn-wave i{width:4px;border-radius:2px;background:#EBC976;animation:kzvnB .6s ease-in-out infinite alternate}@keyframes kzvnB{from{height:8px}to{height:44px}}' +
    '.kzvn-chips{display:flex;flex-wrap:wrap;gap:8px;opacity:0;transform:translateY(10px);transition:all .35s;pointer-events:none}.kzvn.has .kzvn-chips{opacity:1;transform:none;pointer-events:auto}' +
    '.kzvn-chips button{display:inline-flex;align-items:center;gap:7px;border:0;border-radius:12px;padding:9px 12px;background:#1F1F22;color:#E4E4E7;font:700 14px ' + F + '}.kzvn-chips button i{width:9px;height:9px;border-radius:50%;background:var(--c)}.kzvn-chips button.on{background:color-mix(in srgb,var(--c) 18%,#111);box-shadow:inset 0 0 0 1.5px var(--c);color:#fff}' +
    '.kzvn-type{align-self:flex-end;margin-top:14px;background:none;border:0;color:#A1A1AA;font:700 14px ' + F + '}' +
    '.kzvn-pill{position:fixed;left:50%;top:42%;z-index:2147482001;transform:translate(-50%,0) scale(.6);opacity:0;background:#1F1F22;color:#fff;border-radius:22px;padding:13px 20px;font:800 15px ' + F + ';transition:all .45s cubic-bezier(.2,1.5,.4,1);box-shadow:0 20px 50px rgba(0,0,0,.5)}.kzvn-pill.on{opacity:1;transform:translate(-50%,0) scale(1)}' +
    'html.kzvn-saving .kznt-sheet,html.kzvn-saving .kznt-layer,html.kzvn-saving .kznt{opacity:0!important;pointer-events:none!important}' +
    /* Dec 14 c · the founder: the mic opened small, then jumped to the bigger listening size. It now opens at its full size with
       one smooth grow-in, and only the glow and rings come on when it starts listening. */
    '.kzvn:not(.listen) .kzvn-orb{width:92px!important;height:92px!important;box-shadow:0 0 34px rgba(235,192,85,.38)}.kzvn:not(.listen) .kzvn-orb svg{width:30px!important;height:30px!important}' +
    '.kzvn .kzvn-orb{transition:box-shadow .45s ease,transform .3s ease!important;animation:kzvnIn .5s cubic-bezier(.2,1.25,.4,1) both}@keyframes kzvnIn{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}' +
    '.kzvn.listen .kzvn-orb::before,.kzvn.listen .kzvn-orb::after{animation:kzvnWv 1.8s ease-out infinite,kzvnRi .5s ease-out both}@keyframes kzvnRi{from{opacity:0}}';
  css += ' .kzvn-undo{color:#EBC055!important;-webkit-text-fill-color:#EBC055!important;cursor:pointer;pointer-events:auto!important}';
  var st = document.createElement('style'); st.id = 'kzvn-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  function post(m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  window.KZvoiceNote = function () {
    var K = window.KZ, SR = window.SpeechRecognition || window.webkitSpeechRecognition, P = (K && K.PATHS) || [];
    var w = ''; for (var i = 0; i < 24; i++) w += '<i style="animation-delay:' + (i % 6 * 0.1).toFixed(1) + 's"></i>';
    var o = document.createElement('div'); o.className = 'kzvn'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Quick note');
    o.innerHTML = '<div class="kzvn-tb"><button type="button" data-v="x">Cancel</button><span class="st" data-v="st"></span><button type="button" class="go" data-v="ok">Done</button></div>' +
      '<textarea rows="3" maxlength="4000" placeholder="' + (SR ? 'Start talking…' : 'Just a thought? Speak it or write it down.') + '" aria-label="Note"></textarea>' +
      '<div class="kzvn-chips">' + P.map(function (p) { return '<button type="button" data-p="' + esc(p.id) + '" style="--c:' + esc(p.c2) + '"><i></i>' + esc(p.name) + '</button>'; }).join('') + '</div>' +
      // Dec 22 · the founder: "make this page look like Apple made it". One row at the bottom, no title, a smaller blue mic (looks: kzvnapple-1222)
      '<div class="kzvn-bot"><div><button type="button" class="kzvn-ah" data-v="area" aria-expanded="false"><i class="d"></i><span>Area</span></button></div>' +
      '<button type="button" class="kzvn-orb" data-v="mic" aria-label="Talk">' + MIC + '</button>' +
      '<div><button type="button" class="kzvn-type" data-v="type" aria-label="Type instead"><svg viewBox="0 0 28 28" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="22" height="14.500" rx="3.200"/><path d="M7.500 11.500h.01M11.800 11.500h.01M16.200 11.500h.01M20.500 11.500h.01M10 17.300h8"/></svg></button></div></div>';
    document.body.appendChild(o); post({ type: 'pageScroll', on: false }); requestAnimationFrame(function () { o.classList.add('on'); });
    var ta = o.querySelector('textarea'); ['font-size:22px','line-height:1.4','font-weight:500','color:#fff','background:transparent','border:0','padding:0'].forEach(function (d) { var kv = d.split(':'); ta.style.setProperty(kv[0], kv[1], 'important'); }); var stl = o.querySelector('[data-v="st"]'), rec = null, on = false, base = '', area = '', dFrom = 0, pol = 0, sid = null, stxt = '';
    function has() { o.classList.toggle('has', !!ta.value.trim()); }
    // quiet unless there's something to say
    function hint() { ta.placeholder = on ? 'Start talking…' : SR ? 'Tap the mic or type' : 'Just a thought? Write it down.'; o.querySelector('.kzvn-orb').setAttribute('aria-label', on ? 'Stop' : 'Talk'); }
    function stop() { on = false; o.classList.remove('listen'); stl.textContent = ''; hint(); if (rec && !rec.__off) { rec.__off = 1; try { rec.stop(); } catch (e) {} } }
    function start() {
      if (!SR) { ta.focus(); return; }
      rec = new SR(); rec.continuous = true; rec.interimResults = true; rec.lang = navigator.language || 'en-US';
      base = ta.value ? ta.value.replace(/\s*$/, ' ') : ''; dFrom = base.length; ta.__kzundo = null; rec.__from = dFrom; rec.__fmt = 1;
      rec.onresult = function (e) { var fin = '', mid = ''; for (var i = e.resultIndex; i < e.results.length; i++) { var t = e.results[i][0].transcript; if (e.results[i].isFinal) fin += t; else mid += t; } base = window.KZdict(rec, ta, base, fin, mid); has(); };
      rec.onend = function () { if (rec.__shown != null && ta.value !== rec.__shown) { base = ta.value.replace(/\s*$/, ' '); rec.__mid = ''; } if (rec.__mid && rec.__mid.trim()) { base += rec.__mid.trim() + ' '; rec.__mid = ''; } rec.__shown = null; rec.__com = []; if (on) try { rec.start(); } catch (e) { stop(); } };
      rec.onerror = function (e) { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { stop(); stl.textContent = 'Mic is off'; ta.focus(); } };
      try { rec.start(); on = true; o.classList.add('listen'); stl.classList.remove('kzvn-undo'); stl.textContent = ''; hint(); post({ type: 'haptic', n: 1 }); } catch (e) { stop(); }
    }
    // Dec 22 · the founder: "when I press Done it takes too long". Nothing waits any more: the tidy text shows at once, and what comes
    // later (the last words, the phone's own cleanup) goes into the saved note, unless that note has been changed or is open.
    function sync() {
      if (!sid) return; var v = ta.value.trim().slice(0, 4000), n = (K.get('notes', []) || []).filter(function (x) { return x && x.id === sid; })[0];
      if (!n || n.txt !== stxt || !v || v === stxt || document.querySelector('.kznt-back')) return; K.updateNote(sid, v, n.path); stxt = v; try { document.dispatchEvent(new CustomEvent('kz:notes')); } catch (e) {}
    }
    function pstate(st) { stl.classList.toggle('kzvn-undo', st === 'done'); stl.textContent = st === 'done' ? 'Cleaned up · Undo' : ''; has(); sync(); }
    function endTalk(then) { var r = rec, was = on; stop(); if (!was || !window.KZpolishAfter) { if (then) then(); return; } pol = 1; window.KZpolishAfter(r, ta, dFrom, pstate, function () { pol = 0; sync(); if (then) then(); }, true); }
    stl.addEventListener('click', function () { if (stl.classList.contains('kzvn-undo') && window.KZpolishUndo(ta)) { stl.classList.remove('kzvn-undo'); stl.textContent = 'Back to what you said'; has(); } });
    function close(cb) { stop(); o.classList.remove('on'); post({ type: 'pageScroll', on: true }); setTimeout(function () { o.remove(); if (cb) cb(); }, 300); }
    function save() {
      if (sid) return; var was = on, raw = ta.value;
      if (was && !raw.slice(dFrom).trim() && !raw.trim()) { if (save.w) return; save.w = 1; endTalk(save); return; }   // Done before the first word showed up: wait for it
      var from = rec && rec.__from != null ? rec.__from : dFrom, heard = rec && rec.__raw != null && rec.__last === raw ? rec.__raw : raw.slice(from), txt = (raw.slice(0, from) + (was && window.KZtidy ? window.KZtidy(heard) : raw.slice(from))).trim();
      if (!txt) { close(); return; }
      var n = K.addNote(txt, area); if (n) { sid = n.id; stxt = n.txt; }
      if (was) endTalk();
      post({ type: 'haptic', n: 2 }); close(function () { try { K.toast('Saved to Journal → Notes'); } catch (e) {} });
    }
    ta.addEventListener('input', has);
    o.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var v = b.getAttribute('data-v'), p = b.getAttribute('data-p');
      if (p !== null && p !== undefined && b.closest('.kzvn-chips')) { area = area === p ? '' : p; [].forEach.call(o.querySelectorAll('.kzvn-chips button'), function (x) { x.classList.toggle('on', x.getAttribute('data-p') === area); }); post({ type: 'haptic', n: 1 }); var ah = o.querySelector('.kzvn-ah'), pp = P.filter(function (x) { return String(x.id) === String(area); })[0]; if (ah) { ah.querySelector('span').textContent = pp ? pp.name : 'Area'; ah.style.setProperty('--c', pp ? pp.c2 : '#8E8E93'); ah.setAttribute('aria-expanded', 'false'); } o.classList.remove('aopen'); return; }
      if (v === 'area') { var op = !o.classList.contains('aopen'); o.classList.toggle('aopen', op); b.setAttribute('aria-expanded', String(op)); return; }
      if (v === 'x') close(); else if (v === 'ok') save(); else if (v === 'mic') { if (on) endTalk(); else if (!pol) { if (SR) ta.blur(); start(); } } else if (v === 'type') { stop(); ta.focus(); }
    });
    if (SR) setTimeout(start, 350); else setTimeout(function () { ta.focus(); o.classList.add('has'); }, 300);
  };
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzjournal-1208 ==== */ ;try{(function(){
  /* Dec 8 · the founder: the Journal matches the new looks, with motion. Notes and reflections become cards that rise in
     one after another, notes show their area colour and a two-line preview, "New note" gets a voice button next to it
     (the same voice-first Quick note), reflections lead with what you wrote (the question sits small above it), today's
     question is a purple "?" card with an Answer pill, "A week ago you wrote" becomes a memory card, and the empty Quotes
     tab gets a button to turn over today's card. */
  if (window.__kzjournal) return; window.__kzjournal = 1;
  var Q = ''; Q += ':not(' + Array(261).join('#Q') + ')';   /* Dec 11 · same priority as 260 separate :not(#Q), checked in one step */
  var J = 'html body .kz-journal49' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var css = [
    J + ' .kznt-card,' + J + ' .kz-j2-entry,' + J + ' .kz-j2-otd,' + J + ' .kz-j2-today{animation:kzjUp .45s cubic-bezier(.2,1,.3,1) both}',
    '@keyframes kzjUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}',
    J + ' .kznt-month,' + J + ' .kz-j2-month{font:800 12px ' + F + '!important;letter-spacing:1.5px!important;text-transform:uppercase!important;color:#8E8E93!important;margin:18px 2px 10px!important}',
    /* notes */
    J + ' .kznt-new:focus,' + J + ' .kznt-new:focus-visible{outline:0!important}',
    J + ' .kzj-voice{display:inline-grid!important;vertical-align:top;margin-left:10px;height:var(--kzj-h,48px);width:52px;border:0;border-radius:16px;background:radial-gradient(circle at 35% 30%,#EBD08B,#EBC055 60%,#A9862C);display:grid;place-items:center;box-shadow:0 6px 20px rgba(235,192,85,.35);-webkit-tap-highlight-color:transparent;transition:transform .15s}',
    J + ' .kzj-voice:active{transform:scale(.92)}', J + ' .kzj-voice svg{width:22px;height:22px}',
    J + ' .kznt-card{background:#141416!important;border:0!important;border-radius:18px!important;padding:14px 16px 14px 30px!important;margin:0 0 10px!important;position:relative!important;box-shadow:none!important}',
    J + ' .kznt-card::before{content:"";position:absolute;left:14px;top:20px;width:8px;height:8px;border-radius:50%;background:var(--kzj-c,#52525B)}',
    J + ' .kznt-card .kznx-t{font:700 16px/1.3 ' + F + '!important;white-space:normal!important;display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    J + ' .kznt-card .kznx-s{font:500 12px ' + F + '!important;color:#71717A!important;margin-top:6px!important;display:block}',
    /* reflections */
    J + ' .kz-j2-today{position:relative!important;background:linear-gradient(135deg,rgba(183,156,255,.14),#141416 65%)!important;border:1px solid rgba(183,156,255,.3)!important;border-radius:20px!important;padding:18px 20px!important;box-shadow:none!important}',
    J + ' .kz-j2-today::before{content:"?";position:absolute;left:16px;top:16px;width:32px;height:32px;border-radius:10px;background:rgba(183,156,255,.18);color:#B79CFF;font:900 18px/32px ' + F + ';text-align:center}',
    J + ' .kz-j2-today .kz-j2-k{color:#B79CFF!important;font:800 11px ' + F + '!important;letter-spacing:1px!important;text-transform:uppercase}',
    J + ' .kz-j2-today b{display:block;font:700 18px/1.3 ' + F + '!important;color:#fff!important;margin-top:4px}',
    J + ' .kz-j2-today svg,' + J + ' .kz-j2-today .kz-chev{display:none!important}',
    J + ' .kzj-ans{display:inline-block;margin-top:12px;font:800 13px ' + F + ';padding:8px 14px;border-radius:12px;background:#fff;color:#000}',
    J + ' .kz-j2-entry{background:#141416!important;border:0!important;border-radius:18px!important;padding:14px 16px!important;margin:0 0 10px!important;box-shadow:none!important}',
    J + ' .kz-j2-entry::before,' + J + ' .kz-j2-entry::after{display:none!important}',
    J + ' .kz-j2-entry .kz-j2-body{display:flex!important;flex-direction:column!important;gap:6px!important}',
    J + ' .kz-j2-entry .kz-j2-k{order:0;font:700 11px ' + F + '!important;letter-spacing:1px!important;text-transform:uppercase!important;color:#71717A!important}',
    J + ' .kz-j2-entry .kz-j2-q{order:1;font:500 italic 14px/1.35 ' + F + '!important;color:#8E8E93!important}',
    J + ' .kz-j2-entry .kz-jtext{order:2;font:600 16px/1.45 ' + F + '!important;color:#fff!important;margin:0!important}',
    J + ' .kz-j2-entry textarea{background:#0E0E10!important;border:1.5px solid #2C2C2E!important;border-radius:14px!important;color:#fff!important;font:500 16px/1.45 ' + F + '!important;padding:12px 14px!important}',
    J + ' .kz-j2-entry textarea:focus{border-color:#EBC055!important;outline:0!important}',
    J + ' .kz-j2-otd{background:linear-gradient(135deg,rgba(235,192,85,.14),#141416 60%)!important;border:1px solid rgba(235,192,85,.28)!important;border-radius:20px!important;padding:16px!important}',
    J + ' .kz-j2-otd .kz-j2-k{color:#EBC976!important;font:800 11px ' + F + '!important;letter-spacing:1px!important;text-transform:uppercase}',
    J + ' .kz-j2-otd .kz-j2-q{display:block;font:500 italic 14px ' + F + '!important;color:#A1A1AA!important;margin:6px 0 4px}',
    J + ' .kz-j2-otd p{font:600 17px/1.4 ' + F + '!important;color:#fff!important}',
    /* quotes empty */
    J + ' .kzj-qgo{display:inline-flex;align-items:center;gap:8px;margin-top:14px;border:0;border-radius:14px;padding:11px 16px;background:linear-gradient(180deg,#EBC462,#EBBC46);color:#000;font:800 14px ' + F + ';box-shadow:0 6px 20px rgba(235,192,85,.35)}'
  ].join('');
  var st = document.createElement('style'); st.id = 'kzjournal-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  function colors() { var K = window.KZ, m = {}, n = []; try { (K.PATHS || []).forEach(function (p) { m[p.id] = p.c2; }); n = K.get('notes', []) || []; } catch (e) {} var by = {}; n.forEach(function (x) { by[x.id] = m[x.path] || ''; }); return by; }
  function run() {
    q = 0; var root = document.querySelector('.kz-journal49'); if (!root) return;
    var col = null;
    [].forEach.call(root.querySelectorAll('.kznt-card'), function (c, i) {
      if (!c.__kzj) { c.__kzj = 1; c.style.animationDelay = Math.min(i, 8) * 0.05 + 's'; }
      if (!c.style.getPropertyValue('--kzj-c')) { col = col || colors(); var cc = col[c.getAttribute('data-nt-id')]; if (cc) c.style.setProperty('--kzj-c', cc); }
      var s = c.querySelector('.kznx-s'); if (s && /No additional text/.test(s.textContent)) s.textContent = s.textContent.replace(/\s*No additional text\s*/, '');
    });
    [].forEach.call(root.querySelectorAll('.kz-j2-entry'), function (c, i) { if (!c.__kzj) { c.__kzj = 1; c.style.animationDelay = Math.min(i, 8) * 0.05 + 's'; } });
    var td = root.querySelector('.kz-j2-today'); if (td) { var an = td.querySelector('.kzj-ans'); if (!an) { an = document.createElement('span'); an.className = 'kzj-ans'; td.appendChild(an); } var lb = /not written/i.test((td.querySelector('.kz-j2-k') || td).textContent) ? 'Answer' : 'See my answer'; if (an.textContent !== lb) an.textContent = lb; }
    var qp = root.querySelector('[data-jpane="quotes"]');
    if (qp && /No quote notes yet/.test(qp.textContent) && !qp.querySelector('.kzj-qgo')) { var box = [].filter.call(qp.querySelectorAll('div, p'), function (e) { return /Tap Quote of the day/.test(e.textContent) && e.children.length < 3; }).pop();
      if (box) { var b = document.createElement('button'); b.type = 'button'; b.className = 'kzj-qgo'; b.textContent = '“ Turn over today’s quote'; b.addEventListener('click', function () { var K = window.KZ; if (K && K.openQuoteCard) K.openQuoteCard(); else { try { sessionStorage.setItem('kz_openq', '1'); } catch (e) {} location.href = '/'; } }); box.appendChild(b); } }
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzj-voice')) continue; soon(); return; } }).observe(document.documentElement, { childList: true, subtree: true });
  soon();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzfullnote-1208 ==== */ ;try{(function(){
  /* Dec 8 · the founder: "New note" (and "Note to self") opens the full-page journal from the mockups: the page rises,
     today's date and time sit on top, a big title line and the text under it, a bar that rides above the keyboard with
     Dictate, the area and a word count, and Done turns orange once there's something written. Saving goes through the
     normal note sheet, so notes land in the Journal exactly as before. Editing an existing note still uses the sheet. */
  if (window.__kzfn) return; window.__kzfn = 1;
  var F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var css = '.kzfn{position:fixed;top:0;left:0;right:0;height:100%;z-index:2147482000;background:#0B0B0C;color:#fff;font-family:' + F + ';transform:translateY(100%);transition:transform .45s cubic-bezier(.3,1,.4,1);display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + 12px) 22px 0}.kzfn.on{transform:none}' +
    '.kzfn-tb{display:flex;justify-content:space-between;align-items:center}.kzfn-tb button{border:0;background:none;color:#A1A1AA;font:600 16px ' + F + ';padding:8px 0}' +
    '.kzfn-tb .go{background:#2C2C2E;color:#636366;border-radius:16px;padding:8px 16px;font-weight:800;transition:all .3s}.kzfn.has .kzfn-tb .go{background:#EBC055;color:#000;box-shadow:0 6px 20px rgba(235,192,85,.4)}' +
    '.kzfn-dt{margin-top:18px;font:700 12px ' + F + ';letter-spacing:1.5px;color:#EBC976}' +
    '.kzfn input,.kzfn textarea{display:block;width:100%;background:transparent!important;border:0!important;outline:0!important;box-shadow:none!important;color:#fff!important;padding:0!important;caret-color:#EBC055;-webkit-appearance:none}' +
    '.kzfn input{font:800 28px/1.2 ' + F + '!important;margin-top:8px}.kzfn input::placeholder{color:#3F3F46}' +
    '.kzfn textarea{flex:1;resize:none;font:500 18px/1.55 ' + F + '!important;color:#D4D4D8!important;margin-top:10px;padding-bottom:16px!important;min-height:0;overflow-y:auto}.kzfn textarea::placeholder{color:#3F3F46}' +
    '.kzfn-bar{flex:none;margin:0 -10px;padding:8px 0 calc(env(safe-area-inset-bottom,0px) + 12px);display:flex;gap:8px;align-items:center}.kzfn.kb .kzfn-bar{padding-bottom:10px}' +
    '.kzfn-bar > button{height:40px;border-radius:20px;border:0;background:#1F1F22;display:inline-flex;align-items:center;gap:7px;padding:0 13px;font:700 13px ' + F + ';color:#D4D4D8}' +
    '.kzfn-bar > button.on{background:rgba(235,192,85,.18);color:#EBC976;box-shadow:inset 0 0 0 1.5px #EBC055}.kzfn-bar > button i{width:9px;height:9px;border-radius:50%;background:var(--c,#52525B)}' +
    '.kzfn-bar em{margin-left:auto;font:600 12px ' + F + ';font-style:normal;color:#636366}' +
    '.kzfn-areas{position:absolute;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 66px);display:flex;flex-wrap:wrap;gap:8px;padding:10px;border-radius:18px;background:#1C1C1E;box-shadow:0 10px 40px rgba(0,0,0,.6);opacity:0;transform:translateY(8px);pointer-events:none;transition:all .25s}.kzfn-areas.open{opacity:1;transform:none;pointer-events:auto}' +
    '.kzfn-areas button{display:inline-flex;align-items:center;gap:7px;border:0;border-radius:12px;padding:9px 12px;background:#2C2C2E;color:#E4E4E7;font:700 14px ' + F + '}.kzfn-areas button i{width:9px;height:9px;border-radius:50%;background:var(--c)}.kzfn-areas button.on{background:color-mix(in srgb,var(--c) 18%,#1C1C1E);box-shadow:inset 0 0 0 1.5px var(--c);color:#fff}' +
    '.kzfn-mic.on{animation:kzfnMic 1.2s ease-in-out infinite}@keyframes kzfnMic{50%{box-shadow:inset 0 0 0 1.5px #EBC055,0 0 16px rgba(235,192,85,.5)}}';
  var st = document.createElement('style'); st.id = 'kzfn-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function post(m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var MIC = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  window.KZfullNote = function () {
    if (document.querySelector('.kzfn')) return;
    var K = window.KZ, P = (K && K.PATHS) || [], SR = window.SpeechRecognition || window.webkitSpeechRecognition, now = new Date();
    try { if (K.now) now = new Date(K.now()); } catch (e) {}
    var dt = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase() + ' · ' + now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    var o = document.createElement('div'); o.className = 'kzfn'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'New note');
    o.innerHTML = '<div class="kzfn-tb"><button type="button" data-f="x">Cancel</button><button type="button" class="go" data-f="ok">Done</button></div>' +
      '<div class="kzfn-dt">' + esc(dt) + '</div><input maxlength="120" placeholder="Title, or just start writing" aria-label="Title"><textarea maxlength="4000" placeholder="What’s on your mind?" aria-label="Note"></textarea>' +
      '<div class="kzfn-areas">' + P.map(function (p) { return '<button type="button" data-p="' + esc(p.id) + '" style="--c:' + esc(p.c2) + '"><i></i>' + esc(p.name) + '</button>'; }).join('') + '</div>' +
      '<div class="kzfn-bar">' + (SR ? '<button type="button" class="kzfn-mic" data-f="mic" aria-label="Dictate">' + MIC + '</button>' : '') + '<button type="button" data-f="area"><i></i><span>Area</span></button><em data-f="wc">0 words</em></div>';
    document.body.appendChild(o); post({ type: 'pageScroll', on: false });
    requestAnimationFrame(function () { o.classList.add('on'); });
    var ti = o.querySelector('input'), ta = o.querySelector('textarea'); [[ti, ['font-size:28px', 'font-weight:800', 'line-height:1.2', 'color:#fff', 'margin-top:8px']], [ta, ['font-size:18px', 'font-weight:500', 'line-height:1.55', 'color:#D4D4D8', 'margin-top:10px']]].forEach(function (a) { [].concat(a[1], ['background:transparent', 'border:0', 'padding:0', 'box-shadow:none', 'outline:0', 'width:100%']).forEach(function (d) { var i = d.indexOf(':'); a[0].style.setProperty(d.slice(0, i), d.slice(i + 1), 'important'); }); }); var bar = o.querySelector('.kzfn-bar'), ar = o.querySelector('.kzfn-areas'), area = '', rec = null, on = false, base = '', dFrom = 0, pol = 0;
    ti.focus(); setTimeout(function () { if (document.activeElement !== ti && document.activeElement !== ta) ti.focus(); }, 380);
    function upd() { var n = (ti.value + ' ' + ta.value).trim().split(/\s+/).filter(Boolean).length; o.querySelector('[data-f="wc"]').textContent = n + (n === 1 ? ' word' : ' words'); o.classList.toggle('has', n > 0); }
    // Dec 8 · the page follows the visible area above the keyboard, so when iOS scrolls to the caret nothing slides off the top
    function place() { var vv = window.visualViewport; if (!vv) return; var kb = innerHeight - vv.height > 80; o.style.top = vv.offsetTop + 'px'; o.style.height = vv.height + 'px'; o.classList.toggle('kb', kb); ar.style.bottom = (kb ? 60 : 66) + 'px'; }
    if (window.visualViewport) { visualViewport.addEventListener('resize', place); visualViewport.addEventListener('scroll', place); } place();
    ti.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ta.focus(); } });
    ti.addEventListener('input', upd); ta.addEventListener('input', upd);
    function stopMic() { on = false; var m = o.querySelector('.kzfn-mic'); if (m) m.classList.remove('on'); if (rec) try { rec.stop(); } catch (e) {} }
    function startMic() { rec = new SR(); rec.continuous = true; rec.interimResults = true; rec.lang = navigator.language || 'en-US'; base = ta.value ? ta.value.replace(/\s*$/, ' ') : ''; dFrom = base.length; ta.__kzundo = null;
      rec.onresult = function (e) { var fin = '', mid = ''; for (var i = e.resultIndex; i < e.results.length; i++) { var t = e.results[i][0].transcript; if (e.results[i].isFinal) fin += t; else mid += t; } base = window.KZdict(rec, ta, base, fin, mid); upd(); };
      rec.onend = function () { if (rec.__shown != null && ta.value !== rec.__shown) { base = ta.value.replace(/\s*$/, ' '); rec.__mid = ''; } if (rec.__mid && rec.__mid.trim()) { base += rec.__mid.trim() + ' '; rec.__mid = ''; } rec.__shown = null; if (on) try { rec.start(); } catch (e) { stopMic(); } };
      try { rec.start(); on = true; o.querySelector('.kzfn-mic').classList.add('on'); post({ type: 'haptic', n: 1 }); } catch (e) { stopMic(); } }
    var wc = o.querySelector('[data-f="wc"]');
    function pstate(st) { wc.classList.toggle('kzvn-undo', st === 'done'); if (st === 'busy') wc.textContent = 'Cleaning up…'; else if (st === 'done') wc.textContent = 'Cleaned up · Undo'; else upd(); }
    function endMic(then) { var r = rec, was = on; stopMic(); if (!was || !window.KZpolishAfter) { if (then) then(); return; } pol = 1; window.KZpolishAfter(r, ta, dFrom, pstate, function () { var s2 = pol === 2; pol = 0; if (s2) save(); else if (then) then(); }); }
    wc.addEventListener('click', function () { if (wc.classList.contains('kzvn-undo') && window.KZpolishUndo(ta)) { wc.classList.remove('kzvn-undo'); upd(); } });
    function close(cb) { stopMic(); ti.blur(); ta.blur(); o.classList.remove('on'); post({ type: 'pageScroll', on: true });
      if (window.visualViewport) { visualViewport.removeEventListener('resize', place); visualViewport.removeEventListener('scroll', place); }
      setTimeout(function () { o.remove(); if (cb) cb(); }, 420); }
    function save() {
      if (on) { endMic(save); return; } if (pol) { pol = 2; return; }
      var t = ti.value.trim(), x = ta.value.trim(); if (!t && !x) { close(); return; }
      if (!t) { var first = x.split(/\n/)[0]; if (first.length <= 60 && x.indexOf('\n') > 0) { t = first; x = x.slice(first.length).trim(); } }
      stopMic(); document.documentElement.classList.add('kzvn-saving'); window.__kzfnBypass = 1;
      try { K.openNote(); } catch (e) {}
      setTimeout(function () {
        var sh = document.querySelector('.kznt-sheet'), tb = sh && sh.querySelector('.kznt-title'), box = sh && sh.querySelector('.kznt-txt');
        if (tb) { tb.value = t; tb.dispatchEvent(new Event('input', { bubbles: true })); }
        if (box) { box.value = x || (tb ? '' : t); box.dispatchEvent(new Event('input', { bubbles: true })); }
        if (area && sh) { var c = sh.querySelector('[data-nt-path="' + area + '"]'); if (c) c.click(); }
        setTimeout(function () { var s = sh && sh.querySelector('[data-nt="save"]'); if (s) { s.disabled = false; s.click(); } window.__kzfnBypass = 0;
          setTimeout(function () { document.documentElement.classList.remove('kzvn-saving'); }, 400); post({ type: 'haptic', n: 2 }); close(); }, 120);
      }, 260);
    }
    o.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) { if (!e.target.closest('input,textarea')) ar.classList.remove('open'); return; }
      var f = b.getAttribute('data-f'), p = b.getAttribute('data-p');
      if (p !== null && b.closest('.kzfn-areas')) { area = area === p ? '' : p; [].forEach.call(ar.querySelectorAll('button'), function (x) { x.classList.toggle('on', x.getAttribute('data-p') === area); });
        var ab = o.querySelector('[data-f="area"]'), pp = P.filter(function (z) { return z.id === area; })[0]; ab.style.setProperty('--c', pp ? pp.c2 : '#52525B'); ab.querySelector('span').textContent = pp ? pp.name : 'Area'; ab.classList.toggle('on', !!pp); ar.classList.remove('open'); post({ type: 'haptic', n: 1 }); return; }
      if (f === 'x') close(); else if (f === 'ok') save(); else if (f === 'area') ar.classList.toggle('open'); else if (f === 'mic') { if (on) endMic(); else if (!pol) startMic(); }
    });
  };
  document.addEventListener('click', function (e) {
    if (window.__kzfnBypass) return;
    var t = e.target.closest && e.target.closest('.kznt-new, .kznt-entry, [data-nt-new]'); if (!t) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var sh = t.closest('.kz-addsheet'); if (sh) { var x = sh.querySelector('.kz-iconbtn, [data-kz-close]'); if (x) x.click(); }
    setTimeout(window.KZfullNote, sh ? 260 : 0);
  }, true);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzrq2-1208 ==== */ ;try{(function(){/* Dec 8 · the founder: Today's question pops up black like the note page, with a faint white edge glow so it stands out, and the line under it just says "Saved to your journal." */var st=document.createElement('style');st.id='kzrq2';st.textContent='html body .kz-rmodal:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q) .kz-qm-in{background:#000!important;background-image:radial-gradient(120% 60% at 50% 0%,rgba(255,255,255,.07),transparent 60%)!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1),inset 0 1px 30px rgba(255,255,255,.05),0 -10px 40px rgba(255,255,255,.04)!important;border:0!important}html body .kz-rmodal:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q) textarea{background:#111!important;border:1.5px solid #2C2C2E!important;border-radius:16px!important}html body .kz-rmodal:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q) textarea:focus{border-color:#EBC055!important;outline:0!important}';(document.head||document.documentElement).appendChild(st);function fix(){[].forEach.call(document.querySelectorAll('[data-r="msg"]'),function(m){if(/^Private to you\./.test(m.textContent.trim()))m.textContent='Saved to your journal.';});}fix();new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true,characterData:true});})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzdalook-1208 ==== */ ;try{(function(){
  /* Dec 8 · the founder: the Quote / Question sheet loses the empty space at the bottom and gets motion. The sheet hugs
     its two cards, the cards rise in one after the other, the quote card gets a big orange quote mark and the question
     card an "Answer" pill, and a press squeezes the card. */
  if (window.__kzdalook) return; window.__kzdalook = 1;
  var Q = ''; Q += ':not(' + Array(61).join('#Q') + ')';   /* Dec 11 · same priority as 60 separate :not(#Q), checked in one step */
  var D = 'html body .kzda-sh' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var css = [
    D + ' .kzda-in{height:auto!important;min-height:0!important;max-height:none!important;padding:10px 16px calc(env(safe-area-inset-bottom,0px) + 10px)!important;margin:0!important;transition:transform .42s cubic-bezier(.2,1.1,.3,1)!important}',
    D + ' .kzda-in::after{display:none!important}',
    D + ' .kzda-in{display:flex!important;flex-direction:column!important;gap:10px!important}', D + ' .kzda-in > .kzda-g{margin:0 auto 2px!important}', D + ' .kzda-in > button{margin:0!important;flex:none!important}',
    D + ' .kzda-in button::after{display:none!important}', D + ' .kzda-in button,' + D + ' .kzda-in button *{text-align:left!important}', D + ' .kzda-in button{position:relative;overflow:hidden;background:#2A2A2D!important;background-image:none!important;box-shadow:none!important;border:0!important;border-radius:20px!important;padding:16px 16px 16px 58px!important;margin:0 0 10px!important;opacity:0;transform:translateY(24px);transition:transform .15s!important}',
    D + '.on .kzda-in button{animation:kzdaUp .5s cubic-bezier(.2,1,.3,1) forwards}',
    D + '.on .kzda-in button:nth-of-type(2){animation-delay:.08s}',
    '@keyframes kzdaUp{to{opacity:1;transform:none}}',
    D + ' .kzda-in button:active{transform:scale(.97)!important}',
    D + ' .kzda-in button:last-child{margin-bottom:0!important}',
    D + ' .kzda-in button::before{position:absolute;left:16px;top:16px;width:30px;height:30px;border-radius:10px;display:grid;place-items:center;font:900 20px/30px ' + F + ';text-align:center}',
    D + ' .kzda-in button[data-da="q"]::before{content:"“";background:rgba(235,192,85,.16);color:#EBC055;font-size:28px;line-height:38px}',
    D + ' .kzda-in button[data-da="a"]::before{content:"?";background:rgba(183,156,255,.16);color:#B79CFF}',
    D + ' .kzda-in button b{display:block;font:800 13px ' + F + '!important;letter-spacing:1px;text-transform:uppercase;color:#8E8E93!important;margin-bottom:6px}',
    D + ' .kzda-in button span{display:block;font:600 18px/1.35 ' + F + '!important;color:#fff!important}',
    D + ' .kzda-in button[data-da="q"] span{font-style:italic}',
    D + ' .kzda-go{display:inline-block;margin-top:12px;font:800 13px ' + F + ';padding:8px 14px;border-radius:12px;background:#fff;color:#000}',
    D + ' .kzda-in button[data-da="q"] .kzda-go{background:rgba(235,192,85,.16);color:#EBC976}',
    D + ' .kzda-in button[data-da="n"]::before{content:"✎";background:rgba(110,181,138,.16);color:#6FB58A;font-size:17px}',
    D + '.on .kzda-in button:nth-of-type(3){animation-delay:.16s}',
    D + ' .kzda-in button[data-da="n"] .kzda-go{background:rgba(110,181,138,.16);color:#8FD3A8}'
  ].join('');
  var st = document.createElement('style'); st.id = 'kzdalook-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  new MutationObserver(function () {
    var s = document.querySelector('.kzda-sh'); if (!s || s.__kzda) return; s.__kzda = 1;
    var q = s.querySelector('[data-da="q"]'), a = s.querySelector('[data-da="a"]');
    if (q) q.insertAdjacentHTML('beforeend', '<i class="kzda-go" style="font-style:normal">' + (/Tap to turn/.test(q.textContent) ? 'Turn it over' : 'Open card') + '</i>');
    if (a) a.insertAdjacentHTML('beforeend', '<i class="kzda-go" style="font-style:normal">' + (/✓/.test(a.textContent) ? 'See my answer' : 'Answer') + '</i>');
    var inn = s.querySelector('.kzda-in');
    if (false && inn && !inn.querySelector('[data-da="n"]')) {   // Dec 12 · the founder: Quick note moved to its own button on Today; the mark opens just the quote and the question
 inn.insertAdjacentHTML('beforeend', '<button type="button" data-da="n"><b>Quick note</b><span>Just a thought? Speak it or write it down.</span><i class="kzda-go" style="font-style:normal">Speak or write</i></button>');
      inn.querySelector('[data-da="n"]').addEventListener('click', function () { setTimeout(function () { var K = window.KZ; if (window.KZvoiceNote) window.KZvoiceNote(); else if (K && K.openNote) K.openNote(); }, 280); }); }
  }).observe(document.documentElement, { childList: true, subtree: true });
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kznlook-1208 ==== */ ;try{(function(){
  /* Dec 8 · the founder: the Reminders sheet in Settings gets the new reminders look: black sheet with a faint white edge,
     an orange bell on top, two lock-screen previews that follow your morning / evening times (a preview dims when that
     reminder is off), orange day chips and day bar, sun / moon on the rows. Calm: everything fades in once, no loops. */
  if (window.__kznlook) return; window.__kznlook = 1;
  var Q = ''; Q += ':not(' + Array(81).join('#Q') + ')';   /* Dec 11 · same priority as 80 separate :not(#Q), checked in one step */
  var N = 'html body .kzn-sheet' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var ICON = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAIAAABMXPacAAAMO0lEQVR4Xu2ce2wU1RfHZ+bOvtiWXdhtSi1EW0hDoBZd1LQ+QgkxSxABiakIUgs1Yv0DYotWjGgx5VHoCokJiRILahPoH6YpiI/GQCKQIErCy4AajWmq/UPcbrKluzNzH7+Ug/Ob7MJ2LbvdGbif/8oOu7Pne+455557ZgWBw+FwOBwOh8PhcDgcDofD4XA4HA6Hw+FwOBwOh8PhcDgcDocjCKIocjNw7lZEUbTZbOJ17lYb5AhJkgRBePDBB/ft2ycIN/7kjB+SJImi+N577zHGFi5cKAgCQmj8Pv4uB9x/3rx5R48ejUQily5dstlsIIlFLTPyfayCKIqMMZfLtXr1aozx0NDQ7NmzX3nlFUopCGNFrHTfkiQxxpYvX37vvffG43FZlimlmzdvLiwsZIxZVAPLCCBJEqW0qKjomWeeGRoaQghJkkQIKSgoaGlpoZRaNApZRgBBEBhjtbW1+fn5hBAwN0JIUZT6+vpAIEAIsWI2toYA4P5z5syprq4G94dwL4oipdRms7W3t1sxAYyU0Va5b4TQmjVrGGPGGxZFUZZlRVHmz59fU1NjxUVgAQHA/YPBYHl5+fDwcHKyhXWwfft2t9vNGLNWMjC7AFB6Tpw4ceXKlQnW1w0tSZKqqqWlpRs3brRcSWoNAZ5//vkpU6aoqqobPcHNEUIY440bN5aUlFhLA1MLAMGnpKTkqaeeikajKYocURQxxnl5edu3b7dWFDK1AMCaNWscDgelNHW9IMuyqqrPPfdcdXW1hbKxeQUA96+qqqqsrIxGo8m5FySBjrSxL93e3g5rxRLZ2KQCgO0cDkddXZ2qqtBuE0VRuo4oigghl8uVUJUihFRVnTt37ksvvUQIsURzwqQCgPsvXbp0xowZiqIghHQfh37cH3/8EQqFoEZK2BkQQrZs2eLz+SyRDMwoANT1BQUFNTU1w8PDsiwbTQxb356eni1btly5cgVacvoFkiRhjAsLCzdv3myJcsikAkDbZ9KkSZqmJVg/Ly/v7Nmz3333nSAITU1NyYEeStKGhoby8nLzZ2PTCQDBZ9asWU8++WRy6SmKIxGmo6MDYyzL8pdffvnFF1/YbDa9Pac3iOx2uyUaRKYTAI556+vrk+M7ISQ/P7+3t/fy5ctwNiCK4uuvvw5JAv7Uu6SqqgaDwaVLl5p8EZhLAHD/BQsWPPDAA9euXTOWMYwxm80WDoc/++wz0AbqnCtXrnzwwQcIIUKI3iIFGGM7d+50Op1mzsYmEgBMlpeXV1tbG4/HE4pISkeif1dX19WrV8H9BWHkHyVJ2rp168DAQEI2RghpmlZWVrZhwwYzZ2MTCQBmrampKS4uVhTF2PZhjE2YMOGXX345fPgwrBJwdjiJjEQib7/9tq6KDiyLTZs2FRcXm1YDswgA54vTpk1btmyZMffqMthsto6ODlVVwe66lTHGCKEDBw788MMPkI31lyBjezyebdu2mTYKmUUAYO3atS6XC4yoZ1RCSF5e3vHjx7///nuj+yeUp42NjclzWrIsY4xXr15dVVVlzmxsCgHArJWVlU888QScOOqOD7l3cHBw7969yXURAJY9efLkwYMH9XJIlwd8//333zdnayj3AoBd7HZ7XV0dbLuMlqKUut3ugwcPhsPh5CifYOU333xzaGgI/rv+JpCNKysra2trCSEJ++qck3sBwP2ffvrpsrKyWCxmbPpTSl0u188//3zkyJFbBR8AcmxfX19bWxukE2N/FHobW7du9Xg8ZhtgybEAYBq/379ixYpr164lH7nIstzR0QErI6HvlgBoEAqFfv/9d4QQGBrWATSIiouL33rrLbOVQ7kXgDH2wgsvTJ48WdM0Y/CB3Hvy5MkzZ86kdn+9JBVFMRaLvfHGG3q2MO6NCSHr168vKyszlQa5FADMOnPmzGAwGI1GE6IzQigWi3V0dKQfpiEbf/7558eOHdP3xnpKoJQ6nc5du3aZqiTNpQCQKuvr65OzK7R9enp6+vr6IJ6kL4MgCI2NjRhjPWrpDSJN05YsWbJw4ULzlKQ5EwDMOn/+/EAgkND2oXSkl/nnn38eOnQIkkT61gfLnj9/ft++fbpyCZvq9vZ2u91uknWQGwHArG63+8UXX4S2j24jSJ4ej+fTTz+FmjJ17k0G+hPvvPPOP//8o+tnzMazZ89uaGiglJphljRnAjDGnn322WnTphnbPoQQh8Nht9t3797d29ubTu5NBiS8evXqu+++mxzc4D1hqN0M2TgHD5aAUe655569e/dCmIZahRAyceLE/v7+UCh04cKFMfi+jn6Cf/bs2YqKCohLeijDGNvt9o8++mjdunXGPnZOyM0KYIzV1dW53W7YMVFKGWNer/fEiRMbNmy4cOECdBTGbBEQFWPc1NSU/CbQIFq7dq0ZhtrHWwCIAIFAYN68edD1hLDjcDg+/PDDlpaWSCQCW9kxWx8Ar//222+7u7vhU4ybDMaYLMuhUOg2P+X2Ge8QBIM9e/bsmTFjRiwWg8HbgYGBUCh07tw5iE634/tG4N1KS0svXrzocDgSjAWBaMWKFV1dXTkMROO6AiAQL1q0aNasWVDheL3eU6dOrV+//ty5c/BqpqwPDSKE0G+//bZ79+7kVWXpofaxAInR6/UeOnSop6fn6NGjX3311cqVK+G9sjTFBsN0+fn5fX19hBBN08i/YIzj8ThjrKWl5a542BhM/Oqrr/b29n7zzTednZ2BQMB48JIloNhftWoVY0xVVaMAmqZhjKPRaElJCUiVpXvIPfDdSktLDx8+fOzYsdbWVp/PN25+BxqcOHFC1wD/i6IojLGurq5xu5ncAAK0tbUdP34822EnGRDg4Ycf1qOQLgDGWFVVxlh1dfUdqwFYPxgMdnd3z507dxzCzq00+PjjjxljiqIYBVAUhVL6448/ouuY8+Ry7EDu9fv9jY2NRUVFufIyKH+LiorC4TDGN6K/DmTjl19+OVe3l0XAofx+v91uz161kw5w3tDU1HTTRYAxHhgY8Pl8lv7pj1HI7eqGOsfhcPz000+UUlVVYQVo14Fd4Z49e+7ARZCToH9TIBsvWrQIyiGjAOp1FEUpLy+/MzUwCaDBkSNH9EAEK0DTNMgEX3/9NRcgi0CInzlzZjwe17QRx9cF0DQNtgVLlizhGmQRWARwOh+LxRIEIIRcvnzZ6XTeydk4t0A29nq9/f39GI/sA4waDA8PM8aam5v5IsgisAjg51cgFgGQhzVNGxwcnDp16h3eIMot8Jtbp0+f1jWAQkhVVVgEn3zyCV8EWQQWwWOPPUYpBa/XBVBVNR6PE0KqqqruNA3+/7sCJgD2xp2dnYyx4eFhowCwLzt16pQkSWaYXskAxnFlU1FcXByJRKAGTdagtrZWEG60MbLBOJ0J64euLpfLPAPicDSvKEpzc3NraytMKBlHxBBCf/31V0VFRTQazeBhtZHxEACs7/P5tm3bVlFRoShKirOnLPWLUh81E0JKS0v9fr/T6dQHMhhjmqa53e4dO3Zs2rQpSwf32RUAHIpS+uijj+7atWv69On6GGgKQ2dWg9Sm11+Nx+MIIZ/P5/F4GGMwHqDPFwUCgV9//fW/DqqmQxYF0F2moaGhubkZEp0xoY1q6FEvSE2apgdgEI8xlp+f7/f74QcnYLrL7XZ3d3cvX748G4sgWwLAvfr9/ra2tsWLFw8ODt7014VHNfGoF9yUdGZbbnUNpVSW5YKCAhjcg/EWl8sVDAZ7e3szrkHmBdCHqx5//PGdO3fed999g4ODKY760jRxOpelY3dg1KedBEHwer2TJ08WRVHTNKfTefHixUceeQRjnNlsnOFBDH246rXXXuvs7JwyZUo4HE590Jrm94HLUpNOzE39cXrcF0UxHA739/fHYjG73R6LxebMmbNu3bqMD1RncgVAGJ06deqOHTsWLFiQEHZGdeFRL7hNRl0fyRdAxTxp0iSPxyPLcjgcvv/++//++++xzc3flIwJAKfeixcvbm1tLSwsjEQiyY6fjonTuWYMjMH6OoSQCRMmeL1el8u1f/9+eKbq9seHbyT/MXyZW2Gz2R566CFKaSwWu53noTOuwajWTw08u4AQgl/PPHPmzH96aopjajK5AnI7dTIOQJLj7s/hcDgcDofD4XA4HA6Hw+FwOBwOh8PhcDgcDofD4XA4HA7HtPwPYqKFWKlrWqwAAAAASUVORK5CYII='; window.KZ_ICON = ICON;
  var css = [
    N + ' .kzsw{background:#000!important;background-image:radial-gradient(120% 40% at 50% 0%,rgba(255,255,255,.07),transparent 60%)!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1),inset 0 1px 30px rgba(255,255,255,.05)!important}',
    N + ' .kznl-bell{width:64px;height:64px;border-radius:20px;background:#EBC055;display:grid;place-items:center;margin:4px auto 10px;box-shadow:0 8px 28px rgba(235,192,85,.35);animation:kznlIn .45s cubic-bezier(.2,1,.3,1) both,kznlRing .9s .35s ease-in-out both;transform-origin:50% 12%}',
    '@keyframes kznlIn{from{opacity:0;transform:translateY(10px) scale(.9)}to{opacity:1;transform:none}}',
    '@keyframes kznlRing{0%,100%{rotate:0deg}20%{rotate:12deg}40%{rotate:-10deg}60%{rotate:6deg}80%{rotate:-3deg}}',
    N + ' .kzn-card{background:#111!important;border:0!important;border-radius:16px!important}',
    N + ' .kzn2-master{background:linear-gradient(135deg,rgba(235,192,85,.14),#111 65%)!important;box-shadow:inset 0 0 0 1px rgba(235,192,85,.25)!important}',
    N + ' .kzn-lab{font:800 11px ' + F + '!important;letter-spacing:1.2px!important;color:#8E8E93!important}',
    N + ' .kzn-days .kzn-chip{background:#1F1F22!important;color:#A1A1AA!important;border:0!important}',
    N + ' .kzn-days .kzn-chip.on{background:#EBC055!important;color:#000!important}',
    N + ' .kzn-seg{background:#111!important;border:0!important}', N + ' .kzn-seg.kzn2-int,' + N + ' .kzn2-every .kzn-seg{border-radius:16px!important;overflow:hidden!important;padding:3px!important}', N + ' .kzn2-every{border-radius:16px!important}', N + ' .kzsw{overflow-anchor:none!important}', 'html body .kzn-sheet.kznl-seen' + Q + ' *{animation:none!important}', N + ' .kzn-seg .kzn-chip.on{background:#fff!important;color:#000!important}',
    N + ' .kzn3-on{background:linear-gradient(90deg,#EBC669,#EBBC46)!important;box-shadow:0 0 12px rgba(235,192,85,.45)}',
    N + ' .kzn3-tk{background:#fff!important;width:10px!important;height:10px!important;border-radius:50%!important;margin-left:-5px;box-shadow:0 0 0 3px #000}',
    N + ' input[type="time"]{background:#1F1F22!important;border:0!important;color:#fff!important;border-radius:10px!important;font-weight:700!important}',
    N + ' .kznl-i{font-size:16px;margin-right:6px}',
    N + ' .kznl-pv{display:flex;flex-direction:column;gap:8px;margin:2px 0 14px;animation:kznlIn .45s .1s both}',
    N + ' .kznl-n{display:flex;gap:10px;align-items:flex-start;background:rgba(60,60,64,.5);border-radius:18px;padding:11px 13px;transition:opacity .25s}',
    N + ' .kznl-n.off{opacity:.3}',
    N + ' .kznl-n .ic{width:34px;height:34px;border-radius:9px;background:#000 url(' + ICON + ') center/cover no-repeat;flex:none;font-size:0;color:transparent;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}',
    N + ' .kznl-n .tx{flex:1;min-width:0}', N + ' .kznl-n .h{display:flex;justify-content:space-between;font:600 12px ' + F + ';color:#A1A1AA}',
    N + ' .kznl-n b{display:block;font:700 14px/1.3 ' + F + ';color:#fff;margin-top:1px}',
    N + ' .kznl-n span.m{display:block;font:500 13px/1.3 ' + F + ';color:#D4D4D8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  ].join('');
  var st = document.createElement('style'); st.id = 'kznlook-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var BELL = '<svg width="30" height="30" viewBox="0 0 24 24" fill="#1a0a00"><path d="M12 3a6 6 0 0 0-6 6v3.5L4.5 15v1h15v-1L18 12.5V9a6 6 0 0 0-6-6z"/><rect x="9.5" y="17.5" width="5" height="2.4" rx="1.2"/></svg>';
  function t12(v) { var m = /^(\d{1,2}):(\d{2})/.exec(v || ''); if (!m) return v || ''; var h = +m[1], ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + m[2] + ' ' + ap; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function left() { var K = window.KZ, a = []; try { a = (K.goals() || []).filter(function (g) { return !g.archived && g.kind !== 'long'; }).map(function (g) { return g.name; }); } catch (e) {} return a; }
  function run() {
    q = 0;
    [].forEach.call(document.querySelectorAll('.kzn-sheet .kzsw'), function (sw) {
      var t = sw.querySelector('#kzn-t'); if (t && !sw.querySelector('.kznl-bell')) { var b = document.createElement('div'); b.className = 'kznl-bell'; b.innerHTML = BELL; t.parentNode.insertBefore(b, t); }
      var body = sw.querySelector('.kzn-body'); if (!body) return;
      var pv = body.querySelector('.kznl-pv'), nm = left();
      if (!pv) { pv = document.createElement('div'); pv.className = 'kznl-pv'; pv.innerHTML = '<div class="kznl-n" data-w="am"><div class="ic"></div><div class="tx"><div class="h"><span>KAIZEN</span><span data-t></span></div><b>Today’s plan: ' + nm.length + ' things</b><span class="m">' + esc(nm.slice(0, 3).join(', ') || 'Your first step is waiting') + '</span></div></div>' +
        '<div class="kznl-n" data-w="pm"><div class="ic"></div><div class="tx"><div class="h"><span>KAIZEN</span><span data-t></span></div><b>2 left today</b><span class="m">Finish them before bed and keep the streak.</span></div></div>'; body.insertBefore(pv, body.firstChild); if (sw.__y != null && Date.now() - sw.__yt < 1500) { sw.scrollTop = sw.__y; var yy = sw.__y; requestAnimationFrame(function () { if (Math.abs(sw.scrollTop - yy) > 2) sw.scrollTop = yy; }); } }
      var shl = sw.closest('.kzn-sheet'); if (shl && !shl.__kznls) { shl.__kznls = 1; setTimeout(function () { shl.classList.add('kznl-seen'); }, 1200); }
      ['am', 'pm'].forEach(function (w) {
        var tin = sw.querySelector('input[data-n="' + w + '"]'), on = sw.querySelector('input[data-n="' + w + 'On"]'), n = pv.querySelector('[data-w="' + w + '"]');
        if (!n) return; var tt = n.querySelector('[data-t]'), v = t12(tin && tin.value) || (w === 'am' ? '8:00 AM' : '8:00 PM'); if (tt.textContent !== v) tt.textContent = v;
        var off = on ? !on.checked : false; if (n.classList.contains('off') !== off) n.classList.toggle('off', off);
      });
      [['Morning', '☀️'], ['Evening', '🌙']].forEach(function (r) { [].forEach.call(sw.querySelectorAll('.kzn2-r > span > b'), function (b) { if (b.textContent.trim() === r[0] && !b.querySelector('.kznl-i')) b.insertAdjacentHTML('afterbegin', '<i class="kznl-i" style="font-style:normal">' + r[1] + '</i>'); }); });
    });
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  // Dec 8 · run in the same tick as the sheet's own repaint (no flash), then put the scroll back where your finger was
  function grab(e) { var sw = e.target.closest && e.target.closest('.kzn-sheet .kzsw'); if (sw) { sw.__y = sw.scrollTop; sw.__yt = Date.now(); } }
  document.addEventListener('touchstart', grab, true); document.addEventListener('pointerdown', grab, true); document.addEventListener('click', grab, true);
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kznl-pv')) continue; run(); return; } }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('input', soon, true); document.addEventListener('change', soon, true);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzmorach-1208 ==== */ ;try{(function(){
  /* Dec 8 · the founder: keep "More achievements" but make it look better: each kind is a card with its current medal
     (same tiered medals as the climb), "next at N", and a progress bar to the next medal. No looping motion. */
  if (window.__kzmorach) return; window.__kzmorach = 1;
  var Q = ''; Q += ':not(' + Array(61).join('#Q') + ')';   /* Dec 11 · same priority as 60 separate :not(#Q), checked in one step */ var A = 'html body .kzsc' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var css = [A + ' .kzsc-cat{display:flex!important;align-items:center!important;gap:14px!important;background:#141416!important;border:0!important;border-radius:18px!important;padding:14px!important;margin:0 0 10px!important}',
    A + ' .kzsc-cat > .kzma-m{flex:none}', A + ' .kzsc-cat > .kzma-b{flex:1;min-width:0}',
    A + ' .kzsc-cat .kzsc-ch{display:flex;justify-content:space-between;align-items:baseline}', A + ' .kzsc-cat .kzsc-ch b{font:700 16px ' + F + '}', A + ' .kzsc-cat .kzsc-ch em{font:700 12px ' + F + ';font-style:normal;color:#8E8E93}',
    A + ' .kzsc-cat .kzsc-cs{font:500 12px/1.35 ' + F + '!important;color:#8E8E93!important;margin-top:3px}',
    A + ' .kzsc-cat .kzsc-dots{display:none!important}',
    A + ' .kzma-bar{height:5px;border-radius:3px;background:#26262A;margin-top:9px;overflow:hidden}', A + ' .kzma-bar i{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,#EBC669,#EBBC46)}'].join('');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function run() { q = 0;
 var K = window.KZ, MD = window.KZmedal; if (!K || !MD || !K.achCats) return; var cats = []; try { cats = K.achCats(); } catch (e) { return; }
    [].forEach.call(document.querySelectorAll('.kzsc .kzsc-cat'), function (el, i) { if (el.__kzma) return; var c = cats[i]; if (!c) return; el.__kzma = 1;
      var lv = c[3], have = lv.filter(function (x) { return c[2] >= x; }).length, nx = lv[have], prev = have ? lv[have - 1] : 0, f = have / lv.length;
      var tier = f >= 1 ? 'kaizen' : f >= .85 ? 'obsidian' : f >= .7 ? 'diamond' : f >= .55 ? 'platinum' : f >= .35 ? 'gold' : f >= .15 ? 'silver' : 'bronze';
      var lab = have ? (prev >= 1000 ? (prev / 1000) + 'k' : prev) : '–';
      var m = document.createElement('div'); m.className = 'kzma-m'; m.innerHTML = MD.medal(tier, lab, 52, { locked: !have, noshine: 1 });
      var b = document.createElement('div'); b.className = 'kzma-b'; while (el.firstChild) b.appendChild(el.firstChild);
      var pct = nx ? Math.max(4, Math.min(100, Math.round(100 * (c[2] - prev) / Math.max(1, nx - prev)))) : 100;
      b.insertAdjacentHTML('beforeend', '<div class="kzma-bar"><i style="width:' + pct + '%"></i></div>'); el.appendChild(m); el.appendChild(b); });
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzsc-cat')) continue; soon(); return; } }).observe(document.documentElement, { childList: true, subtree: true }); soon();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzsheetlook-1208 ==== */ ;try{(function(){
  /* Dec 8 · the founder: the add sheet (Goal / Daily habit / To-do / Quit) gets the new look from the mockup, without the
     motion: dark fields with an orange focus, idea chips that wrap instead of running off the edge, Kaizen 66 as a card
     with a flame whose "replaces …" warning only shows once it's switched on, Break it down as a card, day chips that
     fill orange, and a solid orange add button. */
  if (window.__kzsheetlook) return; window.__kzsheetlook = 1;
  var Q = ''; Q += ':not(' + Array(141).join('#Q') + ')';   /* Dec 11 · same priority as 140 separate :not(#Q), checked in one step */
  var S = 'html body .kz-addsheet' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var css = [
    S + ' .kz-field49 > input:not([type="checkbox"]):not([type="time"]):not([type="date"]),' + S + ' .kz-field49 > textarea{background:#111!important;border:1.5px solid #2C2C2E!important;border-radius:16px!important;color:#fff!important;font:600 17px ' + F + '!important;box-shadow:none!important}',
    S + ' .kz-field49 > input:focus,' + S + ' .kz-field49 > textarea:focus{border-color:#EBC055!important;outline:0!important}',
    S + ' .kzp-picks,' + S + ' .kz-picks49{display:flex!important;flex-wrap:wrap!important;gap:8px!important;overflow:visible!important;-webkit-mask-image:none!important;mask-image:none!important;padding:0!important}',
    S + ' .kzp-picks > button,' + S + ' .kz-picks49 > button{flex:none!important;border:0!important;border-radius:12px!important;background:#2C2C2E!important;color:#E4E4E7!important;font:600 14px ' + F + '!important;padding:9px 13px!important;height:auto!important;min-height:0!important;box-shadow:none!important}',
    S + ' .kz-pdots49{display:none!important}', S + ' .kzav-picks > button:nth-child(n+7){display:none!important}', S + ' .kzav-picks > button{flex:none!important;border:0!important;border-radius:12px!important;background:#2C2C2E!important;color:#E4E4E7!important;font:600 14px ' + F + '!important;padding:9px 13px!important;height:auto!important}', S + '.kzk-todo button[type="submit"],' + S + '.kzk-todo .kzp-66,' + S + '.kzk-todo .kznt-entry ~ .kzp-66{display:none!important}',
    S + ' .kzp-66{align-items:center!important;gap:12px!important;background:#111!important;border:1.5px solid transparent!important;border-radius:16px!important;padding:14px 16px!important;box-shadow:none!important}',
    S + ' .kzp-66::before{content:"🔥";font-size:22px;line-height:1;flex:none;filter:grayscale(1) brightness(.8)}',
    S + ' .kzp-66:has(input:checked){border-color:rgba(235,192,85,.6)!important;background:linear-gradient(135deg,rgba(235,192,85,.18),#111 70%)!important}',
    S + ' .kzp-66:has(input:checked)::before{filter:none}',
    S + ' .kzp-66:not([hidden]){display:flex}', S + ' .kzp-66 .kzp-66t{flex:1;min-width:0}', S + ' .kzp-66 .kzp-66t b{display:block;font:700 15px ' + F + '!important;color:#fff!important;-webkit-text-fill-color:#fff!important}',
    S + ' .kzp-66 .kzp-66t em{display:none!important;font:600 12px/1.35 ' + F + '!important;font-style:normal!important;color:#EBC976!important;margin-top:3px}',
    S + ' .kzp-66:has(input:checked) .kzp-66t em{display:block!important}',
    S + ' .kzbd{background:#111!important;border-radius:16px!important;border:0!important}', S + ' .kzbd-btn{background:transparent!important;border:0!important;box-shadow:none!important}',
    S + ' .kzwd-days button{height:44px!important;border-radius:12px!important;background:#2C2C2E!important;border:0!important;color:#E4E4E7!important;font:700 14px ' + F + '!important}',
    S + ' .kzwd-days button[aria-pressed="true"],' + S + ' .kzwd-days button.on{background:#EBC055!important;color:#000!important}',
    S + ' .kz-kindseg{background:#111!important;border:0!important;border-radius:16px!important;padding:4px!important}',
    S + ' .kz-kindseg > button{border-radius:12px!important}',
    S + ' button[type="submit"].kz-btn,' + S + ' .kz-btn.gold[type="submit"]{background:linear-gradient(160deg,rgba(235,202,120,.34),rgba(235,192,85,.2) 55%,rgba(212,171,68,.16))!important;background-color:transparent!important;color:#EBD08E!important;-webkit-text-fill-color:#EBD08E!important;border:1px solid rgba(235,197,102,.55)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 8px 24px rgba(235,192,85,.14)!important;-webkit-backdrop-filter:blur(18px) saturate(160%)!important;backdrop-filter:blur(18px) saturate(160%)!important}',   /* Dec 13 · the founder: glass Add button */
    S + ' button[type="submit"].kz-btn svg{color:#EBD08E!important;stroke:#EBD08E!important}',
    S + ' .kz-steprow,' + S + ' .kzab-r{background:#111!important;border-radius:16px!important}',
    /* More achievements: unearned medals look locked */
    'html body .kzsc .kzma-m .locked{filter:saturate(.25) brightness(.45)!important}'
  ].join('');
  function inl(el, decl) { decl.forEach(function (d) { var i = d.indexOf(':'), k = d.slice(0, i), v = d.slice(i + 1); if (el.style.getPropertyValue(k) !== v) el.style.setProperty(k, v, 'important'); }); }
  function run() { q = 0;
    // Dec 8 · the founder: When / Repeat (to-do) and Which days (habit) become one clean segmented control each:
    // dark track, the picked option is a white pill with black text, no outlines or grey gradients.
    [].forEach.call(document.querySelectorAll('.kz-addsheet .kz-chips49'), function (g) {
      if (!g.querySelector(':scope > button[data-w], :scope > button[data-rp]')) return;
      inl(g, ['display:flex', 'flex-wrap:nowrap', 'gap:4px', 'background:#111', 'border-radius:14px', 'padding:4px', 'border:0', 'overflow:visible']);
      [].forEach.call(g.children, function (b) { if (b.tagName !== 'BUTTON') return; var on = b.getAttribute('aria-pressed') === 'true';
        inl(b, ['flex:1 1 0', 'min-width:0', 'height:40px', 'padding:0 4px', 'margin:0', 'border:0', 'border-radius:11px', 'box-shadow:none', 'font:700 14px var(--kz-sans,-apple-system,system-ui,sans-serif)', 'white-space:nowrap', 'background:' + (on ? '#fff' : 'transparent'), 'color:' + (on ? '#000' : '#A1A1AA'), '-webkit-text-fill-color:' + (on ? '#000' : '#A1A1AA')]); });
    });
    [].forEach.call(document.querySelectorAll('.kz-addsheet .kzwd-seg'), function (g) {
      inl(g, ['display:flex', 'gap:4px', 'background:#111', 'border-radius:14px', 'padding:4px', 'border:0', 'box-shadow:none']);
      [].forEach.call(g.querySelectorAll('button'), function (b) { var on = b.getAttribute('aria-checked') === 'true' || b.classList.contains('on');
        inl(b, ['flex:1 1 0', 'height:40px', 'border:0', 'border-radius:11px', 'box-shadow:none', 'font:700 14px var(--kz-sans,-apple-system,system-ui,sans-serif)', 'background:' + (on ? '#fff' : 'transparent'), 'color:' + (on ? '#000' : '#A1A1AA'), '-webkit-text-fill-color:' + (on ? '#000' : '#A1A1AA')]); });
    });
    [].forEach.call(document.querySelectorAll('.kz-addsheet .kz-tl-link'), function (b) { inl(b, ['background:#1F1F22', 'border:0', 'box-shadow:none', 'border-radius:12px', 'color:#E4E4E7', '-webkit-text-fill-color:#E4E4E7', 'font:700 14px var(--kz-sans,-apple-system,system-ui,sans-serif)']); });
    [].forEach.call(document.querySelectorAll('.kz-addsheet .kz-picks49, .kz-addsheet .kzav-picks'), function (r) { inl(r, ['flex-wrap:wrap', 'overflow:visible', 'row-gap:8px', 'column-gap:8px', 'padding-right:0', '-webkit-mask-image:none', 'mask-image:none']); });
    [].forEach.call(document.querySelectorAll('.kz-addsheet .kzp-picks'), function (r) { inl(r, ['flex-wrap:nowrap', 'overflow-x:auto', 'overflow-y:hidden', 'gap:8px', 'margin:0 -20px 4px 0', 'padding:0 20px 2px 0', '-webkit-mask-image:none', 'mask-image:none', 'scrollbar-width:none']); });   /* Dec 10 · the founder: goal and habit ideas scroll sideways like Quit's */
    [].forEach.call(document.querySelectorAll('.kz-addsheet button[type="submit"].kz-btn, .kz-addsheet .kzta-go'), function (b) { inl(b, ['background:linear-gradient(160deg,rgba(255,214,110,.62),rgba(235,192,85,.34) 55%,rgba(200,150,50,.26))', 'color:#FFF7E0', '-webkit-text-fill-color:#FFF7E0', 'border:1px solid rgba(255,222,140,.65)', 'box-shadow:inset 0 1px 0 rgba(255,255,255,.45),inset 0 -2px 4px rgba(0,0,0,.18),0 0 18px rgba(235,192,85,.28),0 8px 22px rgba(0,0,0,.4)', '-webkit-backdrop-filter:blur(18px) saturate(160%)', 'backdrop-filter:blur(18px) saturate(160%)', 'opacity:1']); [].forEach.call(b.querySelectorAll('span, svg, b'), function (c) { inl(c, ['color:#FFF7E0', '-webkit-text-fill-color:#FFF7E0', 'stroke:#FFF7E0', 'background:none', 'opacity:1']); });   /* Dec 13 · the founder: glass Add button */ });
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  /* Dec 16 · only wake for changes in or to an add sheet. Waking on every class change anywhere (scrolling flips a few)
     repainted the hidden sheet's buttons on each scroll step, and kzsg then painted them back. */
  function inSheet(ms) { for (var i = 0; i < ms.length; i++) { var m = ms[i], t = m.target; if (t.closest && t.closest('.kz-addsheet')) return true;
    for (var j = 0; j < m.addedNodes.length; j++) { var n = m.addedNodes[j]; if (n.nodeType === 1 && (n.matches('.kz-addsheet') || n.querySelector('.kz-addsheet'))) return true; } } return false; }
  new MutationObserver(function (ms) { if (inSheet(ms)) soon(); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'aria-pressed', 'aria-checked'] }); soon();
  var st = document.createElement('style'); st.id = 'kzsheetlook-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzdaall-1208 ==== */ ;try{(function(){
  /* Dec 8 · the founder: the speech-bubble button on Plan and Me opened the old quote sheet. It now opens the same new
     sheet as Today (Quote of the day / Today's question / Quick note), styled by kzdalook. */
  if (window.__kzdaall) return; window.__kzdaall = 1;
  // Dec 8 · the sheet's base layout only shipped on Today, so on Plan and Me it landed at the very bottom of the page
  // (off screen on a long page) while the tab bar hid for it. Same base styles everywhere now.
  if (!document.getElementById('kzdaall-base')) { var F0 = 'var(--kz-sans,-apple-system,system-ui,sans-serif)', bs = document.createElement('style'); bs.id = 'kzdaall-base';
    bs.textContent = '.kzda-sh{position:fixed;inset:0;z-index:9990;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;opacity:0;transition:opacity .2s}.kzda-sh.on{opacity:1}' +
      '.kzda-in{width:100%;background:#1C1C1E;border-radius:22px 22px 0 0;padding:10px 16px calc(env(safe-area-inset-bottom,0px) + 14px);transform:translateY(100%);transition:transform .28s cubic-bezier(.2,.8,.2,1)}.kzda-sh.on .kzda-in{transform:none}' +
      '.kzda-g{display:block;width:36px;height:5px;border-radius:3px;background:#3A3A3C;margin:0 auto 12px}' +
      '.kzda-in button{display:block;width:100%;text-align:left;border:0;background:#2C2C2E;border-radius:14px;padding:14px 16px;margin:0 0 10px;color:#fff;font-family:' + F0 + '}' +
      '.kzda-in b{display:block;font:600 16px/1.3 ' + F0 + '}.kzda-in span{display:block;margin-top:4px;font:400 14px/1.35 ' + F0 + ';color:#8E8E93}';
    (document.head || document.documentElement).insertBefore(bs, (document.head || document.documentElement).firstChild); }
  function post(m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function open() {
    if (document.querySelector('.kzda-sh')) return;
    var K = window.KZ, q = window.KZQ && window.KZQ.today, tk = ''; try { tk = K.key(K.today()); } catch (e) {}
    var flipped = false; try { flipped = K.get('qflip', '') === tk; } catch (e) {}
    var s = document.createElement('div'); s.className = 'kzda-sh'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.setAttribute('aria-label', 'Quote and question');
    s.innerHTML = '<div class="kzda-in"><i class="kzda-g"></i><button type="button" data-da="q"><b>Quote of the day</b><span>' + esc(q && flipped ? '“' + q.q + '”' : 'Tap to turn over today’s card') + '</span></button>' +
      '<button type="button" data-da="a"><b>Today’s question</b><span>' + esc(q && q.n || 'A question about your day') + '</span></button></div>';
    document.body.appendChild(s); post({ type: 'pageScroll', on: false }); requestAnimationFrame(function () { s.classList.add('on'); });
    var close = function (then) { s.classList.remove('on'); post({ type: 'pageScroll', on: true }); setTimeout(function () { s.remove(); if (then) then(); }, 240); };
    s.addEventListener('click', function (e) {
      var b = e.target.closest('[data-da]'); if (!b && e.target !== s) return; var w = b && b.getAttribute('data-da');
      close(w === 'q' ? function () { K.openQuoteCard && K.openQuoteCard(); } : w === 'a' ? function () { K.openQuestion && K.openQuestion(); } : null);
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.kzdy-q'); if (!b || document.querySelector('.kzda-b')) return;
    e.preventDefault(); e.stopImmediatePropagation(); open();
  }, true);
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzntblack-1208 ==== */ ;try{(function(){
  /* Dec 8 · the founder: the Edit note sheet should look like the new full-page note: near-black page, big bold title,
     soft grey text, dark pill buttons, an orange Save pill. Same sheet and same saving, only the look changes. */
  if (window.__kzntblack) return; window.__kzntblack = 1;
  var Q = ''; Q += ':not(' + Array(241).join('#Q') + ')';   /* Dec 11 · same priority as 240 separate :not(#Q), checked in one step */
  var S = 'html body .kznt-sheet' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var css = S + '{background:#0B0B0C!important;background-image:none!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.09),0 -10px 40px rgba(0,0,0,.6)!important}' +
    S + ' .kznt-bar{background:transparent!important;border-bottom:0!important;box-shadow:none!important}' +
    S + ' .kznt-bar h2{color:#A1A1AA!important;font:600 15px ' + F + '!important}' +
    S + ' .kznt-cancel{color:#A1A1AA!important}' +
    S + ' .kznt-save{background:#EBC055!important;color:#000!important;-webkit-text-fill-color:#000!important;border-radius:16px!important;padding:8px 16px!important;font-weight:800!important;box-shadow:0 6px 20px rgba(235,192,85,.35)!important}' +
    S + ' .kznt-save:disabled{background:#2C2C2E!important;color:#636366!important;-webkit-text-fill-color:#636366!important;box-shadow:none!important}' +
    S + ' .kznt-title{background:transparent!important;border:0!important;box-shadow:none!important;font:800 28px/1.2 ' + F + '!important;color:#fff!important;caret-color:#EBC055}' +
    S + ' .kznt-txt{background:transparent!important;border:0!important;box-shadow:none!important;font:500 18px/1.55 ' + F + '!important;color:#D4D4D8!important;caret-color:#EBC055}' +
    S + ' .kznt-title::placeholder,' + S + ' .kznt-txt::placeholder{color:#3F3F46!important}' +
    S + ' .kzntc-bar{border-top:0!important}' +
    S + ' .kzntc-bar button,' + S + ' .kznt-chip:not(.on){background:#1F1F22!important;color:#D4D4D8!important;box-shadow:none!important}' +
    S + ' .kznt-chip.on{background:#fff!important;color:#000!important}' +
    S + ' .kznt-lab{color:#71717A!important}';
  var st = document.createElement('style'); st.id = 'kzntblack-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kznopv-1208 ==== */ ;try{(function(){
  // Dec 8 · the founder: take the two lock-screen preview cards off the Reminders sheet (Settings and Today).
  if (window.__kznopv) return; window.__kznopv = 1;
  var st = document.createElement('style'); st.id = 'kznopv-css';
  st.textContent = 'html body .kznl-pv,html body .kzrem-pv{display:none!important}';
  // the Journal's Today reflection card kept 62px of left padding from an old icon; it now lines up like the cards under it
  var J = 'html body'; J += ':not(' + Array(81).join('#Q') + ')';   /* Dec 11 · same priority as 80 separate :not(#Q), checked in one step */
  st.textContent += J + ' a.kz-j2-today{padding:18px 20px!important}' + J + ' a.kz-j2-today::before{display:none!important}';
  // and the orange bell tile on top becomes the Kaizen app icon
  var Q = ''; Q += ':not(' + Array(61).join('#Q') + ')';   /* Dec 11 · same priority as 60 separate :not(#Q), checked in one step */
  var I = window.KZ_ICON || '';
  // switches that are on are orange everywhere (Repeat every day was iOS green)
  st.textContent += 'html body' + Q + ' .kz-switch[aria-checked="true"]{background:#EBC055!important;border-color:#EBC055!important}';
  if (I) st.textContent += 'html body' + Q + ' .kznl-bell{background:#000 url(' + I + ') center/cover no-repeat!important;box-shadow:0 8px 30px rgba(235,192,85,.45),0 0 0 1px rgba(235,192,85,.25),inset 0 0 0 1px rgba(255,255,255,.14)!important}' +
    'html body' + Q + ' .kznl-bell > *{display:none!important}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzplanhap-1208 ==== */ ;try{(function(){
  // Dec 8 · the founder: haptics on the Plan page, like Today. One light tap when you check something off (none when
  // unchecking). Fires on finger-up because the Plan list's own click handler swallows the click.
  if (window.__kzplanhap) return; window.__kzplanhap = 1;
  var SEL = '[data-kztd-check], .kz-pcheck, .kz-tcheck, .kz-check';
  function onPlan() { var h = document.documentElement; return h.classList.contains('kz-pb-plan') || /plan/.test(location.pathname); }
  var down = null;
  addEventListener('pointerdown', function (e) { down = onPlan() && e.target.closest ? e.target.closest(SEL) : null; }, true);
  addEventListener('pointerup', function (e) {
    var b = down; down = null; if (!b || !onPlan()) return;
    if (!(e.target.closest && e.target.closest(SEL) === b)) return;
    if (b.getAttribute('aria-disabled') === 'true') return;
    var on = b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on') || b.classList.contains('done');
    if (on) return;
    try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'haptic', n: 1 }); } catch (er) {}
  }, true);
  addEventListener('pointercancel', function () { down = null; }, true);
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzfdcards-1208 ==== */ ;try{(function(){
  // Dec 8 · the founder picked mockup A for "Your writing" on Me: each entry is its own card. Reflections lead with what you
  // wrote (white), the question sits small above it; notes get an orange tag, reflections a purple one, date on the right.
  if (window.__kzfdcards) return; window.__kzfdcards = 1;
  var Q = ''; Q += ':not(' + Array(201).join('#Q') + ')';   /* Dec 11 · same priority as 200 separate :not(#Q), checked in one step */
  var R = 'html body .kzfd' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var css = [
    R + ' .kzfd-it{display:block!important;background:#141416!important;border:1px solid #1f1f22!important;border-radius:18px!important;padding:16px 18px!important;margin:0 0 10px!important;text-align:left!important;width:100%!important;box-shadow:none!important}',
    R + ' .kzfd-it::before,' + R + ' .kzfd-it::after{display:none!important}',
    R + ' .kzfd-it + .kzfd-it{border-top:1px solid #1f1f22!important}',
    R + ' .kzfd-hd{display:flex!important;align-items:center!important;gap:8px!important;margin:0 0 10px!important}',
    R + ' .kzfd-ic{width:24px!important;height:24px!important;min-width:24px!important;border-radius:8px!important;display:grid!important;place-items:center!important;margin:0!important;background:rgba(235,192,85,.18)!important;color:#EBC055!important}',
    R + ' a.kzfd-it .kzfd-ic{background:rgba(183,156,255,.18)!important;color:#B79CFF!important}',
    R + ' .kzfd-ic svg{width:13px!important;height:13px!important;stroke:currentColor!important;color:inherit!important}',
    R + ' .kzfd-tt{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;justify-content:flex-start!important;align-items:center!important;flex:1!important;gap:8px!important;min-width:0!important;text-align:left!important}',
    R + ' .kzfd-tt > *{display:inline-block!important;width:auto!important;margin-top:0!important;margin-bottom:0!important;text-align:left!important}',
    R + ' .kzfd-tt b{font:700 12px ' + F + '!important;letter-spacing:.06em!important;text-transform:uppercase!important;color:#EBC055!important}',
    R + ' a.kzfd-it .kzfd-tt b{color:#B79CFF!important}',
    R + ' .kzfd-tt small{margin-left:auto!important;font:500 13px ' + F + '!important;color:#8E8E93!important;white-space:nowrap!important}',
    R + ' .kzfd-chip{font:600 12px ' + F + '!important;padding:3px 9px!important;border-radius:999px!important;background:#1F1F22!important;color:#A1A1AA!important}',
    R + ' .kzfd-q{display:block!important;margin:0 0 6px!important;font:500 14px/1.35 ' + F + '!important;color:#8E8E93!important}',
    R + ' .kzfd-tx{display:-webkit-box!important;-webkit-line-clamp:3!important;-webkit-box-orient:vertical!important;overflow:hidden!important;font:500 16px/1.45 ' + F + '!important;color:#D4D4D8!important}',
    R + ' a.kzfd-it .kzfd-tx{font:600 17px/1.4 ' + F + '!important;color:#fff!important}',
    R + ' .kzfd-more{margin:4px 0 0!important}'
  ].join('');
  var st = document.createElement('style'); st.id = 'kzfdcards-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzgrammar-1208 ==== */ ;try{(function(){
  // Dec 8 · the founder's walkthrough: the branch→area renames left "Tap a area". Fix the grammar wherever it shows.
  if (window.__kzgram) return; window.__kzgram = 1;
  var RX = /\b([Aa]) (area|areas?\b)/g, BAD = /\b[Aa] area/;
  function fix(root) { var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { if (BAD.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/\b([Aa]) area/g, function (m, a) { return (a === 'A' ? 'An' : 'an') + ' area'; }); } }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(function () { q = 0; if (document.body) fix(document.body); }); }
  function start() { fix(document.body); new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kznoside-1208 ==== */ ;try{(function(){
  // Dec 8 · the founder: the page only moves up and down. Clip anything wider than the screen (clip, not hidden, so sticky
  // headers keep working). The app also pins the scroll view's sideways offset at 0.
  if (window.__kznoside) return; window.__kznoside = 1;
  var st = document.createElement('style'); st.id = 'kznoside-css';
  st.textContent = 'html,body{overflow-x:clip!important;overscroll-behavior-x:none!important;max-width:100%!important}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzfirststep-1208 ==== */ ;try{(function(){
  // Dec 8 · the founder's walkthrough: new goals sat at 0% with "Add steps ›". When you add a goal, "Break it down" now opens
  // on its own (it was folded away as optional), so the finish date and first steps are right there.
  if (window.__kzfs) return; window.__kzfs = 1;
  function run() {
    [].forEach.call(document.querySelectorAll('.kz-addsheet:not([hidden]) .kzbd-btn'), function (b) {
      var sh = b.closest('.kz-addsheet'); if (!sh || b.getBoundingClientRect().height === 0) return;
      var sp = b.querySelector('span'); if (sp && !sp.__kzfs) { sp.__kzfs = 1; var o = sp.querySelector('.kz-opt'); if (o) o.textContent = '(optional)'; }
      if (sh.__kzfsOpen === b) return; sh.__kzfsOpen = b;
      // Dec 9: the sheet resets this section right after it appears (a click straight away was undone in the same tick),
      // so open it once things have settled, and only if it's still closed and still showing
      /* Dec 10 · the founder: Break it down starts folded; tap it to open */
      var lab = sh.querySelector('.kzbd-ms') && sh.querySelector('.kzbd-ms').parentNode.querySelector('.kz-label49'); if (lab && lab.textContent === 'Milestones') lab.textContent = 'Steps to get there';
    });
    [].forEach.call(document.querySelectorAll('.kz-addsheet[hidden]'), function (s) { s.__kzfsOpen = null; });
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(function () { q = 0; run(); }); }
  function start() { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzdash2-1208 ==== */ ;try{(function(){
  // Dec 8 · the founder: drop Progress and Goals from the Me dashboard (Goals stay in Settings > Manage goals).
  // Journal and Achievements keep their original size.
  if (window.__kzd2) return; window.__kzd2 = 1;
  function run() { [].forEach.call(document.querySelectorAll('.kzhv-grid > a.kzhv-tile[href="/pages/profile"], .kzhv-grid > a.kzhv-tile[href="/pages/my-goals"]'), function (t) {
    if (t.style.getPropertyValue('display') !== 'none') t.style.setProperty('display', 'none', 'important'); }); }
  function start() { run(); new MutationObserver(run).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzdablack-1208 ==== */ ;try{(function(){
  // Dec 8 · the founder: the Quote / Question / Quick note sheet gets a close X in its top right (people didn't know to tap the
  // space above it), and the near-black look of the new note page.
  if (window.__kzdablack) return; window.__kzdablack = 1;
  var Q = ''; Q += ':not(' + Array(301).join('#Q') + ')';   /* Dec 11 · same priority as 300 separate :not(#Q), checked in one step */
  var D = 'html body .kzda-sh' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var st = document.createElement('style'); st.id = 'kzdablack';
  st.textContent = D + ' .kzda-in{position:relative!important;background:#0B0B0C!important;background-image:none!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.09),0 -10px 40px rgba(0,0,0,.6)!important}' +
    D + ' .kzda-in > button{background:#18181B!important;background-image:none!important}' +
    D + ' .kzda-g{background:#3F3F46!important}' +
    D + ' .kzda-x{position:absolute!important;top:10px!important;right:20px!important;width:32px!important;height:32px!important;padding:0!important;margin:0!important;border:0!important;border-radius:50%!important;' +
      'background:none!important;box-shadow:none!important;display:flex!important;align-items:center!important;justify-content:center!important;opacity:1!important;transform:none!important;animation:none!important;z-index:2!important;cursor:pointer}' +
    D + ' .kzda-x svg{width:16px!important;height:16px!important;stroke:#fff!important;stroke-width:2.6!important;fill:none!important;stroke-linecap:round!important}' +
    D + ' .kzda-x:active{background:none!important;opacity:.55!important}' +
    D + ' .kzda-x::before,' + D + ' .kzda-x::after{display:none!important}' +
    D + ' .kzda-in > .kzda-g{margin-bottom:22px!important}';
  (document.head || document.documentElement).appendChild(st);
  function add(sh) {
    var inn = sh.querySelector('.kzda-in'); if (!inn || inn.querySelector('.kzda-x')) return;
    var x = document.createElement('span'); x.className = 'kzda-x'; x.setAttribute('role', 'button'); x.setAttribute('aria-label', 'Close'); x.tabIndex = 0;
    x.innerHTML = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg>';
    x.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); sh.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); });
    inn.insertBefore(x, inn.firstChild);
  }
  function scan() { [].forEach.call(document.querySelectorAll('.kzda-sh'), add); }
  function start() { new MutationObserver(scan).observe(document.body, { childList: true }); scan(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzradar-1209 ==== */ ;try{(function(){
  // Dec 9 · walkthrough: the Balance radar's labels were 12px inside a chart scaled to ~74%, so ~9px on a phone. Bigger.
  if (window.__kzrad) return; window.__kzrad = 1;
  var Q = ''; Q += ':not(' + Array(41).join('#Q') + ')';   /* Dec 11 · same priority as 40 separate :not(#Q), checked in one step */
  var st = document.createElement('style'); st.id = 'kzradar';
  st.textContent = 'html body svg.kzwl-svg' + Q + ' text{font-size:15px!important}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzp3art-1209 ==== */ ;try{(function(){
  // Dec 9 · walkthrough: the "Day 30 · A month of small steps" moment still drew the retired tree (in gray). Same card,
  // the tree swapped for the orange glow the medals use, so the big number sits on warm light.
  if (window.__kzp3a) return; window.__kzp3a = 1;
  var Q = ''; Q += ':not(' + Array(41).join('#Q') + ')';   /* Dec 11 · same priority as 40 separate :not(#Q), checked in one step */
  var A = 'html body .kz-p3-ms' + Q + ' .kz-p3-art';
  var st = document.createElement('style'); st.id = 'kzp3art';
  st.textContent = A + '{background:radial-gradient(circle at 50% 55%,rgba(235,195,95,.55) 0%,rgba(235,192,85,.18) 38%,rgba(22,22,24,0) 70%),#161618!important;filter:none!important}' +
    A + ' > svg{display:none!important}' +
    A + ' .kz-p3-big{color:#fff!important;-webkit-text-fill-color:#fff!important;text-shadow:0 6px 30px rgba(235,192,85,.55)!important;filter:none!important;opacity:1!important}';
  (document.head || document.documentElement).appendChild(st);
  // an older rule grays the art box (saturate(0)) with more weight than any stylesheet here, so it's cleared on the element
  function fix() { [].forEach.call(document.querySelectorAll('.kz-p3-ms .kz-p3-art'), function (a) { if (a.style.getPropertyValue('filter') !== 'none') a.style.setProperty('filter', 'none', 'important'); }); }
  function start() { fix(); new MutationObserver(fix).observe(document.body, { childList: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzoldpages-1209 ==== */ ;try{(function(){
  // Dec 9 · walkthrough: Account still had the old gradient triangle and a plain "Back" text link; Archived goals had a
  // plain "Back to my goals" link. App icon with the orange glow, and the app's dark pill buttons.
  if (window.__kzold) return; window.__kzold = 1;
  var Q = ''; Q += ':not(' + Array(81).join('#Q') + ')';   /* Dec 11 · same priority as 80 separate :not(#Q), checked in one step */
  var H = 'html body' + Q;
  var st = document.createElement('style'); st.id = 'kzoldpages';
  st.textContent =
    H + ' .kz-si-mark{display:flex!important;justify-content:center!important;margin:0 auto 30px!important;height:auto!important;width:auto!important}' +
    H + ' .kz-si-mark > svg{display:none!important}' +
    H + ' .kz-si-mark .kzold-icon{width:76px;height:76px;border-radius:18px;display:block;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 10px 36px rgba(235,192,85,.45)}' +
    H + ' a.kz-si-skip, ' + H + ' .kz-wrap a.kz-quiet{display:flex!important;align-items:center!important;justify-content:center!important;min-height:52px!important;width:100%!important;max-width:420px!important;margin:18px auto 0!important;padding:0 20px!important;border-radius:16px!important;background:#1F1F22!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font-weight:600!important;font-size:17px!important;text-decoration:none!important;box-sizing:border-box!important}' +
    H + ' a.kz-si-skip:active, ' + H + ' .kz-wrap a.kz-quiet:active{background:#2C2C2E!important}';
  (document.head || document.documentElement).appendChild(st);
  function run() {
    var m = document.querySelector('.kz-si-mark'); if (!m || m.querySelector('.kzold-icon') || !window.KZ_ICON) return;
    var img = document.createElement('img'); img.className = 'kzold-icon'; img.alt = ''; img.src = window.KZ_ICON; m.appendChild(img);
  }
  function start() { run(); setTimeout(run, 400); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzheads-1209 ==== */ ;try{(function(){
  // Dec 9 · walkthrough (#6): page sections used two header styles. Small spaced capitals (BALANCE, SINCE NOV 1,
  // MILESTONES, BREAK IT DOWN) now match the big section titles (Your areas, Habits, Goals). Tags inside cards stay.
  // The last old-gold label (44 DAYS TO GO) goes orange.
  if (window.__kzhd) return; window.__kzhd = 1;
  var Q = ''; Q += ':not(' + Array(121).join('#Q') + ')';   /* Dec 11 · same priority as 120 separate :not(#Q), checked in one step */
  var H = 'html body' + Q;
  var T = 'font-size:20px!important;font-weight:700!important;letter-spacing:-.01em!important;text-transform:none!important;color:#fff!important;-webkit-text-fill-color:#fff!important;line-height:1.2!important';
  var st = document.createElement('style'); st.id = 'kzheads';
  st.textContent = H + ' .kzpc-lab > span:first-child{' + T + '}' +
    H + ' .kzpc-lab > span:first-child b, ' + H + ' .kzpc-lab > span:first-child em{font-size:inherit!important;text-transform:none!important;letter-spacing:inherit!important}' +
    H + ' .kzbd-gp > h3{' + T + ';margin-bottom:12px!important}' +
    H + ' .kzg-dayrow > em{color:#EBC055!important;-webkit-text-fill-color:#EBC055!important}';
  (document.head || document.documentElement).appendChild(st);
  // the label text itself is typed in capitals; write it in sentence case (only text that is all capitals, so it settles)
  var MON = { JAN:'Jan', FEB:'Feb', MAR:'Mar', APR:'Apr', MAY:'May', JUN:'Jun', JUL:'Jul', AUG:'Aug', SEP:'Sep', OCT:'Oct', NOV:'Nov', DEC:'Dec' };
  function sc(t) { var w = t.toLowerCase().replace(/^\s*\S/, function (c) { return c.toUpperCase(); });
    return w.replace(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/g, function (m) { return MON[m.toUpperCase()]; }); }
  function run() {
    [].forEach.call(document.querySelectorAll('.kzpc-lab > span:first-child'), function (sp) {
      [].forEach.call(sp.childNodes, function (n) { if (n.nodeType === 3 && /[A-Z]{3}/.test(n.data) && n.data === n.data.toUpperCase()) { var v = sc(n.data); if (v !== n.data) n.data = v; } });
    });
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(function () { q = 0; run(); }); }
  function start() { run(); new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzfdspace-1209 ==== */ ;try{(function(){
  // Dec 9 · the founder (screenshot): more room under "Your writing" and between its All / Notes / Reflections chips and the first card.
  if (window.__kzfdsp) return; window.__kzfdsp = 1;
  var Q = ''; Q += ':not(' + Array(121).join('#Q') + ')';   /* Dec 11 · same priority as 120 separate :not(#Q), checked in one step */
  var st = document.createElement('style'); st.id = 'kzfdspace';
  st.textContent = 'html body' + Q + ' .kzfd > .kzfd-h{margin-bottom:20px!important}html body' + Q + ' .kzfd > .kzfd-seg{margin-bottom:20px!important}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzsummits-1209 ==== */ ;try{(function(){
  // Dec 9 · Kaizen 66 has its own summit screen now (Today card). (1) The old mountain "You made it." screen (feet, Seven
  // Summits) is retired: when it would open it is answered "keep going" silently and never shown. (2) Achievements gets a
  // Kaizen 66 row: one gold flag per habit you took to the summit, plus the run in progress.
  if (window.__kzsummits) return;
  if (!window.KZ) { if (!window.__kzsuWait) { window.__kzsuWait = 1; document.addEventListener('DOMContentLoaded', arguments.callee); window.addEventListener('load', arguments.callee); } return; }
  window.__kzsummits = 1;
  var K = window.KZ;
  var st = document.createElement('style'); st.id = 'kzsummits-1209';
  var F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  st.textContent = ['.kzmx-sum{display:none!important}',
    '.kzsu{margin:4px 0 22px;padding:16px;border-radius:20px;background:radial-gradient(120% 90% at 100% 0%,rgba(212,175,55,.14),rgba(212,175,55,0) 60%),#121214;border:1px solid rgba(212,175,55,.22);font-family:' + F + ';color:#fff}',
    '.kzsu h2{margin:0 0 2px;font-size:20px;font-weight:700;letter-spacing:-.01em}.kzsu > p{margin:0 0 12px;color:#8E8E93;font-size:13.5px}',
    '.kzsu-row{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid #222}.kzsu-row:first-of-type{border-top:0}',
    '.kzsu-row svg{flex:none;width:34px;height:30px}',
    '.kzsu-row b{display:block;font-size:16px;font-weight:600}.kzsu-row small{display:block;color:#8E8E93;font-size:13px;margin-top:2px}',
    '.kzsu-bar{height:5px;border-radius:3px;background:#2C2C2E;margin-top:7px;overflow:hidden}.kzsu-bar i{display:block;height:100%;background:#EBC055;border-radius:3px}'].join('\n');
  (document.head || document.documentElement).appendChild(st);
  new MutationObserver(function () { var s = document.querySelector('.kzmx-sum'); if (s && !s.__kzsu) { s.__kzsu = 1; var b = s.querySelector('.kzmx-gold') || s.querySelector('[data-sum]'); if (b) b.click(); else s.remove(); } })
    .observe(document.body || document.documentElement, { childList: true });

  if (!/\/calendar/.test(location.pathname) || !/only=ms/.test(location.search)) return;
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var esc = K.esc || function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var fmt = function (k) { var d = new Date(k + 'T00:00:00'); return MON[d.getMonth()] + ' ' + d.getDate() + (d.getFullYear() !== new Date().getFullYear() ? ', ' + d.getFullYear() : ''); };
  var gname = function (id) { var gs = (K.allGoals ? K.allGoals() : K.goals ? K.goals() : []) || []; for (var i = 0; i < gs.length; i++) if (gs[i].id === id) return gs[i].name; return 'A habit'; };
  var FLAG = function (gold) { return '<svg viewBox="0 0 34 30" aria-hidden="true"><path d="M30 29V3" stroke="' + (gold ? '#F2D675' : '#5A5A5E') + '" stroke-width="1.6" stroke-linecap="round"/>' +
    '<path d="M30 4 C24 1.5 19 6.5 12 4 C9 3 6 3.5 4 5 L4 19 C6 17.5 9 17 12 18 C19 20.5 24 15.5 30 18 Z" fill="' + (gold ? '#D4AF37' : '#2C2C2E') + '"/>' +
    '<path d="M14.5 15.5 L17.5 8.5 L20.5 15.5 Z" fill="none" stroke="' + (gold ? '#1a1205' : '#8E8E93') + '" stroke-width="1.3" stroke-linejoin="round"/></svg>'; };
  function paint() {
    // Dec 10 · the founder: one "Focus Habits" section on Achievements (it lives under the climb now). This card at the top
    // also fought the climb for first place on the page, which made the page jump while you scrolled.
    if (/only=ms/.test(location.search)) { var old = document.querySelector('.kzsu'); if (old) old.remove(); return; }
    var host = document.querySelector('.kzsc'); if (!host || !host.parentNode) return;
    var s = K.get('k66', null) || {}, won = (s.runs || []).filter(function (r) { return r.won; }), live = s.run, h = '';
    if (live) {
      var k = live.start, n = 0, t = K.key(K.today()), g = 0; while (k <= t && g++ < 400) { if (K.isDone && K.isDone(live.goal, k)) n++; k = K.key(K.addDays(new Date(k + 'T00:00:00'), 1)); }
      h += '<div class="kzsu-row">' + FLAG(false) + '<div style="flex:1;min-width:0"><b>' + esc(gname(live.goal)) + '</b><small>Climbing · ' + Math.min(66, n) + ' of 66</small><div class="kzsu-bar"><i style="width:' + (Math.min(66, n) / 66 * 100).toFixed(1) + '%"></i></div></div></div>';
    }
    won.slice().reverse().forEach(function (r) { h += '<div class="kzsu-row">' + FLAG(true) + '<div><b>' + esc(gname(r.goal)) + '</b><small>Summit · ' + esc(fmt(r.start)) + ' to ' + esc(fmt(r.end)) + '</small></div></div>'; });
    if (!h) h = '<div class="kzsu-row">' + FLAG(false) + '<div><b>Your first summit flag goes here</b><small>Finish a Kaizen 66 run to plant it</small></div></div>';
    var html = '<h2>Kaizen 66 summits</h2><p>' + (won.length ? won.length + (won.length === 1 ? ' habit' : ' habits') + ' taken to the top' : 'One gold flag for every habit you take to day 66') + '</p>' + h;
    var box = document.querySelector('.kzsu'); if (!box) { box = document.createElement('div'); box.className = 'kzsu'; }
    if (host.firstElementChild !== box) host.insertBefore(box, host.firstElementChild);
    if (box.__h !== html) { box.__h = html; box.innerHTML = html; }
  }
  var raf = 0, soon = function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(); }); };
  ['kz:changed', 'kz:k66', 'kz:sync'].forEach(function (e) { document.addEventListener(e, soon); });
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzsu')) continue; soon(); return; } }).observe(document.getElementById('kz-main') || document.body, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', soon); else soon();
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzsheet2-1209 ==== */ ;try{(function(){
  // Dec 9 · the founder: in the add sheet the ideas come before the areas; "Break it down" and "Why I'm quitting" redesigned
  // (sketch: Kaizen Goal Page Redesign · New goal / Quit something). Only layout and looks change: every field keeps
  // its class, so the sheet's own save code reads them as before.
  if (window.__kzsheet2) return; window.__kzsheet2 = 1;
  var Q = ''; Q += ':not(' + Array(621).join('#Q') + ')';   /* Dec 11 · same priority as 620 separate :not(#Q), checked in one step */
  var S = 'html body' + Q + ' ', F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var css = [
    // ideas label
    S + '.kzsh-lab{display:block;font:600 13px/1.2 ' + F + ';color:#8E8E93;letter-spacing:0;text-transform:none;margin:14px 0 8px}',
    // Break it down: one card, a timeline of steps
    S + '.kzbd{background:#2C2C2E!important;border:0!important;border-radius:18px!important;padding:4px 16px 14px!important;margin-top:16px!important}',
    S + '.kzbd-btn{display:flex!important;align-items:center!important;justify-content:space-between!important;padding:12px 0!important;background:none!important;border:0!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:700 18px/1.2 ' + F + '!important}',
    S + '.kzbd-btn .kz-opt{font-style:normal!important;font-size:0!important;margin-left:8px!important;vertical-align:2px}',
    S + '.kzbd-btn .kz-opt::after{content:none;display:none;font:700 11.5px/1 ' + F + ';color:#EBC055;-webkit-text-fill-color:#EBC055;background:rgba(235,192,85,.14);padding:4px 8px;border-radius:8px}',
    S + '.kzbd-in{padding:0!important;background:none!important;border:0!important}',
    S + '.kzbd-in > .kz-field49{background:none!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0 0 12px!important}',
    S + '.kzbd-in > label.kzab-r:first-child{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;background:#1C1C1E!important;border-radius:14px!important;padding:10px 12px!important}',
    S + '.kzbd-in > label.kzab-r:first-child .kz-label49{font:600 15.5px/1.2 ' + F + '!important;color:#fff!important;-webkit-text-fill-color:#fff!important;text-transform:none!important;letter-spacing:0!important}',
    S + '.kzbd-by{width:auto!important;min-width:0!important;height:36px!important;padding:0 12px!important;border-radius:10px!important;border:0!important;background:#3A3A3C!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:600 15px/1 ' + F + '!important;text-align:center!important}',
    S + '.kzbd-in .kzs-auto > .kz-label49{font:600 13px/1.2 ' + F + '!important;color:#8E8E93!important;-webkit-text-fill-color:#8E8E93!important;text-transform:none!important;letter-spacing:0!important;margin-bottom:6px!important}',
    S + '.kzbd-ms{position:relative!important;background:none!important;border:0!important;padding:0!important}',
    S + '.kzbd-ms::before{content:"";position:absolute;left:11px;top:18px;bottom:18px;width:2px;background:#3A3A3C;border-radius:1px}',
    S + '.kzbd-mr{display:grid!important;grid-template-columns:24px minmax(0,1fr) 32px!important;grid-template-rows:auto auto!important;grid-template-areas:none!important;column-gap:12px!important;row-gap:0!important;align-items:center!important;padding:8px 0!important;border:0!important;background:none!important;position:relative}',
    S + '.kzbd-mn{grid-area:auto!important;grid-column:1!important;grid-row:1 / span 2!important;width:24px!important;height:24px!important;border-radius:12px!important;display:flex!important;align-items:center!important;justify-content:center!important;background:#1C1C1E!important;border:2px solid #5A5A5E!important;box-sizing:border-box!important;padding:2px 0 0!important;letter-spacing:0!important;text-indent:0!important;font-variant-numeric:tabular-nums!important;text-align:center!important;color:#A1A1AA!important;-webkit-text-fill-color:#A1A1AA!important;font:800 11.5px/1 ' + F + '!important;z-index:1}',
    S + '.kzbd-mr:first-child .kzbd-mn{background:#EBC055!important;border-color:#EBC055!important;color:#000!important;-webkit-text-fill-color:#000!important}',
    S + '.kzbd-mr:last-child .kzbd-mn{border-color:#D4AF37!important;color:#D4AF37!important;-webkit-text-fill-color:#D4AF37!important}',
    S + '.kzbd-mt{grid-area:auto!important;grid-column:2!important;grid-row:1!important;width:100%!important;min-width:0!important;height:auto!important;min-height:0!important;margin:0!important;padding:2px 0!important;border:0!important;background:none!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:600 16px/1.3 ' + F + '!important}',
    S + '.kzbd-mb{grid-area:auto!important;grid-column:2!important;grid-row:2!important;justify-self:start!important;width:auto!important;min-width:0!important;height:22px!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;background:none!important;color:#8E8E93!important;-webkit-text-fill-color:#8E8E93!important;font:500 13px/1.3 ' + F + '!important;text-align:left!important}',
    S + '.kzbd-mx{grid-area:auto!important;grid-column:3!important;grid-row:1 / span 2!important;width:32px!important;height:32px!important;border-radius:16px!important;border:0!important;background:none!important;color:#636366!important;-webkit-text-fill-color:#636366!important;font:400 22px/1 ' + F + '!important}',
    S + '.kzbd-add{display:flex!important;align-items:center!important;gap:12px!important;padding:8px 0!important;background:none!important;border:0!important;color:#EBC055!important;-webkit-text-fill-color:#EBC055!important;font:600 15px/1.2 ' + F + '!important}',
    // daily habit: label above, the field full width so the placeholder fits
    S + '.kzbd-in > label.kzab-r:last-child{display:block!important;background:#1C1C1E!important;border-radius:14px!important;padding:12px!important;margin:0!important}',
    S + '.kzbd-in > label.kzab-r:last-child .kz-label49{display:block!important;font:600 15.5px/1.2 ' + F + '!important;color:#fff!important;-webkit-text-fill-color:#fff!important;text-transform:none!important;letter-spacing:0!important;margin-bottom:8px!important}',
    S + '.kzbd-in > label.kzab-r:last-child .kz-opt{font-style:normal!important;color:#8E8E93!important;-webkit-text-fill-color:#8E8E93!important;font-weight:500!important}',
    S + '.kzbd-habit{width:100%!important;box-sizing:border-box!important;height:46px!important;border-radius:12px!important;border:0!important;background:#2C2C2E!important;color:#fff!important;-webkit-text-fill-color:#fff!important;padding:0 12px!important;font:500 16px/1 ' + F + '!important;text-align:left!important}',
    S + '.kzbd-in > label.kzab-r:last-child .kz-hint49{display:block!important;margin-top:8px!important;font:400 12.5px/1.35 ' + F + '!important;color:#8E8E93!important}',
    // Why I'm quitting: a full-width card with reason chips
    S + '.kzq-box > label.kzab-r{display:block!important;background:#2C2C2E!important;border:0!important;border-radius:18px!important;padding:16px!important;margin:16px 0 0!important}',
    S + '.kzq-box > label.kzab-r .kz-label49{display:block!important;font:700 18px/1.2 ' + F + '!important;color:#fff!important;-webkit-text-fill-color:#fff!important;text-transform:none!important;letter-spacing:0!important}',
    S + '.kzq-box > label.kzab-r .kz-opt{display:none!important}',
    S + '.kzw-sub{display:block;margin:6px 0 0;font:400 13.5px/1.4 ' + F + ';color:#A1A1AA}',
    S + '.kzw-chips{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}',
    S + '.kzw-chips button{border:0;border-radius:11px;padding:7px 11px;background:#1C1C1E;color:#fff;-webkit-text-fill-color:#fff;font:600 13.5px/1 ' + F + '}',
    S + '.kzw-chips button.on{background:rgba(235,192,85,.16);color:#EBC055;-webkit-text-fill-color:#EBC055}',
    S + '.kzq-why{width:100%!important;box-sizing:border-box!important;height:48px!important;border:0!important;border-radius:12px!important;background:#1C1C1E!important;color:#fff!important;-webkit-text-fill-color:#fff!important;padding:0 14px!important;font:500 16px/1 ' + F + '!important;text-align:left!important}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzsheet2-1209'; st.textContent = css; (document.head || document.documentElement).appendChild(st);

  var REASONS = [];   // Dec 10 · the founder: no suggested reasons
  function label(txt) { var s = document.createElement('span'); s.className = 'kzsh-lab'; s.textContent = txt; return s; }
  function fix(sh) {
    if (sh.closest('[hidden]')) return;   // Dec 10 (speed): closed sheets skip the layout reads below
    var areas = sh.querySelectorAll('.kzab-area'), area = areas.length > 1 ? [].filter.call(areas, function (a) { return a.offsetParent !== null; })[0] || areas[0] : areas[0]; if (!area || !area.parentNode) return;
    // ideas above the areas (goal and habit ideas live in .kzp-box, quit ideas in .kzq-picks)
    var pb = sh.querySelector('.kzp-box');
    if (pb && pb.offsetParent !== null && pb.nextElementSibling !== area) area.parentNode.insertBefore(pb, area);
    if (pb && !pb.querySelector(':scope > .kzsh-lab')) pb.insertBefore(label('Ideas'), pb.firstChild);
    var qp = sh.querySelector('.kzq-box .kzq-picks');
    if (qp) { var old = sh.querySelector(':scope .kzsh-qp'); if (old && old !== qp) old.remove(); qp.classList.add('kzsh-qp'); var w = document.createElement('div'); w.style.marginBottom = '4px'; w.className = 'kzsh-qwrap'; w.appendChild(label('Ideas')); area.parentNode.insertBefore(w, area); w.appendChild(qp); }
    var qw = sh.querySelectorAll('.kzsh-qwrap'); for (var j = 0; j < qw.length - 1; j++) if (!qw[j].querySelector('.kzq-picks')) qw[j].remove();
    var qwrap = sh.querySelector('.kzsh-qwrap'); if (qwrap && qwrap.nextElementSibling !== area) area.parentNode.insertBefore(qwrap, area); if (qwrap) qwrap.hidden = !sh.querySelector('.kzq-box') || sh.querySelector('.kzq-box').offsetParent === null;
    // why I'm quitting: helper line and reason chips
    var why = sh.querySelector('.kzq-why'), lab = why && why.closest('label');
    if (lab && !lab.querySelector('.kzw-chips')) {
      var sub = document.createElement('span'); sub.className = 'kzw-sub'; sub.textContent = 'It shows on this page to remind you.';
      var chips = document.createElement('span'); chips.className = 'kzw-chips';
      chips.innerHTML = REASONS.map(function (r) { return '<button type="button">' + r + '</button>'; }).join('');
      var head = lab.querySelector('.kz-label49'); lab.insertBefore(sub, head ? head.nextSibling : lab.firstChild); lab.insertBefore(chips, why);
      chips.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return; e.preventDefault();
        var parts = why.value.split(/,\s*/).filter(Boolean), r = b.textContent, k = parts.map(function (x) { return x.toLowerCase(); }).indexOf(r.toLowerCase());
        if (k >= 0) parts.splice(k, 1); else parts.push(r);
        why.value = parts.join(', ').slice(0, 120); why.dispatchEvent(new Event('input', { bubbles: true })); mark();
      });
      var mark = function () { var v = why.value.toLowerCase().split(/,\s*/); [].forEach.call(chips.children, function (b) { var on = v.indexOf(b.textContent.toLowerCase()) >= 0; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.style.setProperty('background', on ? 'rgba(235,192,85,.18)' : '#1C1C1E', 'important'); b.style.setProperty('color', on ? '#EBC055' : '#fff', 'important'); b.style.setProperty('-webkit-text-fill-color', on ? '#EBC055' : '#fff', 'important'); b.style.setProperty('box-shadow', on ? 'inset 0 0 0 1.5px rgba(235,192,85,.7)' : 'none', 'important'); }); };   // Dec 9: case-blind, and forced inline so the picked reasons light up
      why.addEventListener('input', mark); mark();
    }
  }
  function all() { [].forEach.call(document.querySelectorAll('.kz-sheet-in'), fix); }
  var t = 0; new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var n = ms[i].target; if (n.closest && n.closest('.kzw-chips')) continue; if (!t) t = requestAnimationFrame(function () { t = 0; all(); }); return; } })
    .observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzring-1209 ==== */ ;try{(function(){
  /* Dec 9 · the founder: the big "15 of 29 done today" card is gone from Today. The same ring now wraps the + button
     in the header, so the day's progress shows on Today, Plan and Me. Today counts it; the other pages read the last count. */
  if (window.__kzring) return; window.__kzring = 1;
  var Q = ''; Q += ':not(' + Array(621).join('#Q') + ')';   /* Dec 11 · same priority as 620 separate :not(#Q), checked in one step */
  var S = 'html body' + Q + ' ';
  var st = document.createElement('style'); st.id = 'kzring-css';
  st.textContent =
    S + '#kzt2 > .kzm-top,' + S + '#kzt2 > .kzm-top + .kzx{display:none!important}' +
    S + '.kz-hadd{position:relative!important;overflow:visible!important}' +
    S + '.kz-hadd .kzrg{position:absolute;left:-5px;top:-5px;width:calc(100% + 10px);height:calc(100% + 10px);pointer-events:none;overflow:visible}' +
    S + '.kz-hadd .kzrg circle{fill:none;stroke-width:3}' +
    S + '.kz-hadd .kzrg .bg{stroke:rgba(255,255,255,.13)}' +
    S + '.kz-hadd .kzrg{filter:drop-shadow(0 0 3px rgba(64,170,255,.75)) drop-shadow(0 0 8px rgba(30,110,245,.4))}' +
    S + '.kz-hadd .kzrg .fg{stroke:url(#kzsunrg);stroke-linecap:round;transition:stroke-dashoffset .6s cubic-bezier(.3,.8,.3,1)}' +
    S + '.kz-hadd .kzrg.all .fg{stroke:url(#kzsunrg)}' +   // Dec 10 c · the founder: it flashed green for a moment after a tab switch; the ring stays orange
    '@media (prefers-reduced-motion:reduce){' + S + '.kz-hadd .kzrg .fg{transition:none}}';
  (document.head || document.documentElement).appendChild(st);

  var R = 23, C = 2 * Math.PI * R;
  function K() { return window.KZ; }
  function day() { try { return K().key(K().today()); } catch (e) { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); } }
  function read() {
    var b = document.querySelector('#kzt2 > .kzm-top b');
    if (b) { var m = (b.textContent || '').match(/(\d+)\s+of\s+(\d+)/); var v = m ? { n: +m[1], t: +m[2] } : { n: 0, t: 0 }; v.k = day(); try { var old = K() && K().get('dayring', null); if (K() && (!old || old.n !== v.n || old.t !== v.t || old.k !== v.k)) K().set('dayring', v); } catch (e) {} return v; }
    try { var s = K() && K().get('dayring', null); if (s && s.k === day()) return s; } catch (e) {}
    return null;
  }
  var lastSig = '';
  function paint() {
    var v = read();
    // cleanup · nothing changed (same count, same buttons, ring already drawn): skip re-pinning every style
    var bs = document.querySelectorAll('.kz-hadd'), sig = (v ? v.n + '/' + v.t : '-') + '#' + bs.length + '#' + [].map.call(bs, function (b) { return b.querySelector(':scope > .kzrg') ? 1 : 0; }).join('');
    if (sig === lastSig) return; lastSig = sig;
    [].forEach.call(bs, function (btn) {
      var g = btn.querySelector(':scope > .kzrg');
      if (!v || !v.t) { if (g) g.remove(); return; }
      if (!g) {
        g = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); g.setAttribute('class', 'kzrg'); g.setAttribute('viewBox', '0 0 50 50'); g.setAttribute('aria-hidden', 'true');
        g.innerHTML = '<defs><linearGradient id="kzsunrg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6EF0FF"/><stop offset=".5" stop-color="#3FA9FF"/><stop offset="1" stop-color="#1A68F0"/></linearGradient></defs><circle class="bg" cx="25" cy="25" r="' + R + '"/><circle class="fg" cx="25" cy="25" r="' + R + '" transform="rotate(-90 25 25)" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + C.toFixed(2) + '"/>';
        btn.appendChild(g);
      }
      // Dec 13 · the founder: the ring is the neon sunset, like the bar on To-dos (rings made before this get the gradient added)
      if (!g.querySelector('#kzsunrg')) g.insertAdjacentHTML('afterbegin', '<defs><linearGradient id="kzsunrg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6EF0FF"/><stop offset=".5" stop-color="#3FA9FF"/><stop offset="1" stop-color="#1A68F0"/></linearGradient></defs>');
      // the button's own icon rules size every svg inside it, so pin the ring's box inline
      var bw = btn.offsetWidth || 44, bh = btn.offsetHeight || 44, pad = 5, box = { position: 'absolute', left: -pad + 'px', top: -pad + 'px', width: 'calc(100% + ' + pad * 2 + 'px)', height: 'calc(100% + ' + pad * 2 + 'px)', border: '0', 'box-sizing': 'border-box', 'max-width': 'none', 'max-height': 'none', margin: '0', padding: '0', transform: 'none', 'pointer-events': 'none', overflow: 'visible', fill: 'none', stroke: 'none', color: 'inherit', filter: 'none', opacity: '1', display: 'block' };
      for (var p in box) if (g.style.getPropertyValue(p) !== box[p] || g.style.getPropertyPriority(p) !== 'important') g.style.setProperty(p, box[p], 'important');
      var f = Math.max(0, Math.min(1, v.n / v.t)), off = (C * (1 - f)).toFixed(2), fg = g.querySelector('.fg'), bg = g.querySelector('.bg');
      if (fg.getAttribute('stroke-dashoffset') !== off) fg.setAttribute('stroke-dashoffset', off);
      var all = v.n >= v.t; if (g.classList.contains('all') !== all) g.classList.toggle('all', all);
      // the + icon's rules paint every shape inside the button black, so set the ring's colors inline
      var pin = function (el, p, val) { if (el.style.getPropertyValue(p) !== val || el.style.getPropertyPriority(p) !== 'important') el.style.setProperty(p, val, 'important'); };
      pin(bg, 'stroke', 'rgba(255,255,255,.14)'); pin(fg, 'stroke', '#EBC055');   // Dec 10 d · the founder: this inline green was the flash (a timer turned it back orange); the ring is always orange
      [bg, fg].forEach(function (c) { pin(c, 'fill', 'none'); pin(c, 'stroke-width', '3px'); pin(c, 'display', 'inline'); pin(c, 'opacity', '1'); pin(c, 'filter', 'none'); });
      pin(fg, 'stroke-linecap', 'round');
      var lab = 'Add a goal. ' + v.n + ' of ' + v.t + ' done today';
      if (btn.getAttribute('aria-label') !== lab) btn.setAttribute('aria-label', lab);
    });
  }
  var raf = 0; function soon() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(); }); }
  function start() {
    if (!window.KZ) { setTimeout(start, 300); return; }
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.nodeType === 3) t = t.parentNode; if (!t || !t.closest) continue; if (t.closest('.kzrg')) continue; if (t.closest('.kzm-top') || t.closest('.kz-hadd') || t.id === 'kzt2' || [].some.call(ms[i].addedNodes, function (x) { return x.nodeType === 1 && x.classList && (x.classList.contains('kz-hadd') || x.classList.contains('kzm-top')); })) { soon(); return; } }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
    addEventListener('pageshow', soon); addEventListener('focus', soon); document.addEventListener('visibilitychange', soon);
    paint(); setTimeout(paint, 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kz66name-1209 ==== */ ;try{(function(){
  /* Dec 9 · the founder: one name everywhere. "Kaizen 66" reads as "66 Day Challenge" on every page, button and pop-up,
     and "Kaizen 66 run" is just "challenge". Older code still writes the old words, so this swaps them as they appear.
     Typed text (inputs, the user's own goal names) is left alone. */
  if (window.__kz66name) return; window.__kz66name = 1;
  var RX = [
    [/End this Kaizen 66 run\?/g, 'End this focus habit?'],
    [/End Kaizen 66 run/g, 'End focus habit'],
    [/Kaizen 66 runs?/g, 'focus habit'],
    [/Kaizen 66 summits/g, 'Focus Habits'],
    [/Your Kaizen 66 Challenge/g, 'Focus Habit'],
    [/Kaizen 66 Challenge/g, 'Focus Habit'],
    [/Kaizen 66/g, 'Focus Habit']
  ];
  var TEST = /Kaizen 66/;
  var SKIP = 'script,style,textarea,input,select,[contenteditable],.kze-hab,.kze-mn,.kz-g1name,h1.kz-g1name,.kzt-title,.kz-gname';
  function fix(str) { for (var i = 0; i < RX.length; i++) str = str.replace(RX[i][0], RX[i][1]); return str; }
  function text(node) {
    var p = node.parentElement; if (!p || (p.closest && p.closest(SKIP))) return;
    var v = node.nodeValue; if (v && TEST.test(v)) { var n = fix(v); if (n !== v) {
      // Dec 9: if other code keeps writing the old words back into the same spot, stop after a few swaps so the two never loop
      var c = p.__kz66n || (p.__kz66n = { n: 0, t: Date.now() }); if (Date.now() - c.t > 2000) { c.n = 0; c.t = Date.now(); } if (++c.n > 6) return;
      node.nodeValue = n; } }
  }
  function attrs(el) {
    if (el.closest && el.closest('script,style')) return;
    ['aria-label', 'title', 'placeholder', 'alt'].forEach(function (a) { var v = el.getAttribute && el.getAttribute(a); if (v && TEST.test(v)) el.setAttribute(a, fix(v)); });
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { text(root); return; }
    if (root.nodeType !== 1 || !TEST.test(root.textContent + (root.outerHTML.length < 4000 ? root.outerHTML : ''))) {
      if (root.nodeType === 1 && root.querySelectorAll) { var a = root.querySelectorAll('[aria-label*="Kaizen 66"],[title*="Kaizen 66"],[placeholder*="Kaizen 66"]'); for (var j = 0; j < a.length; j++) attrs(a[j]); }
      return;
    }
    attrs(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), t, list = [];
    while ((t = w.nextNode())) if (TEST.test(t.nodeValue)) list.push(t);
    list.forEach(text);
    var els = root.querySelectorAll('[aria-label*="Kaizen 66"],[title*="Kaizen 66"],[placeholder*="Kaizen 66"]'); for (var k = 0; k < els.length; k++) attrs(els[k]);
  }
  try { var d0 = document.title; if (TEST.test(d0)) document.title = fix(d0); } catch (e) {}
  function start() {
    walk(document.body);
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (m.type === 'characterData') { if (TEST.test(m.target.nodeValue || '')) text(m.target); }
        else if (m.type === 'attributes') { attrs(m.target); }
        else for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'title', 'placeholder'] });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzdelsheet-1209 ==== */ ;try{(function(){
  /* Dec 9 · the founder: on the phone the "Delete all your data?" sheet sat too high and its title ran under the clock.
     Pin it to the bottom and never let it be taller than the space under the status bar. */
  var Q = ''; Q += ':not(' + Array(621).join('#Q') + ')';   /* Dec 11 · same priority as 620 separate :not(#Q), checked in one step */
  var S = 'html body' + Q + ' #kz-delete';
  var st = document.createElement('style'); st.id = 'kzdelsheet-css';
  st.textContent = S + ' > .kz-sheet-in{position:absolute!important;left:0!important;right:0!important;bottom:0!important;top:auto!important;transform:none!important;margin:0!important;' +
    'max-height:calc(100% - env(safe-area-inset-top) - 16px)!important;overflow-y:auto!important;padding-bottom:calc(20px + env(safe-area-inset-bottom))!important}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kztourpages-1209 ==== */ ;try{(function(){
  /* Dec 9 · the founder: the tour shows the real places. Today hands off here (K 'tourstage'):
       plan  → Plan page, outline tomorrow
       rem   → Me > Settings, outline Reminders
       bio   → same screen, outline Your bio
       jour  → Journal page
     then 'back' sends you to Today for the last card. Works on whichever tab is showing, so it checks often. */
  if (window.__kztourpages) return; window.__kztourpages = 1;
  var F = '-apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif';
  var STEPS = {
    plan: { n: 5, page: '/pages/plan', t: 'button.kzev, .kzev:not(.kzev-tm)', h: 'Plan tomorrow', b: 'Each night, tap this and add what you’ll do, so you wake up with a plan.', next: 'feed', prev: 'today:4' },   // Dec 22 (the founder): straight on to Feed; tim, rem, bio and jour below are no longer part of the tour
    // Dec 10 · the founder: the timer moved off Today and Plan; it lives at the top of Me, next to settings
    tim:  { n: 8, page: '/pages/me', t: '#kz-header .kztm-hb', h: 'Timer', b: 'Start a timer or a stopwatch for a workout or a focus session. It’s up here on Me, just left of the Kaizen mark.', next: 'rem', prev: 'plan' },
    rem:  { n: 9, page: '/pages/me', settings: 1, t: '[data-a="rem"]', h: 'Set reminders', b: 'Tap Reminders any time to pick when you get a nudge.', next: 'bio', prev: 'tim' },
    bio:  { n: 10, page: '/pages/me', settings: 1, t: '[data-a="bio"]', h: 'Who I’m becoming', b: 'Write who you’re becoming. It sits under your name, and the 3 dots let you edit it.', next: 'jour', prev: 'rem' },
    jour: { n: 11, page: '/pages/journal', t: '.kz-journal49, .kz-j2', h: 'Your journal', b: 'Your answers to tonight’s question and your notes all live here.', next: 'feed', prev: 'bio' },
    // Dec 11 · the founder: after Journal, the finger glides down to the Feed tab and the Feed shows itself (its card is drawn by the Feed page)
    feed: { n: 6, page: '/pages/feed', t: '#fd', h: 'Your Feed', b: '', next: 'back', prev: 'plan' }
  };
  var ov, hole, card, cur = null, busy = false;
  function K() { return window.KZ; }
  function stage() { try { return K() && K().get('tourstage', null); } catch (e) { return null; } }
  function setStage(v) { try { K().set('tourstage', v); } catch (e) {} }
  function here(p) { var path = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/'); return path === p || path === p + '/' || (p === '/pages/journal' && /journal/.test(path)) || (p === '/pages/me' && /\/me$|\/me\//.test(path)) || (p === '/pages/plan' && /plan/.test(path)); }
  function vis(e) { if (!e) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }
  function find(sel) { var l = document.querySelectorAll(sel); for (var i = 0; i < l.length; i++) if (vis(l[i])) return l[i]; return null; }
  function post(m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} }
  function css() {
    if (document.getElementById('kztp-css')) return;
    var st = document.createElement('style'); st.id = 'kztp-css'; st.textContent =
      '.kztp{position:fixed;inset:0;z-index:2147483000;font-family:' + F + ';-webkit-user-select:none;user-select:none;opacity:0;transition:opacity .3s ease}.kztp.on{opacity:1}' +
      '.kztp-catch{position:absolute;inset:0}' +
      '.kztp-hole{position:absolute;border-radius:16px;box-shadow:0 0 0 2px rgba(235,192,85,.95),0 0 0 9999px rgba(0,0,0,.66);transition:all .42s cubic-bezier(.2,.8,.2,1);pointer-events:none}' +
      '.kztp-hole::after{content:"";position:absolute;inset:-2px;border-radius:inherit;box-shadow:0 0 0 2px rgba(235,192,85,.7);animation:kztpP 1.8s ease-out infinite}' +
      '.kztp-hole.none{box-shadow:0 0 0 0 rgba(235,192,85,0),0 0 0 9999px rgba(0,0,0,.66)}.kztp-hole.none::after{display:none}' +
      '.kztp-hole.big::after{display:none}' +
      '@keyframes kztpP{0%{transform:scale(1);opacity:.9}70%{transform:scale(1.06);opacity:0}100%{opacity:0}}' +
      '.kztp-card{position:absolute;left:16px;right:16px;max-width:420px;margin:0 auto;box-sizing:border-box;padding:18px 18px 14px;border-radius:22px;background:rgba(36,36,40,.96);-webkit-backdrop-filter:blur(26px) saturate(1.7);backdrop-filter:blur(26px) saturate(1.7);border:1px solid rgba(255,255,255,.14);box-shadow:0 18px 50px rgba(0,0,0,.45);color:#fff;transition:top .42s cubic-bezier(.2,.8,.2,1),bottom .42s cubic-bezier(.2,.8,.2,1),opacity .2s ease}' +
      '.kztp-card{transition:opacity .25s ease,transform .3s cubic-bezier(.2,.8,.2,1)}.kztp-card.swap{opacity:0;transform:translateY(8px)}.kztp.first .kztp-hole{transition:none}.kztp.dimnow{opacity:1;transition:none}' +
      '.kztp-n{font-size:12.5px;line-height:1;font-weight:600;letter-spacing:.02em;color:#EBC055;margin:0}' +
      '.kztp-top{display:flex;align-items:center;justify-content:space-between;margin:0 0 8px;min-height:20px}' +
      '.kztp-top .kztp-skip{-webkit-appearance:none;appearance:none;border:0;background:none;padding:6px 0 6px 12px;margin:-6px 0;font:600 14px/1 ' + F + ';color:rgba(235,235,245,.55);white-space:nowrap}' +
      '.kztp-back{background:rgba(255,255,255,.1)!important;color:#fff!important}' +
      '.kztp-card h3{margin:0 0 6px;font:700 19px/1.2 ' + F + ';letter-spacing:-.01em;color:#fff}' +
      '.kztp-card p{margin:0;font:400 15px/1.4 ' + F + ';color:rgba(235,235,245,.78)}' +
      '.kztp-ft{display:flex;align-items:center;justify-content:space-between;margin-top:16px;min-height:38px}' +
      '.kztp-dots{display:flex;gap:4px;flex:0 1 auto;min-width:0}.kztp-dots i{width:6px;height:6px;border-radius:3px;background:rgba(255,255,255,.22)}.kztp-dots i.on{width:16px;background:#EBC055}' +
      '.kztp-bt{display:flex;gap:6px;align-items:center}' +
      '.kztp-bt button{white-space:nowrap;flex:none;-webkit-appearance:none;appearance:none;border:0;font:600 15px/1 ' + F + ';border-radius:999px;padding:11px 18px;cursor:pointer}' +
      '.kztp-skip{background:none;color:rgba(235,235,245,.6)}.kztp-next{background:#EBC055;color:#000;min-width:84px}' +
      '.kztp-next:active,.kztp-skip:active{transform:scale(.96)}';
    document.head.appendChild(st);
  }
  function safe() {
    var p = document.getElementById('kztp-safe');
    if (!p) { p = document.createElement('div'); p.id = 'kztp-safe'; p.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);visibility:hidden;pointer-events:none'; document.body.appendChild(p); }
    var cs = getComputedStyle(p); return { t: parseFloat(cs.paddingTop) || 0, b: parseFloat(cs.paddingBottom) || 0 };
  }
  function settingsOpen() { var s = document.querySelector('.kzst'); return !!(s && s.classList.contains('on')); }
  function openSettings() { if (settingsOpen()) return; var g = find('.kzme-cog') || document.querySelector('.kzme-cog'); if (g) g.click(); }   // Dec 10: the cog now lives in the header, the old one is hidden
  function closeSettings() { var s = document.querySelector('.kzst.on'); if (!s) return; var b = s.querySelector('button'); if (b) b.click(); }
  // Dec 10 d · the founder: after Next on Your bio, the highlight stayed on the Me page (a scroll re-placed it on the old step).
  // While the tour is moving to another screen it is parked: the window closes to nothing and nothing re-places it.
  var parked = false;
  function park() {
    parked = true; if (!hole) return; var r = hole.getBoundingClientRect();
    hole.__css = ''; hole.className = 'kztp-hole none'; hole.style.left = (r.left + r.width / 2) + 'px'; hole.style.top = (r.top + r.height / 2) + 'px'; hole.style.width = '0px'; hole.style.height = '0px';
  }
  function place() {
    if (!ov || !cur || parked) return;
    var s = STEPS[cur], el = find(s.t), H = innerHeight, sa = safe();
    if (!el) { hole.__css = ''; hole.className = 'kztp-hole none'; hole.style.cssText = 'top:50%;left:50%;width:0;height:0'; card.style.top = 'auto'; card.style.bottom = (sa.b + 110) + 'px'; return; }
    if (s.settings) { var r0 = el.getBoundingClientRect(); if (r0.top < 80 || r0.bottom > H - 260) { try { el.scrollIntoView({ block: 'center' }); } catch (e) {} } }
    var r = el.getBoundingClientRect(), pad = 6, px = s.settings ? 14 : pad, py = s.settings ? 8 : pad;   // Dec 10 d · the founder: on Settings rows the ring sat right on the words; more room at the sides
    var W = innerWidth, m = 6, bm = sa.b > 0 ? sa.b + 6 : m, cl = r.left, cR = r.right;
    // Dec 10 e · the founder: the same gap on every side. A Settings row sits inside a rounded card, so the sides follow the card's edges
    if (s.settings) { for (var an = el.parentElement, k = 0; an && k < 4; an = an.parentElement, k++) { var ar = an.getBoundingClientRect(), cs = getComputedStyle(an); if (ar.width > r.width + 4 && parseFloat(cs.borderTopLeftRadius) > 0) { cl = ar.left; cR = ar.right; px = py; break; } } }
    var hl = Math.max(m, cl - px), ht = Math.max(m, r.top - py), hr = Math.min(W - m, cR + px), hb = Math.min(H - bm, r.bottom + py); var hc = 'kztp-hole' + (hr - hl > W * 0.8 ? ' big' : ''); if (hole.className !== hc) hole.className = hc;   /* Dec 15: only when it changes (it was rewritten every frame) */   // Dec 10: clear of the rounded corners and home bar   // Dec 10: the ring stays on screen
    var hcss = 'top:' + ht + 'px;left:' + hl + 'px;width:' + Math.max(8, hr - hl) + 'px;height:' + Math.max(8, hb - ht) + 'px;border-radius:16px'; if (hole.__css !== hcss) { hole.__css = hcss; hole.style.top = ht + 'px'; hole.style.left = hl + 'px'; hole.style.width = Math.max(8, hr - hl) + 'px'; hole.style.height = Math.max(8, hb - ht) + 'px'; hole.style.borderRadius = '16px'; }
    var min = Math.max(sa.t, 20) + 10;
    if (r.top + r.height / 2 < H / 2) { card.style.top = Math.max(min, r.bottom + py + 16) + 'px'; card.style.bottom = 'auto'; }
    else { card.style.bottom = (H - r.top + py + 16) + 'px'; card.style.top = 'auto'; }
    var cr = card.getBoundingClientRect(); if (cr.top < min) { card.style.top = min + 'px'; card.style.bottom = 'auto'; }
  }
  function render() {
    var s = STEPS[cur];
    card.innerHTML = '<div class="kztp-top"><div class="kztp-n">' + s.n + ' of 6</div><button type="button" class="kztp-skip">Skip tour</button></div><h3>' + s.h + '</h3><p>' + s.b + '</p>' +
      '<div class="kztp-ft"><div class="kztp-dots">' + [0, 1, 2, 3, 4, 5, 6].map(function (k) { return '<i' + (k === s.n - 1 ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' +
      '<div class="kztp-bt"><button type="button" class="kztp-back">Back</button><button type="button" class="kztp-next">Next</button></div></div>';
    place();
  }
  function close() { if (!ov) return; var o = ov; ov = null; cur = null; o.classList.remove('on'); setTimeout(function () { o.remove(); }, 300); }
  function show(st) {
    css(); parked = false; post({ type: 'tour', on: true });
    if (!ov) {
      ov = document.createElement('div'); ov.className = 'kztp'; ov.setAttribute('role', 'group'); ov.setAttribute('aria-label', 'Quick tour');
      ov.innerHTML = '<div class="kztp-catch"></div><div class="kztp-hole none"></div><div class="kztp-card"></div>';
      hole = ov.querySelector('.kztp-hole'); card = ov.querySelector('.kztp-card'); ov.classList.add('dimnow', 'first'); card.classList.add('swap'); document.body.appendChild(ov);
      card.addEventListener('click', function (e) {
        if (e.target.closest('.kztp-skip')) { try { K().set('tourdone', 'skip'); } catch (x) {} setStage(null); post({ type: 'tour', on: false }); if (STEPS[cur] && STEPS[cur].settings) closeSettings(); close(); return; }
        if (e.target.closest('.kztp-next')) { post({ type: 'tapFeel' }); go(STEPS[cur].next); }
        if (e.target.closest('.kztp-back')) { post({ type: 'tapFeel' }); back(STEPS[cur].prev); }
      });
      requestAnimationFrame(function () { if (ov) ov.classList.add('on'); });
      cur = st; render(); requestAnimationFrame(function () { requestAnimationFrame(function () { if (!ov) return; ov.classList.remove('first'); card.classList.remove('swap'); }); }); return;
    }
    cur = st; card.classList.add('swap'); setTimeout(function () { if (!ov) return; render(); card.classList.remove('swap'); }, 200);
  }
  function prep() {   // the dim layer, no card yet
    css(); if (ov) return;
    ov = document.createElement('div'); ov.className = 'kztp dimnow first'; ov.setAttribute('role', 'group'); ov.setAttribute('aria-label', 'Quick tour');
    ov.innerHTML = '<div class="kztp-catch"></div><div class="kztp-hole none"></div><div class="kztp-card swap"></div>';
    hole = ov.querySelector('.kztp-hole'); card = ov.querySelector('.kztp-card'); document.body.appendChild(ov); ov.classList.add('on'); cur = null;
    card.addEventListener('click', function (e) {
      if (e.target.closest('.kztp-skip')) { try { K().set('tourdone', 'skip'); } catch (x) {} setStage(null); post({ type: 'tour', on: false }); if (STEPS[cur] && STEPS[cur].settings) closeSettings(); close(); return; }
      if (e.target.closest('.kztp-next')) { post({ type: 'tapFeel' }); go(STEPS[cur].next); }
      if (e.target.closest('.kztp-back')) { post({ type: 'tapFeel' }); back(STEPS[cur].prev); }
    });
  }
  // Dec 13 · the founder's recording: Next on "Plan tomorrow" showed Plan tomorrow again once (a stale copy of the stage came back).
  // Steps you've moved past with Next are remembered straight in storage; check() moves past them instead of showing them again.
  function passed(k, on) { try { if (on === undefined) return localStorage.getItem('kz_tppast_' + k) === '1'; if (on) localStorage.setItem('kz_tppast_' + k, '1'); else localStorage.removeItem('kz_tppast_' + k); } catch (e) { return false; } }
  function go(nx) {
    waiting = null; var s = STEPS[cur]; if (cur && STEPS[nx] && STEPS[nx].n > STEPS[cur].n) passed(cur, true); else if (nx === 'back') passed(cur, true);
    var t = STEPS[nx];
    if (t && here(t.page)) {
      if (s && s.settings && !t.settings) closeSettings();   // Back from Reminders to the timer
      if (t.settings && !settingsOpen() && !(s && s.settings)) {   // Timer > Reminders: the finger presses settings, then Settings opens
        var cog = find('.kz-hadd') || find('.kzme-cog');
        if (cog && window.KZfinger) {
          var hr0 = hole ? hole.getBoundingClientRect() : null, fp = hr0 && hr0.width ? { x: hr0.left + hr0.width / 2, y: hr0.top + hr0.height / 2 } : null;
          busy = true; if (card) card.classList.add('swap'); park(); setStage(nx);
          window.KZfinger(cog, function () { openSettings(); setTimeout(function () { busy = false; show(nx); }, 600); }, { from: fp, glide: 700, pulse: 450 });
          return;
        }
      }
      setStage(nx); if (t.settings) openSettings(); setTimeout(function () { show(nx); }, t.settings && !settingsOpen() ? 450 : 60); return; }
    var nb0 = card && card.querySelector('.kztp-next'); nb0 = nb0 ? (function (r) { return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })(nb0.getBoundingClientRect()) : null;   // where the finger starts
    if (card) card.classList.add('swap'); park();   // Dec 10: stays dim while the next screen slides in
    var o = ov, F = window.KZfinger || function (e, cb) { cb(); }, FT = window.KZfingerTab || function (i, cb) { cb(); };
    var leave = function () {
      var to = nx === 'back' ? '/' : t.page, ti = TAB[to];
      setStage(nx); offWhenHidden(o, cur);
      if (ti != null && window.KZtourMove) { window.KZtourMove(ti, nx, null, { url: to, finger: false }); return; }
      (window.KZtourNav || function (u) { location.href = u; })(to);
    };
    // Dec 10 b · the founder: the finger does what you would do. Plan > Me: press the Me tab. Journal > the end: press Today.
    if (nx === 'tim' && !(s && s.settings) && window.KZtourMove) { setStage(nx); offWhenHidden(o, cur); window.KZtourMove(2, nx, nb0, { url: '/pages/me' }); return; }
    if (nx === 'tim' && !(s && s.settings)) { FT(2, leave, nb0); return; }
    // Dec 11 · the founder: Journal > Feed: the finger starts in the lower part of the screen (the card's Next) and glides to the Feed tab
    if (nx === 'feed' && cur === 'plan' && window.KZtourMove) { setStage('feed'); offWhenHidden(o, cur); window.KZtourMove(3, 'feed', nb0, { url: '/pages/feed' }); return; }   // Dec 22: from To-dos the finger presses Feed
    if (nx === 'feed') { var st0 = nb0 && nb0.y > innerHeight / 3 ? nb0 : { x: innerWidth / 2, y: innerHeight * 0.66 };
      // Dec 11 · the founder: Journal sits on top of Me, so the finger presses the back arrow first, then the Feed tab (the app does both)
      var natv = false; try { natv = !!(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.kaizen); } catch (e) {}
      if (natv) { setStage('feed'); post({ type: 'tourBackThenTab', i: 3, fx: st0.x, fy: st0.y, stage: 'feed' }); offWhenHidden(o, cur); return; }   /* Dec 15 · the founder: Journal stays dim until it has slid away */
      FT(3, leave, st0); return; }
    // Dec 10 c · the founder: back to Today for the last card is a plain smooth switch, no finger
    // Bio > Journal: the finger glides up to Back on Settings and presses it, Settings closes, then it glides down to the Journal tile
    if (nx === 'jour' && s && s.settings) {
      playing = true;
      var bk = document.querySelector('.kzst.on button'), from = find(s.t), br = bk ? bk.getBoundingClientRect() : null, bp = br ? { x: br.left + br.width / 2, y: br.top + br.height / 2 } : null;
      F(bk, function () {
        closeSettings();
        setTimeout(function () {
          var jt = find('a[href*="/pages/journal"]') || document.querySelector('a[href*="/pages/journal"]'); if (!jt) { playing = false; leave(); return; }
          var r = jt.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 120) { try { jt.scrollIntoView({ block: 'center' }); } catch (e) {} }
          F(jt, function () { playing = false; leave(); }, { from: bp, reuse: 1, glide: 1300, pulse: 450 });
        }, 650);
      }, { from: from, glide: 1100, pulse: 450, hold: 1 });
      return;
    }
    if (s && s.settings) closeSettings();
    leave();
  }
  // Dec 10 · the founder: Back. Within these pages it is a normal step; from Plan it goes back to Today's last step
  function back(pv) {
    if (!pv) return;
    if (STEPS[pv]) { passed(pv, false); go(pv); return; }
    var s = STEPS[cur]; setStage(pv); if (s && s.settings) closeSettings();
    if (card) card.classList.add('swap'); park();
    offWhenHidden(ov, cur);
    if (window.KZtourMove) window.KZtourMove(0, pv, null, { url: '/', finger: false }); else (window.KZtourNav || function (u) { location.href = u; })('/');
  }
  var TAB = { '/': 0, '/pages/plan': 1, '/pages/me': 2, '/pages/feed': 3 };
  // Polish · a page that hands the tour to another screen keeps its dim (no bright flash) until it is off screen, then drops
  // it at once. It used to close on a 1.5 s timer, but a page off screen rests and its timers wait, so the old dim faded out
  // in front of you the next time you came back. If the move never happens (the app was busy), the step comes back after
  // 4 s so Next can be pressed again, instead of a dim screen with no card.
  function offWhenHidden(o, was) {
    if (!o) return; var done = false;
    var gone = function () { if (done || !document.hidden) return; done = true; document.removeEventListener('visibilitychange', gone); if (ov === o) { ov = null; cur = null; o.remove(); } };
    document.addEventListener('visibilitychange', gone);
    setTimeout(function () { if (done || document.hidden || ov !== o || !was || !STEPS[was]) return; if (here(STEPS[was].page) && stage() !== was) { done = true; document.removeEventListener('visibilitychange', gone); busy = false; playing = false; setStage(was); parked = false; show(was); } }, 4000);
  }
  // Polish · the app hands the arriving page its step (after the finger's press), so the page never has to guess from storage
  // that another page wrote a moment ago. Returns 0 until the page is ready; the app asks again.
  /* Polish · the tour ended on another screen: a page behind it drops its dim at once (it faded out in front of you later) */
  window.KZtourEnd = function () { if (!ov) return; var o = ov; ov = null; cur = null; o.remove(); waiting = null; };
  window.KZtourArrive = function (st) {
    if (!window.KZ || !window.KZ.set) return 0;
    try { localStorage.removeItem('kz_tppast_' + st); } catch (e) {}
    setStage(st); waiting = null;
    /* Polish · Back from a step, then Next again, came back to the same page while it was still parked from the first time
       (card faded out, waiting to leave). check() saw that step already up and only re-placed it, so the card stayed invisible.
       An arrival now always shows its step again. */
    if (ov && (parked || cur !== st)) { parked = false; cur = null; }
    try { window.dispatchEvent(new CustomEvent('kztourarrive', { detail: st })); } catch (e) {}
    if (STEPS[st]) check();
    return 1;
  };
  var playing = false;   // the finger is acting out a move: don't reopen Settings meanwhile
  var waiting = null;   // the step a wait for its outline's target is pending for (one at a time)
  function check() {
    if (busy || playing) return;
    var st = stage(); if (!st || !STEPS[st]) { if (ov && !st) close(); return; }
    /* Polish · only the page on screen may move the tour past a step: a copy rebuilt behind the tabs read an old mark and sent
       the tour on (Back on Your Feed jumped forward to Your Feed again) */
    if (passed(st) && !ov && !document.hidden && (!window.__kzFront || window.__kzFront())) { var nx2 = STEPS[st].next; var k2 = 0; while (STEPS[nx2] && passed(nx2) && k2++ < 8) nx2 = STEPS[nx2].next; setStage(nx2); if (!STEPS[nx2] || !here(STEPS[nx2].page)) { (window.KZtourNav || function (u) { location.href = u; })(nx2 === 'back' || !STEPS[nx2] ? '/' : STEPS[nx2].page); return; } st = nx2; }
    var s = STEPS[st]; if (!here(s.page)) return;
    if (document.hidden) { if (!ov) prep(); if (s.settings || (ov && cur === st)) return; }   // Dec 10 b: get the dim (and card) ready before the screen shows, so it doesn't flash in
    if (ov && cur === st) { if (s.settings && !settingsOpen() && Date.now() - (window.__kztpSet || 0) > 900) { window.__kztpSet = Date.now(); openSettings(); } place(); return; }   // Dec 10: retry until Settings is open (a first try right at page load could miss)
    if (s.settings && !settingsOpen()) {   // Dec 10 b · the founder: the finger presses the settings button, then Settings opens
      busy = true; if (!ov) prep();
      var tries = 0;
      (function go2() {   // wait until the header's settings button is drawn, then the finger goes up to it from the Me tab, slowly
        var cog = find('.kz-hadd') || find('.kzme-cog');
        if (!cog && tries++ < 20) { setTimeout(go2, 100); return; }
        if (!cog) { openSettings(); setTimeout(function () { busy = false; show(st); }, 600); return; }
        (window.KZfinger || function (e, cb) { cb(); })(cog, function () { openSettings(); setTimeout(function () { busy = false; show(st); }, 600); }, { from: window.KZtabPoint ? window.KZtabPoint(2) : null, glide: 1400, pulse: 450 });
      })();
      return;
    }
    // Polish · the cause of "Next does nothing" on To-dos and Me: every check() used to start its own wait for the outline's
    // target, and none was ever called off. A late one showed its step again after Next had already moved on (the card came
    // back). Now there is one wait at a time, and it gives up if the tour has moved on.
    if (waiting === st) return; waiting = st;
    var tries = 0; (function wait() { if (waiting !== st) return; if (busy || playing || stage() !== st) { waiting = null; return; } if (find(s.t) || tries++ > 12) { waiting = null; show(st); } else setTimeout(wait, 150); })();
  }
  function start() {
    if (!window.KZ) { setTimeout(start, 300); return; }
    check(); (window.KZwatch||function(f){setInterval(f,250)})(check);   // Dec 11: runs when the page changes (was every 250 ms)
    addEventListener('pageshow', check); addEventListener('focus', check); document.addEventListener('visibilitychange', check);
    addEventListener('resize', place); addEventListener('scroll', place, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzsheetbar-1209 ==== */ ;try{(function(){
  /* Dec 9 · the founder's screen recording: with a tall add sheet open (Break it down open, scrolled), the tab bar came back
     over the sheet. While a sheet is up, keep telling the app to keep the bar hidden. Typing chips: no fade between states. */
  if (window.__kzsheetbar) return; window.__kzsheetbar = 1;
  function post(m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} }
  function up() {
    var l = document.querySelectorAll('.kz-sheet49:not([hidden]) .kz-sheet-in, .kz-addsheet:not([hidden]) .kz-sheet-in, .kz-appsheet:not([hidden]) .kz-sheet-in');
    for (var i = 0; i < l.length; i++) { var r = l[i].getBoundingClientRect(); if (r.height > 160 && r.top < innerHeight - 40 && getComputedStyle(l[i]).visibility !== 'hidden') return true; }
    return false;
  }
  var was = false;
  // Dec 9 b: posting every 600 ms still let the bar flash back in between. Now: say it once when a sheet comes up,
  // and while a sheet is up, drop any "show the bar" message other code sends.
  (function wrap() { try { var h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.kaizen; if (!h) { setTimeout(wrap, 300); return; }
    if (h.__kzsb) return; var o = h.postMessage; h.postMessage = function (m) { if (m && m.type === 'pageScroll' && m.on && !m.force && up()) return; return o.apply(h, arguments); }; h.__kzsb = 1; } catch (e) {} })();
  (window.KZwatch||function(f){setInterval(f,250)})(function () { if (document.hidden) return; var u = up(); if (u && !was) post({ type: 'pageScroll', on: false }); was = u; });   // Dec 11: on change, not every 250 ms
  var st = document.createElement('style');
  st.textContent = '.kz-chips49 > button{transition:none!important}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzplanquick-1209 ==== */ ;try{(function(){
  /* Dec 9 · the founder: on Plan, add a quick to-do for the day you're looking at, right there. Type it, press return. */
  if (window.__kzplanquick) return; window.__kzplanquick = 1;
  var F = '-apple-system,BlinkMacSystemFont,system-ui,sans-serif';
  var Q = ''; Q += ':not(' + Array(621).join('#Q') + ')';   /* Dec 11 · same priority as 620 separate :not(#Q), checked in one step */
  var S = 'html body' + Q + ' ';
  var st = document.createElement('style'); st.id = 'kzplanquick-css';
  st.textContent =
    S + '.kzpq{display:flex;align-items:center;gap:10px;margin:0 0 12px;padding:0 14px;height:54px;border-radius:16px;background:#1C1C1E;border:1px solid rgba(255,255,255,.06)}' +
    S + '.kzpq:focus-within{border-color:rgba(235,192,85,.6)}' +
    S + '.kzpq i{flex:0 0 22px;width:22px;height:22px;color:#EBC055;display:flex;align-items:center;justify-content:center}' +
    S + '.kzpq i svg{width:20px;height:20px}' +
    S + '.kzpq input{flex:1;min-width:0;height:100%;border:0!important;outline:0;background:none!important;box-shadow:none!important;color:#fff;-webkit-text-fill-color:#fff;font:400 17px/1.2 ' + F + ';padding:0!important}' +
    S + '.kzpq input::placeholder{color:#8E8E93;-webkit-text-fill-color:#8E8E93}' +
    S + '.kzpq button{-webkit-appearance:none;appearance:none;flex:0 0 auto;border:0;border-radius:999px;padding:8px 14px;background:#EBC055;color:#000;font:700 14px/1 ' + F + ';display:none}' +
    S + '.kzpq.has button{display:block}' +
    S + 'li.kzpq-li{list-style:none!important;position:relative!important;margin:44px 0 0!important;padding:0!important;background:none!important;border:0!important}' +
    S + 'ul > li.kzpq-li::after{content:attr(data-kzpah)!important;display:block!important;position:absolute!important;left:2px!important;top:-30px!important;right:auto!important;bottom:auto!important;width:auto!important;height:auto!important;background:none!important;border:0!important;font:700 17px ' + F + '!important;color:#fff!important;opacity:1!important;pointer-events:none}' +
    S + 'li.kzpq-li .kzpq{margin:0!important;height:54px!important;border-radius:18px 18px 0 0!important;background:#111!important;border:0!important;border-bottom:1px solid #1C1C1E!important}' +
    S + 'li.kzpq-li .kzpq i{color:#8E8E93!important}' +
    S + 'li.kzpq-li + li.kzpa-h.kzpq-under{margin-top:0!important;border-top-left-radius:0!important;border-top-right-radius:0!important}' +
    S + 'li.kzpq-li + li.kzpa-h.kzpq-under::after{display:none!important;content:none!important}';
  (document.head || document.documentElement).appendChild(st);
  var PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
  var QF = null, keep = 0;
  function day() {
    var t = document.querySelector('[role="tab"][aria-selected="true"][data-day]');
    if (t) return t.getAttribute('data-day');
    try { return KZ.key(KZ.today()); } catch (e) { var d = new Date(); return d.toISOString().slice(0, 10); }
  }
  function label(k) {
    // Dec 21 · UX review: "tomorrow" means the app's tomorrow (the day turns over at 3 AM), the same as everywhere else; other days say the date
    try { var td = KZ.key(KZ.today()), d = new Date(k + 'T12:00:00'), tm = KZ.key(KZ.addDays(KZ.today(), 1));
      if (k === td) return 'Add a new quick to-do'; if (k === tm) return 'Add a quick to-do for tomorrow';
      return 'Add a to-do for ' + d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); } catch (e) { return 'Add a quick to-do'; }
  }
  function add(f) {
    var inp = f.querySelector('input'), v = (inp.value || '').trim(); if (!v || !window.KZ || !KZ.addTodo) return;
    var k = day();
    // Dec 13 · the founder: on tomorrow (or any later day) the list is that day's plan. A quick add there joins the plan under Anytime,
    // at the end, so it sorts and drags like every other row (as a plain to-do it sat on top and couldn't be dragged).
    var td = ''; try { td = KZ.key(KZ.today()); } catch (e) {}
    // Dec 15 · the founder: a quick add on a later day is a plain to-do again, so it never ends up inside Edit tomorrow (a repeating plan stays clean)
    if (false && k > td && KZ.savePlan && KZ.plan) {
      try { var pl = KZ.plan(k), items = pl && pl.items ? pl.items.slice() : []; items.push({ id: 'p' + Date.now().toString(36), part: 'any', txt: v.slice(0, 80), done: false }); KZ.savePlan(k, items);
        var od = KZ.get('order', {}) || {}; if (od[k] && od[k].length) { od[k] = od[k].concat(['p:' + items[items.length - 1].id]); KZ.set('order', od); } } catch (e) { return; }
    } else {
      try { KZ.addTodo({ txt: v.slice(0, 90), from: k, to: k, part: 'any' }); } catch (e) { return; }
    }
    inp.value = ''; f.classList.remove('has');
    ['kz:changed', 'kz:todos'].forEach(function (n) { try { document.dispatchEvent(new CustomEvent(n)); } catch (e) {} });
    try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'haptic', n: 1 }); } catch (e) {}
    try { KZ.track && KZ.track('kz_plan_quick_todo'); } catch (e) {}
  }
  function sync() {
    if (document.documentElement.classList.contains('kzo-dragging')) { setTimeout(soon, 120); return; }   // Dec 14: the add row stays put while a to-do is being moved
    var ul = document.querySelector('[data-p="day-list"]'); if (!ul || !ul.parentNode) return;
    var f = ul.parentNode.querySelector('.kzpq') || (QF && !QF.isConnected ? QF : null);   // Dec 13: the list redraws after a plan add; keep the same box (and its keyboard)
    if (!f) {
      f = document.createElement('form'); f.className = 'kzpq'; f.setAttribute('autocomplete', 'off');
      f.innerHTML = '<i aria-hidden="true">' + PLUS + '</i><input type="text" maxlength="90" enterkeyhint="done" aria-label="Quick to-do"><button type="submit">Add</button>';
      f.addEventListener('submit', function (e) { e.preventDefault(); add(f); });
      f.querySelector('input').addEventListener('input', function () { f.classList.toggle('has', !!this.value.trim()); });
      ul.parentNode.insertBefore(f, ul);
    }
    QF = f;
    // Dec 13 · the founder: the quick to-do box sits under "Anytime", as the top row of that card, above your first to-do
    var any = null; [].forEach.call(ul.querySelectorAll(':scope > li.kzpa-h[data-kzpah]:not(.kzpa-dn)'), function (li) { if (/any\s*time/i.test(li.getAttribute('data-kzpah')) && li.offsetParent !== null && (!any || (parseFloat(li.style.order) || 0) < (parseFloat(any.style.order) || 0))) any = li; });   // Dec 15 b: the first on screen (CSS order), not the first in the page's code: after a drag the two differ and the box flipped between rows
    var wrap = ul.querySelector(':scope > li.kzpq-li');
    if (any) {
      if (!wrap) { wrap = document.createElement('li'); wrap.className = 'kzpq-li'; }
      if (wrap.getAttribute('data-kzpah') !== any.getAttribute('data-kzpah')) wrap.setAttribute('data-kzpah', any.getAttribute('data-kzpah'));
      if (any.previousElementSibling !== wrap) ul.insertBefore(wrap, any);
      if (wrap.style.order !== any.style.order) wrap.style.order = any.style.order;
      if (wrap.classList.contains('kzpq-solo')) wrap.classList.remove('kzpq-solo');
      if (f.parentNode !== wrap) wrap.appendChild(f);
      [].forEach.call(ul.querySelectorAll(':scope > li.kzpq-under'), function (x) { if (x !== any) x.classList.remove('kzpq-under'); });
      if (!any.classList.contains('kzpq-under')) any.classList.add('kzpq-under');
    } else if (ul.querySelector(':scope > li.kz-todo:not(.kzpa-dn)')) {
      // Dec 15 b · the founder: with nothing in Anytime the box stays under its own "Anytime" heading, after the other parts
      // (it used to jump to the top of the list, which made a task dragged out of Anytime throw the box across the screen)
      if (!wrap) { wrap = document.createElement('li'); wrap.className = 'kzpq-li'; }
      if (wrap.getAttribute('data-kzpah') !== 'Anytime') wrap.setAttribute('data-kzpah', 'Anytime');
      if (wrap.parentNode !== ul) ul.appendChild(wrap);
      if (f.parentNode !== wrap) wrap.appendChild(f);
      var mo = -1; [].forEach.call(ul.querySelectorAll(':scope > li.kz-todo:not(.kzpa-dn)'), function (x) { var o2 = parseFloat(x.style.order) || 0; if (o2 > mo) mo = o2; });
      var ov = String(mo + 0.5); if (wrap.style.order !== ov) wrap.style.order = ov;
      if (!wrap.classList.contains('kzpq-solo')) wrap.classList.add('kzpq-solo');
      [].forEach.call(ul.querySelectorAll(':scope > li.kzpq-under'), function (x) { x.classList.remove('kzpq-under'); });
    } else {
      if (f.parentNode !== ul.parentNode || f.nextElementSibling !== ul) ul.parentNode.insertBefore(f, ul);
      if (wrap) wrap.remove();
      [].forEach.call(ul.querySelectorAll(':scope > li.kzpq-under'), function (x) { x.classList.remove('kzpq-under'); });
    }
    var ph = label(day()), inp = f.querySelector('input'); if (inp.getAttribute('placeholder') !== ph) inp.setAttribute('placeholder', ph);
    var e = ul.parentNode.querySelector(':scope > .kzpd-empty'); if (e && /Tap \+/.test(e.textContent)) e.innerHTML = 'Type your first to-do above. Use + for dates and repeats.';
  }
  var raf = 0; function soon() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; sync(); }); }
  function start() {
    if (!document.querySelector('[data-p="day-list"]') && !/plan/.test(location.pathname)) return;
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzpq')) continue; if (ms[i].type === 'childList' && (function (m) { var u = document.querySelector('[data-p="day-list"]'); return !!u && (t === u || t === u.parentNode || [].some.call(m.addedNodes, function (a) { return a === u || (a.contains && a.contains(u)); })); })(ms[i])) { queueMicrotask(function () { queueMicrotask(function () { queueMicrotask(function () { sync(); }); }); }); } soon(); return; } }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
    new MutationObserver(soon).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-kzpah'] });   // Dec 15 b: the headings moved after a drag, so the box follows them
    sync(); setTimeout(sync, 600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzpnext-1213 ==== */ ;try{(function(){
  // Dec 13 · the founder: on the To-dos tab, right under "Today", the next to-do: the soonest one with a time still to come,
  // else the first by part of the day. Its box checks it off; the card then moves on to the next one.
  var Q = ':not(' + Array(705).join('#Q') + ')', S = 'html body' + Q + ' ', F = '-apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,sans-serif';
  var PO = { morning: 0, afternoon: 1, evening: 2, night: 3, any: 4 };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function fmt(tm) { var h = +tm.slice(0, 2), m = tm.slice(3, 5); return ((h % 12) || 12) + ':' + m + ' ' + (h < 12 ? 'AM' : 'PM'); }
  // Dec 14 · the founder: Next up said "All clear" with to-dos left. Most of today's list came from last night's plan, which it
  // never looked at. It now reads both. Order: anything with a set time first (earliest first, even if the time has
  // passed and it's still not done), then Morning, Afternoon, Evening, Night, and Anytime last. Ties keep the list order.
  function pick() {
    var K = window.KZ, k = K.key(K.today());
    var a = (K.todos() || []).filter(function (t) { return t && t.txt && (t.from ? K.todoOn(t, k) : true) && !t.done; })
      .map(function (t, i) { return { id: t.id, txt: t.txt, time: t.time || '', part: t.part || 'any', src: 'todo', i: i, late: t.from && K.todoLate && K.todoLate(t) ? K.lateWord(t) : '' }; });
    try { var pl = K.plan && K.plan(k); if (pl && pl.items) pl.items.forEach(function (x, i) { if (x && x.txt && !x.done) a.push({ id: x.id, txt: x.txt, time: x.t || '', part: x.part || 'any', src: 'plan', i: 1000 + i }); }); } catch (e) {}
    if (!a.length) return { t: null, n: 0 };
    // Dec 15 · the founder: Next up goes down the list as you see it: the first Morning, the second Morning, and so on into
    // Afternoon, Evening, Night, then Anytime (a set time counts in its part of the day; your drag order is kept).
    try {
      var by = {}; a.forEach(function (x) { by[(x.src === 'plan' ? 'p:' : 't:') + x.id] = x; });
      var ul = document.querySelector('ul[data-p="day-list"]');
      var rows = ul ? [].slice.call(ul.querySelectorAll(':scope > li.kz-todo')).filter(function (li) { return !li.classList.contains('done') && !li.classList.contains('kzpa-dn') && by[li.getAttribute('data-kzk')]; }) : [];
      if (rows.length) {
        rows.sort(function (x, y) { return (parseFloat(x.style.order) || 0) - (parseFloat(y.style.order) || 0); });
        return { t: by[rows[0].getAttribute('data-kzk')], n: a.length };
      }
    } catch (e) {}
    var PT = { am: 0, pm: 1, eve: 2, night: 3, any: 4 }, pt = function (x) { if (x.time) { var h = +x.time.slice(0, 2); return h < 12 ? 0 : h < 17 ? 1 : h < 21 ? 2 : 3; } return PT[x.part] == null ? 4 : PT[x.part]; };
    a.sort(function (x, y) { return pt(x) - pt(y) || x.i - y.i; });
    if (a) return { t: a[0], n: a.length };
    a.sort(function (x, y) {
      if (!!x.time !== !!y.time) return x.time ? -1 : 1;
      if (x.time && y.time && x.time !== y.time) return x.time < y.time ? -1 : 1;
      var px = PO[x.part] == null ? 4 : PO[x.part], py = PO[y.part] == null ? 4 : PO[y.part];
      return px - py || x.i - y.i;
    });
    return { t: a[0], n: a.length };
  }
  function when(t) { if (t.late) return t.late; if (t.time) return fmt(t.time); var p = t.part || 'any'; return p === 'any' ? 'Anytime' : p.charAt(0).toUpperCase() + p.slice(1); }
  function render() {
    var K = window.KZ; if (!K || !K.todos || !K.key) return;
    if (document.documentElement.classList.contains('kzo-dragging')) return;
    var dayEl = document.querySelector('.kz-pday'), hd = dayEl && dayEl.querySelector(':scope > .kz-pday-h'), card = document.querySelector('.kzpn');
    var isToday = hd && /^\s*Today\s*$/i.test((hd.querySelector('b') || hd).textContent);
    if (!isToday) { if (card) card.remove(); return; }
    // Dec 21 · UX review fix 07: a day with nothing on it gets one message (under the add field), not a second "All clear" card above it
    if (!document.querySelector('ul[data-p="day-list"] > li.kz-todo')) { if (card) card.remove(); return; }
    var r = pick(), sig = r.t ? r.t.id + '|' + r.t.txt + '|' + (r.t.time || '') + '|' + r.n : 'none';
    // Dec 14 · the founder: the progress bar sits right under Today, then Next up
    var anc = (hd.parentNode.querySelector(':scope > .kzpa-top') || hd);
    if (card && card.__sig === sig && card.previousElementSibling === anc) return;
    if (!card) { card = document.createElement('div'); card.className = 'kzpn'; card.addEventListener('click', tap); }
    card.__sig = sig;
    card.innerHTML = r.t
      ? '<div class="kzpn-t"><span class="lb">NEXT UP</span><b>' + esc(r.t.txt) + '</b><small>' + esc(when(r.t)) + (r.n > 1 ? ' · ' + (r.n - 1) + ' more after this' : ' · last one today') + '</small></div>' +
        '<button type="button" class="kzpn-ck" data-id="' + esc(r.t.id) + '" data-src="' + r.t.src + '" aria-label="Check off ' + esc(r.t.txt) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>'
      : '<div class="kzpn-t"><span class="lb">NEXT UP</span><b>All clear for today</b><small>Everything for today is done.</small></div>';
    card.classList.toggle('clear', !r.t);
    if (card.previousElementSibling !== anc) hd.parentNode.insertBefore(card, anc.nextSibling);
  }
  function tap(e) {
    var b = e.target.closest('.kzpn-ck'); if (!b || b.disabled) return; b.disabled = true; b.classList.add('on');
    // Dec 16 · the founder: a to-do checked here goes straight to Done; it never shows up again, ticked, in Morning on the way
    try {
      var kk = (b.getAttribute('data-src') === 'plan' ? 'p:' : 't:') + b.getAttribute('data-id'), t0 = Date.now(), sel = 'ul[data-p="day-list"] > li.kz-todo[data-kzk="' + kk + '"]';
      var hideAll = function () { [].forEach.call(document.querySelectorAll(sel), function (x) { if (!x.classList.contains('kzpa-dn') && !x.classList.contains('kzpn-gone')) x.classList.add('kzpn-gone'); }); };
      hideAll();
      var mo = new MutationObserver(hideAll), ul = document.querySelector('ul[data-p="day-list"]');
      mo.observe(ul ? ul.parentNode || ul : document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
      var done = function () { mo.disconnect(); [].forEach.call(document.querySelectorAll('li.kzpn-gone'), function (x) { x.classList.remove('kzpn-gone'); }); };
      var iv = setInterval(function () {
        var cur = document.querySelector(sel);
        if ((cur && cur.classList.contains('kzpa-dn') && Date.now() - t0 > 400) || Date.now() - t0 > 2500) { clearInterval(iv); done(); }
      }, 60);
    } catch (x) {}
    try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'chk' }); window.webkit.messageHandlers.kaizen.postMessage({ type: 'haptic', n: 1 }); } catch (x) {}
    setTimeout(function () {
      var K = window.KZ, id = b.getAttribute('data-id');
      if (b.getAttribute('data-src') === 'plan') { try { var k = K.key(K.today()), pl = K.plan(k); if (pl && pl.items) K.savePlan(k, pl.items.map(function (x) { var o = {}; for (var q in x) o[q] = x[q]; if (x.id === id) o.done = 1; return o; })); } catch (x) {} }
      else { try { K.toggleTodo(id); } catch (x) {} }
      ['kz:changed', 'kz:todos'].forEach(function (n) { try { document.dispatchEvent(new CustomEvent(n)); } catch (x) {} }); setTimeout(render, 50); }, 420);
  }
  var css = [
    S + '.kzpn{order:0!important;display:flex!important;align-items:center;gap:14px;margin:12px 0 16px!important;padding:14px 16px;border-radius:20px;background:linear-gradient(165deg,rgba(255,200,90,.16),rgba(235,192,85,.05) 60%,rgba(255,255,255,.02));border:1px solid rgba(235,192,85,.32);box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}',
    S + '.kzpn.clear{background:#111;border-color:#1C1C1E}',
    S + '.kzpn-t{flex:1;min-width:0}',
    S + '.kzpn-t .lb{display:block;font:800 10.5px ' + F + ';letter-spacing:1.6px;color:#F2CF6E;margin-bottom:3px}',
    S + '.kzpn-t b{display:block;font:700 18px/1.25 ' + F + ';color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    S + '.kzpn-t small{display:block;font:500 13px ' + F + ';color:#a1a1aa;margin-top:2px}',
    S + '.kzpn-ck{flex:none;width:30px;height:30px;border-radius:9px;border:1.5px solid rgba(255,255,255,.35)!important;background:rgba(255,255,255,.05)!important;padding:0;transition:background .2s,border-color .2s}',
    S + '.kzpn-ck.on{background:#30D158!important;border-color:#30D158!important}',
    // Dec 16 · the founder: the box shows a real tick when you check it, like the rows in the list
    'html body' + Q + Q + ' .kzpn .kzpn-ck{display:flex!important;align-items:center;justify-content:center}',
    'html body' + Q + Q + ' .kzpn .kzpn-ck svg{width:18px;height:18px;fill:none;stroke:#000;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round;opacity:0;transform:scale(.6);transition:opacity .15s ease,transform .22s cubic-bezier(.2,1.6,.4,1)}',
    'html body' + Q + Q + ' .kzpn .kzpn-ck.on{background:#fff!important;border-color:#fff!important}',
    'html body' + Q + Q + ' .kzpn .kzpn-ck.on svg{opacity:1;transform:none}',
    'html body' + Q + Q + ' ul[data-p="day-list"] > li.kz-todo.kzpn-gone{display:none!important}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzpnext-1213'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var raf = 0, soon = function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; render(); }); };
  function start() {
    if (!/plan/.test(location.pathname) && !document.querySelector('.kz-pday')) return;
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzpn')) continue; if (ms[i].type === 'attributes' && !(t.parentNode && t.parentNode.matches && t.parentNode.matches('ul[data-p="day-list"]'))) continue; soon(); return; } }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style', 'class'] });   // Dec 15: a drag changes the order (style), so Next up follows it
    ['kz:changed', 'kz:todos', 'kzfront', 'pageshow'].forEach(function (n) { (n === 'kz:changed' || n === 'kz:todos' ? document : window).addEventListener(n, soon); });
    setInterval(soon, 60000); render(); setTimeout(render, 700);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzshape-1209 ==== */ ;try{(function(){
  /* Dec 9 · the founder: "Edit areas" matches the area chips (rounded rectangle, solid), and "Open Journal" is the orange
     gradient rounded rectangle like the app's other main buttons. */
  var Q = ''; Q += ':not(' + Array(621).join('#Q') + ')';   /* Dec 11 · same priority as 620 separate :not(#Q), checked in one step */
  var S = 'html body' + Q + ' ';
  var st = document.createElement('style'); st.id = 'kzshape-css';
  st.textContent =
    S + '.kzar-edit{border-radius:12px!important;border:1px solid rgba(255,255,255,.14)!important;border-style:solid!important;background:#1C1C1E!important;color:rgba(235,235,245,.75)!important}' +
    S + '.kzfd-go{display:flex!important;align-items:center!important;justify-content:center!important;height:54px!important;border-radius:16px!important;border:0!important;' +
      'background:linear-gradient(180deg,#EBC35F,#DFB344)!important;color:#000!important;-webkit-text-fill-color:#000!important;font-weight:700!important;font-size:17px!important;text-decoration:none!important;' +
      'box-shadow:0 8px 22px rgba(235,192,85,.28),inset 0 1px 0 rgba(255,255,255,.25)!important}' +
    S + '.kzfd-go:active{transform:scale(.98)}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzdatitle-1209 ==== */ ;try{(function(){
  /* Dec 9 · the founder: the Quote / Question / Quick note sheet just shows the three names. No text under them, no pills. */
  var Q = ''; Q += ':not(' + Array(91).join('#Q') + ')';   /* Dec 11 · same priority as 90 separate :not(#Q), checked in one step */
  var D = 'html body .kzda-sh' + Q + ' .kzda-in button';
  var st = document.createElement('style'); st.id = 'kzdatitle-css';
  st.textContent = [
    D + ' span,' + D + ' .kzda-go,' + D + ' small,' + D + ' em{display:none!important}',
    D + '{min-height:64px!important;padding:0 44px 0 62px!important;display:flex!important;align-items:center!important}',
    D + '::before{top:50%!important;margin-top:-15px!important}',
    D + ' b{font:700 17px var(--kz-sans,-apple-system,system-ui,sans-serif)!important;letter-spacing:0!important;text-transform:none!important;color:#fff!important;margin:0!important}',
    D + '::after{content:""!important;display:block!important;position:absolute!important;right:18px!important;top:50%!important;width:8px!important;height:8px!important;margin-top:-5px!important;border:solid #636366!important;border-width:2px 2px 0 0!important;transform:rotate(45deg)!important;background:none!important}'
  ].join('');
  (document.head || document.documentElement).appendChild(st);
  new MutationObserver(function () { var s = document.querySelector('.kzda-sh'); if (!s) return;
    var a = s.querySelector('[data-da="a"] b'); if (a && a.textContent !== 'Today’s question') a.textContent = 'Today’s question';
    var q = s.querySelector('[data-da="q"] b'); if (q && q.textContent !== 'Quote of the day') q.textContent = 'Quote of the day';
  }).observe(document.documentElement, { childList: true, subtree: true });
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzbdtrack-1209 ==== */ ;try{(function(){
  /* Dec 9 · the founder: Break it down gets the progress track look. "Done by <date> · N months" up top (tap the date to change it),
     a line with a dot for each step placed by its date, short date labels that never sit on top of each other
     (a label that would touch the one before drops to a lower row with a thin line up to its dot), then a short list of steps. */
  if (window.__kzbdtrack) return; window.__kzbdtrack = 1;
  var Q = ''; Q += ':not(' + Array(701).join('#Q') + ')';   /* Dec 11 · same priority as 700 separate :not(#Q), checked in one step */
  var P = 'html body' + Q + ' .kzbd';
  var css = [
    P + '{background:linear-gradient(180deg,rgba(235,192,85,.10),rgba(44,44,46,.72) 45%)!important;border:1px solid rgba(255,255,255,.08)!important;border-radius:22px!important;padding:6px 16px 16px!important}',
    P + ' .kzbd-btn{padding:12px 0 4px!important;font-size:19px!important}',
    P + ' .kzbd-btn .kz-opt{display:none!important}',
    P + ' .kzbt-dw{position:relative!important;display:inline-flex!important;align-items:center!important}',
    P + ' .kzbt-dw input[type=date]{position:absolute!important;inset:0!important;opacity:0!important;width:100%!important;height:100%!important;min-width:0!important;max-width:none!important;padding:0!important;margin:0!important;z-index:2!important}',
    P + ' .kzbd-in>label:first-child{display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;align-items:center!important;gap:5px!important;justify-content:flex-start!important;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0 0 16px!important;min-height:0!important}',
    P + ' .kzbd-in>label:first-child .kz-label49{flex:none!important;width:auto!important;font:500 14px var(--kz-sans,-apple-system,system-ui,sans-serif)!important;color:#AEAEB2!important;margin:0!important;padding:0!important}',
    P + ' .kzbd-in>label:first-child .kz-hint49{display:none!important}',
    P + ' .kzbd-in>label:first-child .kzbt-d{font:700 14px var(--kz-sans,-apple-system,system-ui,sans-serif);color:#EBC35F;text-decoration:underline dotted rgba(235,195,95,.6);text-underline-offset:3px}',
    P + ' .kzbt-mo{font:500 14px var(--kz-sans,-apple-system,system-ui,sans-serif);color:#8E8E93}',
    P + ' .kzbt-tr{position:relative;margin:0 4px 14px}',
    P + ' .kzbt-tr .ln{position:absolute;left:0;right:0;top:9px;height:4px;border-radius:2px;background:rgba(255,255,255,.12)}',
    P + ' .kzbt-tr .dt{position:absolute;top:1px;width:20px;height:20px;margin-left:-10px;border-radius:50%;background:#2C2C2E;border:3px solid #636366;box-sizing:border-box;z-index:1}',
    P + ' .kzbt-tr .dt.f{border-color:#EBC055;background:#EBC055;box-shadow:0 0 0 5px rgba(235,192,85,.2)}',
    P + ' .kzbt-tr .dt.g{border-color:#E6B83E}',
    P + ' .kzbt-tr .lb{position:absolute;font:500 11.5px/1.25 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#8E8E93;white-space:nowrap;text-align:center}',
    P + ' .kzbt-tr .lb b{display:block;color:#fff;font-weight:600;font-size:12px}',
    P + ' .kzbt-f{padding:0!important;background:none!important;border:0!important;box-shadow:none!important;margin:0!important}',
    P + ' .kzbt-f>.kz-label49{display:none!important}',
    P + ' .kzbd-ms{display:block!important;margin:0!important;padding:0!important;background:none!important}',
    P + ' .kzbd-ms::before,' + P + ' .kzbd-mr::before,' + P + ' .kzbd-mr::after{display:none!important;content:none!important}',
    P + ' .kzbd-mr{display:grid!important;min-height:52px!important;grid-template-columns:10px minmax(0,1fr) auto 22px!important;grid-template-rows:auto!important;align-items:center!important;column-gap:12px!important;row-gap:0!important;padding:12px 12px 12px 14px!important;margin:0 0 8px!important;background:#1C1C1E!important;border:0!important;border-radius:14px!important;min-height:0!important}',
    P + ' .kzbd-mr>*{grid-row:1!important;align-self:center!important}',
    P + ' .kzbd-mn{grid-column:1!important;font-size:0!important;width:10px!important;height:10px!important;min-width:0!important;border-radius:50%!important;border:0!important;background:#636366!important;position:static!important;box-shadow:none!important;padding:0!important;color:transparent!important;-webkit-text-fill-color:transparent!important}',
    P + ' .kzbd-mr:first-child .kzbd-mn{background:#EBC055!important}',
    P + ' .kzbd-mr:last-child .kzbd-mn{background:#E6B83E!important}',
    P + ' .kzbd-mt{grid-column:2!important;font-size:15.5px!important;font-weight:600!important;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0!important;height:24px!important;line-height:24px!important;color:#fff!important;-webkit-text-fill-color:#fff!important;min-width:0!important;width:100%!important;-webkit-appearance:none!important;appearance:none!important}',
    P + ' .kzbd-mr .kzbt-dw{grid-column:3!important}',
    P + ' .kzbd-mr .kzbt-d{display:block;line-height:24px;font:500 13.5px/24px var(--kz-sans,-apple-system,system-ui,sans-serif);color:#8E8E93}',
    P + ' .kzbd-mx{grid-column:4!important;font-size:15px!important;color:#636366!important;width:22px!important;height:24px!important;line-height:24px!important;display:grid!important;place-items:center!important;padding:0 0 2px!important;margin:0!important;position:static!important;background:none!important;border:0!important}',
    P + ' .kzbd-add{margin:2px 0 0!important;padding:10px 4px!important;background:none!important;border:0!important;color:#EBC35F!important;font-weight:600!important;font-size:15px!important;text-align:left!important;width:auto!important}',
    P + ' .kzbd-in>label:last-child{background:none!important;border:0!important;border-top:1px solid rgba(255,255,255,.08)!important;border-radius:0!important;box-shadow:none!important;padding:16px 0 0!important;margin:12px 0 0!important}',
    P + ' .kzbd-in>label:last-child .kz-label49{font-size:15px!important;margin-bottom:8px!important}',
    P + ' .kzbd-in>label:last-child .kz-hint49,' + P + ' .kzbd-in>label:last-child .kz-opt{display:none!important}',
    P + ' .kzbd-in>label:last-child input{background:#1C1C1E!important}'
  ].join('');
  var st = document.createElement('style'); st.id = 'kzbdtrack-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function pd(v) { var p = String(v || '').split('-'); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2], 12) : null; }
  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate(), 12); }
  function fmt(v, yr) { var d = pd(v); if (!d) return 'Pick a date'; var s = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); if (yr || d.getFullYear() !== today().getFullYear()) s += (yr ? ', ' : ' ’') + (yr ? d.getFullYear() : String(d.getFullYear()).slice(2)); return s; }
  function wrap(inp, yr) {
    var w = inp.parentNode; if (!w.classList.contains('kzbt-dw')) { w = document.createElement('span'); w.className = 'kzbt-dw'; inp.parentNode.insertBefore(w, inp); w.appendChild(inp); var s = document.createElement('span'); s.className = 'kzbt-d'; w.appendChild(s); }
    var t = w.querySelector('.kzbt-d'), x = fmt(inp.value, yr); if (t.textContent !== x) t.textContent = x;
  }
  function paint(box) {
    var by = box.querySelector('.kzbd-by'), ms = box.querySelector('.kzbd-ms'); if (!by || !ms) return;
    var rows = [].slice.call(box.querySelectorAll('.kzbd-mr'));
    var sig = by.value + '|' + rows.map(function (r) { var b = r.querySelector('.kzbd-mb'); return b ? b.value : ''; }).join(',') + '|' + box.offsetWidth;
    var ok = by.parentNode.classList.contains('kzbt-dw') && rows.every(function (r) { var b = r.querySelector('.kzbd-mb'); return !b || b.parentNode.classList.contains('kzbt-dw'); }) && box.querySelector('.kzbt-tr');
    if (ok && box.__kzbt === sig) return; box.__kzbt = sig;
    var lab = by.closest('label'), l = lab && lab.querySelector('.kz-label49'); if (l && l.textContent !== 'Done by') l.textContent = 'Done by';
    wrap(by, 1); rows.forEach(function (r) { var b = r.querySelector('.kzbd-mb'); if (b) wrap(b, 0); });
    var end = pd(by.value), t0 = today(), tot = end ? (end - t0) / 864e5 : 0;
    var mo = lab.querySelector('.kzbt-mo'); if (!mo) { mo = document.createElement('span'); mo.className = 'kzbt-mo'; lab.appendChild(mo); }
    var mt = tot > 0 ? '· ' + (tot < 45 ? Math.round(tot) + ' days' : Math.round(tot / 30.44) + ' months') : ''; if (mo.textContent !== mt) mo.textContent = mt;
    var f = ms.parentNode; f.classList.add('kzbt-f'); var tr = box.querySelector('.kzbt-tr'); if (!tr) { tr = document.createElement('div'); tr.className = 'kzbt-tr'; tr.setAttribute('aria-hidden', 'true'); f.parentNode.insertBefore(tr, f); }
    tr.style.display = rows.length ? '' : 'none'; if (!rows.length) return;
    var W = tr.clientWidth || (box.clientWidth - 40), h = '<div class="ln"></div>', pts = [];
    rows.forEach(function (r, i) {
      var b = r.querySelector('.kzbd-mb'), d = pd(b && b.value), pc = tot > 0 && d ? (d - t0) / 864e5 / tot : (rows.length > 1 ? i / (rows.length - 1) : 1);
      pc = Math.max(0, Math.min(1, pc)); var last = i === rows.length - 1;
      pts.push({ x: pc * W, n: last ? 'Done' : 'Step ' + (i + 1), d: (pd(b && b.value) ? pd(b.value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''), c: (i === 0 ? ' f' : '') + (last ? ' g' : '') });
    });
    pts.forEach(function (p) { h += '<span class="dt' + p.c + '" style="left:' + p.x.toFixed(1) + 'px"></span>'; });
    tr.innerHTML = h;
    // one row of labels. Steps whose labels would touch share one label ("Steps 1-2 / Dec 12 - 15"), so text never sits on text.
    var G = pts.map(function (p, i) { return { a: i, b: i }; }), GAP = 10;
    function nm(i) { return pts[i].n === 'Done' ? 'Done' : String(i + 1); }
    function text(g) {
      if (g.a === g.b) return '<b>' + pts[g.a].n + '</b>' + pts[g.a].d;
      var n = pts[g.b].n === 'Done' ? 'Step ' + nm(g.a) + ' to Done' : 'Steps ' + nm(g.a) + ' to ' + nm(g.b);
      var d1 = pts[g.a].d, d2 = pts[g.b].d; return '<b>' + n + '</b>' + (d1 === d2 ? d1 : d1 + ' to ' + d2);
    }
    function lay() {
      tr.querySelectorAll('.lb').forEach(function (e) { e.remove(); });
      return G.map(function (g) {
        var e = document.createElement('span'); e.className = 'lb'; e.innerHTML = text(g); tr.appendChild(e);
        var cx = (pts[g.a].x + pts[g.b].x) / 2, w = e.offsetWidth, left = Math.max(0, Math.min(W - w, cx - w / 2));
        e.style.left = left.toFixed(1) + 'px'; e.style.top = '30px'; return { l: left, r: left + w };
      });
    }
    for (var guard = 0; guard < 12; guard++) {
      var L = lay(), hit = -1; for (var j = 1; j < L.length; j++) if (L[j].l < L[j - 1].r + GAP) { hit = j; break; }
      if (hit < 0) break; G.splice(hit - 1, 2, { a: G[hit - 1].a, b: G[hit].b });
    }
    tr.style.height = '62px';
  }
  var raf = 0; function all() { raf = 0; [].forEach.call(document.querySelectorAll('.kzbd'), function (b) { if (b.offsetParent || b.getClientRects().length) paint(b); }); }
  function soon() { if (!raf) raf = (window.__kzRawRAF || requestAnimationFrame)(all); }   // Dec 11: once per frame (it ran after every small change)
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzbt-tr')) continue; soon(); return; } }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('.kzbd')) soon(); }, true);
  document.addEventListener('change', function (e) { if (e.target.closest && e.target.closest('.kzbd')) soon(); }, true);
  window.addEventListener('resize', soon); setInterval(soon, 1500);
})();}catch(e){setTimeout(function(){throw e},0)}


/* ==== kzfix-1209b ==== */ ;try{(function(){
  /* Dec 9 · the founder's 11:20 PM recording and screenshots:
     - To-do sheet showed "Add goal" under "Add to-do". The goal button now hides in to-do mode.
     - "Make this my 66 Day Challenge" with its "Resets ..." line spilled out of the card. The card grows to fit, words centered.
     - "Break it down" sat high in its card. Same space above and below now.
     - A goal on Today with only a milestone line had its name pressed to the top. A little more room above it. */
  var Q = ''; Q += ':not(' + Array(721).join('#Q') + ')';   /* Dec 11 · same priority as 720 separate :not(#Q), checked in one step */
  var S = 'html body' + Q;
  var css = [
    S + ' .kz-goalsheet.kzta-on .kz-btn.gold:not(.kzta-go),' + S + ' .kzta-on .kz-sheet-in > .kz-btn.gold,' + S + ' .kz-sheet49.kzta-on button[type="submit"]:not(.kzta-go){display:none!important}',
    S + ' .kzp-66{flex-shrink:0!important;height:auto!important;min-height:64px!important;max-height:none!important;overflow:visible!important;align-items:center!important;padding:14px 16px!important}',
    S + ' .kzp-66 .kzp-66t{display:flex!important;flex-direction:column!important;justify-content:center!important;align-self:center!important}',
    S + ' .kzp-66 .kzp-66t b{line-height:1.25!important}',
    S + ' .kzp-66 .kzp-66t em{white-space:normal!important;overflow:visible!important}',
    S + ' .kzp-66 input{align-self:center!important;flex:none!important}',
    S + ' .kzbd{flex-shrink:0!important;padding-top:0!important;padding-bottom:0!important}',
    S + ' .kzbd .kzbd-btn{padding:20px 0!important;margin:0!important;min-height:0!important;height:auto!important;align-items:center!important;line-height:1.2!important}',
    S + ' .kzbd .kzbd-in{padding-bottom:16px!important}',
    S + ' .kzt-body:has(> .kzt-ms){padding-top:7px!important}'
  ].join('');
  var st = document.createElement('style'); st.id = 'kzfix-1209b'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzmotion-1210 ==== */ ;try{(function(){
  /* Dec 10 · the founder picked these from the motion demo:
     1. Check-in on the 66 card: the button shrinks to a circle, the check draws, then it springs back wide and the label lands.
     2. Plan to-do check: the circle pops, the check draws, the words get struck through, and the row SLIDES to its new spot
        instead of jumping to the bottom (the list redraws twice per tap, so each redraw picks the slide up where it was).
     3. My goals tabs: rows slide in 55 ms apart.
     Also: the old tree game's falling leaves no longer run on every check-in. All off under Reduce Motion. */
  if (window.__kzmotion) return; window.__kzmotion = 1;
  var EO = 'cubic-bezier(.16,1,.3,1)';
  var reduce = function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  var anim = function (el, k, o) { try { return el.animate(k, o); } catch (e) { return null; } };
  function noLeaves() { try { if (window.KZ && KZ.leafFall && !KZ.leafFall.__off) { var f = function () {}; f.__off = 1; KZ.leafFall = f; } } catch (e) {} }
  noLeaves(); document.addEventListener('DOMContentLoaded', noLeaves); setTimeout(noLeaves, 400); setTimeout(noLeaves, 1500);

  // 1. check-in morph
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.kze [data-kze="check"]'); if (!b || reduce()) return;
    var was = /done/i.test(b.textContent), tries = 0;
    (function go() {
      var nb = document.querySelector('.kze [data-kze="check"]') || b; var done = /done/i.test(nb.textContent);
      if (done === was) { if (++tries < 25) setTimeout(go, 16); return; }
      if (!done) return;   // undo: no flourish (frequent, reversible)
      anim(nb, [{ clipPath: 'inset(0 0 round 14px)' }, { clipPath: 'inset(0 calc(50% - 26px) round 26px)', offset: .34 }, { clipPath: 'inset(0 0 round 14px)' }], { duration: 640, easing: 'cubic-bezier(.34,1.4,.5,1)' });
      var pth = nb.querySelector('svg path'); if (pth) anim(pth, [{ strokeDasharray: 24, strokeDashoffset: 24 }, { strokeDasharray: 24, strokeDashoffset: 24, offset: .35 }, { strokeDasharray: 24, strokeDashoffset: 0 }], { duration: 560, easing: 'ease-out' });
      var lab = nb.querySelector('span'); if (lab) anim(lab, [{ opacity: 0, transform: 'translateY(6px)', filter: 'blur(4px)' }, { opacity: 0, transform: 'translateY(6px)', filter: 'blur(4px)', offset: .45 }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: 640, easing: EO });
    })();
  }, true);

  // 2. Plan to-do: pop + draw + strike, and slide rows to their new places
  var snap = null;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.kz-tcheck'); if (!b || reduce()) return;
    var li = b.closest('li.kz-todo'); if (!li) return;
    var pos = {}; [].forEach.call(document.querySelectorAll('li.kz-todo[data-todo]'), function (r) { pos[r.getAttribute('data-todo')] = r.getBoundingClientRect().top; });
    snap = { at: performance.now(), first: 0, id: li.getAttribute('data-todo'), toDone: !li.classList.contains('done'), pos: pos };
  }, true);
  function flip() {
    if (!snap) return; var now = performance.now(); if (now - snap.at > 900) { snap = null; return; }
    if (!snap.first) snap.first = now; var el = now - snap.first, D = 420;
    [].forEach.call(document.querySelectorAll('li.kz-todo[data-todo]'), function (r) {
      var id = r.getAttribute('data-todo'); if (!(id in snap.pos) || r.__kzf === snap.at) return;
      r.__kzf = snap.at;
      var dy = snap.pos[id] - r.getBoundingClientRect().top;
      if (Math.abs(dy) > 1 && el < D) { var a = anim(r, [{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], { duration: D, easing: 'cubic-bezier(.65,0,.35,1)' }); if (a) { a.currentTime = el; if (id === snap.id) r.style.zIndex = '2'; a.onfinish = function () { r.style.zIndex = ''; }; } }
      if (id === snap.id && snap.toDone && r.classList.contains('done') && el < 200) {
        var ck = r.querySelector('.kz-tcheck'); if (ck) anim(ck, [{ transform: 'scale(1)' }, { transform: 'scale(.82,.9)', offset: .3 }, { transform: 'scale(1.18)', offset: .65 }, { transform: 'scale(1)' }], { duration: 300, easing: EO });
        var p = r.querySelector('.kz-tcheck svg path'); if (p) anim(p, [{ strokeDasharray: 24, strokeDashoffset: 24 }, { strokeDasharray: 24, strokeDashoffset: 0 }], { duration: 240, delay: 60, easing: 'ease-out', fill: 'backwards' });
        var t = r.querySelector('.kz-tbody b'); if (t) { t.style.position = 'relative'; var s = document.createElement('i'); s.setAttribute('aria-hidden', 'true'); s.style.cssText = 'position:absolute;left:0;right:0;top:52%;height:2px;background:currentColor;opacity:.75;transform-origin:0 50%;pointer-events:none'; t.appendChild(s);
          var sa = anim(s, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 320, delay: 80, easing: EO, fill: 'backwards' }); setTimeout(function () { s.remove(); }, 520); }
      }
    });
  }
  new MutationObserver(flip).observe(document.documentElement, { childList: true, subtree: true });

  // 3. My goals tabs: rows slide in one after another
  var tabAt = 0, seen = null;
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.kzmg2-seg [role=tab]') && !reduce()) { tabAt = performance.now(); seen = new WeakSet(); } }, true);
  new MutationObserver(function () {
    if (!tabAt || performance.now() - tabAt > 900) return;
    var i = 0; [].forEach.call(document.querySelectorAll('.kzmg2-c, .kzmg3-row'), function (r) { if (seen.has(r)) { i++; return; } seen.add(r);
      anim(r, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 280, delay: Math.min(i, 6) * 55, easing: EO, fill: 'backwards' }); i++; });
  }).observe(document.documentElement, { childList: true, subtree: true });
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzcleanup-1210 ==== */ ;try{(function(){
  /* Dec 10 · launch audit: the old web and tree-game screens can never open inside the app.
     - "Put Kaizen on your Home Screen, tap Share in Safari" (web install sheet): App Review would flag Safari steps in a native app.
     - The tree view ("Your goal is hanging on. 0% water").
     - The old reminders sheet ("Keep your goal alive") now opens the current Reminders sheet instead. */
  var app = /KaizenApp/.test(navigator.userAgent) || !!(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.kaizen);
  var st = document.createElement('style'); st.textContent = '[data-kz-open-install],[data-kz-treeview],.kz-install,.kz-installsheet{display:none!important}';
  (document.head || document.documentElement).appendChild(st);
  function patch() { var K = window.KZ; if (!K) return;
    if (app && K.openInstall && !K.openInstall.__off) { var a = function () {}; a.__off = 1; K.openInstall = a; }
    if (K.openTreeView && !K.openTreeView.__off) { var b = function () {}; b.__off = 1; K.openTreeView = b; }
    if (K.openReminders && K.openNotify && !K.openReminders.__to) { var c = function () { return K.openNotify(); }; c.__to = 1; K.openReminders = c; }
  }
  patch(); document.addEventListener('DOMContentLoaded', patch); setTimeout(patch, 300); setTimeout(patch, 1500); setTimeout(patch, 4000);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzpolish-1210 ==== */ ;try{(function(){
  /* Dec 10 · launch audit fixes (the founder: "fix the launch blockers and the things from the audit"):
     - Quit page: a main button to mark today clean, and calendar words that fit quitting.
     - My goals: the big title's tops no longer hide under the header.
     - Plan: the tiny "EDIT" tag under tomorrow is gone (the Tonight card already says plan tomorrow).
     - Long goal page: the name wraps to two lines instead of "...".
     - Goal calendars: done days get a check and missed days a dash, so red and green aren't the only signal.
     - 66 card "Day 1 / Summit" labels a little brighter for contrast.
     - Header buttons and check circles get a 44 pt tap area (the look stays the same).
     - Settings: Help and contact, Rate Kaizen. */
  var Q = ''; Q += ':not(' + Array(721).join('#Q') + ')';   /* Dec 11 · same priority as 720 separate :not(#Q), checked in one step */
  var S = 'html body' + Q;
  var css = [
    S + ' .kzp-title b{line-height:1.25!important;padding-top:4px!important;display:inline-block!important}',
    S + ' .kzev-tag{display:none!important}',
    S + ' .kz-g1name{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;display:-webkit-box!important;-webkit-line-clamp:2!important;-webkit-box-orient:vertical!important;overflow:hidden!important}',
    S + ' .kz-g1dot.full::after{content:"";position:absolute;left:50%;top:50%;width:7px;height:4px;border:solid rgba(0,0,0,.55);border-width:0 0 2px 2px;transform:translate(-50%,-70%) rotate(-45deg)}',
    S + ' .kz-g1dot.setback::after{content:"";position:absolute;left:50%;top:50%;width:8px;height:2px;background:rgba(0,0,0,.5);transform:translate(-50%,-50%)}',
    S + ' .kz-g1dot.full,' + S + ' .kz-g1dot.setback{position:relative!important}',
    S + ' .kze-ax span{color:#8E8E93!important}',
    S + ' .kzda-b,' + S + ' .kztm-hb,' + S + ' .kz-hadd,' + S + ' .kz-tcheck{position:relative!important}',
    S + ' .kzda-b::after,' + S + ' .kztm-hb::after,' + S + ' .kz-tcheck::after{content:""!important;position:absolute!important;inset:-5px!important;display:block!important;background:none!important;border:0!important}',
    S + ' .kzhelp{margin:18px 0 0}',
    S + ' .kzhelp-h{font:600 12px -apple-system,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#8E8E93;margin:0 0 8px 4px}',
    S + ' .kzhelp-g{background:#1C1C1E;border-radius:14px;overflow:hidden}',
    S + ' .kzhelp-g a,' + S + ' .kzhelp-g button{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:48px;padding:0 16px;border:0;background:none;color:#fff;font:500 16px -apple-system,system-ui,sans-serif;text-decoration:none;box-sizing:border-box}',
    S + ' .kzhelp-g > * + *{border-top:1px solid rgba(255,255,255,.07)!important}',
    S + ' .kzhelp-g small{color:#8E8E93;font-size:14px}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzpolish-1210'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var K = function () { return window.KZ; };
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  function quitPage() {
    var sec = document.querySelector('.kzq-page'); if (!sec || !K()) return;
    var hint = sec.querySelector('.kzmo-hint'); var txt = 'Green is a clean day. Red is a slip. Tap a past day to change it.';
    if (hint && hint.textContent !== txt) hint.textContent = txt;
    var id = (location.search.match(/[?&]id=([^&]+)/) || [])[1]; if (!id) return; id = decodeURIComponent(id);
    return;   // Dec 21 · QA 1: the quit check-in is now the same button as a habit's (made by the goal page header code)
    var btn = sec.querySelector('.kzpq-clean');
    if (!btn) {
      var title = sec.querySelector('.kz-g1name'); if (!title || !title.parentNode) return;   // same spot as Check in for today on a habit page
      var after = title.parentNode.querySelector(':scope > .kzg-act') || title;
      btn = document.createElement('button'); btn.type = 'button'; btn.className = 'kzgp-go kzpq-clean';   // Dec 21 · QA 1: the same check-in button as a habit page (gold glass, same spot, same done look)
      after.parentNode.insertBefore(btn, after.nextSibling);
      btn.addEventListener('click', function () {
        try { K().toggleDone(id); } catch (e) { return; }
        ['kz:changed', 'kz:step'].forEach(function (n) { try { document.dispatchEvent(new CustomEvent(n)); } catch (e) {} });
        try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'chk' }); } catch (e) {}
        quitPage();   // Dec 21 · QA 1: updates in place (it used to reload the whole page)
      });
    }
    var on = false; try { on = !!K().isDone(id, K().key(K().today())); } catch (e) {}
    var html = on ? CHECK + '<span>Clean today. Tap to undo</span>' : CHECK + '<span>I stayed clean today</span>';
    if (btn.__h !== html) { btn.__h = html; btn.innerHTML = html; btn.classList.toggle('on', on); btn.classList.toggle('done', on); btn.setAttribute('aria-pressed', String(on)); }
  }

  function settingsHelp() {
    var sd = document.querySelector('.kzst.on') || document.querySelector('.kzst'); if (!sd) return;
    var del = [].filter.call(sd.querySelectorAll('[data-a="del"]'), function (x) { return true; })[0]; if (!del) return;
    if (sd.querySelector('.kzhelp')) return;
    var grp = del.closest('.kzst-g, .kzst-group, ul, div'); if (!grp || !grp.parentNode) return;
    var box = document.createElement('div'); box.className = 'kzhelp';
    box.innerHTML = '<div class="kzhelp-h">Help</div><div class="kzhelp-g"><a href="mailto:hello@kaizengrow.app?subject=Kaizen%20feedback">Help and contact <small>hello@kaizengrow.app</small></a><a href="https://apps.apple.com/app/id6844273269?action=write-review">Rate Kaizen <small>App Store</small></a></div>';
    grp.parentNode.insertBefore(box, grp.nextSibling);
  }

  var q = 0; function run() { q = 0; try { quitPage(); } catch (e) {} try { settingsHelp(); } catch (e) {} }
  new MutationObserver(function () { if (!q) q = requestAnimationFrame(run); }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzsheet-1210 ==== */ ;try{(function(){
  /* Dec 10 · the founder:
     - the add sheet never drags the page behind it when you scroll past its end (the Goal sheet jumped around)
     - Daily habit: "When will you do it?" and "Bad-day version" fold into their own Break it down, closed at first
     - "Daily habit for it" and "Why I'm quitting" say (optional), and their example text is dimmer
     - the running timer and stopwatch are a glass card in the middle, not the whole screen */
  if (window.__kzsheet1210) return; window.__kzsheet1210 = 1;
  var Q = ''; Q += ':not(' + Array(721).join('#Q') + ')';   /* Dec 11 · same priority as 720 separate :not(#Q), checked in one step */
  var S = 'html body' + Q, F = 'var(--kz-sans,-apple-system,BlinkMacSystemFont,system-ui,sans-serif)';
  var css = [
    S + ' .kz-sheet-in{overscroll-behavior:contain!important}',
    S + ' .kz-sheet49{overscroll-behavior:contain!important}',
    S + ' .kzq-box > label.kzab-r .kz-opt{display:inline!important}',
    S + ' .kzbd .kzbd-btn .kz-opt{display:inline!important;font:500 13px/1 ' + F + '!important;font-style:normal!important;color:#8E8E93!important;-webkit-text-fill-color:#8E8E93!important;margin-left:6px!important;letter-spacing:0!important;text-transform:none!important}',
    S + ' .kzbd-habit::placeholder,' + S + ' .kzq-why::placeholder,' + S + ' #kz-add-more input::placeholder{color:rgba(235,235,245,.28)!important;-webkit-text-fill-color:rgba(235,235,245,.28)!important;opacity:1!important}',
    // the habit's Break it down
    S + ' .kzhb-btn{display:flex!important;align-items:center!important;justify-content:space-between!important;width:100%!important;box-sizing:border-box!important;margin:14px 0 0!important;padding:16px!important;border:1px solid rgba(255,255,255,.08)!important;border-radius:22px!important;background:linear-gradient(180deg,rgba(235,192,85,.10),rgba(44,44,46,.72))!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:700 19px/1.2 ' + F + '!important;text-align:left!important;box-shadow:none!important}',
    S + ' .kzhb-btn i{font:500 13px/1 ' + F + ';font-style:normal;color:#8E8E93;-webkit-text-fill-color:#8E8E93;margin-left:6px}',
    S + ' .kzhb-btn svg{width:20px;height:20px;flex:none;color:#8E8E93;transition:transform .25s ease}',
    S + ' .kzhb-btn[aria-expanded="true"]{border-radius:22px 22px 0 0!important;border-bottom:0!important}',
    S + ' .kzhb-btn[aria-expanded="true"] svg{transform:rotate(180deg)}',
    S + ' #kz-add-more:not(.kzhb-open) > [data-t="gcue-w"],' + S + ' #kz-add-more:not(.kzhb-open) > [data-t="gmini-w"]{display:none!important}',
    S + ' #kz-add-more.kzhb-open > [data-t="gcue-w"],' + S + ' #kz-add-more.kzhb-open > [data-t="gmini-w"]{margin:0!important;border-radius:0!important;background:rgba(44,44,46,.72)!important;border-left:1px solid rgba(255,255,255,.08)!important;border-right:1px solid rgba(255,255,255,.08)!important;padding-left:16px!important;padding-right:16px!important;box-sizing:border-box!important}',
    S + ' #kz-add-more.kzhb-open > [data-t="gmini-w"]{border-radius:0 0 22px 22px!important;border-bottom:1px solid rgba(255,255,255,.08)!important;padding-bottom:16px!important;margin-bottom:12px!important}',
    // timer and stopwatch: a glass card
    S + ' .kztm-over{background:rgba(0,0,0,.38)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:0 24px!important}',
    S + ' .kztm-over .kztm-in{width:100%!important;max-width:320px!important;height:auto!important;min-height:0!important;margin:0!important;box-sizing:border-box!important;padding:22px 20px 14px!important;border-radius:30px!important;background:rgba(36,36,40,.55)!important;-webkit-backdrop-filter:blur(28px) saturate(1.8)!important;backdrop-filter:blur(28px) saturate(1.8)!important;border:1px solid rgba(255,255,255,.14)!important;box-shadow:0 24px 60px rgba(0,0,0,.5)!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;gap:0!important}',
    S + ' .kztm-over .kztm-tag{margin:0 0 12px!important}',
    S + ' .kztm-over .kztm-ring{width:190px!important;height:190px!important;margin:0 auto 16px!important;flex:none!important}',
    S + ' .kztm-over .kztm-ring svg{width:100%!important;height:100%!important}',
    S + ' .kztm-over .kztm-t{font-size:46px!important;line-height:1!important}',
    S + ' .kztm-over .kztm-acts{display:flex!important;flex-direction:row!important;gap:10px!important;width:100%!important;margin:0!important}',
    S + ' .kztm-over .kztm-btn{flex:1 1 0!important;height:48px!important;min-height:0!important;margin:0!important;border-radius:16px!important;font-size:16px!important}',
    S + ' .kztm-over .kztm-min{margin:10px 0 0!important;padding:10px 12px!important;min-height:44px!important}'
  ].join('\n');
  function addCss() { if (document.getElementById('kzsheet1210-css')) return; var st = document.createElement('style'); st.id = 'kzsheet1210-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st); }
  var CHEV = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  function fold(box) {
    var cue = box.querySelector(':scope > [data-t="gcue-w"]'), mini = box.querySelector(':scope > [data-t="gmini-w"]'); if (!cue || !mini) return;
    var b = box.querySelector(':scope > .kzhb-btn');
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.className = 'kzhb-btn'; b.setAttribute('aria-expanded', 'false');
      b.innerHTML = '<span>Break it down<i>(optional)</i></span>' + CHEV;   // Dec 13 · the founder: habits say Break it down; goals keep Milestones
      b.addEventListener('click', function (e) { e.preventDefault(); set(box, b, !box.classList.contains('kzhb-open')); });
      // editing a habit that already has these filled in: open
      var has = [cue, mini].some(function (l) { var x = l.querySelector('input'); return x && x.value.trim(); });
      set(box, b, has);
    }
    if (b.nextElementSibling !== cue) box.insertBefore(b, cue);
    if (cue.nextElementSibling !== mini) box.insertBefore(mini, cue.nextSibling);
  }
  function set(box, b, on) { box.classList.toggle('kzhb-open', on); b.setAttribute('aria-expanded', String(on)); }
  function why(sh) {
    var w = sh.querySelector('.kzq-why'), lab = w && w.closest('label'), h = lab && lab.querySelector('.kz-label49');
    if (h && !h.querySelector('.kz-opt')) h.insertAdjacentHTML('beforeend', ' <i class="kz-opt">(optional)</i>');
    var bh = sh.querySelector('.kzbd-habit'), bl = bh && bh.closest('label'), bhh = bl && bl.querySelector('.kz-label49');
    if (bhh && !bl.querySelector('.kzhb-opt')) bhh.insertAdjacentHTML('afterend', '<span class="kzhb-opt" style="display:block;margin:3px 0 0;font:500 13px/1.3 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;color:#8E8E93;-webkit-text-fill-color:#8E8E93">Optional</span>');
  }
  function run() {
    q = 0; addCss();
    [].forEach.call(document.querySelectorAll('.kz-sheet-in'), function (sh) { if (sh.closest('[hidden]')) return; var m = sh.querySelector('#kz-add-more'); if (m) fold(m); why(sh); });
    // a closed sheet starts folded next time
    [].forEach.call(document.querySelectorAll('[hidden] #kz-add-more.kzhb-open'), function (m) { var b = m.querySelector('.kzhb-btn'); if (b && !m.querySelector('[data-t="gcue-w"] input').value.trim() && !m.querySelector('[data-t="gmini-w"] input').value.trim()) set(m, b, false); });
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && (t.closest('.kzhb-btn') || (t.id === 'kz-add-more' && ms[i].type === 'attributes'))) continue; soon(); return; } })
    .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  soon();
  // tapping the dimmed area around the timer card hides it (it keeps running)
  document.addEventListener('click', function (e) { var o = e.target.classList && e.target.classList.contains('kztm-over') ? e.target : null; if (!o) return; var h = o.querySelector('[data-kztm="hide"]'); if (h) h.click(); }, true);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kztourlock-1210 ==== */ ;try{(function(){
  /* Dec 10 · the founder's recordings: during the tour the page scrolled under the card, and on the sheet step the card bounced
     up and down (the page's small scrolls kept telling the app to hide and show the tab bar, which resized the screen).
     While the tour is up: the page holds still, those messages are dropped, and the Terms note stays out of the way.
     Also: Plan's quick to-do looks like Today's, and the empty journal is plain text on black. */
  if (window.__kztourlock) return; window.__kztourlock = 1;
  var Q = ''; Q += ':not(' + Array(721).join('#Q') + ')';   /* Dec 11 · same priority as 720 separate :not(#Q), checked in one step */
  var S = 'html body' + Q, F = '-apple-system,BlinkMacSystemFont,system-ui,sans-serif';
  var css = [
    'html.kz-touring,html.kz-touring body{overflow:hidden!important;overscroll-behavior:none!important}',
    '.kztour,.kztour *,.kztp,.kztp *{touch-action:none!important}',
    'html.kz-touring .kzln{display:none!important}',
    // Plan quick to-do = Today's "Add a new quick to-do" row
    S + ' .kzpq{height:48px!important;min-height:48px!important;padding:0 14px!important;gap:10px!important;border-radius:18px!important;background:#111!important;border:0!important;box-shadow:none!important}',
    S + ' .kzpq:focus-within{border:0!important;box-shadow:none!important}',
    S + ' .kzpq > i{color:#8E8E93!important;-webkit-text-fill-color:#8E8E93!important}',
    S + ' .kzpq > i svg{stroke:#8E8E93!important;color:#8E8E93!important}',
    // the empty journal: no card, just text on black
    S + ' .kznt-empty{background:none!important;border:0!important;box-shadow:none!important;padding:28px 8px!important}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kztourlock-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function touring() { return !!document.querySelector('.kztour, .kztp'); }
  var on = false;
  function sync() {
    var t = touring(); if (t === on) return; on = t;
    document.documentElement.classList.toggle('kz-touring', t);
  }
  // stop the page itself from being dragged while the tour is up
  document.addEventListener('touchmove', function (e) { if (on && e.cancelable) e.preventDefault(); }, { passive: false, capture: true });
  // drop "page scrolled" messages while touring, so the tab bar doesn't flicker and resize the screen
  (function wrap() { try { var h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.kaizen; if (!h) { setTimeout(wrap, 300); return; }
    if (h.__kztl) return; var o = h.postMessage; h.postMessage = function (m) { if (m && m.type === 'pageScroll' && on && !m.force) return; return o.apply(h, arguments); }; h.__kztl = 1; } catch (e) {} })();
  // Plan's quick to-do reads like Today's; the empty journal says what it's for
  function text() {
    [].forEach.call(document.querySelectorAll('.kznt-empty span'), function (x) { var t = 'Write or dictate a quick note any time. It stays in your journal to look back on.'; if (x.textContent !== t) x.textContent = t; });
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(function () { q = 0; sync(); text(); }); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kztour-card, .kztp-card')) continue; soon(); return; } })
    .observe(document.documentElement, { childList: true, subtree: true });
  soon();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kztimersound-1210 ==== */ ;try{(function(){
  /* Dec 10 · the founder: the timer gets a sound, and a switch for it right where you set the timer.
     The switch drives the timer's own "when it ends" setting (sound or buzz only), so the phone's "Time's up"
     notification follows it too. The end-of-timer chime is louder and longer than the check-off sound, and it plays
     whether or not Sound effects is on in Settings: this switch is the one that decides. */
  if (window.__kzts) return; window.__kzts = 1;
  var Q = ''; Q += ':not(' + Array(721).join('#Q') + ')';   /* Dec 11 · same priority as 720 separate :not(#Q), checked in one step */
  var S = 'html body' + Q, F = '-apple-system,BlinkMacSystemFont,system-ui,sans-serif';
  var st = document.createElement('style'); st.id = 'kzts-css'; st.textContent = [
    S + ' .kzts-row{display:flex!important;align-items:center;justify-content:space-between;gap:12px;margin:14px 0 4px;padding:12px 16px;border-radius:16px;background:#1C1C1E;font-family:' + F + '}',
    S + ' .kzts-row[hidden]{display:none!important}',
    S + ' .kztm-ps .kztmd-al{display:none!important}',   // the older "When it ends" line: the Sound switch replaces it
    S + ' .kzts-row b{display:block;font:600 16px/1.2 ' + F + ';color:#fff;-webkit-text-fill-color:#fff}',
    S + ' .kzts-row small{display:block;margin-top:2px;font:400 13px/1.3 ' + F + ';color:#8E8E93;-webkit-text-fill-color:#8E8E93}',
    S + ' .kzts-sw{position:relative;flex:none;width:51px;height:31px;border:0;border-radius:16px;padding:0;background:#39393D;transition:background .2s ease;-webkit-appearance:none;appearance:none}',
    S + ' .kzts-sw::after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.3);transition:transform .22s cubic-bezier(.3,.7,.4,1)}',
    S + ' .kzts-sw[aria-checked="true"]{background:#EBC055}',
    S + ' .kzts-sw[aria-checked="true"]::after{transform:translateX(20px)}'
  ].join('\n'); (document.head || document.documentElement).appendChild(st);

  function K() { return window.KZ; }
  function soundOn(ps) { var b = ps.querySelector('[data-kztm-al="sound"]'); return b ? b.getAttribute('aria-pressed') === 'true' : true; }
  function timerMode(ps) { var t = ps.querySelector('[data-kztm-mode="timer"]'); return !!(t && (t.classList.contains('on') || t.getAttribute('aria-selected') === 'true')); }
  function paint(ps) {
    var row = ps.querySelector(':scope > .kzts-row');
    if (!row) {
      row = document.createElement('div'); row.className = 'kzts-row';
      row.innerHTML = '<span><b>Sound</b><small>Plays a chime when the timer ends</small></span><button type="button" class="kzts-sw" role="switch" aria-label="Sound when the timer ends"></button>';
      var go = ps.querySelector('[data-kztm-go]'), at = go && go.parentNode === ps ? go : (go && go.closest('.kztm-ps > *'));
      if (at && at.parentNode === ps) ps.insertBefore(row, at); else ps.appendChild(row);
      row.querySelector('.kzts-sw').addEventListener('click', function (e) {
        e.preventDefault(); var want = soundOn(ps) ? 'buzz' : 'sound', b = ps.querySelector('[data-kztm-al="' + want + '"]');
        if (b) b.click(); if (want === 'sound') { unlock(); chime(0.18); }
        requestAnimationFrame(function () { paint(ps); });
      });
    }
    var tm = timerMode(ps); if (row.hidden === tm) row.hidden = !tm;
    var on = String(soundOn(ps)), sw = row.querySelector('.kzts-sw'); if (sw.getAttribute('aria-checked') !== on) sw.setAttribute('aria-checked', on);
  }
  // ---- the sound ----
  function ctx() { var C = window.AudioContext || window.webkitAudioContext, k = K(); if (!C) return null; var c = (k && k._ac) || window.__kzac || new C(); window.__kzac = c; if (k) k._ac = c; return c; }
  function unlock() { try { var c = ctx(); if (!c) return; if (c.state === 'suspended') c.resume(); var b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } catch (e) {} }
  function chime(vol) {
    try { var c = ctx(); if (!c) return; if (c.state === 'suspended') c.resume(); var t = c.currentTime + 0.02;
      [[880, 0], [1175, 0.16], [1568, 0.32]].forEach(function (n) {
        [[1, 1], [2, 0.25]].forEach(function (h) {
          var o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = n[0] * h[0];
          g.gain.setValueAtTime(0.0001, t + n[1]); g.gain.exponentialRampToValueAtTime(vol * h[1], t + n[1] + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + n[1] + 1.1);
          o.connect(g); g.connect(c.destination); o.start(t + n[1]); o.stop(t + n[1] + 1.15);
        });
      });
    } catch (e) {}
  }
  // the timer calls K.sound() when it ends; right then, play the alarm chime instead of the soft check-off one
  function timerJustEnded() { try { var s = K().get('timer', null); return !!(s && s.mode === 'timer' && s.done && s.alert !== 'buzz' && Date.now() - s.end < 65000 && Date.now() >= s.end - 1000); } catch (e) { return false; } }
  // Dec 10 · the founder: the alarm rings even with the phone on silent. While it rings, the page's sound is treated like
  // media (WebKit's audio session "playback"), then goes back to normal so check-off sounds still respect silent mode.
  var relax = 0;
  function loud() {
    try { var a = navigator.audioSession; if (a && a.type !== 'playback') a.type = 'playback'; } catch (e) {}
    clearTimeout(relax); relax = setTimeout(function () { try { var a = navigator.audioSession; if (a && a.type === 'playback') a.type = 'auto'; } catch (e) {} }, 3500);
  }
  function wrap() { var k = K(); if (!k || !k.sound || k.sound.__kzts) return; var orig = k.sound; k.sound = function () { if (timerJustEnded()) { loud(); chime(0.32); return; } return orig.apply(this, arguments); }; k.sound.__kzts = 1; }
  // a tap on Start lets the page make sound later (iPhone only allows audio that a tap started)
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-kztm-go], .kztm-btn')) unlock(); }, true);
  function run() { q = 0; wrap(); [].forEach.call(document.querySelectorAll('.kztm-ps'), paint); }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzts-row')) continue; soon(); return; } })
    .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-pressed', 'aria-selected'] });
  soon(); setTimeout(wrap, 500); setTimeout(wrap, 2000);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzround3-1210 ==== */ ;try{(function(){
  /* Dec 10 · the founder, after build 24:
     - header plus: grey circle, orange plus, orange progress ring. On Me it becomes the settings cog (same ring); the old cog goes
     - tap a picked area again to clear it
     - medal pop-ups: just "Medal earned · day N", the name, and a plain X
     - 66 Day Challenge picker: every habit shows in full, the flag sits on the last bar, "How it works" comes after Start, with OK
     - habits and goals with "Keep a log" on: a glass card after each check-off offers a note for that day
     - Me: no "0 of N days showed up" or "Nothing yet" on a fresh week; "Your writing" is "Journal snapshot" */
  if (window.__kzr3) return; window.__kzr3 = 1;
  var Q = ''; Q += ':not(' + Array(721).join('#Q') + ')';   /* Dec 11 · same priority as 720 separate :not(#Q), checked in one step */
  var S = 'html body' + Q, F = '-apple-system,BlinkMacSystemFont,system-ui,sans-serif', OR = '#EBC055';
  var css = [
    // header plus
    S + ' .kz-hadd{background:#2C2C2E!important;background-image:none!important;color:' + OR + '!important;-webkit-text-fill-color:' + OR + '!important;box-shadow:none!important}',
    S + ' .kz-hadd > svg:not(.kzrg){stroke:#fff!important;color:#fff!important}',
    S + ' .kz-hadd > svg:not(.kzrg) *{stroke:#fff!important;fill:none!important}',
    S + ' .kz-hadd .kzrg .fg{stroke:url(#kzsunrg)!important}',
    // Me: the plus is the settings cog
    'html.kz-onme' + Q + ' .kz-hadd > svg:not(.kzrg):not(.kzr3-cog){display:none!important}',
    'html.kz-onme' + Q + ' .kz-hadd > .kzr3-cog{display:block!important;width:19px!important;height:19px!important;stroke:' + OR + '!important;fill:none!important}',
    S + ' .kz-hadd > .kzr3-cog{display:none}',
    'html.kz-onme' + Q + ' .kzme-cog{display:none!important}',
    // medal pop-ups
    S + ' .kz-p3:has(.kz-p3-medal) .kz-p3-p,' + S + ' .kz-p3:has(.kz-p3-medal) .kz-p3-nx,' + S + ' .kz-p3:has(.kz-p3-medal) .kz-p3-act,' + S + ' .kz-p3:has(.kz-p3-medal) div:has(> .kzf-plus),' + S + ' .kz-p3:has(.kz-p3-medal) .kzf-plus{display:none!important}',
    S + ' .kz-p3:has(.kz-p3-medal) .kz-p3-x{background:none!important;background-color:transparent!important;border:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;animation-delay:.5s!important}',
    // 66 picker
    S + ' .kz66v2 .kz66-list,' + S + ' .kz66v2 .v2-list{max-height:none!important;height:auto!important;overflow:visible!important}',
    S + ' .kz66v2 .v2-list .kz66-g{flex:none!important;height:auto!important;min-height:62px!important;overflow:visible!important}',
    S + ' .kz66v2 .v2-hd,' + S + ' .kz66v2 .v2-hd p{height:auto!important;max-height:none!important}',
    S + ' .kz66v2 .v2-bars{overflow:visible!important}',
    S + ' .kz66v2 .v2-flag{top:-21px!important;right:calc((100% - 84px) / 44 - 1px)!important;width:20px!important;height:14px!important;border-radius:2px 0 0 2px!important;background:' + OR + '!important;box-shadow:none!important;transform:translateX(-1px)}',
    S + ' .kz66v2 .v2-flag::after{right:-2px!important;left:auto!important;top:0!important;width:2px!important;height:29px!important;background:#fff!important}',
    S + ' .kz66v2 .v2-cap:has(+ .v2-rules),' + S + ' .kz66v2 > .kz66-in > .v2-rules,' + S + ' .kz66v2 .kz66-in .v2-rules:not(.kzr3-rules){display:none!important}',
    '.kzr3-how{position:fixed;inset:0;z-index:2147483100;background:#000;display:flex;flex-direction:column;justify-content:center;padding:calc(env(safe-area-inset-top) + 20px) 20px calc(env(safe-area-inset-bottom) + 24px);font-family:' + F + ';opacity:0;transform:translateY(12px);transition:opacity .25s ease,transform .3s cubic-bezier(.2,.8,.2,1)}',
    '.kzr3-how.on{opacity:1;transform:none}',
    '.kzr3-how h2{margin:0 0 18px;font:800 28px/1.15 ' + F + ';letter-spacing:-.02em;color:#fff}',
    '.kzr3-how ul{list-style:none;margin:0;padding:4px 18px;border-radius:22px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}',
    '.kzr3-how li{display:flex;align-items:center;gap:14px;padding:14px 0;border-bottom:1px solid rgba(255,255,255,.08);font:400 16px/1.4 ' + F + ';color:rgba(235,235,245,.85)}',
    '.kzr3-how li:last-child{border-bottom:0}',
    '.kzr3-how li{gap:16px!important;padding:16px 0!important}',
    '.kzr3-how li i{flex:none;width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(235,192,85,.14);box-shadow:inset 0 0 0 1px rgba(235,192,85,.28);color:' + OR + '}',
    '.kzr3-how li i.g{background:rgba(242,207,91,.12);box-shadow:inset 0 0 0 1px rgba(242,207,91,.28);color:#F2CF5B}.kzr3-how li i.w{background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 1px rgba(255,255,255,.16);color:#fff}',
    '.kzr3-how li i svg{width:22px;height:22px;display:block}',
    '.kzr3-how button{margin-top:26px;height:56px;border:0;border-radius:18px;background:linear-gradient(180deg,#EBC462,#EBBC46);color:#000;font:700 18px ' + F + '}',
    // note prompt
    '.kzr3-np{position:fixed;inset:0;z-index:2147482500;display:flex;align-items:center;justify-content:center;padding:0 20px;background:rgba(0,0,0,.35);opacity:0;transition:opacity .22s ease;font-family:' + F + '}',
    '.kzr3-np.on{opacity:1}',
    '.kzr3-np .c{width:100%;max-width:360px;box-sizing:border-box;padding:18px 18px 14px;border-radius:26px;background:rgba(36,36,40,.72);-webkit-backdrop-filter:blur(28px) saturate(1.8);backdrop-filter:blur(28px) saturate(1.8);border:1px solid rgba(255,255,255,.14);box-shadow:0 24px 60px rgba(0,0,0,.5);transform:translateY(10px) scale(.98);transition:transform .3s cubic-bezier(.2,.8,.2,1)}',
    '.kzr3-np.on .c{transform:none}',
    '.kzr3-np small{display:block;font:600 12.5px/1 ' + F + ';color:' + OR + ';margin:0 0 8px}',
    '.kzr3-np b{display:block;font:700 18px/1.25 ' + F + ';color:#fff;margin:0 0 12px}',
    '.kzr3-np textarea{width:100%;box-sizing:border-box;min-height:84px;resize:none;border:1px solid rgba(255,255,255,.12);border-radius:14px;background:rgba(0,0,0,.35);color:#fff;-webkit-text-fill-color:#fff;padding:12px;font:400 16px/1.4 ' + F + ';outline:0}',
    '.kzr3-np textarea:focus{border-color:rgba(235,192,85,.7)}',
    '.kzr3-np textarea::placeholder{color:rgba(235,235,245,.35);-webkit-text-fill-color:rgba(235,235,245,.35)}',
    '.kzr3-np .r{display:flex;gap:10px;margin-top:12px}',
    '.kzr3-np .r button{flex:1;height:46px;border:0;border-radius:14px;font:700 16px ' + F + '}',
    '.kzr3-np .no{background:rgba(255,255,255,.1);color:#fff}.kzr3-np .ok{background:' + OR + ';color:#000}',
    // Me: fresh-week tiles
    S + ' .kzmc-sum > .kzr3-off{display:none!important}',
    S + ' .kzmc-sum.kzr3-empty{display:none!important}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzr3-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function K() { return window.KZ; }
  function onMe() { return /\/pages\/me(\.html)?$|\/me\.html$/.test(location.pathname) || !!document.querySelector('.kzhv-prof'); }
  var COG = '<svg class="kzr3-cog" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>';

  // ---- clicks ----
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    // Me: the header button opens Settings
    var h = t.closest('.kz-hadd');
    if (h && onMe()) { e.preventDefault(); e.stopImmediatePropagation(); var g = document.querySelector('.kzme-cog'); if (g) g.click(); return; }
    // tap a picked area again: no area
    var a = t.closest('[data-t="pillars"] [data-p][aria-pressed="true"], [data-gx="pillars"] [data-p][aria-pressed="true"]');
    if (a && !a.__kzr3) { e.preventDefault(); e.stopImmediatePropagation(); var box = a.parentNode, z = document.createElement('button'); z.type = 'button'; z.setAttribute('data-p', ''); z.__kzr3 = 1; z.style.display = 'none'; box.appendChild(z); z.click(); if (z.isConnected) z.remove(); [].forEach.call(box.querySelectorAll('[data-p][aria-pressed="true"]'), function (b) { b.setAttribute('aria-pressed', 'false'); }); return; }
    // 66 picker: How it works comes after Start
    var go = t.closest('.kz66v2 [data-k66="start"]');
    if (go && !go.__kzr3ok) { e.preventDefault(); e.stopImmediatePropagation(); how(go); return; }
  }, true);
  function how(go) {
    var rules = go.closest('.kz66v2').querySelector('.v2-rules'), w = document.createElement('div'); w.className = 'kzr3-how'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'How it works');
    w.innerHTML = '<h2>How it works</h2><ul class="kzr3-rules">' + (rules ? rules.innerHTML : '') + '</ul><button type="button">OK</button>';
    document.body.appendChild(w); requestAnimationFrame(function () { w.classList.add('on'); });
    w.querySelector('button').addEventListener('click', function () { w.classList.remove('on'); setTimeout(function () { w.remove(); }, 260); go.__kzr3ok = 1; go.click(); setTimeout(function () { go.__kzr3ok = 0; }, 500); });
  }

  // ---- note after a check-off (only for habits and goals with Keep a log on) ----
  function todayKey() { try { return K().key(K().today()); } catch (e) { return ''; } }
  function doneNow() { var out = {}, d = {}, k = todayKey(); try { d = K().get('done', {}) || {}; } catch (e) {} Object.keys(d).forEach(function (id) { if (d[id] && d[id][k]) out[id] = 1; }); return out; }
  var prev = null;
  function checkDone() {
    return;   // Dec 11 · the founder: no note pop-up after a check-off at all. The note box is on each item's own page.
    var k = K(); if (!k || !k.goals) return; var now = doneNow(); if (prev === null) { prev = now; return; }
    if (!/^\/(index(\.html)?)?$/.test(location.pathname)) { prev = now; return; }   // Dec 10 · the founder: the note pop-up only on Today
    var fresh = Object.keys(now).filter(function (id) { return !prev[id]; }); prev = now;
    if (!fresh.length || document.querySelector('.kztour, .kztp, .kzr3-np')) return;
    var g = k.goals().filter(function (x) { return fresh.indexOf(x.id) >= 0 && x.log; })[0]; if (!g) return;
    var tries = 0, calm = 0; setTimeout(function later() { if (busyUI()) { calm = 0; if (tries++ < 80) setTimeout(later, 500); return; } if (++calm < 3) { setTimeout(later, 400); return; } notePrompt(g); }, 1200);   // waits for any medal or celebration, then a moment of calm   // after the check-off's animation and any medal pop-up
  }
  // anything else on screen (medal, day complete, reminders question, a sheet): the note waits its turn
  function busyUI() {
    if (document.querySelector('.kz-p3, .kz66-over, .kze-mom, .kzbd-conv, .kzr3-how, .kzra, .kztour, .kztp')) return true;
    var d = document.querySelectorAll('[role="dialog"], [aria-modal="true"], .kz-sheet49.on, .kz-rmodal:not([hidden])');
    for (var i = 0; i < d.length; i++) { var e = d[i]; if (e.hidden || e.closest('[hidden]') || e.classList.contains('kzr3-np')) continue; var r = e.getBoundingClientRect(); if (r.width > 40 && r.height > 40 && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none' && +getComputedStyle(e).opacity > 0.05) return true; }
    return false;
  }
  function notePrompt(g) {
    if (document.querySelector('.kzr3-np')) return; var k = K(), day = todayKey(), had = ''; try { had = (k.gnotes(g.id) || {})[day] || ''; } catch (e) {}
    var w = document.createElement('div'); w.className = 'kzr3-np'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Note for today');
    w.innerHTML = '<div class="c"><small>Note for today</small><b></b><textarea rows="3" maxlength="600" placeholder="How did it go?"></textarea><div class="r"><button type="button" class="no">Not now</button><button type="button" class="ok">Save</button></div></div>';
    w.querySelector('b').textContent = g.name; w.querySelector('textarea').value = had;
    document.body.appendChild(w); requestAnimationFrame(function () { w.classList.add('on'); });
    var close = function () { w.classList.remove('on'); setTimeout(function () { w.remove(); }, 240); };
    w.addEventListener('click', function (e) { if (e.target === w) close(); });
    w.querySelector('.no').addEventListener('click', close);
    w.querySelector('.ok').addEventListener('click', function () { var v = w.querySelector('textarea').value; try { if (v.trim() && k.setGNote) { k.setGNote(g.id, day, v); if (k.toast) k.toast('Note saved'); document.dispatchEvent(new CustomEvent('kz:changed')); } } catch (e) {} close(); });
  }
  ['kz:changed', 'kz:step', 'kz:goals', 'kz:k66'].forEach(function (ev) { document.addEventListener(ev, function () { setTimeout(checkDone, 60); }); });
  document.addEventListener('click', function () { setTimeout(checkDone, 450); setTimeout(checkDone, 1400); }, true);

  // ---- per frame tidy ----
  function run() {
    q = 0; var me = onMe(); document.documentElement.classList.toggle('kz-onme', me);
    if (me) [].forEach.call(document.querySelectorAll('.kz-hadd'), function (b) { if (!b.querySelector('.kzr3-cog')) b.insertAdjacentHTML('afterbegin', COG); if (b.getAttribute('aria-label') !== 'Settings') b.setAttribute('aria-label', 'Settings'); });
    [].forEach.call(document.querySelectorAll('.kzmc-sum'), function (r) {
      var kids = [].slice.call(r.children), shown = 0;
      kids.forEach(function (s) { var t = s.textContent, off = /^\s*0 of /.test(t) || /Nothing yet/.test(t); if (s.classList.contains('kzr3-off') !== off) s.classList.toggle('kzr3-off', off); if (!off) shown++; });
      var empty = shown === 0; if (r.classList.contains('kzr3-empty') !== empty) r.classList.toggle('kzr3-empty', empty);
    });
    [].forEach.call(document.querySelectorAll('h2, h3'), function (h) { if (h.childElementCount === 0 && h.textContent.trim() === 'Your writing') h.textContent = 'Journal snapshot'; });
    if (prev === null) checkDone();
  }
  // the ring around the plus stays orange, even when everything is done (other code turns it green)
  (window.KZwatch||function(f){setInterval(f,250)})(function () { [].forEach.call(document.querySelectorAll('.kz-hadd .kzrg .fg'), function (c) { if (c.style.getPropertyValue('stroke') !== 'url("#kzsunrg")') c.style.setProperty('stroke', 'url("#kzsunrg")', 'important'); }); });   // Dec 11: on change, not every 400 ms
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzr3-np, .kzr3-how')) continue; soon(); return; } })
    .observe(document.documentElement, { childList: true, subtree: true });
  soon();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzdelsheet-1210 ==== */ ;try{(function(){
  /* Dec 10 · the founder: "Delete all your data?" in the app's look. Flat buttons like the add sheet, no glossy gradient.
     Delete stays red (it can't be undone), as red text on a dark button the way iPhone shows a risky action. */
  if (window.__kzdel) return; window.__kzdel = 1;
  var Q = ''; Q += ':not(' + Array(721).join('#Q') + ')';   /* Dec 11 · same priority as 720 separate :not(#Q), checked in one step */
  var D = 'html body' + Q + ' #kz-delete', F = '-apple-system,BlinkMacSystemFont,system-ui,sans-serif';
  var st = document.createElement('style'); st.id = 'kzdel-css'; st.textContent = [
    D + ' .kz-sheet-in{background:#1C1C1E!important;background-image:none!important;border:0!important;box-shadow:0 -10px 40px rgba(0,0,0,.5)!important;padding-left:20px!important;padding-right:20px!important}',
    D + ' .kz-t49{font:800 26px/1.15 ' + F + '!important;letter-spacing:-.02em!important;color:#fff!important;-webkit-text-fill-color:#fff!important;text-align:center!important;margin:6px 0 10px!important}',
    D + ' .kz-p49{font:400 16px/1.45 ' + F + '!important;color:rgba(235,235,245,.6)!important;-webkit-text-fill-color:rgba(235,235,245,.6)!important;text-align:center!important;margin:0 8px 24px!important}',
    D + ' .kz-btn{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;height:54px!important;min-height:54px!important;margin:0 0 10px!important;padding:0 16px!important;border:0!important;border-radius:16px!important;background-image:none!important;box-shadow:none!important;font:600 17px ' + F + '!important;text-align:center!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',
    D + ' .kz-btn::before,' + D + ' .kz-btn::after{content:none!important;display:none!important}',
    D + ' [data-kz-backup]{background:#2C2C2E!important;color:#fff!important;-webkit-text-fill-color:#fff!important}',
    D + ' [data-kz-del-go]{background:rgba(255,69,58,.16)!important;color:#FF453A!important;-webkit-text-fill-color:#FF453A!important}',
    D + ' [data-kz-del-go]:disabled{opacity:.5!important}',
    D + ' [data-kz-close]{background:transparent!important;color:rgba(235,235,245,.6)!important;-webkit-text-fill-color:rgba(235,235,245,.6)!important;margin-bottom:0!important}',
    D + ' .kz-btn:active{transform:scale(.98)!important}',
    D + ' .kz-note49{text-align:center!important;color:rgba(235,235,245,.6)!important}'
  ].join('\n'); (document.head || document.documentElement).appendChild(st);
  // keep "to-dos" on one line (it broke at the hyphen) and balance the lines
  function fix() { var p = document.querySelector('#kz-delete .kz-p49'); if (!p) return; p.style.setProperty('text-wrap', 'balance'); var w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) if (n.nodeValue.indexOf('to-do') >= 0) n.nodeValue = n.nodeValue.replace(/to-do/g, 'to\u2011do'); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix); else fix();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzonbchips-1210 ==== */ ;try{(function(){
  /* Dec 10 · the founder's recording: in setup, tapping an area flashed every chip (each tap redraws the row, and every chip faded
     in from nothing while the picked one faded down from white). Now they switch at once, with a light tap haptic.
     The tab bar stays hidden during setup, and the "Add" next to "Add your own" is grey. */
  if (window.__kzonbc) return; window.__kzonbc = 1;
  var Q = ''; Q += ':not(' + Array(721).join('#Q') + ')';   /* Dec 11 · same priority as 720 separate :not(#Q), checked in one step */
  var W = 'html body' + Q + ' #kz-welcome';
  var st = document.createElement('style'); st.id = 'kzonbc-css'; st.textContent = [
    W + ' .kz-wl-pchip,' + W + ' .kz-wl-row .kz-chip,' + W + ' [data-w="gpl"] .kz-chip{animation:none!important;transition:transform .12s ease!important}',
    W + ' .kz-wl-pchip:active,' + W + ' .kz-wl-row .kz-chip:active{transform:scale(.96)!important}',
    W + ' form .kz-btn.sm{background:#2C2C2E!important;background-image:none!important;color:#fff!important;-webkit-text-fill-color:#fff!important;box-shadow:none!important;border:0!important}',
    W + ' form .kz-btn.sm *{color:#fff!important}'
  ].join('\n'); (document.head || document.documentElement).appendChild(st);
  function setupUp() { var w = document.getElementById('kz-welcome'); return !!(w && !w.hidden); }
  function post(m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} }
  document.addEventListener('click', function (e) { if (setupUp() && e.target.closest && e.target.closest('#kz-welcome [data-pl-t], #kz-welcome [data-gp], #kz-welcome [data-w-goal]')) post({ type: 'tapFeel' }); }, true);
  // keep the tab bar away while setup is up
  (function wrap() { try { var h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.kaizen; if (!h) { setTimeout(wrap, 300); return; }
    if (h.__kzob) return; var o = h.postMessage; h.postMessage = function (m) { if (m && m.type === 'pageScroll' && m.on && !m.force && setupUp()) return; return o.apply(h, arguments); }; h.__kzob = 1; } catch (e) {} })();
  var was = false; (window.KZwatch||function(f){setInterval(f,250)})(function () { var u = setupUp(); if (u && !was) post({ type: 'pageScroll', on: false }); was = u; });   // Dec 11: on change, not every 400 ms
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzround4-1210 ==== */ ;try{(function(){
  /* Dec 10 · the founder, round 4:
     - "Why I'm quitting" folds: closed to start, one arrow on the right, tap the title to open or close.
     - Switches are green when on, like iOS Settings.
     - Plan's week strip: the day you're on is full white, the other days are faded; no EDIT ring on tomorrow.
     - A quote mark icon for the quote button.
     - 66 picker: the real swaying flag (Kaizen mark) on the last bar, fully inside the card; Start today spans the full width.
     - Medal moment: a plain white X in the top right corner, 1 second after the medal finishes.
     - Achievements: "Part of your practice" lists every habit, goal or quit that reached Day 66, each with a special medal. */
  if (window.__kzr4) return; window.__kzr4 = 1;
  var Q = ''; Q += ':not(' + Array(721).join('#Q') + ')';   /* Dec 11 · same priority as 720 separate :not(#Q), checked in one step */
  var S = 'html body' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)', GR = '#34C759';
  var css = [
    S + ' svg[data-kzr4="q"]{width:25px!important;height:25px!important}',
    S + ' svg[data-kzr4="q"] path{stroke:none!important}',   // Dec 10 · the founder: the Kaizen mark, not quote marks
    S + ' .kzst-sw.on{background:' + GR + '!important}',
    S + ' .kzts-sw[aria-checked="true"]{background:' + GR + '!important}',
    S + ' .kz-sw49:checked{background:' + GR + '!important}',
    // plan week strip
    S + ' .kz-week7 > button[role="tab"]{transition:opacity .2s ease!important}',
    S + ' .kz-week7 > button[aria-selected="false"]{opacity:.66!important}',   // Dec 21 · UX review fix 05: days you can pick read as available (was .32)
    S + ' .kz-week7 > button[aria-selected="true"]{opacity:1!important}',
    S + ' .kz-week7 > button[aria-selected="true"] small,' + S + ' .kz-week7 > button[aria-selected="true"] b{color:#fff!important;-webkit-text-fill-color:#fff!important;opacity:1!important}',
    S + ' .kz-week7 .kzev-tag{display:none!important}',
    // why I'm quitting fold
    S + ' label.kzr4-wf{position:relative!important;cursor:pointer}',
    S + ' label.kzr4-wf:not(.kzr4-open) > .kzw-sub,' + S + ' label.kzr4-wf:not(.kzr4-open) > .kzw-chips,' + S + ' label.kzr4-wf:not(.kzr4-open) > .kzq-why{display:none!important}',
    S + ' .kzr4-chev{position:absolute!important;right:16px;top:50%;width:22px;height:22px;margin-top:-11px;color:#8E8E93;pointer-events:none;transition:transform .25s ease}',
    S + ' .kzr4-chev svg{display:block;width:22px;height:22px}',
    S + ' label.kzr4-open .kzr4-chev{transform:rotate(180deg)}',
    // 66 picker
    S + ' .kz66v2 .v2-flag{display:none!important}',
    S + ' .kz66v2 .v2-hd{padding-top:52px!important}',
    S + ' .kz66v2 .v2-hd.v2-hd-s{padding:20px 20px 20px!important;margin-top:52px!important}',   // Dec 11: no bar chart, so the card is shorter
    S + ' .kzr4-flag{position:absolute;pointer-events:none;overflow:visible;z-index:2}',
    S + ' .kz66v2 .v2-foot,' + S + ' .kz66v2 .v2-foot .v2-go{width:100%!important;max-width:none!important;margin-left:0!important;margin-right:0!important;box-sizing:border-box!important}',
    S + ' .kz66v2 .v2-foot{padding-left:0!important;padding-right:0!important}',
    // achievements: part of your practice
    '.kzpr{margin:0 0 6px;font-family:' + F + '}',
    '.kzpr h2{font:700 20px/1.2 ' + F + ';color:#fff;margin:24px 0 4px}',
    '.kzpr > p{font:400 13px/1.35 ' + F + ';color:#8E8E93;margin:0 0 12px}',
    '.kzpr-c{background:#1C1C1E;border-radius:20px;padding:4px 16px}',
    '.kzpr-r{display:flex;align-items:center;gap:14px;padding:12px 0}.kzpr-r+.kzpr-r{border-top:1px solid #2C2C2E}',
    '.kzpr-r .md{flex:none;width:52px;height:52px}.kzpr-r .md svg{display:block;width:52px;height:52px}',
    '.kzpr-r b{display:block;font:600 16px/1.25 ' + F + ';color:#fff}.kzpr-r span{display:block;font:400 13px/1.35 ' + F + ';color:#8E8E93;margin-top:2px}',
    '.kzpr-r.empty .md{filter:saturate(.4) brightness(.45)}',
    '@keyframes kzr4In{from{opacity:0}to{opacity:1}}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzround4-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function K() { return window.KZ; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

  // ---- why I'm quitting ----
  function setWhy(lab, on) { lab.classList.toggle('kzr4-open', on); lab.setAttribute('aria-expanded', String(on)); place(lab); }
  function place(lab) {   // the arrow sits in the middle of the title block, open or closed
    var ch = lab.querySelector(':scope > .kzr4-chev'), sub = lab.querySelector(':scope > .kzw-sub'); if (!ch) return;
    var heads = [].filter.call(lab.children, function (c) { return c !== ch && c.offsetParent !== null && !(sub && (c === sub || (sub.compareDocumentPosition(c) & 4))); });
    if (!heads.length) return; var a = heads[0].offsetTop, z = heads[heads.length - 1].offsetTop + heads[heads.length - 1].offsetHeight;
    var v = Math.round((a + z) / 2) + 'px'; if (ch.style.top !== v) ch.style.top = v;
  }
  function why() {
    [].forEach.call(document.querySelectorAll('.kz-sheet-in .kzq-why'), function (w) {
      var lab = w.closest('label'); if (!lab) return;
      if (!lab.__kzr4) {
        lab.__kzr4 = 1; lab.classList.add('kzr4-wf');
        var ch = document.createElement('span'); ch.className = 'kzr4-chev'; ch.innerHTML = CHEV; lab.appendChild(ch);
        lab.addEventListener('click', function (e) {
          if (e.target.closest('input, textarea, .kzw-chips button')) return;
          e.preventDefault(); var on = !lab.classList.contains('kzr4-open'); setWhy(lab, on);
          if (on) setTimeout(function () { try { lab.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (x) {} }, 60);
        });
        setWhy(lab, !!w.value.trim());   // editing a quit that already has a reason: open, so you can see it
      }
      if (lab.closest('[hidden]')) { if (!w.value.trim() && lab.classList.contains('kzr4-open')) setWhy(lab, false); }
      else place(lab);
    });
  }

  // ---- quote icon ----
  // Dec 15 · the founder: the mark at the top is the app icon itself (three white facets, the left one shaded), a little bigger
  var QI = '<svg viewBox="200 232 621 559" aria-hidden="true" data-kzr4="q"><path d="M497 238 L497 368 L410 520 L276 619 Z" fill="#B2B2B7"/><path d="M497 238 L815 785 L703 718 L497 368 Z" fill="#FFFFFF"/><path d="M206 785 L815 785 L703 718 L293 720 Z" fill="#DADADF"/></svg>';   // Dec 10 · the founder: the Kaizen mark opens the quote
  function quote() {
    [].forEach.call(document.querySelectorAll('.kzdy-q, .kzda-b'), function (b) {
      var sv = b.querySelector('svg'); if (!sv || (sv.getAttribute('data-kzr4') === 'q' && sv.style.width)) return;
      if (!/M5 5h14|M4 5h16|M10\.2 5\.6/.test(sv.innerHTML)) return;
      var w = sv.getAttribute('width'), h = sv.getAttribute('height'); var t = document.createElement('span'); t.innerHTML = QI; var nv = t.firstChild;
      if (w) nv.setAttribute('width', w); if (h) nv.setAttribute('height', h); if (sv.getAttribute('class')) nv.setAttribute('class', sv.getAttribute('class'));
      var PS = { fill: 'none', stroke: 'none', color: b.classList.contains('kzda-b') ? '' : '#fff', width: '25px', height: '25px', 'min-width': '25px', 'min-height': '25px', 'max-width': 'none', 'max-height': 'none', display: 'block', flex: 'none', transform: 'none', 'font-size': '21px', padding: '0', margin: '0', 'box-sizing': 'content-box', background: 'none', 'border-radius': '0', 'box-shadow': 'none', border: '0' };   // Dec 10 b: an old rule gave this icon 7-8px padding inside 21px, so on Plan and Me it drew at about 5px
      for (var pk in PS) if (PS[pk]) nv.style.setProperty(pk, PS[pk], 'important');
      [].forEach.call(nv.querySelectorAll('path'), function (pp) { pp.style.setProperty('fill', pp.getAttribute('fill'), 'important'); pp.style.setProperty('stroke', 'none', 'important'); pp.style.setProperty('display', 'inline', 'important'); });   // Dec 10: inline, so no page rule can shrink it (it showed as a dot on Plan and Me)
      sv.parentNode.replaceChild(nv, sv);
    });
  }

  // ---- 66 picker flag ----
  function flag66() {
    var bars = document.querySelector('.kz66v2 .v2-bars'); if (!bars || !window.KZ_FLAG) return;
    var fl = bars.querySelector(':scope > .kzr4-flag'), is = bars.querySelectorAll(':scope > i'), last = is[is.length - 1]; if (!last) return;
    if (!fl) {
      var NS = 'http://www.w3.org/2000/svg'; fl = document.createElementNS(NS, 'svg'); fl.setAttribute('class', 'kzr4-flag'); fl.setAttribute('viewBox', '0 -4 34 46'); fl.setAttribute('aria-hidden', 'true');
      fl.innerHTML = '<path d="M31,42 L31,1" stroke="#D8D8DC" stroke-width="1.4" stroke-linecap="round"/>' + window.KZ_FLAG(31, '-pk', 0);
      bars.appendChild(fl);
    }
    var W = 44, H = W * 46 / 34, px = W * 31 / 34;   // the pole's x inside the picture
    var cx = last.offsetLeft + last.offsetWidth / 2, top = last.offsetTop;
    var css = 'width:' + W + 'px;height:' + H.toFixed(1) + 'px;left:' + (cx - px).toFixed(1) + 'px;top:' + (top - H).toFixed(1) + 'px';
    if (fl.getAttribute('style') !== css) fl.setAttribute('style', css);
  }

  // ---- medal X ----
  function medalX() {
    [].forEach.call(document.querySelectorAll('.kz-p3.kzf'), function (o) {
      var x = o.querySelector('.kz-p3-x'); if (!x || x.__kzr4) return; x.__kzr4 = 1;
      o.appendChild(x);   // out of the card, so it sits in the corner of the screen
      var P = { position: 'fixed', top: 'calc(env(safe-area-inset-top, 0px) + 8px)', right: '12px', left: 'auto', bottom: 'auto', width: '44px', height: '44px', margin: '0', padding: '0', border: '0', 'border-radius': '0',
        background: 'none', 'background-color': 'transparent', 'box-shadow': 'none', '-webkit-backdrop-filter': 'none', 'backdrop-filter': 'none', color: '#fff', '-webkit-text-fill-color': '#fff', display: 'flex', 'align-items': 'center', 'justify-content': 'center',
        'font-size': '24px', 'line-height': '1', animation: 'kzr4In .3s 3s both', 'z-index': '5', transform: 'none' };
      for (var k in P) x.style.setProperty(k, P[k], 'important');
      var sv = x.querySelector('svg'); if (sv) { ['background', 'background-color', 'box-shadow', 'border', 'padding', 'border-radius', '-webkit-backdrop-filter', 'backdrop-filter'].forEach(function (k) { sv.style.setProperty(k, k === 'padding' ? '0' : k === 'border-radius' ? '0' : 'none', 'important'); }); sv.style.setProperty('width', '24px', 'important'); sv.style.setProperty('height', '24px', 'important'); sv.style.setProperty('stroke', '#fff', 'important'); sv.style.setProperty('color', '#fff', 'important'); [].forEach.call(sv.querySelectorAll('*'), function (p) { p.style.setProperty('stroke', '#fff', 'important'); }); }
    });
  }

  // ---- achievements: part of your practice ----
  function practice() {
    if (!/only=ms/.test(location.search)) return; var k = K(); if (!k || !k.get) return;
    var box = document.querySelector('.kzsc'); if (!box) return;
    var s = k.get('k66', null), runs = (s && s.runs) || [], gs = []; try { gs = k.goals ? k.goals() : []; } catch (e) {}
    var won = runs.filter(function (r) { return r && r.won; });
    var nm = function (r) { var g = gs.filter(function (x) { return x.id === r.goal; })[0]; return (g && g.name) || r.name || 'A habit you kept'; };
    var kd = function (r) { var g = gs.filter(function (x) { return x.id === r.goal; })[0], t = (g && g.kind) || r.kind; return t === 'daily' ? 'Daily habit' : t === 'quit' ? 'Quit' : t ? 'Goal' : 'Habit'; };
    var fd = function (key) { try { return new Date(key + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); } catch (e) { return key; } };
    var md = function (big) { try { return window.KZmedal ? window.KZmedal.medal('kaizen', '66', big || 52, { noshine: false }) : ''; } catch (e) { return ''; } };
    // Dec 10 · the founder: renamed "Focus Habits". The challenge you're on shows first, then every one you finished.
    var live = s && s.run, liveRow = '';
    if (live && live.goal) { var ln = 0; try { var kk = live.start, tt = k.key(k.today()), gg = 0; while (kk && kk <= tt && gg++ < 400) { if (k.isDone && k.isDone(live.goal, kk)) ln++; kk = k.key(k.addDays(new Date(kk + 'T00:00:00'), 1)); } } catch (e) {}
      liveRow = '<div class="kzpr-r"><i class="md"><img src="' + window.KZOAK.img(ln, 'oak', true) + '" width="60" height="52" alt="' + window.KZOAK.say(ln) + '"></i><div><b>' + esc(nm(live)) + '</b><span>Day ' + Math.min(66, ln) + ' of 66</span></div></div>'; }
    var h = '<h2>Focus Habits</h2><p>' + (won.length ? won.length + (won.length === 1 ? ' tree' : ' trees') + ' fully grown.' : 'Your finished trees live here.') + '</p><div class="kzpr-c">' + liveRow +
      (won.length ? won.slice().reverse().map(function (r) { return '<div class="kzpr-r"><i class="md"><img src="' + window.KZOAK.src(6, true) + '" width="60" height="52" loading="lazy" alt="' + window.KZOAK.say(66) + '"></i><div><b>' + esc(nm(r)) + '</b><span>' + kd(r) + ' · Full tree on ' + esc(fd(r.end)) + '</span></div></div>'; }).join('')
        : liveRow ? '' : '<div class="kzpr-r empty"><i class="md">' + md() + '</i><div><b>Your first one goes here</b><span>Finish growing a tree and it is saved here.</span></div></div>') + '</div>';
    var sec = box.querySelector(':scope > .kzpr');
    if (!sec) { sec = document.createElement('section'); sec.className = 'kzpr'; }
    var hk = h.replace(/<svg[\s\S]*?<\/svg>/g, '');   // Dec 11: the medal svg has fresh ids each time; compare without it (it redrew 50x a second)
    if (sec.__h !== hk) { sec.innerHTML = h; sec.__h = hk; }
    var more = [].filter.call(box.querySelectorAll(':scope > h2'), function (x) { return /More achievements/.test(x.textContent); })[0];
    if (more) { if (sec.nextElementSibling !== more) box.insertBefore(sec, more); } else if (sec.parentNode !== box || sec.nextElementSibling) box.appendChild(sec);
  }

  // Dec 10 · the founder: the old "set reminders" sheet that slid up after your first check-off is retired. The "Turn on reminders?"
  // card after the tour is the one ask; Don't allow means no second ask.
  function noOldAsk() { var k = K(); if (k && k.get && !k.get('remasked', 0)) try { k.set('remasked', 'retired'); } catch (e) {} }
  function run() { q = 0; try { noOldAsk(); } catch (e) {} try { why(); } catch (e) {} try { quote(); } catch (e) {} try { flag66(); } catch (e) {} try { medalX(); } catch (e) {} try { practice(); } catch (e) {} }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  function start() {
    run();
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzr4-flag, .kzpr, .kzr4-chev')) continue; soon(); return; } })
      .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    addEventListener('resize', soon);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzround5-1210 ==== */ ;try{(function(){
  /* Dec 10 · the founder, round 5:
     - The tour fades to black before it changes page and fades back in once the next card is in place (no flicker).
     - Empty Habits / Goals / Quit sections keep their titles (style for the "Nothing here yet" line).
     - Little pop-up messages (toasts) are glass, not a gray card.
     - The quote card spins up from the bottom over everything (tab bar hidden) and lands.
     - Timer: "Methods" (Pomodoro and friends for studying, rest timers and intervals for the gym), folded to start. */
  if (window.__kzr5) return; window.__kzr5 = 1;
  var Q = ''; Q += ':not(' + Array(721).join('#Q') + ')';   /* Dec 11 · same priority as 720 separate :not(#Q), checked in one step */
  var S = 'html body' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)', OR = '#EBC055';
  function post(m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} }
  function K() { return window.KZ; }

  var root = document.documentElement;
  // ---------- tour page changes ----------
  // Dec 10 b · the founder: no black (or orange) cover. The app's own tab switch and page slide carry the move; an orange finger
  // dot presses the tab, button or tile first, like a person would.
  window.KZtourNav = function (url) { location.href = url; };
  function fingerCss() { if (document.getElementById('kzr5-fg')) return; var c = document.createElement('style'); c.id = 'kzr5-fg'; c.textContent = '.kzr5-dot{position:fixed;z-index:2147483600;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(235,192,85,.85);box-shadow:0 0 0 7px rgba(235,192,85,.25),0 4px 14px rgba(0,0,0,.45);pointer-events:none;opacity:0}'; (document.head || root).appendChild(c); }
  // a finger presses at an element (or a point): cb runs at the press.
  // o.from: start somewhere else and glide there (o.glide ms); o.pulse: pulse on the spot first (ms)
  function ctr(el) { var r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null; return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: (el && el.x) || innerWidth / 2, y: (el && el.y) || innerHeight / 2 }; }
  window.KZfinger = function (el, cb, o) {
    // Dec 10 d · the founder: the dot landed above Settings. It aimed where the button was when it set off, and the header was
    // still settling. It now follows the button's live position every frame, so it lands on its center.
    o = o || {}; var last = ctr(el), from = o.from ? ctr(o.from) : null, glide, pulse = o.pulse || 0;
    var tgt = function () { if (el && el.getBoundingClientRect) { var r = el.getBoundingClientRect(); if (r.width || r.height) last = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; } return last; };
    // Dec 10 f · the founder: "it glitched on its way down to the journal". The finger now stays on screen between two presses
    // (o.hold keeps it after a press; o.reuse picks it up from there), so it never vanishes and pops back mid-way.
    var held = o.reuse && window.__kzFingerHeld && window.__kzFingerHeld.d.isConnected ? window.__kzFingerHeld : null, d;
    if (held) { clearTimeout(held.t); window.__kzFingerHeld = null; d = held.d; from = { x: held.x, y: held.y }; }
    else { fingerCss(); d = document.createElement('i'); d.className = 'kzr5-dot'; d.style.left = '0px'; d.style.top = '0px'; document.body.appendChild(d); }
    glide = from ? (o.glide || 1000) : 0;
    var fired = false, fire = function () { if (fired) return; fired = true; try { cb && cb(); } catch (e) { setTimeout(function () { throw e; }, 0); } };
    var appear = held ? 0 : 220, press = 160, out = 340, at = appear + glide + pulse + press, total = at + out, t0 = 0;
    var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var n = Math.max(1, Math.round(pulse / 450));
    function frame(now) {
      if (!t0) t0 = now; var e = now - t0, to = tgt(), p = from || to, x = to.x, y = to.y, sc = 1, op = 1;
      if (e < appear) { var a = e / appear; x = p.x; y = p.y; sc = 1.5 - .5 * a; op = a; }
      else if (e < appear + glide) { var g = ease((e - appear) / glide); x = p.x + (to.x - p.x) * g; y = p.y + (to.y - p.y) * g; }
      else if (e < appear + glide + pulse) { var ph = ((e - appear - glide) / pulse * n) % 1; sc = 1 + .16 * Math.sin(Math.PI * ph); }
      else if (e < at) { sc = 1 - .16 * (e - appear - glide - pulse) / press; }
      else if (o.hold) {   // stay where it pressed, back to full size, until the next press picks it up
        var u2 = Math.min(1, (e - at) / 200); sc = .84 + .16 * u2;
        d.style.transform = 'translate3d(' + to.x.toFixed(1) + 'px,' + to.y.toFixed(1) + 'px,0) scale(' + sc.toFixed(3) + ')'; d.style.opacity = '1';
        if (u2 < 1) { requestAnimationFrame(frame); return; }
        var hd = { d: d, x: to.x, y: to.y }; hd.t = setTimeout(function () { if (window.__kzFingerHeld === hd) { window.__kzFingerHeld = null; d.remove(); } }, 4000); window.__kzFingerHeld = hd; return;
      }
      else if (e < total) { var u = (e - at) / out; sc = .84 + .56 * u; op = 1 - u; }
      else { d.remove(); return; }
      d.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + sc.toFixed(3) + ')'; d.style.opacity = op.toFixed(3);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    setTimeout(function () { post({ type: 'tapFeel' }); }, at - 40);
    setTimeout(fire, at + 20); if (!o.hold) setTimeout(function () { if (!(window.__kzFingerHeld && window.__kzFingerHeld.d === d)) d.remove(); }, total + 400);
    return at;
  };
  // the finger presses tab i on Apple's tab bar (the app draws it above the bar); in a browser, a dot where the tab sits
  // Dec 11: 4 tabs, Feed on the left. Tabs keep their numbers (0 Today, 1 Plan, 2 Me, 3 Feed); POS is where each sits.
  var POS = [1, 2, 3, 0], guess = function (i) { return { x: innerWidth * ((POS[i] == null ? i : POS[i]) * 2 + 1) / 8, y: innerHeight - 50 }; };
  window.KZtabPoint = function (i) { var f = window.KZtabFrames && window.KZtabFrames[i]; return f ? { x: f.x + f.w / 2, y: f.y + f.h / 2 } : guess(i); };
  // Dec 10 f · the founder: people's eyes are on the tour card, not the tab bar. With `from` (a point or an element, usually the
  // card's Next button) the finger appears there and glides down to the tab, pulses once, then presses.
  window.KZfingerTab = function (i, cb, from) {
    var fp = null; if (from) { if (from.getBoundingClientRect) { var fr = from.getBoundingClientRect(); if (fr.width || fr.height) fp = { x: fr.left + fr.width / 2, y: fr.top + fr.height / 2 }; } else if (from.x != null) fp = from; }
    var nat = false; try { nat = !!(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.kaizen); } catch (e) {}
    if (nat) { var m = { type: 'fingerTab', i: i }; if (fp) { m.fx = fp.x; m.fy = fp.y; } post(m); setTimeout(function () { try { cb && cb(); } catch (e) {} }, fp ? 1650 : 1450); return; }   // the app glides/pulses, then presses
    var f = window.KZtabFrames && window.KZtabFrames[i];
    window.KZfinger(f ? { x: f.x + f.w / 2, y: f.y + f.h / 2 } : guess(i), cb, fp ? { from: fp, glide: 750, pulse: 450 } : { pulse: 900 });
  };
  // Polish · the founder: "When I press Next, sometimes it works, sometimes it doesn't." The tour used to wait a fixed 1.45 to 1.65 s
  // for the app's finger, then switch tabs itself, and the other tab learned its step only when it next happened to look at
  // storage (a resting tab may not look for a while, and may read the old step). Now the app owns the move: the finger presses
  // the tab, the tab switches when the press lands, then the app hands the arriving page its step (window.KZtourArrive).
  // o.url: where a browser goes (no app). o.finger === false: a plain switch, no finger (Back, and the last card on Today).
  window.KZtourMove = function (i, stage, from, o) {
    o = o || {}; var fp = null;
    if (from) { if (from.getBoundingClientRect) { var fr = from.getBoundingClientRect(); if (fr.width || fr.height) fp = { x: fr.left + fr.width / 2, y: fr.top + fr.height / 2 }; } else if (from.x != null) fp = from; }
    var nat = false; try { nat = !!(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.kaizen); } catch (e) {}
    if (nat) { var m = { type: 'tourMove', i: i, stage: stage, finger: o.finger !== false }; if (fp) { m.fx = fp.x; m.fy = fp.y; } post(m); return; }
    var go = function () { location.href = o.url || '/'; };
    if (o.finger === false) go(); else window.KZfingerTab(i, go, fp);
  };

  var css = [
    // empty sections
    S + ' .kzt-none{margin:0 0 6px!important;padding:2px 2px 4px!important;font:400 14px/1.3 ' + F + '!important;color:#636366!important;-webkit-text-fill-color:#636366!important}',
    S + ' .kzt-sec.is-shut .kzt-none{display:none!important}',
    // glass toasts
    S + ' .kz-toast{background:rgba(44,44,48,.55)!important;-webkit-backdrop-filter:blur(24px) saturate(170%)!important;backdrop-filter:blur(24px) saturate(170%)!important;border:1px solid rgba(255,255,255,.16)!important;box-shadow:0 12px 34px rgba(0,0,0,.4)!important;color:#fff!important;border-radius:18px!important}',
    // quote card on top of everything
    S + ' .kz-qcard{z-index:2147483300!important}',
    // timer methods
    '.kzr5-m{margin:6px 0 4px;border-radius:18px;background:rgba(255,255,255,.06);font-family:' + F + ';overflow:hidden}',
    '.kzr5-mh{display:flex;align-items:center;gap:12px;width:100%;padding:14px 16px;border:0;background:none;color:#fff;text-align:left;font-family:inherit}',
    '.kzr5-mh b{display:block;font:600 16px/1.2 ' + F + '}.kzr5-mh span{display:block;margin-top:2px;font:400 13px/1.3 ' + F + ';color:#8E8E93}',
    '.kzr5-mh > div{flex:1;min-width:0}',
    '.kzr5-mh svg{flex:none;width:20px;height:20px;color:#8E8E93;transition:transform .25s ease}',
    '.kzr5-m.open .kzr5-mh svg{transform:rotate(180deg)}',
    '.kzr5-mb{display:grid;grid-template-rows:0fr;transition:grid-template-rows .3s cubic-bezier(.2,.8,.2,1)}.kzr5-m.open .kzr5-mb{grid-template-rows:1fr}',
    '.kzr5-mb > div{min-height:0;overflow:hidden;padding:0 12px}',
    '.kzr5-m.open .kzr5-mb > div{padding-bottom:12px}',
    '.kzr5-cat{display:flex;align-items:center;gap:8px;margin:6px 4px 8px;font:600 13px/1 ' + F + ';color:#8E8E93;letter-spacing:.02em}',
    '.kzr5-cat i{display:flex;width:22px;height:22px;border-radius:7px;align-items:center;justify-content:center;background:rgba(235,192,85,.16);color:' + OR + '}.kzr5-cat i svg{width:14px;height:14px}',
    '.kzr5-cat.g i{background:rgba(48,209,88,.14);color:#30D158}',
    '.kzr5-g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}',
    '.kzr5-p{display:block;width:100%;min-height:78px;padding:11px 12px;border:1px solid rgba(255,255,255,.08);border-radius:14px;background:rgba(0,0,0,.28);color:#fff;text-align:left;font-family:inherit;transition:transform .12s ease,background .12s ease}',
    '.kzr5-p:active{transform:scale(.97);background:rgba(235,192,85,.14)}',
    '.kzr5-p b{display:block;font:600 14.5px/1.2 ' + F + '}.kzr5-p em{display:block;margin-top:4px;font:600 12.5px/1.2 ' + F + ';font-style:normal;color:' + OR + '}.kzr5-p span{display:block;margin-top:4px;font:400 12px/1.3 ' + F + ';color:#8E8E93}',
    '.kzr5-ph{display:block;margin:0 auto 10px;padding:8px 16px;border-radius:16px;background:rgba(235,192,85,.12);color:' + OR + ';font:700 14px/1.25 ' + F + ';text-align:center;width:max-content;max-width:100%;box-sizing:border-box;white-space:nowrap}',
    '.kzr5-ph small{display:block;margin-top:2px;font:500 12.5px/1.25 ' + F + ';color:#A1A1AA}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzround5-css'; st.textContent = css; (document.head || root).appendChild(st);

  // ---------- one voice for the tab bar ----------
  // Dec 10 b · the founder: the tab bar kept flickering in and out. Many parts of the page tell the app to hide or show it, and
  // they disagreed for a moment on every tap. Now: a hide goes through at once (once), a show only goes through when no
  // pop-up is open and nothing asked to hide it again within 160 ms. Repeats of the same state are dropped.
  var UPQ = '#kz-welcome:not([hidden]), .kz-qcard, .kz-sheet49:not([hidden]), .kz-appsheet:not([hidden]), .kz-addsheet:not([hidden]), .kz66-over, .kzsw-back, .kzm-back, .kzg-over, .kzg-why, .kz-qmodal:not([hidden]), .kzf-qs, .kzf-qsheet.on, body > .kz-p3, body > .kz-p4, #kz-reveal:not([hidden]), .kzda-sh, .kztm-pick.on, .kzra, .kzar.on, .kzn-sheet, .kzr3-how, .kzbd-conv, .kzln';
  function popUp() { var l = document.querySelectorAll(UPQ); for (var i = 0; i < l.length; i++) { var e = l[i]; if (e === root || e === document.body) continue; if (e.getClientRects().length) { var cs = getComputedStyle(e); if (cs.display !== 'none' && cs.visibility !== 'hidden') return true; } } return false; }
  window.KZpopUp = popUp;
  (function arb() { try { var h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.kaizen; if (!h) { setTimeout(arb, 200); return; }
    if (h.__kzarb) return; var raw = h.postMessage, last = null, wantOn = 0;
    var send = function (on) { if (last === on) return; last = on; window.__kzBarOn = on; raw.call(h, { type: 'pageScroll', on: on }); };
    h.postMessage = function (m) {
      if (!m || m.type !== 'pageScroll') return raw.apply(h, arguments);
      if (m.force) { clearTimeout(wantOn); wantOn = 0; last = !!m.on; window.__kzBarOn = last; raw.call(h, { type: 'pageScroll', on: !!m.on, force: 1 }); return; }   // Dec 10 d: onboarding says exactly what it wants
      if (!m.on) { clearTimeout(wantOn); wantOn = 0; send(false); return; }
      clearTimeout(wantOn); wantOn = setTimeout(function () { wantOn = 0; if (!popUp()) send(true); }, 160);
    };
    h.__kzarb = 1;
    document.addEventListener('visibilitychange', function () { if (!document.hidden) last = null; });   // the app may have changed it while this screen was away
  } catch (e) {} })();

  // ---------- quote card: spins up from the bottom and lands ----------
  function qcard() {
    var c = document.querySelector('.kz-qcard'); if (!c) { if (qOn) { qOn = false; post({ type: 'pageScroll', on: true }); } return; }
    if (!qOn) { qOn = true; post({ type: 'pageScroll', on: false }); }
    if (c.__kzr5) return; c.__kzr5 = 1;
    var card = c.querySelector('.kz-qc-card'), acts = c.querySelector('.kz-qc-acts');
    if (!card || !card.animate) return;
    // Dec 10 d · the founder: the card is a fidget toy. This code owns its turn: it rests at an angle we set, and every tap
    // turns it half a turn with an animation (the page's own turn was instant on his phone). Done still sends it away.
    card.__ang = c.classList.contains('up') ? 180 : 0;
    card.style.setProperty('transition', 'none', 'important'); card.style.transform = 'rotateY(' + card.__ang + 'deg)';
    card.animate([
      { offset: 0, transform: 'translateY(78vh) rotate(-210deg) scale(.5)', opacity: 0 },
      { offset: .16, opacity: 1 },
      { offset: .7, transform: 'translateY(-16px) rotate(6deg) scale(1.03)', opacity: 1 },
      { offset: .86, transform: 'translateY(3px) rotate(-1.5deg) scale(.995)' },
      { offset: 1, transform: 'translateY(0) rotate(0deg) scale(1)', opacity: 1 }
    ].map(function (f) { if (f.transform && card.__ang) f.transform += ' rotateY(180deg)'; return f; }), { duration: 2000, easing: 'cubic-bezier(.22,.8,.25,1)' });   // Dec 10 c · the founder: it came up too fast
    // Dec 10 b · the founder: Rate & reflect and Done stay hidden until you turn the card over (the page's own fade brings them in then)
    setTimeout(function () { post({ type: 'tapFeel' }); }, 1400);
  }
  var qOn = false;
  document.addEventListener('click', function (e) {
    var card = e.target.closest && e.target.closest('.kz-qcard .kz-qc-card'); if (!card || card.__ang == null || !card.animate) return;
    var c = card.closest('.kz-qcard'), first = !c.classList.contains('up');
    if (!first) { e.preventDefault(); e.stopImmediatePropagation(); }   // the first turn also lets the page save that you turned it
    if (card.__turning && Date.now() - card.__turning < 300) return;   // a double tap still reads as two turns, but not a stutter
    card.__turning = Date.now();
    card.getAnimations().forEach(function (an) { if (an.effect && an.effect.getKeyframes().some(function (k) { return /translateY\(7/.test(k.transform || ''); })) an.finish(); });
    if (card.__M) {   // Dec 10 f · the founder: after a free spin, a tap brings it back flat and turned over
      if (card.__spin) { cancelAnimationFrame(card.__spin); card.__spin = 0; }
      var M0 = card.__M, back = M0.m33 < 0, t1 = back ? 0 : 180; card.__M = null; card.__ang = t1;
      card.style.transform = 'rotateY(' + t1 + 'deg)';
      card.animate([{ transform: M0.toString() }, { transform: 'rotateY(' + t1 + 'deg)' }], { duration: 750, easing: 'cubic-bezier(.3,.9,.35,1)' });
    } else {
    var a0 = card.__ang, a1 = a0 + 180; card.__ang = a1;
    card.style.transform = 'rotateY(' + a1 + 'deg)';
    card.animate([{ transform: 'rotateY(' + a0 + 'deg) scale(1)' }, { offset: .45, transform: 'rotateY(' + (a0 + 100) + 'deg) scale(1.06)' }, { transform: 'rotateY(' + a1 + 'deg) scale(1)' }], { duration: 950, easing: 'cubic-bezier(.3,.9,.35,1)' });
    }
    if (!first) { post({ type: 'tapFeel' }); try { var K = window.KZ; if (K && K.sound) K.sound(); } catch (er) {} }
  }, true);
  // Dec 10 d · the founder: tapping fast closed the card. Mid-turn the card is edge-on, so a tap fell through to the dark
  // background, which closes it. Now only Done closes it: a background tap where the card sits turns it, anywhere else does nothing.
  document.addEventListener('click', function (e) {
    var c = e.target && e.target.classList && e.target.classList.contains('kz-qcard') ? e.target : null; if (!c) return;
    var card = c.querySelector('.kz-qc-card'); if (!card || card.__ang == null) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var x = e.clientX, y = e.clientY, L = card.offsetLeft, T = card.offsetTop, W = card.offsetWidth, H = card.offsetHeight;
    if (x >= L - 12 && x <= L + W + 12 && y >= T - 12 && y <= T + H + 12) card.click();
  }, true);
  // Done: the card spins back down into the deck, then the card closes
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.kz-qcard [data-qc="close"]'); if (!b || b.__kzr5go) return;
    var c = b.closest('.kz-qcard'), card = c && c.querySelector('.kz-qc-card'); if (!card || !card.animate) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var acts = c.querySelector('.kz-qc-acts'); if (acts && acts.animate) acts.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' });
    var tf = getComputedStyle(card).transform; tf = tf && tf !== 'none' ? tf + ' ' : '';
    card.animate([{ transform: tf + 'translateY(0) rotate(0deg) scale(1)', opacity: 1 }, { offset: .25, transform: tf + 'translateY(-14px) rotate(-6deg) scale(1.02)', opacity: 1 }, { transform: tf + 'translateY(80vh) rotate(210deg) scale(.5)', opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.55,0,.75,.4)', fill: 'forwards' });
    post({ type: 'tapFeel' });
    setTimeout(function () { b.__kzr5go = 1; b.click(); }, 820);
  }, true);
  // while the card is up, nothing brings the tab bar back over it
  (function wrap() { try { var h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.kaizen; if (!h) { setTimeout(wrap, 300); return; }
    if (h.__kzr5) return; var o = h.postMessage; h.postMessage = function (m) { if (m && m.type === 'pageScroll' && m.on && !m.force && document.querySelector('.kz-qcard')) return; return o.apply(h, arguments); }; h.__kzr5 = 1; } catch (e) {} })();

  // ---------- timer methods ----------
  var BOOK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20"/></svg>';
  var DUMB = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11"/></svg>';
  var CHV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  function rep(a, n) { var o = []; for (var i = 0; i < n; i++) o = o.concat(a); return o; }
  var M = [
    { id: 'pomo', cat: 's', name: 'Pomodoro', tag: '25 on · 5 off', line: '4 rounds, then a 15 min break', ph: rep([['Focus', 25], ['Break', 5]], 3).concat([['Focus', 25], ['Long break', 15]]) },
    { id: '5217', cat: 's', name: '52 / 17', tag: '52 on · 17 off', line: 'Long focus, real rest. 2 rounds', ph: rep([['Focus', 52], ['Break', 17]], 2) },
    { id: 'deep', cat: 's', name: 'Deep work', tag: '90 on · 20 off', line: 'One full focus cycle of your brain', ph: [['Focus', 90], ['Break', 20]] },
    { id: '5010', cat: 's', name: '50 / 10', tag: '50 on · 10 off', line: 'Class length blocks. 3 rounds', ph: rep([['Focus', 50], ['Break', 10]], 3) },
    { id: 'hyp', cat: 'g', name: 'Muscle rest', tag: '2 min', line: 'Rest between sets for size', ph: [['Rest', 2]] },
    { id: 'str', cat: 'g', name: 'Strength rest', tag: '3 min', line: 'Rest between heavy sets', ph: [['Rest', 3]] },
    { id: 'emom', cat: 'g', name: 'EMOM 10', tag: '1 min × 10', line: 'Start a set every minute', ph: rep([['Minute', 1]], 10) },
    { id: 'hiit', cat: 'g', name: 'HIIT 1:1', tag: '1 on · 1 off × 8', line: 'Hard minute, easy minute', ph: rep([['Work', 1], ['Rest', 1]], 8) }
  ];
  function byId(id) { for (var i = 0; i < M.length; i++) if (M[i].id === id) return M[i]; return null; }
  var mOpen = false;
  function card(m) { return '<button type="button" class="kzr5-p" data-kzr5-m="' + m.id + '"><b>' + m.name + '</b><em>' + m.tag + '</em><span>' + m.line + '</span></button>'; }
  function methods() {
    var ps = document.querySelector('.kztm-pick.on .kztm-ps'); if (!ps) return;
    var timerOn = !!ps.querySelector('[data-kztm-mode="timer"].on'), dial = ps.querySelector(':scope > .kztmd');
    var box = ps.querySelector(':scope > .kzr5-m');
    if (!timerOn || !dial) { if (box) box.remove(); return; }
    if (!box) {
      box = document.createElement('div'); box.className = 'kzr5-m' + (mOpen ? ' open' : '');
      box.innerHTML = '<button type="button" class="kzr5-mh" aria-expanded="' + mOpen + '"><div><b>Methods</b><span>Pomodoro, gym rest and more</span></div>' + CHV + '</button>' +
        '<div class="kzr5-mb"><div><div class="kzr5-cat"><i>' + BOOK + '</i>Studying</div><div class="kzr5-g">' + M.filter(function (m) { return m.cat === 's'; }).map(card).join('') + '</div>' +
        '<div class="kzr5-cat g"><i>' + DUMB + '</i>Gym</div><div class="kzr5-g">' + M.filter(function (m) { return m.cat === 'g'; }).map(card).join('') + '</div></div></div>';
      box.addEventListener('click', function (e) {
        var h = e.target.closest('.kzr5-mh');
        if (h) { e.preventDefault(); e.stopPropagation(); mOpen = !box.classList.contains('open'); box.classList.toggle('open', mOpen); h.setAttribute('aria-expanded', String(mOpen)); post({ type: 'tapFeel' });
          if (mOpen) setTimeout(function () { try { box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (x) {} }, 320); return; }
        var p = e.target.closest('[data-kzr5-m]'); if (!p) return; e.preventDefault(); e.stopPropagation(); begin(byId(p.getAttribute('data-kzr5-m')));
      });
    }
    if (box.previousElementSibling !== dial) dial.parentNode.insertBefore(box, dial.nextSibling);
  }
  function alertNow() { var a = document.querySelector('.kztm-pick [data-kztm-al].on, .kztm-pick [data-kztm-al][aria-pressed="true"]'); return a && a.getAttribute('data-kztm-al') === 'buzz' ? 'buzz' : 'sound'; }
  function begin(m) {
    var k = K(); if (!m || !k || !k.startTimer) return;
    var al = alertNow(); k.startTimer('timer', m.ph[0][1], al);
    var s = k.get('timer', null); k.set('tmplan', { id: m.id, i: 0, alert: al, end: s && s.end }); post({ type: 'haptic', n: 2 });
  }
  var adv = 0;
  function plan() {
    var k = K(); if (!k || !k.get) return; var p = k.get('tmplan', null); if (!p) return;
    var m = byId(p.id), s = k.get('timer', null);
    if (!m || !s || s.mode !== 'timer' || s.end !== p.end) { k.set('tmplan', null); return; }   // cancelled, or a different timer was started
    if (s.done && !adv) {
      if (p.i >= m.ph.length - 1) { k.set('tmplan', null); return; }   // last block finished
      adv = setTimeout(function () {   // let the chime play, then roll into the next block
        adv = 0; var k2 = K(), p2 = k2.get('tmplan', null), s2 = k2.get('timer', null); if (!p2 || !s2 || !s2.done || s2.end !== p2.end) return;
        p2.i++; k2.startTimer('timer', m.ph[p2.i][1], p2.alert); var s3 = k2.get('timer', null); p2.end = s3 && s3.end; k2.set('tmplan', p2);
      }, 3500);
    }
    // the running clock says where you are in the method
    var ring = document.querySelector('.kztm-pick.on .kztm-ring, .kztm-over .kztm-ring');
    if (ring && ring.parentNode) {
      var tag = ring.parentNode.querySelector(':scope > .kzr5-ph'), ph = m.ph[p.i], nx = m.ph[p.i + 1];
      var h = m.name + ' · ' + ph[0] + ' <small>' + (p.i + 1) + ' of ' + m.ph.length + (nx ? ' · then ' + nx[0].toLowerCase() + ', ' + nx[1] + ' min' : ' · last one') + '</small>';
      if (!tag) { tag = document.createElement('div'); tag.className = 'kzr5-ph'; ring.parentNode.insertBefore(tag, ring); }
      if (tag.__h !== h) { tag.innerHTML = h; tag.__h = h; }
    }
  }

  // ---------- goal page: Today's step is one row, words on the left, the check on the right ----------
  // Dec 10 b · the founder: under the goal's name, full width, check mark at the far right. The big "Check in for today"
  // button is dropped on goals that have this row (it did the same thing).
  function setI(el, o) { for (var k in o) if (el.style.getPropertyValue(k) !== o[k] || el.style.getPropertyPriority(k) !== 'important') el.style.setProperty(k, o[k], 'important'); }
  function stepRow() {
    var pg = document.getElementById('kz-goalpage'); if (!pg) return;
    var row = pg.querySelector('.kz-goal.kz-grow'), go = pg.querySelector('.kzgp-go');
    var has = !!(row && row.querySelector('.kz-gstep') && row.querySelector('.kz-check'));
    if (go) { if (has) setI(go, { display: 'none' }); else if (go.style.getPropertyValue('display') === 'none') go.style.removeProperty('display'); }
    if (!has) return;
    setI(row, { display: 'flex', 'align-items': 'center', gap: '14px', width: '100%', 'box-sizing': 'border-box', margin: '0', padding: '14px 14px 14px 18px', 'border-radius': '18px', background: '#1C1C1E', border: '0', 'box-shadow': 'none', 'min-height': '0' });
    [].forEach.call(row.querySelectorAll(':scope > .kz-ghandle, :scope > .kz-gmore'), function (x) { setI(x, { display: 'none' }); });
    var body = row.querySelector(':scope > .kz-gbody'); if (body) setI(body, { flex: '1 1 auto', 'min-width': '0', margin: '0', padding: '0', 'text-align': 'left', 'align-items': 'flex-start', 'justify-content': 'center' });
    [].forEach.call(row.querySelectorAll('.kz-gname, .kz-gstep'), function (x) { setI(x, { 'margin-left': '0', 'padding-left': '0', 'text-align': 'left' }); });
    var ck = row.querySelector(':scope > .kz-check'); if (ck) setI(ck, { display: 'flex', 'align-items': 'center', 'justify-content': 'center', flex: '0 0 auto', 'margin-left': 'auto', 'margin-right': '0', order: '9', position: 'relative', visibility: 'visible', opacity: '1', 'pointer-events': 'auto' });
  }

  function run() { q = 0; try { qcard(); } catch (e) {} try { methods(); } catch (e) {} try { stepRow(); } catch (e) {} }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  function start() {
    run(); setInterval(function () { try { plan(); } catch (e) {} if (qOn && !document.hidden) post({ type: 'pageScroll', on: false }); }, 500);
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzr5-m, .kzr5-ph')) continue; soon(); return; } })
      .observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzround6-1210 ==== */ ;try{(function(){
  /* Dec 10 · the founder, round 6:
     - Timer and stopwatch Start / Pause / Resume are solid orange like "Check off today" (no gradient).
     - The header timer sits exactly between the quote and + buttons, full white like the quote icon.
     - Goal page: checking Today's step no longer flashes the 7 dots for a frame (the row is styled before it's drawn).
     - Today: a swiped row is a dark rounded card sliding over a black gap, like Plan; the text moves with it.
     - Edit task looks like the goal sheet; "Edit areas" is the same size as the area chips; to-do quick picks are one
       scrolling line like the goal ideas.
     - Me: realistic gray Journal and Achievements icons, and an orange dot on Achievements when a medal is new.
     - Today: a checked row fades out, then fades in under Done. */
  if (window.__kzr6) return; window.__kzr6 = 1;
  var D = document, root = D.documentElement, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var Q = ''; Q += ':not(' + Array(721).join('#Q') + ')';   /* Dec 11 · same priority as 720 separate :not(#Q), checked in one step */
  function K() { return window.KZ; }
  function setI(el, o) { for (var k in o) if (el.style.getPropertyValue(k) !== o[k] || el.style.getPropertyPriority(k) !== 'important') el.style.setProperty(k, o[k], 'important'); }
  var G = 'html body' + Q + ' #kz-goalpage .kz-goal.kz-grow:has(.kz-gstep):has(> .kz-check)';
  var T = 'html body #kzt2' + Q + ' li.kzt-row.kzt-sw';
  var O = 'html body .kzo-sheet' + Q;
  var A = 'html body .kz-addsheet.kzk-todo' + Q;
  var css = [
    // goal page step row, before any script touches it
    G + '{display:flex!important;align-items:center!important;gap:14px!important;width:100%!important;box-sizing:border-box!important;margin:0!important;padding:14px 14px 14px 18px!important;border-radius:18px!important;background:#1C1C1E!important;border:0!important;box-shadow:none!important;min-height:0!important}',
    G + ' .kz-gline,' + G + ' .kz-gfloat,' + G + ' > .kz-ghandle,' + G + ' > .kz-gmore{display:none!important}',
    G + ' > .kz-check{margin-left:auto!important;margin-right:0!important;order:9!important;flex:0 0 auto!important}',
    // Today swipe: black gap, dark rounded card that shrinks from the right, text drifts with your finger
    T + '{background:transparent!important;border-bottom-color:transparent!important;isolation:isolate!important}',   // Dec 15 · the founder: no black behind the swipe, Edit and Delete float on the card
    T + '::before{content:""!important;display:block!important;position:absolute!important;top:6px!important;bottom:6px!important;left:0!important;right:calc(0px - var(--kzx,0px))!important;border-radius:16px!important;background:linear-gradient(165deg,rgba(255,255,255,.08),rgba(255,255,255,.03))!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)!important;z-index:-1!important;pointer-events:none!important}',
    T + '.kzt-swanim::before{transition:right .28s cubic-bezier(.2,.8,.25,1)!important}',
    T + ' > :not(.kzt-acts){transform:translate3d(calc(var(--kzx,0px) * .25),0,0)!important}',
    T + ' > .kzt-acts{z-index:3!important}',
    T + ' > .kzt-body{-webkit-mask-image:linear-gradient(to left,transparent 0,transparent calc(var(--kzx,0px) * -.75),#000 calc(var(--kzx,0px) * -.75 + 18px))!important;mask-image:linear-gradient(to left,transparent 0,transparent calc(var(--kzx,0px) * -.75),#000 calc(var(--kzx,0px) * -.75 + 18px))!important}',
    'html body #kzt2' + Q + ' section[data-sec="hab"] > ul > li.kzt-row,html body #kzt2' + Q + ' section[data-sec="goal"] > ul > li.kzt-row{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}',
    // Today: rows fade in under Done (the old fade-in lost to an opacity rule)
    'html.kzr6-live body #kzt2' + Q + ' li.kzt-row.kzt-in{animation:kzr6In .55s cubic-bezier(.2,.8,.3,1) both!important}',
    'html.kzr6-live body #kzt2' + Q + ' section.kzt-done{animation:kzr6Sec .45s ease both}',
    '@keyframes kzr6In{from{filter:opacity(0)}to{filter:opacity(1)}}@keyframes kzr6Sec{from{filter:opacity(0)}to{filter:opacity(1)}}',   // filter, because the rows pin opacity with !important
    // Edit task, dressed like the goal sheet
    O + ' .kzo-card{background:#121214 linear-gradient(rgba(255,255,255,.086),rgba(255,255,255,.024))!important;border-radius:28px 28px 0 0!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 -12px 40px rgba(0,0,0,.55)!important;border:0!important;padding-left:20px!important;padding-right:20px!important}',
    O + ' .kzo-h{align-items:center!important;margin-bottom:6px!important}',
    O + ' .kzo-h b{font:700 28px/1.1 ' + F + '!important;letter-spacing:-.6px!important;color:#fff!important;-webkit-text-fill-color:#fff!important}',
    O + ' .kzo-x{width:32px!important;height:32px!important;border-radius:50%!important;background:rgba(255,255,255,.08)!important;color:#AEAEB2!important;-webkit-text-fill-color:#AEAEB2!important;font-size:15px!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:0!important;border:0!important}',
    O + ' .kzo-f > span{display:block!important;font:600 12px/1 ' + F + '!important;letter-spacing:1px!important;text-transform:uppercase!important;color:#8E8E93!important;-webkit-text-fill-color:#8E8E93!important;margin:0 0 8px!important}',
    O + ' .kzo-f{margin-top:14px!important}',
    O + ' input.kzo-name,' + O + ' input.kzo-time{background:#111!important;border:1px solid #2C2C2E!important;border-radius:16px!important;padding:14px 18px!important;height:56px!important;box-sizing:border-box!important;font:600 17px/1.2 ' + F + '!important;letter-spacing:-.3px!important;color:#fff!important;-webkit-text-fill-color:#fff!important;box-shadow:none!important;outline:none!important}',
    O + ' input.kzo-name:focus{border-color:rgba(235,192,85,.6)!important}',
    O + ' .kzo-parts,' + O + ' .kzer-seg{background:#111!important;border-radius:16px!important;padding:4px!important;gap:2px!important;box-shadow:inset 0 1px 3px rgba(0,0,0,.55),inset 0 -1px 0 rgba(255,255,255,.07)!important}',
    O + ' .kzo-parts button,' + O + ' .kzer-seg button{height:38px!important;padding:0 4px!important;border-radius:12px!important;font:600 14px/1 ' + F + '!important;letter-spacing:-.1px!important;color:#C7C7CC!important;-webkit-text-fill-color:#C7C7CC!important;background:none!important;transition:background .2s,color .2s!important}',
    O + ' .kzo-parts button.on,' + O + ' .kzo-parts button.kzet-on,' + O + ' .kzer-seg button[aria-pressed="true"]{background:#EBC055!important;color:#000!important;-webkit-text-fill-color:#000!important;font-weight:700!important}',
    O + ' .kzer-hint{font:500 13px/1.3 ' + F + '!important;color:#8E8E93!important;-webkit-text-fill-color:#8E8E93!important;margin:8px 0 0!important}',
    O + ' .kzet-chips{gap:8px!important}',
    O + ' .kzet-chips button{height:auto!important;padding:9px 13px!important;border-radius:12px!important;background:#2C2C2E!important;border:0!important;box-shadow:none!important;font:700 14px/1 ' + F + '!important;color:#E4E4E7!important;-webkit-text-fill-color:#E4E4E7!important}',
    O + ' .kzet-chips button.on,' + O + ' .kzet-chips button[aria-checked="true"]{background:#fff!important;box-shadow:none!important;color:#000!important;-webkit-text-fill-color:#000!important}',
    O + ' .kzo-save{background:linear-gradient(#EBC462,#EBBC46)!important;background-color:#EBC055!important;border:0!important;border-radius:25px!important;height:50px!important;color:#000!important;-webkit-text-fill-color:#000!important;font:700 17px/1 ' + F + '!important;letter-spacing:-.17px!important;box-shadow:0 8px 24px rgba(235,192,85,.35)!important;margin-top:20px!important}',
    O + ' .kzo-del{color:#FF6961!important;-webkit-text-fill-color:#FF6961!important;background:none!important;border:0!important;font:600 16px/1 ' + F + '!important}',
    // to-do quick picks: one line that scrolls sideways, like the goal ideas
    A + ' .kz-picks49 > button{flex:0 0 auto!important;display:block!important;width:auto!important;max-width:none!important;min-height:0!important;height:auto!important;margin:0!important;padding:9px 13px!important;border-radius:12px!important;background:#2C2C2E!important;border:0!important;box-shadow:none!important;white-space:nowrap!important;opacity:1!important;transform:none!important}',
    A + ' .kz-picks49 > button > b{display:inline!important;font:600 14px/1.2 ' + F + '!important;letter-spacing:0!important;color:#EBEBF5!important;-webkit-text-fill-color:#EBEBF5!important;white-space:nowrap!important;margin:0!important}',
    A + ' .kz-picks49 > button > i,' + A + ' .kz-picks49 > button > span,' + A + ' .kz-picks49 > button br{display:none!important}',
    A + ' .kz-picks49 > button.kzr6-on{background:rgba(235,192,85,.16)!important;box-shadow:inset 0 0 0 1.5px #EBC055!important}',
    A + ' .kz-picks49::-webkit-scrollbar{display:none!important}'
  ].join('\n');
  var st = D.createElement('style'); st.id = 'kzround6-1210'; st.textContent = css; (D.head || root).appendChild(st);
  setTimeout(function () { root.classList.add('kzr6-live'); }, 1500);

  // ---- timer buttons: gold glass (Dec 22) ----
  function timerBtns() {
    [].forEach.call(D.querySelectorAll('.kztm-btn.gold'), function (b) {
      setI(b, { background: 'linear-gradient(160deg,rgba(255,214,110,.62),rgba(235,192,85,.34) 55%,rgba(200,150,50,.26))', border: '1px solid rgba(255,222,140,.65)', color: '#FFF7E0', '-webkit-text-fill-color': '#FFF7E0', 'box-shadow': 'inset 0 1px 0 rgba(255,255,255,.45),inset 0 -2px 4px rgba(0,0,0,.18),0 0 18px rgba(235,192,85,.28),0 8px 22px rgba(0,0,0,.4)', 'text-shadow': 'none' });
    });
  }
  // ---- header timer: centered between the quote and +, full white ----
  function hdr() {
    var t = D.querySelector('.kztm-hb'); if (!t) return;
    // Dec 11 · smoother check-offs: measure only when the header itself changes (it used to measure on every change on the page)
    var hb = t.closest('#kz-header') || t.parentNode;
    // Dec 20 · smoother scrolling and taps: this ran on every change anywhere on the page and every 1.5 s, reading every header button each time; now it only looks again when the header itself changed
    if (t.__kzhb !== hb) { t.__kzhb = hb; t.__kzdirty = 1; try { new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var m = ms[i], x = m.target; if (m.type === 'childList' ? [].some.call(m.addedNodes, function (a) { return a.nodeType === 1 && (a.matches('button,a') || a.querySelector('button,a')); }) || [].some.call(m.removedNodes, function (a) { return a.nodeType === 1; }) : (x.matches && x.matches('button,a'))) { t.__kzdirty = 1; return; } } }).observe(hb, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden'] }); } catch (e) {} }
    if (!t.__kzrz) { t.__kzrz = 1; addEventListener('resize', function () { t.__kzdirty = 1; }); }   // reading the window width here would restyle the page
    if (!t.__kzdirty && performance.now() > 4000) return;
    t.__kzdirty = 0;
    var key = innerWidth + '|' + D.documentElement.classList.contains('kzr7-me') + '|' + [].map.call(hb.querySelectorAll('button, a'), function (x) { return x.className + (x.hidden ? 'h' : ''); }).join(',');
    if (t.__kzkey === key) return;
    if (performance.now() > 4000) t.__kzkey = key;   // once per header state (the first seconds re-check while fonts settle)
    if (!t.getClientRects().length) return;
    setI(t, { color: '#fff', '-webkit-text-fill-color': '#fff', opacity: '1' });
    if (D.documentElement.classList.contains('kzr7-me')) { if (t.__kzdx) { t.__kzdx = 0; t.style.removeProperty('translate'); } return; }   // Dec 10 · the founder: Me has the mark in the middle
    var sv = t.querySelector('svg'); if (sv) setI(sv, { color: '#fff', stroke: '#fff', opacity: '1' });
    var vis = function (sel) { return [].filter.call(D.querySelectorAll(sel), function (x) { var r = x.getBoundingClientRect(); return r.width && r.top < 120 && !x.closest('.kz-qcard'); })[0]; };
    var q = vis('.kzda-b') || vis('.kzf-q'), a = vis('.kz-hadd'); if (!q || !a) return;
    var rt = t.getBoundingClientRect(), rq = q.getBoundingClientRect(), ra = a.getBoundingClientRect();
    if (!rt.width || !rq.width || !ra.width || Math.abs(rq.top - ra.top) > 30) return;
    var cur = t.__kzdx || 0, base = rt.left + rt.width / 2 - cur, mid = (rq.left + rq.width / 2 + ra.left + ra.width / 2) / 2;
    var dx = Math.round((mid - base) * 2) / 2; if (Math.abs(dx) > 40) return; if (Math.abs(dx - cur) < 0.5) { t.__kzkey = key; return; }   // settled: don't measure again until the header changes
    t.__kzdx = dx; t.style.setProperty('translate', dx + 'px 0', 'important');
  }
  // ---- Edit areas chip: same height and type as the chips beside it ----
  function editChip() {
    [].forEach.call(D.querySelectorAll('.kzar-edit'), function (e) {
      var c = e.parentNode && e.parentNode.querySelector('button[data-p]'); if (!c || !c.offsetHeight) return;
      setI(e, { display: 'inline-flex', 'align-items': 'center', 'justify-content': 'center', gap: '6px', height: c.offsetHeight + 'px', 'min-height': '0', 'box-sizing': 'border-box', padding: '0 13px', 'border-radius': '12px', font: '700 14px/1 ' + F, 'vertical-align': 'top', margin: '0' });
      var s = e.querySelector('svg'); if (s) setI(s, { width: '13px', height: '13px', flex: 'none' });
    });
  }
  // ---- to-do quick picks: one sideways line ----
  function picks() {
    [].forEach.call(D.querySelectorAll('.kz-addsheet.kzk-todo .kz-picks49'), function (p) {
      setI(p, { display: 'flex', 'flex-wrap': 'nowrap', 'overflow-x': 'auto', 'overflow-y': 'hidden', gap: '8px', 'padding-right': '20px', 'margin-right': '-20px', 'padding-bottom': '2px', 'scrollbar-width': 'none', '-webkit-overflow-scrolling': 'touch', 'mask-image': 'none', '-webkit-mask-image': 'none' });
    });
  }
  // to-do quick picks: a tap puts that pick in the to-do field (they used to fill the hidden goal field, so nothing happened)
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.kz-addsheet.kzk-todo .kz-picks49 [data-pick]'); if (!b) return;
    var sh = b.closest('.kz-addsheet'), t = b.querySelector('b'), txt = t ? t.textContent.trim() : '';
    var inp = [].filter.call(sh.querySelectorAll('input[type="text"], input:not([type])'), function (x) { return x.getClientRects().length && !x.closest('.kz-picks49'); })[0];
    if (!inp || !txt) return;
    e.preventDefault(); e.stopPropagation();
    inp.value = txt; try { inp.dispatchEvent(new Event('input', { bubbles: true })); } catch (er) {}
    [].forEach.call(b.parentNode.children, function (x) { x.classList.toggle('kzr6-on', x === b); });
    try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'tapFeel' }); } catch (er) {}
  }, true);

  // ---- Me: realistic gray icons, and a dot on Achievements for a new medal ----
  var IC = {
    jr: '<svg class="kzr6-ic" viewBox="0 0 32 32" aria-hidden="true" style="width:30px;height:30px;flex:none;fill:none;stroke:none;overflow:visible"><defs><linearGradient id="kzr6jc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2F2F5"/><stop offset="1" stop-color="#8E8E96"/></linearGradient><linearGradient id="kzr6jp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#BDBDC4"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient></defs>' +
      '<rect x="8.5" y="4.2" width="18.5" height="24" rx="2.6" style="fill:url(#kzr6jp);stroke:none"/><path d="M25.2 6.5v19.5M26.3 7.5v17.5" style="stroke:#9A9AA0;stroke-width:.5;fill:none"/>' +
      '<rect x="5.5" y="3" width="19.5" height="25.5" rx="3" style="fill:url(#kzr6jc);stroke:none"/><rect x="5.5" y="3" width="4.6" height="25.5" rx="2.2" style="fill:#5E5E66;stroke:none"/><rect x="9.6" y="3" width=".7" height="25.5" style="fill:#3E3E44;stroke:none"/>' +
      '<rect x="20.2" y="3" width="2.3" height="25.5" style="fill:#4A4A52;stroke:none"/><rect x="13" y="9" width="6" height="1.7" rx=".85" style="fill:#76767E;stroke:none"/><rect x="13" y="12.6" width="4.2" height="1.7" rx=".85" style="fill:#8E8E96;stroke:none"/></svg>',
    ach: '<svg class="kzr6-ic" viewBox="0 0 32 32" aria-hidden="true" style="width:30px;height:30px;flex:none;fill:none;stroke:none;overflow:visible"><defs><linearGradient id="kzr6ma" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#C7C7CC"/><stop offset="1" stop-color="#6E6E73"/></linearGradient></defs>' +
      '<path d="M14.6 17h2.800l1 11.500h-4.800z" style="fill:#7C7C82;stroke:none"/><circle cx="16" cy="9.500" r="7" style="fill:url(#kzr6ma);stroke:none"/><circle cx="9.800" cy="14.500" r="5.200" style="fill:#AEAEB2;stroke:none"/><circle cx="22.200" cy="14.500" r="5.200" style="fill:#8E8E93;stroke:none"/><circle cx="16" cy="14.500" r="5.500" style="fill:url(#kzr6ma);stroke:none"/></svg>'
  };
  function achSig() { var k = K(); return k && k.water ? k.water.state().medals.length : 0; }
  var seenAt = 0, inited = false;
  function icons() {
    [].forEach.call(D.querySelectorAll('a.kzhv-tile'), function (t) {
      var h = t.getAttribute('href') || '', kind = /pages\/journal/.test(h) ? 'jr' : /only=ms/.test(h) ? 'ach' : '';
      if (!kind) return;
      var sv = t.querySelector(':scope > svg'); if (sv && !sv.classList.contains('kzr6-ic')) { var w = D.createElement('div'); w.innerHTML = IC[kind]; sv.parentNode.replaceChild(w.firstChild, sv); }
    });
  }
  function ach(force) {
    var k = K(); if (!k || !k.get) return;
    var onAch = /\/pages\/calendar/.test(location.pathname) && /only=ms/.test(location.search), tile = D.querySelector('a.kzhv-tile[href*="only=ms"]');
    if (inited && !onAch && !tile) return;
    var now = Date.now(); if (!force && now - seenAt < 900) return; seenAt = now;
    if (!k.water) return; var sig = achSig(), seen = k.get('medseen', null); inited = true;
    if (seen == null || onAch) { if (seen !== sig) try { k.set('medseen', sig); } catch (e) {} seen = sig; }
    /* Dec 18 · the dot itself is drawn by kzdots-1218 from html.kz-achnew, so a redrawn tile never drops it */ try { D.documentElement.classList.toggle('kz-achnew', sig > seen); } catch (e) {}
  }

  // ---- Me: tap your name to add or change it (glass card). No name yet: "Add your name" sits faded. ----
  // Dec 10 e · the founder: it presses in a little under your finger and springs back when you let go.
  var NMCSS = '.kzr6-nm{cursor:pointer;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;transform-origin:left center;transition:transform .32s cubic-bezier(.2,1.6,.4,1),opacity .2s ease}' +
    '.kzr6-nm.kzr6-down{transform:scale(.94);transition:transform .12s ease}.kzr6-nm.kzr6-empty{opacity:.42}' +
    '.kzr6-nmw{position:fixed;inset:0;z-index:2147483200;display:flex;align-items:center;justify-content:center;padding:0 22px;background:rgba(0,0,0,0);transition:background .28s ease;font-family:' + F + '}' +
    '.kzr6-nmw.in{background:rgba(0,0,0,.45)}' +
    '.kzr6-nmc{width:100%;max-width:360px;box-sizing:border-box;padding:22px 20px 16px;border-radius:26px;background:rgba(40,40,44,.62);-webkit-backdrop-filter:blur(28px) saturate(1.8);backdrop-filter:blur(28px) saturate(1.8);border:1px solid rgba(255,255,255,.16);box-shadow:0 24px 70px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.12);color:#fff;opacity:0;transform:translateY(14px) scale(.96);transition:opacity .28s ease,transform .38s cubic-bezier(.2,1.3,.4,1)}' +
    '.kzr6-nmw.in .kzr6-nmc{opacity:1;transform:none}' +
    '.kzr6-nmc h3{margin:0 0 4px;font:700 21px/1.25 ' + F + '}.kzr6-nmc p{margin:0 0 14px;font:400 14px/1.35 ' + F + ';color:#A1A1AA}' +
    '.kzr6-nmc input{width:100%;box-sizing:border-box;height:52px;padding:0 16px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(0,0,0,.35);color:#fff;font:600 17px ' + F + ';outline:none;-webkit-appearance:none}' +
    '.kzr6-nmc input:focus{border-color:rgba(235,192,85,.7)}.kzr6-nmc input::placeholder{color:#636366}' +
    '.kzr6-nmb{display:flex;gap:10px;margin-top:14px}.kzr6-nmb button{flex:1;height:48px;border:0;border-radius:14px;font:700 16px ' + F + ';-webkit-tap-highlight-color:transparent;transition:transform .12s ease}' +
    '.kzr6-nmb button:active{transform:scale(.97)}.kzr6-nmb .no{background:rgba(255,255,255,.1);color:#fff;-webkit-text-fill-color:#fff}.kzr6-nmb .ok{background:#EBC055;color:#000;-webkit-text-fill-color:#000}';
  var nst = D.createElement('style'); nst.id = 'kzr6-nm-css'; nst.textContent = NMCSS; (D.head || root).appendChild(nst);
  function acctP() { try { return JSON.parse(localStorage.getItem('kzfr.profile') || 'null'); } catch (e) { return null; } }
  function uname() { var k = K(), ap = acctP(); if (ap && (ap.display_name || ap.username)) return String(ap.display_name || ap.username).trim();   // Dec 15 · the founder: Me shows your account name
    try { return String((k && k.get('username', '')) || '').trim(); } catch (e) { return ''; } }
  function nameEl() {
    var n = D.querySelector('#kz-me .kzhv-nm') || D.querySelector('.kzhv-nm'); if (!n) return;
    if (!n.classList.contains('kzr6-nm')) { n.classList.add('kzr6-nm'); n.setAttribute('role', 'button'); n.tabIndex = 0; }
    var has = !!uname(), want = has ? uname() : 'Add your name';
    if (n.textContent !== want) n.textContent = want;
    if (n.classList.contains('kzr6-empty') === has) n.classList.toggle('kzr6-empty', !has);
    n.setAttribute('aria-label', has ? 'Your name, ' + want + '. Tap to change it' : 'Add your name');
  }
  function nameSheet() {
    if (D.querySelector('.kzr6-nmw')) return; var cur = uname();
    var w = D.createElement('div'); w.className = 'kzr6-nmw'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'Your name');
    w.innerHTML = '<form class="kzr6-nmc" autocomplete="off"><h3>' + (cur ? 'Change your name' : 'What should we call you?') + '</h3><p>Kaizen uses it to greet you.</p>' +
      '<input type="text" maxlength="20" enterkeyhint="done" placeholder="Your first name" autocapitalize="words">' +
      '<div class="kzr6-nmb"><button type="button" class="no">Cancel</button><button type="submit" class="ok">Save</button></div></form>';
    D.body.appendChild(w); var inp = w.querySelector('input'); inp.value = cur;
    try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'pageScroll', on: false }); } catch (e) {}
    requestAnimationFrame(function () { requestAnimationFrame(function () { w.classList.add('in'); }); });
    try { inp.focus({ preventScroll: true }); inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {}
    function close() { if (!w.isConnected || w.__c) return; w.__c = 1; inp.blur(); w.classList.remove('in'); setTimeout(function () { w.remove(); try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'pageScroll', on: true }); } catch (e) {} }, 300); }
    w.addEventListener('click', function (e) { if (e.target === w || e.target.closest('.no')) close(); });
    w.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault(); var v = inp.value.trim().slice(0, 20), k = K();
      try { k.set('username', v); } catch (er) {}
      try { var ap = acctP(); if (ap && v) { ap.display_name = v; localStorage.setItem('kzfr.profile', JSON.stringify(ap)); localStorage.setItem('kzfr.pendname', JSON.stringify(v)); } } catch (er) {}   // Dec 15: changing it on Me changes your account name too
      var b = D.querySelector('#kz-me [data-m="name"]'); if (b) b.textContent = v || 'Add your name';   // the page's own (hidden) name line feeds the header
      var paintAv = function () { if (!v || D.querySelector('#kz-me .kz-set-av.has')) return;   // a photo wins over the letter
        [].forEach.call(D.querySelectorAll('#kz-me [data-m="av"], .kzhv-av [data-m="av"]'), function (av) { var t = v.charAt(0).toUpperCase(), cam = av.querySelector('.kzav-cam');
          if (av.firstChild && av.firstChild.nodeType === 3 && av.firstChild.nodeValue === t) return; [].slice.call(av.childNodes).forEach(function (c) { if (c !== cam) av.removeChild(c); }); av.insertBefore(D.createTextNode(t), cam || null); }); };
      [0, 120, 450, 1000].forEach(function (t) { setTimeout(paintAv, t); });
      nameEl(); close();
      try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'tapFeel' }); window.webkit.messageHandlers.kaizen.postMessage({ type: 'dirty' }); } catch (er) {}
      try { D.dispatchEvent(new CustomEvent('kz:changed')); } catch (er) {}
    });
  }
  function down(e) { var n = e.target.closest && e.target.closest('.kzr6-nm'); if (n) n.classList.add('kzr6-down'); }
  function up() { [].forEach.call(D.querySelectorAll('.kzr6-nm.kzr6-down'), function (n) { n.classList.remove('kzr6-down'); }); }
  D.addEventListener('touchstart', down, { passive: true, capture: true }); D.addEventListener('mousedown', down, true);
  ['touchend', 'touchcancel', 'mouseup'].forEach(function (t) { D.addEventListener(t, up, true); });
  D.addEventListener('click', function (e) { var n = e.target.closest && e.target.closest('.kzr6-nm'); if (!n) return; e.preventDefault(); e.stopPropagation(); nameSheet(); }, true);   // opened and focused inside the tap, so the phone shows the keyboard

  function run() { q = 0; try { nameEl(); } catch (e) {} try { timerBtns(); } catch (e) {} try { hdr(); } catch (e) {} try { editChip(); } catch (e) {} try { picks(); } catch (e) {} try { icons(); } catch (e) {} try { ach(); } catch (e) {} }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  function start() {
    run();
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.nodeType === 1 && t.closest && t.closest('.kzr6-ic')) continue; soon(); return; } })
      .observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    addEventListener('resize', soon); D.addEventListener('visibilitychange', function () { if (!D.hidden) { soon(); try { ach(true); } catch (e) {} } }); addEventListener('pageshow', function () { soon(); try { ach(true); } catch (e) {} });
    setInterval(function () { if (!D.hidden) { try { ach(true); } catch (e) {} try { hdr(); } catch (e) {} } }, 1500);
    // Dec 10 d · the founder: the tab bar showed on the onboarding screens (after Delete my data). While onboarding is up, it stays hidden.
    var wasW = false;
    function welc() { var w = D.getElementById('kz-welcome'), on = !!(w && !w.hidden && w.getClientRects().length && getComputedStyle(w).display !== 'none');
      if (D.hidden) return;
      var flag = false; try { flag = sessionStorage.getItem('kzr6wel') === '1'; } catch (e) {}
      if (on) { wasW = true; try { sessionStorage.setItem('kzr6wel', '1'); } catch (e) {} if (Date.now() - (welc.at || 0) > 900) { welc.at = Date.now(); try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'pageScroll', on: false, force: 1 }); } catch (e) {} } }
      else if (wasW || flag) { wasW = false; try { sessionStorage.removeItem('kzr6wel'); } catch (e) {} setTimeout(function () { var w2 = D.getElementById('kz-welcome'); if (w2 && !w2.hidden && w2.getClientRects().length) return; try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'pageScroll', on: true, force: 1 }); } catch (e) {} }, 300); } }
    welc(); (window.KZwatch||function(f){setInterval(f,250)})(welc);   // Dec 11: on change, not every 250 ms
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kztopbar-1210 ==== */ ;try{(function(){
  /* Dec 10 · the founder: a new top bar.
     - The Kaizen mark replaces the quote marks and opens what they opened (kzround4 draws it).
     - Today and Plan: just the mark and the plus. The timer only shows there while one is running, so you can get back to it.
     - Me: the mark sits in the top middle. The timer sits next to settings. */
  if (window.__kztopbar) return; window.__kztopbar = 1;
  var D = document, H = D.documentElement;
  var p = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/');
  var isMe = /\/me$/.test(p), noTm = p === '/' || p === '' || /\/plan$/.test(p);
  if (isMe) H.classList.add('kzr7-me'); if (noTm) H.classList.add('kzr7-notm');
  var Q = ''; Q += ':not(' + Array(721).join('#Q') + ')';   /* Dec 11 · same priority as 720 separate :not(#Q), checked in one step */
  var st = D.createElement('style'); st.id = 'kztopbar-css';
  st.textContent = 'html.kzr7-notm body' + Q + ' #kz-header .kz-hright > .kztm-hb:not(.on){display:none!important}';
  (D.head || H).appendChild(st);
  /* Dec 12 · the founder: the mark now sits in the same spot on Today, Plan and Me, with the timer just left of it. No more centering on Me. */
  return;
  function mid() {
    var b = D.querySelector('#kz-header .kz-hright > .kzf-q, #kz-header .kz-hright > .kzda-b'); if (!b) return;
    var r = b.getBoundingClientRect(); if (!r.width) return;
    var cur = b.__kzmx || 0, base = r.left + r.width / 2 - cur, dx = Math.round((innerWidth / 2 - base) * 2) / 2;
    if (Math.abs(dx - cur) < 0.5) return;
    b.__kzmx = dx; b.style.setProperty('translate', dx + 'px 0', 'important');
  }
  function start() {
    mid(); var h = D.getElementById('kz-header');
    if (h && window.MutationObserver) new MutationObserver(mid).observe(h, { childList: true, subtree: true });
    addEventListener('resize', mid); addEventListener('pageshow', mid); setInterval(mid, 500);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzedgeblur-1210 ==== */ ;try{(function(){
  /* Dec 10 · the founder: behind the tab bar, a soft blur that is strongest at the very bottom of the screen and fades out about a
     third of the way up the bar. Only on Today, Plan and Me, and only while the tab bar is showing (not behind sheets,
     pop-ups or setup). Several layers, each blurring a bit more, each shown a little lower: that is what makes it gradual. */
  if (window.__kzedgeblur) return; window.__kzedgeblur = 1;
  var D = document, H = D.documentElement;
  var p = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/');
  if (!(p === '/' || p === '' || /\/(plan|me)$/.test(p))) return;
  if (!(window.CSS && (CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)')))) return;
  var BL = [1, 4, 14] /* Dec 21 · QA 4: was 6 live blurs per edge; 3 look the same and cost half */, N = BL.length;
  var css = '.kzeb{position:fixed;left:0;right:0;bottom:0;height:max(30px,calc(env(safe-area-inset-bottom,0px) - 20px));z-index:40;pointer-events:none;opacity:0;transition:opacity .22s ease}' +
    '.kzeb.on{opacity:1}.kzeb i{position:absolute;inset:0;display:block}';
  var html = '';
  BL.forEach(function (b, k) {   // layer k shows from a bit lower than layer k-1; the last ones stay on to the bottom edge
    var a = (k / N * 100).toFixed(1), c = ((k + 1) / N * 100).toFixed(1), d = ((k + 2) / N * 100).toFixed(1);
    var m = 'linear-gradient(to bottom,rgba(0,0,0,0) ' + a + '%,#000 ' + c + '%' + (k + 2 <= N ? ',#000 ' + d + '%,rgba(0,0,0,0) ' + Math.min(100, (k + 3) / N * 100).toFixed(1) + '%' : '') + ')';
    if (k >= N - 2) m = 'linear-gradient(to bottom,rgba(0,0,0,0) ' + a + '%,#000 ' + c + '%)';
    html += '<i style="-webkit-backdrop-filter:blur(' + b + 'px);backdrop-filter:blur(' + b + 'px);-webkit-mask-image:' + m + ';mask-image:' + m + '"></i>';
  });
  var el = null;
  function want() {
    if (window.__kzBarOn === false) return false;
    if (window.KZpopUp && window.KZpopUp()) return false;
    if (D.querySelector('.kztour, .kztp, .kztm-over')) return false;
    return true;
  }
  function tick() {
    if (!D.body) return;
    if (!el) { var st = D.createElement('style'); st.id = 'kzeb-css'; st.textContent = css; (D.head || H).appendChild(st);
      el = D.createElement('div'); el.className = 'kzeb'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = html; D.body.appendChild(el); }
    var on = want(); if (el.classList.contains('on') !== on) el.classList.toggle('on', on);
  }
  function start() { tick(); (window.KZwatch || function (f) { setInterval(f, 150); })(tick); }   // Dec 11: runs when the page changes, not every 150 ms
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzround7-1210 ==== */ ;try{(function(){
  /* Dec 10 · the founder, round 7:
     - Habit / goal sheet: "When will you do it?" and "Bad-day version" sit in their own fold, "Make it stick", like Break it
       down. Folded every time the sheet opens; tap to open.
     - Editing a quit: the same sheet, titled "Edit quit", without the kind switch, Which days or Make it stick (a quit is a
       nightly check-in). Its history and strict mode are never touched; only the name, area and log change. */
  if (window.__kzr7) return; window.__kzr7 = 1;
  var D = document, Q = ''; Q += ':not(' + Array(701).join('#Q') + ')';   /* Dec 11 · same priority as 700 separate :not(#Q), checked in one step */
  var S = 'html body' + Q + ' ', F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var css = [
    S + '.kzr7-mk{display:block;background:linear-gradient(180deg,rgba(235,192,85,.10),rgba(44,44,46,.72) 45%);border:1px solid rgba(255,255,255,.08);border-radius:22px;padding:6px 16px 6px;margin:16px 0 0}',
    S + '.kzr7-mk.off{display:none!important}',
    S + '.kzr7-mh{display:flex!important;align-items:center!important;justify-content:space-between!important;width:100%!important;height:auto!important;min-height:0!important;padding:12px 0 10px!important;margin:0!important;background:none!important;background-image:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:700 19px/1.2 ' + F + '!important;text-align:left!important;cursor:pointer}',
    S + '.kzr7-mh small{display:block;margin-top:3px;font:500 13px/1.3 ' + F + ';color:#8E8E93;-webkit-text-fill-color:#8E8E93}',
    S + '.kzr7-mh svg{flex:none;width:22px;height:22px;color:#8E8E93;transition:transform .25s ease}',
    S + '.kzr7-mk.open .kzr7-mh svg{transform:rotate(180deg)}',
    S + '.kzr7-mb{display:grid;grid-template-rows:0fr;transition:grid-template-rows .3s cubic-bezier(.2,.8,.2,1)}',
    S + '.kzr7-mk.open .kzr7-mb{grid-template-rows:1fr}',
    S + '.kzr7-mb > div{min-height:0;overflow:hidden}',
    S + '.kzr7-mk.open .kzr7-mb > div{padding-bottom:10px}',
    S + '.kzr7-mb > div > label{margin-top:4px!important}',
    // the old "Make it stick" button opened a box with these two and Keep a log. Keep a log now always shows; the two go in the fold
    S + '.kz-goalsheet [data-gx="moreBox"]{display:block!important}',
    S + '.kz-goalsheet [data-gx="more"]{display:none!important}',
    S + '.kz-goalsheet.kzr7-qe .kz-kindseg,' + S + '.kz-goalsheet.kzr7-qe .kzwd,' + S + '.kz-goalsheet.kzr7-qe .kzr7-mk,' + S + '.kz-goalsheet.kzr7-qe .kzbd,' + S + '.kz-goalsheet.kzr7-qe [data-gx="gstep-w"]{display:none!important}',
    // Dec 10 · the founder: a glass check circle, and a check-off that feels good (pop, ring, the tick draws itself)
    S + '#kzt2 .kzt-ck{position:relative!important;width:25px!important;height:25px!important;min-width:25px!important;border-radius:50%!important;border:1.5px solid rgba(255,255,255,.26)!important;background:radial-gradient(120% 120% at 30% 20%,rgba(255,255,255,.18),rgba(255,255,255,.05) 55%,rgba(255,255,255,.02))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.22),inset 0 -3px 6px rgba(0,0,0,.35),0 1px 3px rgba(0,0,0,.4)!important;-webkit-backdrop-filter:blur(6px)!important;backdrop-filter:blur(6px)!important;transition:background .2s ease,border-color .2s ease,box-shadow .25s ease!important;overflow:visible!important}',
    S + '#kzt2 .kzt-ck svg{width:15px!important;height:15px!important;opacity:0;transition:opacity .15s ease}',
    S + '#kzt2 .kzt-ck svg path{fill:none!important;stroke:#1A0D05!important;stroke-width:3.2!important;stroke-linecap:round!important;stroke-linejoin:round!important}',
    S + '#kzt2 .kzt-ck[aria-pressed="true"]{border-color:rgba(255,206,170,.85)!important;background:radial-gradient(120% 120% at 30% 20%,#EBD7A6 0%,#EBC461 45%,#DBB146 100%)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.55),inset 0 -3px 6px rgba(138,108,30,.35),0 0 14px rgba(235,192,85,.4)!important}',
    S + '#kzt2 .kzt-ck[aria-pressed="true"] svg{opacity:1}',
    S + '#kzt2 .kzt-ck.kzr7-pop{animation:kzr7Pop .46s cubic-bezier(.3,1.5,.5,1)!important}',
    S + '#kzt2 .kzt-ck.kzr7-pop svg path{stroke-dasharray:20;stroke-dashoffset:20;animation:kzr7Tick .3s .08s ease-out forwards}',
    S + '#kzt2 .kzt-ck.kzr7-pop::after{content:""!important;position:absolute!important;inset:-3px!important;border-radius:50%!important;border:2px solid #EBC976!important;background:none!important;animation:kzr7Ring .55s ease-out forwards!important;pointer-events:none!important;display:block!important}',
    '@keyframes kzr7Pop{0%{transform:scale(1)}22%{transform:scale(.8)}62%{transform:scale(1.16)}100%{transform:scale(1)}}',
    '@keyframes kzr7Tick{to{stroke-dashoffset:0}}',
    '@keyframes kzr7Ring{0%{transform:scale(.9);opacity:.95}100%{transform:scale(2);opacity:0}}'
  ].join('\n');
  var st = D.createElement('style'); st.id = 'kzr7-css'; st.textContent = css; (D.head || D.documentElement).appendChild(st);
  function shown(e) { return !!e && !e.hidden && !e.closest('[hidden]') && getComputedStyle(e).display !== 'none'; }
  function fold(sh) {
    var cue = sh.querySelector('[data-gx="gcue"]'), mini = sh.querySelector('[data-gx="gmini"]');
    var lc = cue && cue.closest('label'), lm = mini && mini.closest('label'); if (!lc || !lm) return;
    var w = sh.querySelector('.kzr7-mk');
    if (!w) {
      w = D.createElement('div'); w.className = 'kzr7-mk';
      w.innerHTML = '<button type="button" class="kzr7-mh" aria-expanded="false"><span>Make it stick<small>When you’ll do it, and a bad-day version</small></span>' + CHEV + '</button><div class="kzr7-mb"><div></div></div>';
      lc.parentNode.insertBefore(w, lc);
      var box = w.querySelector('.kzr7-mb > div'); box.appendChild(lc); box.appendChild(lm);
      w.querySelector('.kzr7-mh').addEventListener('click', function (e) {
        e.preventDefault(); var on = !w.classList.contains('open'); w.classList.toggle('open', on); this.setAttribute('aria-expanded', String(on));
        try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'tapFeel' }); } catch (x) {}
        if (on) setTimeout(function () { try { w.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (x) {} }, 320);
      });
    }
    // the sheet shows these two only for some kinds: the fold follows them
    var any = (lc.style.display !== 'none' && !lc.hidden) || (lm.style.display !== 'none' && !lm.hidden);
    if (w.classList.contains('off') === any) w.classList.toggle('off', !any);
  }
  function tick() {
    [].forEach.call(D.querySelectorAll('.kz-goalsheet'), function (sh) {
      var vis = shown(sh);
      if (vis && !sh.__kzr7v) {   // just opened: start folded
        var w0 = sh.querySelector('.kzr7-mk'); if (w0) { w0.classList.remove('open'); var h0 = w0.querySelector('.kzr7-mh'); if (h0) h0.setAttribute('aria-expanded', 'false'); }
      }
      sh.__kzr7v = vis;
      if (vis) { fold(sh); quitLook(sh); }
    });
  }
  // ---- editing a quit ----
  var qeId = null;
  function quitLook(sh) {
    var on = !!qeId; if (sh.classList.contains('kzr7-qe') !== on) sh.classList.toggle('kzr7-qe', on);
    if (!on) return;
    var t = sh.querySelector('[data-gx="t"]'), l = sh.querySelector('[data-gx="gname-l"]');
    if (t && t.textContent !== 'Edit quit') t.textContent = 'Edit quit';
    if (l && l.textContent !== 'Your bad habit') l.textContent = 'Your bad habit';
  }
  function wrap() {
    var K = window.KZ; if (!K || !K.goalSheet || K.goalSheet.__kzr7) return !!(K && K.goalSheet && K.goalSheet.__kzr7);
    var op = K.goalSheet.open;
    K.goalSheet.open = function (o) {
      var g = null; try { g = o && o.mode === 'edit' ? (K.goals() || []).filter(function (x) { return x.id === o.id; })[0] : null; } catch (e) {}
      qeId = g && g.quit ? g.id : null;
      var r = op.apply(this, arguments);
      tick(); setTimeout(tick, 0); setTimeout(tick, 120);
      return r;
    };
    var cl = K.goalSheet.close; if (cl) K.goalSheet.close = function () { var r = cl.apply(this, arguments); qeId = null; return r; };
    K.goalSheet.__kzr7 = 1; return true;
  }
  // the check-off moment: only when it turns on, on the button you pressed (and its redrawn copy, if the row redraws)
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#kzt2 .kzt-ck'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
    var id = b.getAttribute('data-id'), t0 = Date.now();
    (function look() {
      var c = (id && D.querySelector('#kzt2 .kzt-ck[data-id="' + id + '"]')) || b;
      if (c.getAttribute('aria-pressed') === 'true') { if (!c.classList.contains('kzr7-pop')) { c.classList.add('kzr7-pop'); setTimeout(function () { c.classList.remove('kzr7-pop'); }, 700); } return; }
      if (Date.now() - t0 < 500) requestAnimationFrame(look);
    })();
  }, true);
  function start() {
    var n = 0; (function w() { if (!wrap() && n++ < 40) setTimeout(w, 250); })();
    tick(); (window.KZwatch||function(f){setInterval(f,250)})(tick);   // Dec 11: on change, not every 250 ms
    // a sheet closed some other way (X, backdrop, Save): the next plain open isn't a quit
    D.addEventListener('submit', function () { setTimeout(function () { if (![].some.call(D.querySelectorAll('.kz-goalsheet'), shown)) qeId = null; }, 400); }, true);
    setInterval(function () { if (qeId && ![].some.call(D.querySelectorAll('.kz-goalsheet'), shown)) qeId = null; }, 600);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kztopblur-1210 ==== */ ;try{(function(){
  /* Dec 10 · the founder (Hevy recording): once you scroll, what passes under the top bar is softly blurred, strongest at the very
     top and fading out just below the bar. Same layered trick as the blur behind the tab bar. At the top of the page the
     bar stays plain black. */
  if (window.__kztopblur) return; window.__kztopblur = 1;
  var D = document, H = D.documentElement;
  if (!(window.CSS && (CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)')))) return;
  var BL = [3, 22] /* Dec 22 · one strong blur over the whole bar, one light one under it for the soft edge */, N = BL.length, Q = ''; Q += ':not(' + Array(701).join('#Q') + ')';   /* Dec 11 · same priority as 700 separate :not(#Q), checked in one step */
  var css = '.kztb{position:fixed;left:0;right:0;top:0;z-index:49;pointer-events:none;opacity:0;transition:opacity .18s ease}' +
    '.kztb.on{opacity:1}.kztb i{position:absolute;inset:0;display:block}' +
    '.kztb b{position:absolute;inset:0;display:block;background:linear-gradient(to bottom,rgba(0,0,0,.62) 0%,rgba(0,0,0,.38) 55%,rgba(0,0,0,0) 100%)}' +
    'html.kztb-on body' + Q + ' #kz-header{background-color:transparent!important;background-image:none!important;border-bottom-color:transparent!important;box-shadow:none!important}' +
    'html.kztb-on body' + Q + ' #kz-header::before,html.kztb-on body' + Q + ' #kz-header::after{background-color:transparent!important;background-image:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:none!important}';
  var html = '';
  BL.forEach(function (b, k) {   // mirror of the bottom one: the strongest layer covers the top, each lighter one reaches a bit lower
    var m = k ? 'linear-gradient(to top,rgba(0,0,0,0) 8px,#000 30px)' : 'linear-gradient(to top,rgba(0,0,0,0) 0,#000 16px)';
    html += '<i style="-webkit-backdrop-filter:blur(' + b + 'px);backdrop-filter:blur(' + b + 'px);-webkit-mask-image:' + m + ';mask-image:' + m + '"></i>';
  });
  html += '<b></b>';
  var el = null, hd = null;
  function tick() {
    if (!D.body) return; hd = hd && hd.isConnected ? hd : D.getElementById('kz-header'); if (!hd) return;
    if (getComputedStyle(hd).position !== 'sticky' && getComputedStyle(hd).position !== 'fixed') return;
    if (!el) { var st = D.createElement('style'); st.id = 'kztb-css'; st.textContent = css; (D.head || H).appendChild(st);
      el = D.createElement('div'); el.className = 'kztb'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = html; D.body.appendChild(el); }
    var hb = hd.getBoundingClientRect().bottom, want = Math.round(hb + 26) + 'px';
    if (el.style.height !== want) el.style.height = want;
    var on = (window.scrollY || D.documentElement.scrollTop || 0) > 2;
    if (el.classList.contains('on') !== on) { el.classList.toggle('on', on); H.classList.toggle('kztb-on', on); }
  }
  var raf = 0; function soon() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; tick(); }); }
  function start() { tick(); addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); (window.KZwatch||function(f){setInterval(f,250)})(tick); }   // Dec 11: on change, not every 400 ms
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzswivel-1210 ==== */ ;try{(function(){
  /* Dec 10 f · the founder: the quote card is a fidget toy on a free swivel. Drag it any way (a 45° to 160° swipe too) and it turns
     around its middle in that direction, keeps spinning a little after you let go, and slows down. A tap still brings it back
     flat and turned over (kzround5's tap handler). Only Done closes it. */
  if (window.__kzswivel) return; window.__kzswivel = 1;
  if (!window.DOMMatrix) return;
  var D = document, K = 0.45;   // degrees per pixel of drag
  var st = null;
  function cardAt(t) { var c = t && t.closest && t.closest('.kz-qcard .kz-qc-card'); if (!c || c.__ang == null) return null; var ctl = t.closest('button, a, textarea, input'); return ctl && ctl !== c ? null : c; }   // the card itself is a button
  function mat(card) { if (!card.__M) card.__M = new DOMMatrix().rotate(0, card.__ang || 0, 0); return card.__M; }
  function turn(card, dx, dy) {
    var len = Math.sqrt(dx * dx + dy * dy); if (len < 0.01) return;
    var R = new DOMMatrix().rotateAxisAngle(-dy / len, dx / len, 0, len * K);
    card.__M = R.multiply(mat(card)); card.style.transform = card.__M.toString();
  }
  function down(x, y, t) {
    var card = cardAt(t); if (!card) return;
    if (card.__spin) { cancelAnimationFrame(card.__spin); card.__spin = 0; }
    card.getAnimations().forEach(function (an) { an.finish(); });
    st = { card: card, x: x, y: y, lx: x, ly: y, lt: performance.now(), moved: false, vx: 0, vy: 0 };
  }
  function move(x, y, e) {
    if (!st) return; var dx = x - st.lx, dy = y - st.ly, now = performance.now(), dt = Math.max(1, now - st.lt);
    if (!st.moved && Math.abs(x - st.x) + Math.abs(y - st.y) < 7) return;
    st.moved = true; if (e && e.cancelable) e.preventDefault();
    turn(st.card, dx, dy);
    st.vx = st.vx * 0.5 + (dx / dt) * 0.5; st.vy = st.vy * 0.5 + (dy / dt) * 0.5;   // pixels per ms, smoothed
    st.lx = x; st.ly = y; st.lt = now;
  }
  function up() {
    if (!st) return; var s0 = st; st = null; if (!s0.moved) return;
    var card = s0.card; card.__swiv = Date.now();
    if (performance.now() - s0.lt > 90) { s0.vx = 0; s0.vy = 0; }   // held still before letting go: no throw
    var vx = s0.vx, vy = s0.vy, last = performance.now();
    (function spin(now) {
      var dt = Math.min(40, now - last); last = now;
      turn(card, vx * dt, vy * dt);
      var f = Math.pow(0.955, dt / 16.7); vx *= f; vy *= f;
      if (Math.abs(vx) + Math.abs(vy) > 0.004 && card.isConnected) card.__spin = requestAnimationFrame(spin); else card.__spin = 0;
    })(last);
    try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'tapFeel' }); } catch (x) {}
  }
  D.addEventListener('touchstart', function (e) { if (e.touches.length === 1) down(e.touches[0].clientX, e.touches[0].clientY, e.target); }, { capture: true, passive: true });
  D.addEventListener('touchmove', function (e) { if (st && e.touches.length === 1) move(e.touches[0].clientX, e.touches[0].clientY, e); }, { capture: true, passive: false });
  D.addEventListener('touchend', up, true); D.addEventListener('touchcancel', up, true);
  D.addEventListener('mousedown', function (e) { down(e.clientX, e.clientY, e.target); }, true);
  D.addEventListener('mousemove', function (e) { if (st) move(e.clientX, e.clientY, e); }, true);
  D.addEventListener('mouseup', up, true);
  // a drag is not a tap: swallow the click that follows it (on the card or the dark background around it)
  window.addEventListener('click', function (e) {   // on window, so it runs before the card's own tap handler
    var c = e.target && e.target.closest && e.target.closest('.kz-qcard'); if (!c) return;
    var card = c.querySelector('.kz-qc-card'); if (card && card.__swiv && Date.now() - card.__swiv < 350 && !e.target.closest('[data-qc="close"]')) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  var css = D.createElement('style'); css.textContent = '.kz-qcard .kz-qc-card{touch-action:none;-webkit-user-select:none;user-select:none}'; (D.head || D.documentElement).appendChild(css);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzglass-1210 ==== */ ;try{(function(){
  /* Dec 10 · the founder: three button colors. Orange = the one thing a screen wants from you. Graphite glass (his screenshot:
     the round dark buttons with a soft top light) = getting around and tools. White = what's picked right now. */
  if (window.__kzglass) return; window.__kzglass = 1;
  var D = document, Q = ''; Q += ':not(' + Array(721).join('#Q') + ')';   /* Dec 11 · same priority as 720 separate :not(#Q), checked in one step */
  var S = 'html body' + Q + ' ', SS = 'html body' + Q + Q + ' ';   // SS: wins over the older 720-:not() rules that add a class
  var G = 'background:linear-gradient(180deg,#323235 0%,#232326 55%,#1D1D20 100%)!important;background-color:#232326!important;border:1px solid rgba(255,255,255,.13)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 -1px 0 rgba(0,0,0,.4),0 2px 8px rgba(0,0,0,.45)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important';
  var C = 'width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important;border-radius:50%!important;padding:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;outline:0!important';
  var P = 'border-radius:999px!important;color:#fff!important;-webkit-text-fill-color:#fff!important';
  var css = [
    // header: the Kaizen mark, the timer, the + (its + and progress arc stay orange), Me's cog (white)
    // Dec 11 · the founder: the Kaizen mark and the timer float on the black (no glass); the + and the cog keep their glass
    S + '#kz-header .kz-hright > .kzda-b,' + S + '#kz-header .kz-hright > .kzf-q,' + S + '#kz-header .kz-hright > .kztm-hb{background:none!important;background-image:none!important;border:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;' + C + ';color:#fff!important}',
    S + '#kz-header .kz-hright > .kz-hadd{' + G + ';' + C + '}',
    S + '#kz-header .kz-hright > .kz-hadd::before,' + S + '#kz-header .kz-hright > .kz-hadd::after{box-shadow:none!important;background:none!important;border:0!important}',
    'html.kz-onme body' + Q + ' #kz-header .kz-hright > .kz-hadd{color:#fff!important}',
    'html.kz-onme body' + Q + ' #kz-header .kz-hright > .kz-hadd .kzr3-cog,html.kz-onme body' + Q + ' #kz-header .kz-hright > .kz-hadd .kzr3-cog *{color:#fff!important;stroke:#fff!important}',
    // goal page menu, Settings back
    S + '#kz-goalpage .kzgp-more,' + S + '.kzgp-btns .kzgp-more{' + G + ';' + C + ';color:#fff!important}',
    S + '.kzst-top button[data-a="back"]{' + G + ';' + C + ';color:#fff!important}',
    // sheet close buttons: glass, chevron down (the icon is swapped below)
    S + '.kz-sheet49 .kz-iconbtn[data-gx="close"],' + S + '.kz-sheet49 .kz-iconbtn[aria-label="Close"],' + S + '.kzda-sh .kzda-x,' + S + '.kz-qmodal .kz-iconbtn[aria-label^="Close"],' + S + '.kz-qmodal .kz-iconbtn[aria-label="Dismiss"],' + S + '.kzg-close{' + G + ';' + C + ';width:36px!important;height:36px!important;min-width:36px!important;min-height:36px!important;color:#fff!important;-webkit-text-fill-color:#fff!important;opacity:1!important}',
    S + '.kzda-sh .kzda-x:active{opacity:.6!important}',
    // quote card: Rate & reflect is optional, so glass; Done stays plain text
    S + '.kz-qcard [data-qc="reflect"]{' + G + ';' + P + ';font-weight:600!important}',
    // timer: Cancel / Reset / Hide glass; Start / Pause stay orange
    S + '.kztm-btn:not(.gold){' + G + ';' + P + '}',
    // quick note: the mic sits on glass, the mic itself orange
    S + '.kzvn-orb{' + G + ';color:#EBC055!important}',
    S + '.kzvn-orb svg,' + S + '.kzvn-orb svg *{color:#EBC055!important;stroke:#EBC055!important}',
    // add / edit sheet: the picked kind is white (a choice, not an action); Save stays orange
    S + '.kz-kindseg > button[aria-checked="true"]{background:#fff!important;background-image:none!important;color:#000!important;-webkit-text-fill-color:#000!important;box-shadow:none!important}',
    // every other close button in the app: glass circle (chevron down on sheets, X on full screens; icon set below)
    S + '.kzn-x,' + S + '.kztn-x,' + S + '.kz-p3-x,' + S + '.kz-p4-x,' + S + '.kz66-x,' + S + '.kzmx-x,' + S + '.kzo-x,' + S + '.kznrp-x,' + S + '.kzdy-x,' + S + '.kz-nmt-x{' + G + ';' + C.replace('display:inline-flex!important;', '') + ';width:36px!important;height:36px!important;min-width:36px!important;min-height:36px!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font-size:0!important;line-height:0!important}',
    // their icon is drawn in CSS (no DOM changes, so pages that redraw these buttons never loop with us)
    SS + '.kzn-x > *,' + SS + '.kztn-x > *,' + SS + '.kz-p3-x > *,' + SS + '.kz-p4-x > *,' + SS + '.kz66-x > *,' + SS + '.kzmx-x > *,' + SS + '.kzo-x > *,' + SS + '.kznrp-x > *,' + SS + '.kzdy-x > *,' + SS + '.kz-nmt-x > *{display:none!important}',
    SS + '.kzn-x::before,' + SS + '.kztn-x::before,' + SS + '.kz-p3-x::before,' + SS + '.kz-p4-x::before,' + SS + '.kz66-x::before,' + SS + '.kzmx-x::before,' + SS + '.kzo-x::before,' + SS + '.kznrp-x::before,' + SS + '.kzdy-x::before,' + SS + '.kz-nmt-x::before{content:""!important;display:block!important;width:16px!important;height:16px!important;background:#fff!important;-webkit-mask:url(\'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22black%22 stroke-width=%222.4%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M6 6l12 12M18 6L6 18%22/%3E%3C/svg%3E\') center/contain no-repeat!important;mask:url(\'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22black%22 stroke-width=%222.4%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M6 6l12 12M18 6L6 18%22/%3E%3C/svg%3E\') center/contain no-repeat!important;position:static!important;transform:none!important;opacity:1!important;border:0!important;box-shadow:none!important}',
    SS + '.kzn-x::before,' + SS + '.kztn-x::before,' + SS + '.kz-p4-x::before,' + SS + '.kzmx-x::before,' + SS + '.kznrp-x::before{width:18px!important;height:18px!important;-webkit-mask-image:url(\'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22black%22 stroke-width=%222.4%22 stroke-linecap=%22round%22 %3E%3Cpath d=%22M6 6l12 12M18 6L6 18%22/%3E%3C/svg%3E\')!important;mask-image:url(\'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22black%22 stroke-width=%222.4%22 stroke-linecap=%22round%22 %3E%3Cpath d=%22M6 6l12 12M18 6L6 18%22/%3E%3C/svg%3E\')!important}',
    SS + '.kzn-x::after,' + SS + '.kztn-x::after,' + SS + '.kz-p3-x::after,' + SS + '.kz-p4-x::after,' + SS + '.kz66-x::after,' + SS + '.kzmx-x::after,' + SS + '.kzo-x::after,' + SS + '.kznrp-x::after,' + SS + '.kzdy-x::after,' + SS + '.kz-nmt-x::after{content:none!important;display:none!important}',
    SS + '.kzn-x:not([hidden]),' + SS + '.kztn-x:not([hidden]),' + SS + '.kz-p3-x:not([hidden]),' + SS + '.kz-p4-x:not([hidden]),' + SS + '.kz66-x:not([hidden]),' + SS + '.kzmx-x:not([hidden]),' + SS + '.kzo-x:not([hidden]),' + SS + '.kznrp-x:not([hidden]),' + SS + '.kzdy-x:not([hidden]),' + SS + '.kz-nmt-x:not([hidden]){display:inline-flex!important;align-items:center!important;justify-content:center!important}',
    // Dec 11 · the founder: the quote / question / quick note sheet in the new look: glass rows, white line icons on a dark circle
    SS + '.kzda-sh .kzda-in > button{' + G + ';border-radius:20px!important}',
    SS + '.kzda-sh .kzda-in > button::before{content:""!important;width:36px!important;height:36px!important;border-radius:50%!important;background:rgba(255,255,255,.07) center/20px 20px no-repeat!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)!important;color:transparent!important;font-size:0!important}',
    SS + '.kzda-sh .kzda-in > button[data-da="q"]::before{background-image:url(\'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22white%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M10%207H6.5A1.5%201.5%200%200%200%205%208.5V12h4v5H5%22%2F%3E%3Cpath%20d%3D%22M19%207h-3.5A1.5%201.5%200%200%200%2014%208.5V12h4v5h-4%22%2F%3E%3C%2Fsvg%3E\')!important}',
    SS + '.kzda-sh .kzda-in > button[data-da="a"]::before{background-image:url(\'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22white%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M9.2%209a2.9%202.9%200%201%201%204.2%202.6c-.9.5-1.4%201.1-1.4%202.1v.6%22%2F%3E%3Cpath%20d%3D%22M12%2017.6h.01%22%2F%3E%3C%2Fsvg%3E\')!important}',
    SS + '.kzda-sh .kzda-in > button[data-da="n"]::before{background-image:url(\'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22white%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Crect%20x%3D%229%22%20y%3D%223%22%20width%3D%226%22%20height%3D%2211%22%20rx%3D%223%22%2F%3E%3Cpath%20d%3D%22M5.5%2011a6.5%206.5%200%200%200%2013%200%22%2F%3E%3Cpath%20d%3D%22M12%2017.5V21%22%2F%3E%3C%2Fsvg%3E\')!important}',
    SS + '.kzda-sh .kzda-in > button b{color:#fff!important}',
    // Dec 11 · the founder: the down arrow floats (no glass card, it touched the Quote row) and the quote icon is a real pair of quote marks
    SS + '.kzda-sh .kzda-x{background:none!important;background-image:none!important;box-shadow:none!important;border:0!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;top:4px!important;right:14px!important}',
    SS + '.kzda-sh .kzda-x svg{width:20px!important;height:20px!important;stroke:rgba(235,235,245,.75)!important}',
    SS + '.kzda-sh .kzda-in > button:first-of-type{margin-top:6px!important}',   // Dec 12: was 22 px, an empty gap once Quick note left this sheet
    SS + '.kzda-sh .kzda-in > button[data-da="q"]::before{background-image:url(\'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22white%22%3E%3Cpath%20d%3D%22M10.2%206.5H6.6A2.6%202.6%200%200%200%204%209.1v3.6a2.1%202.1%200%200%200%202.1%202.1h2.1c-.25%201.45-1.05%202.5-2.75%203.1l.65%201.6c3.1-.9%204.1-3.4%204.1-6.4V6.5Zm9.8%200h-3.6a2.6%202.6%200%200%200-2.6%202.6v3.6a2.1%202.1%200%200%200%202.1%202.1H18c-.25%201.45-1.05%202.5-2.75%203.1l.65%201.6c3.1-.9%204.1-3.4%204.1-6.4V6.5Z%22%2F%3E%3C%2Fsvg%3E\')!important;background-size:18px 18px!important}',
    // Dec 11 · the founder: "Still Thursday until 3 AM" floats on the black (no grey card); Start Friday is a solid orange pill
    SS + '.kzt-late{background:none!important;background-image:none!important;border:0!important;box-shadow:none!important;padding:2px 4px!important;margin:4px 0 6px!important;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important}',
    SS + '.kzt-late > span{color:#8E8E93!important;font-size:15px!important}',
    SS + '.kzt-late .kzt-next{background:#EBC055!important;background-image:none!important;color:#000!important;-webkit-text-fill-color:#000!important;border:0!important;border-radius:999px!important;padding:0 16px!important;height:36px!important;min-height:36px!important;line-height:36px!important;display:inline-flex!important;align-items:center!important;font-weight:700!important;font-size:15px!important;box-shadow:0 4px 14px rgba(235,192,85,.3)!important;flex:none!important}',
    // Dec 11 · the founder picked "Color on the work": the orange goes on the habits and to-dos (what you need to do) and the extras
    // go quiet. The 66 squares keep their full orange to green colour so the challenge still gets some love.
    SS + '.kzt-late .kzt-next{background:none!important;color:#AEAEB2!important;-webkit-text-fill-color:#AEAEB2!important;box-shadow:inset 0 0 0 1px #3A3A3C!important}',
    // Dec 12 · the founder: "there's a lot of orange". Open circles are white now; a checked one still fills orange.
    SS + '.kzt-row .kzt-ck[aria-pressed="false"]{background:transparent!important;background-image:none!important;box-shadow:inset 0 0 0 2px rgba(255,255,255,.85)!important;border:0!important}',
    SS + '.kzt-row .kzt-ck[aria-pressed="false"] svg{opacity:0!important}',
    SS + '.kz-todo .kz-tcheck[aria-pressed="false"]{background:transparent!important;background-image:none!important;box-shadow:inset 0 0 0 2px rgba(255,255,255,.85)!important;border-color:transparent!important}',
    SS + '.kz-todo .kz-tcheck[aria-pressed="false"] svg{opacity:0!important}',
    SS + 'section.kze{margin-top:16px!important}',
    // Dec 15 · the founder: your account photo and name are back on Me (they were only on your Friends profile)
    SS + '.kztm.done .kztm-t,' + SS + '[class*=kztm].done .kztm-t{color:#fff!important;-webkit-text-fill-color:#fff!important;background:none!important}',   // Dec 11 · the founder: the timer's Done is white   // Dec 11 · the founder: no photo or name on Me (they're on your Friends profile)   // Dec 11 · the founder: more room under the + button
    SS + 'section.kze{background:#141416!important;background-image:none!important;border:1px solid rgba(255,255,255,.06)!important;box-shadow:none!important}',
    SS + 'section.kze::before,' + SS + 'section.kze::after{display:none!important}',
    SS + 'section.kze .kze-k{color:#8E8E93!important;-webkit-text-fill-color:#8E8E93!important}',
    SS + 'section.kze .kze-go{background:rgba(255,255,255,.08)!important;background-image:none!important;color:#EBC055!important;-webkit-text-fill-color:#EBC055!important;box-shadow:none!important}',   // the founder: the words and the check stay orange
    SS + 'section.kze .kze-go svg{stroke:#EBC055!important;color:#EBC055!important}',
    SS + '.kztn-card:not(.done){background:#141416!important;background-image:none!important;border-color:rgba(255,255,255,.06)!important;box-shadow:none!important}',
    SS + '.kztn-card:not(.done) .kztn-ck{border-color:#636366!important}',
    SS + '.kztn-card:not(.done) .kztn-t em{color:#8E8E93!important;-webkit-text-fill-color:#8E8E93!important}',
    // Dec 11 · the founder: no pencil on New note
    SS + '.kznt-new svg{display:none!important}',
    SS + '.kzn-x,' + SS + '.kztn-x,' + SS + '.kz-p3-x,' + SS + '.kz-p4-x,' + SS + '.kz66-x,' + SS + '.kzmx-x,' + SS + '.kzo-x,' + SS + '.kznrp-x,' + SS + '.kzdy-x,' + SS + '.kz-nmt-x{font-size:0!important;color:#fff!important;-webkit-text-fill-color:transparent!important;width:36px!important;height:36px!important;' + G + '}',
    SS + '.kzo-sheet .kzo-parts button.on,' + SS + '.kzo-sheet .kzo-parts button.kzet-on,' + SS + '.kzo-sheet .kzrp-seg button.on,' + SS + '.kzo-sheet .kzrp-seg button[aria-checked="true"],' + SS + '.kzo-sheet .kzrp-seg button.kzrp-on,' + SS + '.kzo-sheet .kzer-seg button[aria-pressed="true"],' + SS + '.kzo-sheet .kzet-chips button.on,' + SS + '.kzo-sheet button[aria-pressed="true"],' + SS + '.kzo-sheet button[aria-checked="true"]{background:#fff!important;background-image:none!important;color:#000!important;-webkit-text-fill-color:#000!important;border:0!important;box-shadow:none!important}',   // Dec 11: picked = white
    // Dec 11 · the founder: Edit task climbed to the very top of the screen. It's a sheet again: a gap at the top, tighter rows, scrolls inside if needed
    SS + '.kzo-sheet .kzo-card{max-height:calc(100% - env(safe-area-inset-top,0px) - 56px)!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch;padding-top:14px!important}',
    SS + '.kzo-sheet .kzo-f{margin-top:10px!important}',
    SS + '.kzo-sheet input.kzo-name{height:50px!important;padding:12px 16px!important}',
    SS + '.kzo-sheet .kzo-h b{font-size:24px!important}',
    // tools and side doors: glass pills
    S + '.kzx-test,' + S + '.kznt-new,' + S + '.kz-bst-foot > button,' + S + '.kz-btn.ghost:not(:last-child){' + G + ';' + P + ';-webkit-text-fill-color:#fff!important}',
    // Dec 12 · the founder: "Delete everything", "Archive instead" and "Delete for good" look like "Export my data first" (glass pills); delete words stay red
    S + '.kz-btn.danger,' + S + '.kzgp-sh button:not(.plain){' + G + ';' + P + ';height:54px!important}',
    S + '.kz-btn.danger,' + S + '.kzgp-sh button.red{color:#FF453A!important;-webkit-text-fill-color:#FF453A!important}',
    S + '.kznt-new svg,' + S + '.kznt-new svg *{stroke:#EBC055!important;color:#EBC055!important}',
    S + '.kzntc-mic,' + S + '.kzntc-area,' + S + '.kzntc-rem,' + S + '.kzfn-mic,' + S + '.kzfn-bar > button[data-f="area"]{' + G + ';border-radius:999px!important;color:#fff!important}',
    // Tonight faces sit on glass; the picked face gets a white ring
    S + '.kztn-faces > button{' + G + '}',
    S + '.kztn-faces > button[aria-checked="true"]{border-color:#fff!important;box-shadow:0 0 0 2px #fff,0 2px 8px rgba(0,0,0,.45)!important}',
    // white = what is picked: chart range, Plan's day strip, the 66 picker row
    S + '.kzmc-seg button.on{background:#fff!important;color:#000!important;-webkit-text-fill-color:#000!important}',
    S + '.kz-week7>button.sel,' + S + '.kz-week7>button[aria-selected="true"]{background:#1C1C1E!important;box-shadow:inset 0 0 0 1.5px #fff!important;color:#fff!important;-webkit-text-fill-color:#fff!important}',
    'html body' + Q + Q + ' .kz-week7>button.sel *,html body' + Q + Q + ' .kz-week7>button[aria-selected="true"] *{color:#fff!important;-webkit-text-fill-color:#fff!important}',
    // Me: Open Journal is a way in, not the screen's one job, so glass
    S + '.kzfd .kzfd-go{' + G + ';' + P + ';-webkit-text-fill-color:#fff!important}',
    S + '.kz66-g.sel{border-color:rgba(255,255,255,.9)!important;background:#1C1C1E!important}',
    S + '.kz66-g.sel .v2-r{border-color:#fff!important}'
  ].join('\n');
  var st = D.createElement('style'); st.id = 'kzglass-css'; st.textContent = css; (D.head || D.documentElement).appendChild(st);
  var DOWN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  function swap() {
    [].forEach.call(D.querySelectorAll('.kz-sheet49 .kz-iconbtn[data-gx="close"], .kz-sheet49 .kz-iconbtn[aria-label="Close"], .kzda-sh .kzda-x'), function (b) {
      if (b.__kzgl || b.querySelector('svg[data-kzgl]')) { b.__kzgl = 1; return; } b.__kzgl = 1; b.innerHTML = DOWN.replace('<svg ', '<svg data-kzgl="1" '); if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', 'Close');
    });
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(function () { q = 0; swap(); }); }
  function start() { swap(); new MutationObserver(soon).observe(D.body, { childList: true, subtree: true }); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzdailyauto-1211 (shared: Today, Plan, Me) ==== */
;try {
/* Dec 3 · the founder: "the quote in the morning and the question at 6 p.m." The quote card opens by itself the first time you open
   Today each day (a new day starts at 3 AM, same as the list); today's question opens by itself the first time you're on
   Today after 6 PM, unless you've already answered it. Each once a day, never on top of another pop-up. A speech-bubble
   button in Today's header reopens either one any time. */
(function () {
  // Dec 11 · the founder: the daily pop-ups show on whichever tab you're on (Today, Plan or Me), never on a tab behind it.
  // The page in front is the last one you touched or the app switched to (localStorage 'kz_front'). On Feed they wait and
  // show as soon as you're on another tab. While one is open the tab bar steps aside, so you tap Done first.
  var NAME = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
  if (!/^(index|plan|me)$/.test(NAME)) return;
  var tries = 0;
  function init() {
  var K = window.KZ; if (!K) { if (tries++ < 20) setTimeout(init, 250); return; } if (window.__kzdauto) return; window.__kzdauto = 1;
  var front = function () { var v = ''; try { v = localStorage.getItem('kz_front') || ''; } catch (e) {} var p = v.split('|'), at = +p[1] || 0;
    if (!p[0] || Date.now() - at > 6 * 3600e3) return NAME === 'index'; return p[0] === NAME; };
  var lastMark = 0, mark = function () { var now = Date.now(); if (now - lastMark < 1500) return; lastMark = now; var was = front(); try { localStorage.setItem('kz_front', NAME + '|' + now); } catch (e) {} if (!was) later(900); };
  document.addEventListener('touchstart', mark, { passive: true, capture: true });
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var tk = function () { return K.key(K.today()); };
  var answered = function () { return !!(((K.get('journal', {}) || {})[tk()] || '').trim()); };
  var busy = function () {
    if (document.hidden || document.documentElement.classList.contains('kz-setup')) return true;
    // Dec 9 · the founder: the daily quote popped up mid-tour. Auto pop-ups wait until the tour is finished.
    if (document.querySelector('.kztour') || (K.get('welcomed', 0) && K.get('tourdone', null) == null)) return true;
    return [].some.call(document.querySelectorAll('[role="dialog"], [aria-modal="true"], .kz-p3, .kz-qcard, .kz-qmodal, .kzda-sh'), function (e) {
      if (e.hidden) return false; var s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && e.getBoundingClientRect().height > 0;
    });
  };
  var quiet = function () { try { return sessionStorage.getItem('kz_quiet') === '1'; } catch (e) { return false; } };
  function check(tick) {
    return;   // Dec 18 · the founder: nothing pops up on open. The bio lives on Me, the quote in Journal > Quotes and the header button, the question in Journal > Reflections and Tonight.
    if (quiet() || !K.get('welcomed', 0) || !front() || busy()) return;
    var d = tk();
    // Dec 7 · the founder: your bio comes up first, once a day, the first time you open Kaizen after 8 AM (only on open, never mid-use)
    if (tick !== 1 && K.get('autoBio', true) !== false && new Date().getHours() >= 8 && K.get('bioseen', '') !== d && String(K.get('bio', '') || '').trim() && window.KZopenBioCard) { K.set('bioseen', d); try { window.KZopenBioCard(function () { later(700); }); } catch (e) {} return; }
    if (K.get('autoQuote', true) !== false && K.get('quoteseen', '') !== d && K.openQuoteCard) { qWatch(d); try { K.openQuoteCard(); var ac = document.querySelector('.kz-qcard'); if (ac) ac.__kzauto = 1; K.track && K.track('kz_quote_daily_open'); } catch (e) {} return; }
    if (K.get('autoQuestion', true) !== false && new Date().getHours() >= 18 && K.get('qseen', '') !== d && !answered() && K.openQuestion) { K.set('qseen', d); try { K.openQuestion(); K.track && K.track('kz_question_daily_open'); } catch (e) {} }
  }
  var t0 = 0; function later(ms) { clearTimeout(t0); t0 = setTimeout(check, ms || 1200); }
  // Dec 13 · the founder: the daily quote vanished when he switched tabs (it was marked seen the moment it opened, on Today only).
  // Now it only counts as seen once you close it. Until then it opens on whichever tab you're on, and once it's seen
  // anywhere, a copy still open on another tab goes away.
  function qWatch(d) {
    var seen = false, n = 0, iv = setInterval(function () {
      var open = document.querySelector('.kz-qcard');
      if (open) { seen = true; return; }
      if (seen) { clearInterval(iv); K.set('quoteseen', d); return; }   // it was open and now it's closed: seen
      if (++n > 20) clearInterval(iv);                                   // it never opened: try again later
    }, 400);
  }
  function qStale() { if (K.get('quoteseen', '') !== tk()) return; var c = document.querySelector('.kz-qcard'); if (c && c.__kzauto && !c.__kzgone) {   // Dec 13 · the founder: only the auto-opened copy goes away; a quote you opened yourself stays until Done or Save
      c.__kzgone = 1; c.classList.add('out'); setTimeout(function () { c.remove(); try { document.body.classList.remove('kz-noscroll'); post({ type: 'pageScroll', on: true }); } catch (e) {} }, 320); } }
  document.addEventListener('touchstart', qStale, { passive: true, capture: true });
  window.addEventListener('storage', function (e) { if (e.key && /quoteseen/.test(e.key)) qStale(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { qStale(); later(900); } });
  // ---- header button (Today didn't have one) ----
  var BUB = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/></svg>';
  function sheet() {
    if (document.querySelector('.kzda-sh')) return;
    var q = window.KZQ && window.KZQ.today, s = document.createElement('div'); s.className = 'kzda-sh'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.setAttribute('aria-label', 'Quote and question');
    var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    s.innerHTML = '<div class="kzda-in"><i class="kzda-g"></i><button type="button" data-da="q"><b>Quote of the day</b><span>' + esc(q && K.get('qflip', '') === tk() ? '“' + q.q + '”' : 'Tap to turn over today’s card') + '</span></button>' +
      '<button type="button" data-da="a"><b>Today’s question' + (answered() ? ' ✓' : '') + '</b><span>' + esc(q && q.n || 'A question about your day') + '</span></button></div>';
    document.body.appendChild(s); post({ type: 'pageScroll', on: false }); requestAnimationFrame(function () { s.classList.add('on'); });
    var close = function (then) { s.classList.remove('on'); post({ type: 'pageScroll', on: true }); setTimeout(function () { s.remove(); if (then) then(); }, 240); };
    s.addEventListener('click', function (e) {
      var b = e.target.closest('[data-da]'); if (!b && e.target !== s) return;
      var w = b && b.getAttribute('data-da');
      close(w === 'q' ? function () { K.openQuoteCard && K.openQuoteCard(); } : w === 'a' ? function () { K.openQuestion && K.openQuestion(); } : null);
    });
  }
  function place() {
    if (NAME !== 'index') return;   // the speech-bubble button lives on Today only
    var hr = document.querySelector('#kz-header .kz-hright'); if (!hr || hr.querySelector('.kzda-b')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'kzda-b'; b.setAttribute('aria-label', 'Quote of the day and today’s question'); b.innerHTML = BUB;
    b.addEventListener('click', sheet); hr.insertBefore(b, hr.firstChild);
  }
  var css = document.createElement('style'), F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  css.textContent = '.kzda-b{width:40px;height:40px;border:0;background:none;color:#fff;display:inline-flex;align-items:center;justify-content:center;padding:0}.kzda-b svg{width:22px;height:22px}' +
    '.kzda-sh{position:fixed;inset:0;z-index:9990;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;opacity:0;transition:opacity .2s}.kzda-sh.on{opacity:1}' +
    '.kzda-in{width:100%;background:#1C1C1E;border-radius:22px 22px 0 0;padding:10px 16px calc(env(safe-area-inset-bottom,0px) + 14px);transform:translateY(100%);transition:transform .28s cubic-bezier(.2,.8,.2,1)}.kzda-sh.on .kzda-in{transform:none}' +
    '.kzda-g{display:block;width:36px;height:5px;border-radius:3px;background:#3A3A3C;margin:0 auto 12px}' +
    '.kzda-in button{display:block;width:100%;text-align:left;border:0;background:#2C2C2E;border-radius:14px;padding:14px 16px;margin:0 0 10px;color:#fff;font-family:' + F + '}' +
    '.kzda-in b{display:block;font:600 16px/1.3 ' + F + '}.kzda-in span{display:block;margin-top:4px;font:400 14px/1.35 ' + F + ';color:#8E8E93}';
  (document.head || document.documentElement).appendChild(css);
  function start() {
    place(); setTimeout(place, 800); later(1500);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) later(900); });
    window.addEventListener('pageshow', function () { later(900); });
    window.addEventListener('kzfront', function () { later(900); });   // the app just switched to this tab
    setInterval(function () { if (!document.hidden) check(1); }, 60000);   // 6 PM can arrive while Today is open
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init, 0);
})();
} catch (kzdaErr) { setTimeout(function () { throw kzdaErr; }, 0); }

/* ==== kznotice-1211 ==== */ ;try{(function(){
  // Dec 11 · the founder: a glass pop-up that explains a rule when you tap something you can't do yet:
  //  - a Quit before 9 PM ("Quits check in at 9 PM"), on its row and on the 66 card when your challenge is a Quit
  //  - a strict Quit when you try to edit it
  if (window.KZnotice) return;
  var css = '.kzpop{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.45);opacity:0;transition:opacity .2s}.kzpop.on{opacity:1}' +
    '.kzpop-c{width:100%;max-width:340px;border-radius:26px;padding:22px 22px 16px;text-align:center;color:#fff;font-family:var(--kz-sans,-apple-system,system-ui,sans-serif);background:linear-gradient(180deg,rgba(58,58,62,.82),rgba(30,30,33,.88));-webkit-backdrop-filter:blur(28px) saturate(1.6);backdrop-filter:blur(28px) saturate(1.6);border:1px solid rgba(255,255,255,.16);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 24px 60px rgba(0,0,0,.55);transform:scale(.92);transition:transform .32s cubic-bezier(.2,1.4,.4,1)}' +
    '.kzpop.on .kzpop-c{transform:none}.kzpop-i{width:46px;height:46px;margin:0 auto 12px;border-radius:50%;display:grid;place-items:center;background:rgba(235,192,85,.16);color:#EBC055}.kzpop-i svg{width:24px;height:24px}' +
    '.kzpop-c h3{margin:0 0 6px;font-size:19px;font-weight:700}.kzpop-c p{margin:0 0 16px;font-size:15px;line-height:1.4;color:rgba(235,235,245,.72)}' +
    '.kzpop-c button{width:100%;height:48px;border:0;border-radius:15px;background:#fff;color:#000;font:600 17px inherit}';
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var IC = { time: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
             lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>' };
  function post(m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} }
  window.KZnotice = function (title, body, icon) {
    if (document.querySelector('.kzpop')) return;
    var o = document.createElement('div'); o.className = 'kzpop'; o.setAttribute('role', 'alertdialog'); o.setAttribute('aria-modal', 'true');
    o.innerHTML = '<div class="kzpop-c"><div class="kzpop-i">' + (IC[icon] || IC.time) + '</div><h3></h3><p></p><button type="button">Got it</button></div>';
    o.querySelector('h3').textContent = title; o.querySelector('p').textContent = body;
    document.body.appendChild(o); post({ type: 'tapFeel' }); post({ type: 'pageScroll', on: false });
    requestAnimationFrame(function () { o.classList.add('on'); });
    var done = function () { o.classList.remove('on'); post({ type: 'pageScroll', on: true }); setTimeout(function () { o.remove(); }, 220); };
    o.addEventListener('click', function (e) { if (e.target === o || e.target.closest('button')) done(); });
  };
  var QUIT9 = ['Quits check in at 9 PM', 'Check in once the day is done, from 9 PM. That’s when you know it was a clean day.'];
  document.addEventListener('click', function (e) {
    var K = window.KZ, t = e.target; if (!t || !t.closest) return;
    // a Quit's "9 PM" badge
    if (t.closest('span.kzt-lock')) {   // the Quit row's 9 PM badge (the planner's Lock button shares the class, so span only)
      e.preventDefault(); e.stopPropagation(); return window.KZnotice(QUIT9[0], QUIT9[1], 'time'); }
    // the 66 card's check button when the challenge is a Quit and it's before 9 PM
    var b = t.closest('.kze [data-kze="check"], .kze-mck');
    if (b && K && K.k66 && new Date().getHours() < 21) {
      try { var s = K.k66.state(), r = s && s.run, g = r && (K.goals ? K.goals() : []).filter(function (x) { return x.id === r.goal; })[0];
        if (g && (K.isQuit ? K.isQuit(g) : g.quit) && !r.todayDone) { e.preventDefault(); e.stopImmediatePropagation(); return window.KZnotice('Your Focus Habit is a Quit', 'Quits check in from 9 PM, once you know the day was clean. Come back tonight to check off today.', 'time'); } } catch (er) {}
    }
    // a strict Quit can't be edited
    if (t.closest('.kzg-lock')) { e.preventDefault(); e.stopPropagation(); return window.KZnotice('Strict quits can’t be edited', 'That’s what keeps them honest. You picked strict mode when you made it. You can still delete it.', 'lock'); }
  }, true);
})();}catch(kzpopErr){setTimeout(function(){throw kzpopErr},0)}
/* ==== kzmeat-1211 ==== */ ;try{(function(){
  // Dec 11 · the founder: on Me, the title is your @ (the name friends add you by) once you've made a Friends account. Otherwise "Me".
  if (window.__kzmeat) return; window.__kzmeat = 1;
  function onMe() { return /\/(pages\/)?me(\.html)?$/.test(location.pathname); }
  function handle() { try { var p = JSON.parse(localStorage.getItem('kzfr.profile') || 'null'); return p && p.username ? '@' + String(p.username).replace(/[^a-z0-9._]/gi, '') : ''; } catch (e) { return ''; } }
  function apply() {
    if (!onMe()) return;
    var h = document.querySelector('h1.kz-sr'), t = handle() || 'Me';
    [].forEach.call(document.querySelectorAll('.kzp-title b, #kz-header .kz-htitle b'), function (b) { if (b.textContent !== t) b.textContent = t; });
    if (h && h.textContent !== t) h.textContent = t;
  }
  function boot() { apply(); setTimeout(apply, 400); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  addEventListener('storage', apply); addEventListener('pageshow', apply); addEventListener('focus', apply);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) apply(); });
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzsameadd-1211 ==== */ ;try{(function(){
  // Dec 11 · the founder: "the plus on Plan should be the same as Today's." Plan (and every page but Today) adds through the older shared
  // goal sheet, which shows extras Today's add sheet doesn't: Make it stick (Daily habit for it, After I…, Bad-day version, Keep a log),
  // Which days, and to-do idea chips. When adding (not editing), hide those and use Today's wording, so both sheets look and act the same.
  if (window.__kzsameadd) return; window.__kzsameadd = 1;
  var QQ = ':not(' + Array(702).join('#Q') + ')';   // same priority as kzround7's rules, so this wins on the extra attribute
  var A = 'html body' + QQ + ' .kz-goalsheet:has([data-gx="keep"][hidden])';
  var css = [A+' [data-gx="more"]', A+' [data-gx="moreBox"]', A+' .kz-moregrp', A+' .kzwd', A+' .kzr7-mk', A+' .kzta-box .kzav-box'].join(',') + '{display:none!important}' +
    // a daily habit keeps Keep a log, like Today's sheet
    A+'.kzk-daily [data-gx="moreBox"]{display:block!important}' + A+'.kzk-daily [data-gx="moreBox"] > label:not(.kz-switchrow){display:none!important}';
  var st = document.createElement('style'); st.id = 'kzsameadd-1211'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var PH = { long: ['', 'e.g. Run a half marathon'], daily: ['Every day, I will…', 'e.g. Drink 3 bottles of water'], todo: ['', 'e.g. Email my professor'], quit: ['', 'e.g. Vaping'] };
  function fix() {
    var sh = document.querySelector('.kz-goalsheet:not([hidden])'); if (!sh) return;
    var keep = sh.querySelector('[data-gx="keep"]'); if (keep && !keep.hidden) return;   // editing: leave it alone
    var on = sh.querySelector('.kz-kindseg [data-kind][aria-checked="true"]'), k = sh.classList.contains('kzta-on') ? 'todo' : (on ? on.getAttribute('data-kind') : 'long'), ph = PH[k]; if (!ph) return;
    var inp = k === 'todo' ? sh.querySelector('.kzta-in') : sh.querySelector('[data-gx="gname"]'); if (inp && inp.placeholder !== ph[1]) inp.placeholder = ph[1];
    if (ph[0]) { var l = sh.querySelector('[data-gx="gname-l"]'); if (l && l.textContent !== ph[0]) l.textContent = ph[0]; }
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.kz-hadd, .kz-goalsheet .kz-kindseg [data-kind], [data-kz-add]')) return;
    setTimeout(fix, 0); setTimeout(fix, 90); setTimeout(fix, 300);
  }, true);
  ['pointerdown', 'focusin'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (e.target.closest && e.target.closest('.kz-goalsheet')) { setTimeout(fix, 0); setTimeout(fix, 120); } }, true); });
})();}catch(kzsaErr){setTimeout(function(){throw kzsaErr},0)}

/* ==== kzhdrsame-1212 ==== */ ;try{(function(){
  // Dec 12 · the founder: the Kaizen mark sits in the same spot on Today, Plan and Me, so the top bar doesn't jump between tabs.
  // Plan's and Me's mark had 4px of extra margin (it sat 4px left of Today's), and on Me the timer sat between the mark and
  // the gear (the mark was 94px left of Today's). Now: no extra margin, and on Me the timer goes left of the mark.
  if (window.__kzhdrsame) return; window.__kzhdrsame = 1;
  var QQ = ':not(' + Array(702).join('#Q') + ')';
  var css = 'html body' + QQ + ' #kz-header .kz-hright > .kzf-q, html body' + QQ + ' #kz-header .kz-hright > .kzdy-q{margin-left:0!important;margin-right:0!important}' +
    'html body' + QQ + ' #kz-header .kz-hright > .kztm-hb{order:-1!important}';
  var st = document.createElement('style'); st.id = 'kzhdrsame-1212'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();}catch(e){}
/* ==== kzfont-1212 ==== */ ;try{(function(){
  /* Dec 12 · the founder picked "Warm": Manrope for page titles, section headings and big numbers. Everything you read
     (rows, notes, buttons) stays in the iPhone's own font. */
  if (window.__kzfont) return; window.__kzfont = 1;
  var Q = ':not(' + Array(702).join('#Q') + ')', S = 'html body' + Q + ' ';
  var sel = ['h1', 'h2', 'h3', '.kz-htitle b', '.kz-label', '.kz-sheet-title', '.kze-num b', '.kze-mn', '.kzmg3-r', '.kz-g1stats b',
    '.fd-cl-d b', '.fd-ghost .d b', '.fd-cmpv .cc b', '.kztm-over .kztm-t', '.kzbd-gh h3', '.kzbp-n', '.kzbp-up b', '.kzmc-hd b', '.kzmc-sum b', '.kzg-dayrow b'];
  var st = document.createElement('style'); st.id = 'kzfont-1212';
  st.textContent = "@font-face{font-family:'Manrope';src:url('/fonts/manrope-var.woff2') format('woff2');font-weight:200 800;font-display:swap}" +
    ':root{--kz-display:Manrope,-apple-system,system-ui,sans-serif}' +
    sel.map(function (s) { return S + s; }).join(',') + '{font-family:var(--kz-display)!important;letter-spacing:-.015em}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzlook-1212c ==== */ ;try{(function(){
  if (window.__kzlook12c) return; window.__kzlook12c = 1;
  var Q = ':not(' + Array(702).join('#Q') + ')', S = 'html body' + Q + ' ';
  var GL = 'background:linear-gradient(160deg,rgba(235,211,152,.92) 0%,rgba(235,192,85,.82) 48%,rgba(213,171,64,.7) 100%)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.5),inset 0 -1px 1px rgba(0,0,0,.28),0 0 10px rgba(235,192,85,.28)!important';
  var st = document.createElement('style'); st.id = 'kzlook-1212c';
  st.textContent =
    /* Dec 12 · the founder: the 66 squares are glass, no white outline */
    S + '.kze .kze-c.on{' + GL + '}' +
    S + '.kze .kze-c.cp.on{' + GL + '}' +
    S + '.kze .kze-c.nx{box-shadow:inset 0 0 0 1.5px rgba(235,192,85,.55)!important;background:rgba(235,192,85,.08)!important}' +
    /* Dec 12 · the founder: Achievements' sky fades into the black at the top instead of a hard edge */
    S + '.kzcl::after{content:"";position:absolute;left:0;right:0;top:0;height:110px;background:linear-gradient(180deg,#000 0%,rgba(0,0,0,.85) 30%,rgba(0,0,0,0) 100%);pointer-events:none;z-index:1}' +
    S + '.kzcl > .kzcl-hd{position:relative;z-index:2}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzsq-1212 ==== */ ;try{(function(){
  /* Dec 12 · the founder picked the glass square check-off (B) and the Ember 66 squares (C).
     Check-offs: every check circle (Today rows, Next up, the 66 card, Plan, goal milestones) is a rounded glass square.
     Tapping one squishes it and it turns to orange glass as the check pops in.
     66 squares: done days are orange and glow; the newest glow brightest and older ones cool a little, so the streak
     looks like it's building. Today's square softly pulses until you check in. */
  if (window.__kzsq) return; window.__kzsq = 1;
  var Q = ':not(' + Array(760).join('#Q') + ')', S = 'html body' + Q + ' ';
  var ALL = ['#kzt2 .kzt-ck', '.kz-tcheck', '.kz-pcheck', '.kznx .kznx-ck', '.kze .kze-ock', '.kze-mini .kze-mck', '.kzbp-up > i', '.kztn-ck', '.kzq-chk'];
  var OFF = ['#kzt2 .kzt-ck[aria-pressed="false"]', '.kz-tcheck[aria-pressed="false"]:not(.on)', '.kz-pcheck:not(.on):not([aria-pressed="true"])', '.kznx .kznx-ck:not(.on)', '.kze .kze-ock:not(.on)', '.kzbp-up > i', '.kztn-card:not(.done) .kztn-ck', '.kzq-chk[aria-pressed="false"]'];
  var K66ON = ['#kzt2 .kzt-row[data-k^="k66:"] .kzt-ck[aria-pressed="true"]', '#kzt2 .kzt-sec[data-sec="k66"] .kzt-ck[aria-pressed="true"]', '.kznx.k66 .kznx-ck.on', '.kze .kze-ock.on', '.kze-mini .kze-mck'];
  var ON = ['#kzt2 .kzt-ck[aria-pressed="true"]', '#kzt2 .kzt-ck.kzgb-pop', '.kz-tcheck[aria-pressed="true"]', '.kz-tcheck.on', '.kz-pcheck.on', '.kz-pcheck[aria-pressed="true"]', '.kznx .kznx-ck.on', '.kze .kze-ock.on', '.kze-mini .kze-mck', '.kzbp-up:active > i', '.kztn-card.done .kztn-ck', '.kzq-chk[aria-pressed="true"]'];
  function L(a, tail) { return a.map(function (s) { return S + s + (tail || ''); }).join(','); }
  var st = document.createElement('style'); st.id = 'kzsq-1212';
  st.textContent =
    L(ALL) + '{border-radius:30%!important;border:0!important;transition:background .25s,box-shadow .25s!important}' +
    L(OFF) + '{background:linear-gradient(160deg,rgba(255,255,255,.15),rgba(255,255,255,.03))!important;background-image:linear-gradient(160deg,rgba(255,255,255,.15),rgba(255,255,255,.03))!important;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.34),inset 0 1px 0 rgba(255,255,255,.22)!important}' +
    L(OFF, ' svg') + '{opacity:0!important;transform:scale(0)}' +
    /* Dec 13 · the founder: every check-off turns green glass; only the 66 Day Challenge stays orange */
    L(ON) + '{background:linear-gradient(160deg,rgba(150,238,172,.96),rgba(52,199,89,.92) 50%,rgba(30,150,66,.86))!important;background-image:linear-gradient(160deg,rgba(150,238,172,.96),rgba(52,199,89,.92) 50%,rgba(30,150,66,.86))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.55),inset 0 -1px 2px rgba(0,0,0,.25),0 0 12px rgba(52,199,89,.38)!important;color:#000!important}' +
    /* Dec 13 (later) · the founder: the 66 check-off is white with a dark check, like the rest */
    L(K66ON) + '{background:linear-gradient(160deg,#FFFFFF,#EDEDF2 55%,#D9D9E0)!important;background-image:linear-gradient(160deg,#FFFFFF,#EDEDF2 55%,#D9D9E0)!important;border-color:rgba(255,255,255,.95)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,1),inset 0 -2px 3px rgba(0,0,0,.14),0 0 14px rgba(255,255,255,.55),0 0 2px rgba(255,255,255,.9),0 2px 6px rgba(0,0,0,.35)!important}' +
    L(ON, ' svg') + '{opacity:1!important;transform:scale(1);transition:transform .3s .06s cubic-bezier(.3,1.8,.5,1)!important}' +
    L(ON, ' svg *') + '{stroke:#000!important}' +
    S + '.kzsq-pop{animation:kzsqSq .42s cubic-bezier(.3,1.4,.5,1)!important}' +
    '@keyframes kzsqSq{0%{transform:scale(1)}30%{transform:scale(.78,.86)}65%{transform:scale(1.1)}100%{transform:scale(1)}}' +
    /* Ember 66 squares */
    S + '.kze .kze-c.on,' + S + '.kze .kze-c.cp.on{background:linear-gradient(0deg,var(--kh,#FFB84A),var(--kc,#FF8A2E))!important;background-image:linear-gradient(0deg,var(--kh,#FFB84A),var(--kc,#FF8A2E))!important;box-shadow:0 0 calc(4px + var(--kzi,5) * 2.2px) rgba(var(--kr,255,150,56),.7)!important;opacity:1!important}' +
    S + '.kze .kze-c.nx{background:#232326!important;box-shadow:inset 0 0 0 1.5px rgba(235,192,85,.45)!important;animation:kzsqEmb 1.6s ease-in-out infinite!important}' +
    '@keyframes kzsqEmb{0%,100%{box-shadow:inset 0 0 0 1.5px rgba(235,192,85,.4)}50%{box-shadow:inset 0 0 0 1.5px #EBC055,0 0 10px rgba(235,192,85,.5)}}';
  (document.head || document.documentElement).appendChild(st);
  // the squish when you tap
  var SEL = ALL.join(',');
  window.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest(SEL); if (!b) return;
    b.classList.remove('kzsq-pop'); void b.offsetWidth; b.classList.add('kzsq-pop');
    setTimeout(function () { b.classList.remove('kzsq-pop'); }, 500);
  }, true);
  // Ember: how recent each done day is (5 = newest, 0 = five or more days back)
  function ember() {
    [].forEach.call(document.querySelectorAll('.kze'), function (card) {
      var cells = card.querySelectorAll('.kze-c'), last = -1, i;
      for (i = 0; i < cells.length; i++) if (cells[i].classList.contains('on')) last = i;
      for (i = 0; i < cells.length; i++) { var c = cells[i], v = c.classList.contains('on') ? String(Math.max(0, 5 - (last - i))) : ''; if (c.style.getPropertyValue('--kzi') !== v) { if (v) c.style.setProperty('--kzi', v); else c.style.removeProperty('--kzi'); } }
    });
  }
  var raf = 0; function soon() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; ember(); }); }
  function start() {
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.nodeType === 1 && t.closest && t.closest('.kze') && !(ms[i].type === 'attributes' && ms[i].attributeName === 'style')) { soon(); return; } } }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    ember();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzpl-1212 ==== */ ;try{(function(){
  /* Dec 12 · Plan to-dos fade when done like Today (no strike, no red X).
     Settings groups get the same glass card as Help. */
  if (window.__kzpl) return; window.__kzpl = 1;
  var Q = ':not(' + Array(760).join('#Q') + ')', S = 'html body' + Q + ' ';
  var st = document.createElement('style'); st.id = 'kzpl-1212';
  st.textContent =
    S + '.kz-todo.done .kz-tbody b,' + S + '.kz-todo.done .kz-tbody{text-decoration:none!important;background-image:none!important;background:none!important}' +
    S + '.kz-todo.done .kz-tbody b::after,' + S + '.kz-todo.done .kz-tbody b::before,' + S + '.kz-todo.done .kz-tbody::after{content:none!important;display:none!important;background:none!important}' +
    S + '.kz-todo.done .kz-tbody,' + S + '.kz-todo.done .kz-tbody small,' + S + '.kz-todo.done > :not(.kzq-chk):not(.kz-tbody){opacity:.45!important;transition:opacity .25s!important}' +
    S + '.kzst .kzst-g{background:#0E0E10 linear-gradient(rgba(255,255,255,.11),rgba(255,255,255,.043))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 -1px 0 rgba(0,0,0,.28)!important;border:0!important;border-radius:14px!important}' +
    S + '.kzst .kzst-g .kzst-r{background:transparent!important}';
  (document.head || document.documentElement).appendChild(st);
})()}catch(e){}

/* ==== kzjtab-1212 ==== */ ;try{(function(){
  /* Dec 12 · the founder: Journal's Notes / Reflections / Quotes are glass pills like "New note". The one you're on is white. */
  if (window.__kzjtab) return; window.__kzjtab = 1;
  var Q = ':not(' + Array(760).join('#Q') + ')', S = 'html body' + Q + ' ';
  var G = 'background:linear-gradient(180deg,#323235 0%,#232326 55%,#1D1D20 100%)!important;background-color:#232326!important;border:1px solid rgba(255,255,255,.13)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 -1px 0 rgba(0,0,0,.4),0 2px 8px rgba(0,0,0,.45)!important';
  var st = document.createElement('style'); st.id = 'kzjtab-1212';
  st.textContent =
    S + '.kz-jtabs.kz-seg{background:none!important;box-shadow:none!important;border:0!important;padding:0!important;gap:8px!important;display:flex!important}' +
    S + '.kz-jtabs.kz-seg::before,' + S + '.kz-jtabs.kz-seg::after{display:none!important}' +
    S + '.kz-jtabs .kz-chip{' + G + ';flex:1 1 0!important;border-radius:999px!important;min-height:44px!important;color:#8E8E93!important;-webkit-text-fill-color:#8E8E93!important;font-weight:600!important;transition:color .2s,box-shadow .2s!important}' +
    S + '.kz-jtabs .kz-chip[aria-selected="true"]{color:#fff!important;-webkit-text-fill-color:#fff!important;border-color:rgba(255,255,255,.85)!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.85),inset 0 1px 0 rgba(255,255,255,.2),0 2px 8px rgba(0,0,0,.45)!important}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){}

/* ==== kztbdark-1212 ==== */ ;try{(function(){
  /* Dec 12 · the founder: the Kaizen mark's sheet had an empty gap above Quote of the day (where Quick note used to be).
     Dec 12 · the founder: scrolling Today, the header words sat right on top of the cards under them. The shade behind the
     top bar is darker now, so whatever scrolls under it fades out of the way. */
  if (window.__kztbdark) return; window.__kztbdark = 1;
  var Q = ':not(' + Array(760).join('#Q') + ')', S = 'html body' + Q + ' ';
  var st = document.createElement('style'); st.id = 'kztbdark-1212';
  /* Dec 13: Today's + button sat 4 px lower for the first second, so the header was 8 px taller, then shrank (a small bump) */
  st.textContent = S + '.kz-h49 .kz-hadd{margin-top:0!important;margin-bottom:0!important}' + S + '.kztb b{background:linear-gradient(to bottom,rgba(0,0,0,.3) 0%,rgba(0,0,0,.18) calc(100% - 26px),rgba(0,0,0,.06) calc(100% - 10px),rgba(0,0,0,0) 100%)!important}'   /* Dec 22 · the founder: the bar is blurred, not black. The strong blur keeps words behind the title from being readable */;
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){}

/* ==== kzavrm-1213 ==== */ ;try{(function(){
  /* Dec 13: "Remove photo" on Me leaves a note so the photo also comes off your friend profile. Nothing else removes it there. */
  if (window.__kzavrm) return; window.__kzavrm = 1;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-av="rm"]'); if (!b) return;
    try { localStorage.setItem('kzfr.avrm', '1'); } catch (er) {}
  }, true);
})();}catch(e){}

/* ==== kzglass-1213 ==== */ ;try{(function(){
  // Dec 13 · the founder: glass on the Plan editor's part pills, Lock in my plan and Turn over today's quote; the row ×s float
  // (no circle behind); Edit task's Save never gets squeezed thin.
  var S = 'html body' + ':not(' + Array(701).join('#Q') + ')';
  var G = 'background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.04))!important;background-color:transparent!important;border:1px solid rgba(255,255,255,.12)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 6px 18px rgba(0,0,0,.28)!important;-webkit-backdrop-filter:blur(18px) saturate(160%)!important;backdrop-filter:blur(18px) saturate(160%)!important';
  var GG = 'background:linear-gradient(160deg,rgba(255,200,90,.26),rgba(235,192,85,.12) 55%,rgba(200,150,40,.1))!important;background-color:transparent!important;border:1px solid rgba(235,192,85,.5)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 8px 24px rgba(235,192,85,.12)!important;-webkit-backdrop-filter:blur(18px) saturate(160%)!important;backdrop-filter:blur(18px) saturate(160%)!important;color:#F2CF6E!important;-webkit-text-fill-color:#F2CF6E!important;text-shadow:none!important';
  var css = [
    S + ' .kz-pm-rows select[data-pr-p]{' + G + ';color:#E5E5EA!important;-webkit-text-fill-color:#E5E5EA!important;border-radius:14px!important}',
    S + ' .kz-pm-rows button[data-pr-del]{background:none!important;background-image:none!important;background-color:transparent!important;border:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',
    S + ' .kzt-lock{' + GG + '}',
    // Dec 13 · the founder: checked boxes are white with a dark check (were green), and in Done the box sits on the right like the rest
    S + ' .kze .kze-ock.on,' + S + ' #kzt2 .kzt-row.is-done .kzt-ck,' + S + ' #kzt2 .kzt-ck.on,' + S + ' .kztn-card.done .kztn-ck,' + S + ' .kzpn-ck.on,' + S + ' .kz-todo.done .kz-tcheck{background:linear-gradient(160deg,#FFFFFF,#EDEDF2 55%,#D9D9E0)!important;background-color:#fff!important;border-color:rgba(255,255,255,.95)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,1),inset 0 -2px 3px rgba(0,0,0,.14),0 0 14px rgba(255,255,255,.55),0 0 2px rgba(255,255,255,.9),0 2px 6px rgba(0,0,0,.35)!important}',
    S + ' #kzt2 .kzt-row.is-done .kzt-ck svg,' + S + ' #kzt2 .kzt-row.is-done .kzt-ck svg path,' + S + ' #kzt2 .kzt-ck.on svg path,' + S + ' .kz-todo.done .kz-tcheck svg,' + S + ' .kz-todo.done .kz-tcheck svg path,' + S + ' .kztn-card.done .kztn-ck svg path{stroke:#111!important;color:#111!important}',
    S + ' #kzt2 .kzt-done .kzt-row > .kzt-ck{order:9!important;margin-left:auto!important}',
    S + ' .kze .kze-ock.on svg,' + S + ' .kze .kze-ock.on svg path{stroke:#111!important;color:#111!important}',   // Dec 13 · the 66 check-off is white too
    // Dec 13 · the founder: full-page note Done is glass, not gold
    S + ' .kzfn-tb .go{' + G + ';color:#fff!important;-webkit-text-fill-color:#fff!important}',
    S + ' .kzfn:not(.has) .kzfn-tb .go{opacity:.5}',
    // Dec 13 · the founder: the tour's Next button is glass too
    S + ' .kztp-card .kztp-next,' + S + ' .kztour-card .kztour-next{' + G + ';color:#fff!important;-webkit-text-fill-color:#fff!important}',
    // Dec 13 · the founder: Edit note Save is glass too (dim until there's something to save)
    S + ' [data-nt="save"]{' + G + ';color:#fff!important;-webkit-text-fill-color:#fff!important}',
    S + ' [data-nt="save"]:disabled{opacity:.5!important}',
    // Dec 13 · the founder: Edit note mic must show clearly when it's listening. Red glass, pulsing ring, red icon.
    S + ' .kzntc-bar .kzntc-mic[aria-pressed="true"],' + S + ' .kzfn-mic.on{background:linear-gradient(180deg,rgba(255,69,58,.34),rgba(255,69,58,.18))!important;background-color:rgba(255,69,58,.22)!important;color:#FF6B61!important;box-shadow:inset 0 0 0 1.5px rgba(255,90,80,.95),0 0 18px rgba(255,69,58,.45)!important;animation:kzmicP 1.2s ease-in-out infinite!important}',
    S + ' .kzntc-bar .kzntc-mic[aria-pressed="true"] svg{color:#FF6B61!important;stroke:#FF6B61!important}',
    '@keyframes kzmicP{0%,100%{box-shadow:inset 0 0 0 1.5px rgba(255,90,80,.95),0 0 10px rgba(255,69,58,.3)}50%{box-shadow:inset 0 0 0 1.5px rgba(255,90,80,.95),0 0 24px rgba(255,69,58,.65)}}',
    // Dec 13 · the founder: glass for the Areas Add button, the Reminders Done button and the reminder day circles (picked days in gold glass)
    S + ' .kzar-add .kzar-btn:not(.ghost),' + S + ' .kzsw-acts .kzsw-btn.gold{' + G + ';color:#fff!important;-webkit-text-fill-color:#fff!important}',
    S + ' .kzn-days .kzn-chip{' + G + ';color:#a1a1aa!important;-webkit-text-fill-color:#a1a1aa!important}',
    S + ' .kzn-days .kzn-chip.on{' + GG + ';color:#F2CF6E!important;-webkit-text-fill-color:#F2CF6E!important}',
    S + '.kzsiri-t{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 12px);transform:translateX(-50%);z-index:400;padding:10px 16px;border-radius:16px;background:rgba(40,40,44,.95);border:1px solid #333338;color:#fff;font:600 14px -apple-system,sans-serif;white-space:nowrap}',
    // Dec 13 · the founder: Tonight's check-off box on the right too (the whole card still opens it)
    S + ' .kztn-card .kztn-ck{order:9!important;margin-left:auto!important}',
    S + ' .kztn-card .kztn-chev{display:none!important}',
    // Dec 13 · the founder: "Lock in my plan" is green glass (green means done/locked); the Quit row's 9 PM badge stays gold
    S + ' button.kzt-lock,' + S + ' button.kz-btn.gold.kzt-lock{' + G + ';color:#fff!important;-webkit-text-fill-color:#fff!important}',   // Dec 13 · the founder: Lock in my plan is plain glass
    S + ' .kzj-qgo{' + G + ';color:#fff!important;-webkit-text-fill-color:#fff!important;border-radius:999px!important}',   // Dec 13 · the founder: plain glass
    S + ' .kzo-sheet .kzo-save{flex:none!important;min-height:50px!important;height:50px!important}',
    // Dec 13 · the founder: setup screens are glass too. Picked area chips keep their own colour.
    S + ' #kz-welcome .kz-btn.kz-dg,' + S + ' #kz-welcome button.kz-btn.kz-dg{' + GG + '}',
    S + ' #kz-welcome .kz-wl-pchip:not(.on):not([aria-pressed="true"]),' + S + ' #kz-welcome .kz-chip:not(.on):not([aria-pressed="true"]),' + S + ' #kz-welcome .kz-btn.sm{' + G + ';color:#fff!important;-webkit-text-fill-color:#fff!important}',
    // the logo: after a beat it grows and settles into the background, faint, behind the words
    S + ' #kz-welcome .kzwl-bgmark{position:fixed;left:0;top:0;pointer-events:none;z-index:0;transform-origin:0 0}',
    S + ' #kz-welcome [data-w-step]{position:relative;z-index:1}',
    S + ' .kztour-back{' + G + ';color:#fff!important;-webkit-text-fill-color:#fff!important}',
    S + ' .kztour-next{' + GG + '}',
    // Dec 13 · the founder: "make the question easier to read". The night sheet had two big headlines fighting (How was today?
    // and the gold question). The faces keep a calm title; the question sits on its own soft card in white, easy to read.
    S + ' .kztn h3{font-size:20px!important;line-height:1.25!important;font-weight:700!important;color:#fff!important;-webkit-text-fill-color:#fff!important;margin-bottom:14px!important}',
    S + ' .kztn .kztn-q{position:relative!important;margin:26px 0 0!important;padding:34px 18px 16px!important;border-radius:18px!important;background:rgba(255,255,255,.05)!important;border:1px solid rgba(255,255,255,.09)!important;font-size:19px!important;line-height:1.4!important;font-weight:600!important;letter-spacing:-.01em!important;color:#F2F2F7!important;-webkit-text-fill-color:#F2F2F7!important}',
    S + ' .kztn .kztn-q::before{content:"TODAY’S QUESTION";position:absolute;left:18px;top:13px;font-size:11px;line-height:1;font-weight:700;letter-spacing:.12em;color:#EBC055;-webkit-text-fill-color:#EBC055}',
    S + ' .kztn .kztn-qs{margin:8px 2px 0!important;font-size:13px!important;color:#8E8E93!important;-webkit-text-fill-color:#8E8E93!important}'
  ].join('\n');
  try { new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (!t.classList || !t.classList.contains('kz-mic')) continue;
      var bd = t.closest('.kznt-body'), mb = bd && bd.querySelector('.kzntc-mic'); if (mb) { var v = t.getAttribute('aria-pressed') || 'false'; if (mb.getAttribute('aria-pressed') !== v) { mb.setAttribute('aria-pressed', v); mb.setAttribute('aria-label', v === 'true' ? 'Stop dictating' : 'Dictate'); } } } })
    .observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] }); } catch (e) {}
  var st = document.createElement('style'); st.id = 'kzglass-1213'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  // Dec 13 · the founder: on the setup screen, the white triangle from the launch screen (same size, dead centre) carries on into
  // the background: it ends big and faint in the middle of the screen, behind the words. Two ways (window.KZWLV):
  // 1 settle: it grows into place and fades down while the screen fades in. 2 fly through: it rushes at you, the screen
  // appears through it, then the faint mark fades in. The small logo above the title is gone (the big one replaces it).
  var done = false;
  function bgMark() {
    if (done) return; var w = document.getElementById('kz-welcome'); if (!w) return;
    var m = w.querySelector('[data-w-step="1"] .kz-mark'); if (!m || !m.getClientRects().length) return;
    done = true; var v = +window.KZWLV || 1, calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var W = innerWidth, H = innerHeight, S = 96, h0 = S * 559 / 621;   // 96 pt wide, the size of the launch screen's mark, so it carries straight on
    var c = m.cloneNode(true); c.removeAttribute('class'); c.setAttribute('class', 'kzwl-bgmark'); c.setAttribute('aria-hidden', 'true');
    [].forEach.call(c.querySelectorAll('path'), function (p) { if (p.getAttribute('fill') && p.getAttribute('fill') !== 'none') { p.style.setProperty('stroke', 'none', 'important'); return; } p.setAttribute('stroke', '#fff'); p.style.setProperty('stroke', '#fff', 'important'); });   // Dec 15 · the founder: the real app-icon logo (filled facets) carries into the background
    c.style.width = S + 'px'; c.style.height = h0 + 'px'; c.style.left = '0px'; c.style.top = '0px';
    m.style.visibility = 'hidden';
    var k = W * 1.0 / S, at = function (cx, cy, sc) { return 'translate(' + (cx - S * sc / 2) + 'px,' + (cy - h0 * sc / 2) + 'px) scale(' + sc + ')'; };
    var start = at(W / 2, H / 2, 1), end = at(W / 2, H * .42, k), OP = .08;
    var cover = document.createElement('div'); cover.className = 'kzwl-cover'; cover.style.cssText = 'position:fixed;inset:0;background:#000;z-index:2;pointer-events:none';
    w.appendChild(cover); c.style.zIndex = '3'; w.appendChild(c);
    // Dec 13 · the founder: keep the big logo on the "One small step. Every day." screen only; the other setup steps have none.
    var s1 = w.querySelector('[data-w-step="1"]'), vis = function () { var on = !!(s1 && s1.getClientRects().length && !s1.hidden && getComputedStyle(s1).display !== 'none'); var vv = on ? 'visible' : 'hidden'; if (c.style.visibility !== vv) c.style.visibility = vv; };
    try { new MutationObserver(vis).observe(w, { subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'style', 'data-step', 'aria-hidden'] }); } catch (e) {} setTimeout(vis, 0);
    c.style.transform = end; c.style.opacity = String(OP);
    var fin = function () { c.style.zIndex = '0'; cover.remove(); };
    if (calm || !c.animate) return fin();
    if (v === 2) {
      c.animate([{ transform: start, opacity: 1 }, { transform: start, opacity: 1, offset: .3 }, { transform: at(W / 2, H / 2, 1.12), opacity: 1, offset: .42 }, { transform: at(W / 2, H * .55, 34), opacity: 1, offset: .8 }, { transform: at(W / 2, H * .55, 34), opacity: 0, offset: .81 }, { transform: at(W / 2, H * .42, k * .85), opacity: 0, offset: .82 }, { transform: end, opacity: OP }], { duration: 2400, easing: 'cubic-bezier(.6,0,.4,1)' });
      cover.animate([{ opacity: 1 }, { opacity: 1, offset: .55 }, { opacity: 0, offset: .72 }, { opacity: 0 }], { duration: 2400, fill: 'forwards' });
    } else {
      c.animate([{ transform: start, opacity: 1 }, { transform: start, opacity: 1, offset: .3 }, { transform: end, opacity: OP }], { duration: 2300, easing: 'cubic-bezier(.65,0,.25,1)' });
      cover.animate([{ opacity: 1 }, { opacity: 1, offset: .45 }, { opacity: 0 }], { duration: 2300, fill: 'forwards' });
    }
    setTimeout(fin, 2450);
  }
  // Dec 13 · the founder: "same with this and add the feelings". Today's question opens the night sheet everywhere now: the faces
  // for how the day went, then the question on its own easy-to-read card. Same saved answer (Journal → Reflections).
  (function wrapQ(n) {
    var K = window.KZ; if (!K || !K.openQuestion || !K.openTonight) { if (n < 40) setTimeout(function () { wrapQ(n + 1); }, 250); return; }
    if (K.openQuestion.__kztn) return; var q = function () { try { return K.openTonight(); } catch (e) {} }; q.__kztn = 1; K.openQuestion = q;
  })(0);
  // Dec 13 · the founder: Journal's "Turn over today's quote" sent you to Today and nothing opened. Now it opens there.
  (function openQ(n) { var want = false; try { want = sessionStorage.getItem('kz_openq') === '1'; } catch (e) {} if (!want) return;
    var K = window.KZ; if (!K || !K.openQuoteCard || !document.body) { if (n < 40) setTimeout(function () { openQ(n + 1); }, 150); return; }
    try { sessionStorage.removeItem('kz_openq'); } catch (e) {} setTimeout(function () { if (!document.querySelector('.kz-qcard')) try { K.openQuoteCard(); } catch (e) {} }, 350);
  })(0);
  // Dec 13 · the founder: "Hey Siri, add a to-do in Kaizen". The phone keeps what Siri heard until Today is open, then hands it here.
  // Returns how many were added, so the phone knows it can forget them.
  (function siri(n) { var K = window.KZ; if (!K || !K.addTodo) { if (n < 60) setTimeout(function () { siri(n + 1); }, 200); return; }
    K.siriTodos = function (list) {
      if (!K.addTodo || !Array.isArray(list)) return 0; var n = 0;
      list.forEach(function (t) { t = String(t || '').replace(/\s+/g, ' ').trim(); if (!t) return; t = t.charAt(0).toUpperCase() + t.slice(1); if (K.addTodo({ txt: t.slice(0, 90) })) n++; else if (K.todos && K.todos().some(function (x) { return x.txt === t.slice(0, 90); })) n++; });
      if (n) { try { (K.toast || function (m) { var e = document.createElement('div'); e.className = 'kzsiri-t'; e.textContent = m; document.body.appendChild(e); setTimeout(function () { e.remove(); }, 2600); })(n === 1 ? 'Added from Siri' : n + ' to-dos added from Siri'); } catch (e) {} }
      return list.length;
    };
  })(0);
  // Dec 13 · the founder: on My goals the add button names the tab you're on: Add a goal, Add a habit, Add a quit
  (function () {
    function run() {
      var btn = document.getElementById('kz-open-add'); if (!btn) return;
      var t = document.querySelector('[role="tab"][data-t].on, [role="tab"][data-t][aria-selected="true"]'), k = t ? t.getAttribute('data-t') : 'goal';
      var txt = k === 'daily' ? 'Add a habit' : k === 'quit' ? 'Add a quit' : 'Add a goal';
      var tn = [].filter.call(btn.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); }).pop();
      var sp = !tn && [].filter.call(btn.querySelectorAll('span,b'), function (e) { return /Add a/.test(e.textContent); }).pop();
      if (tn && tn.textContent.trim() !== txt) tn.textContent = ' ' + txt; else if (sp && sp.textContent.trim() !== txt) sp.textContent = txt;
      if (btn.getAttribute('aria-label') !== txt) btn.setAttribute('aria-label', txt);
    }
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[role="tab"][data-t]')) { setTimeout(run, 0); setTimeout(run, 120); } }, true);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
    setTimeout(run, 500); setTimeout(run, 1500);
  })();
  var tries = 0, iv = setInterval(function () { bgMark(); if (done || ++tries > 40) clearInterval(iv); }, 250);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzskel-1213 ==== */ ;try{(function(){
  // Dec 13 · the founder: the loading skeleton should look like Today as it is now. Today tells the app its layout (each
  // section in order, what kind it is, how many rows show) and the next launch draws exactly that. Shapes only: no names.
  var last = ''; try { last = localStorage.getItem('kz_skelsent') || ''; } catch (e) {}
  function send() {
    var root = document.getElementById('kzt2'); if (!root || document.documentElement.classList.contains('kz-setup')) return;
    var H = innerHeight, out = [];
    [].forEach.call(root.querySelectorAll('.kzt-sec'), function (sec) {
      if (out.length >= 6 || !sec.getClientRects().length) return;
      var r = sec.getBoundingClientRect(); if (r.height < 20 || r.top + scrollY > H * 1.4) return;
      var k = sec.getAttribute('data-sec') || '', hd = sec.querySelector('.kzt-fold'), t = hd ? Math.round(Math.min(220, ((hd.textContent || '').trim().length || 8) * 11)) : 90;
      var rows = sec.querySelectorAll('li.kzt-row, .kzt-row').length;
      var o = k === 'k66' ? { k: 'grid', h: Math.round(r.height - 40) } : (k === 'quit' || k === 'tonight' || !rows) ? { k: 'card', h: Math.round(Math.max(60, r.height - 40)) } : { k: 'list', n: Math.min(6, rows) };
      o.t = Math.max(40, t); out.push(o);
    });
    if (!out.length) return;
    var s = JSON.stringify(out); if (s === last) return; last = s;
    try { localStorage.setItem('kz_skelsent', s); } catch (e) {}
    try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'skel', s: s }); } catch (e) {}
  }
  var t = 0, soon = function () { clearTimeout(t); t = setTimeout(send, 2500); };
  document.addEventListener('kz:changed', soon); addEventListener('load', soon); setTimeout(soon, 3000);
})();}catch(e){setTimeout(function(){throw e},0)}


/* ==== kzgrow-1213 ==== */ ;try{(function(){
  /* Dec 13 · the founder: Journal gets a fourth tab, Growth, for the journals you write on a habit, goal or quit.
     Each one with entries is a card; tapping it opens a page with every entry and its date, newest first.
     Also on Today: tapping the words of the 66 Day Challenge (not the check-off) opens that habit's page, like any habit row. */
  function boot() { if (window.__kzgrow) return; if (!window.KZ || !document.body) { setTimeout(boot, 60); return; } window.__kzgrow = 1; init(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  function init() {
  var K = window.KZ;
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var F = '-apple-system,system-ui,"SF Pro Text",sans-serif';
  var Q = ':not(' + Array(760).join('#Q') + ')', S = 'html body' + Q + ' ';
  var GL = 'background:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.03))!important;border:1px solid rgba(255,255,255,.11)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 6px 18px rgba(0,0,0,.35)!important';
  var KIND = { daily: 'Habit', long: 'Goal', quit: 'Quit' };
  function goalHref(id) { return '/pages/goal?id=' + encodeURIComponent(id); }
  function go(u) { (window.KZtourNav || function (x) { location.href = x; })(u); }

  // ---- Focus Habit words open the habit ----
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.kze .kze-hab, .kze .kze-k, .kze .kze-why'); if (!t) return;
    var r = (K.get('k66', null) || {}).run; if (!r || !r.goal) return;
    e.preventDefault(); e.stopPropagation(); try { window.webkit.messageHandlers.kz.postMessage({ type: 'tapFeel' }); } catch (x) {}
    go(goalHref(r.goal));
  }, true);
  var st0 = document.createElement('style'); st0.id = 'kzgrow-1213a';
  st0.textContent = S + '.kze .kze-hab,' + S + '.kze .kze-k,' + S + '.kze .kze-why{cursor:pointer;-webkit-tap-highlight-color:transparent}' + S + '.kze .kze-hab:active,' + S + '.kze .kze-why:active{opacity:.6}';
  (document.head || document.documentElement).appendChild(st0);

  // ---- Journal · Growth ----
  var tabs = document.querySelector('.kz-jtabs'); if (!tabs) return;
  function entries() {
    var all = K.get('gnotes', {}) || {}, gs = (K.allGoals ? K.allGoals() : K.goals()) || [], by = {};
    gs.forEach(function (g) { by[g.id] = g; });
    return Object.keys(all).map(function (id) {
      var d = all[id] || {}, days = Object.keys(d).filter(function (k) { return d[k] && String(d[k]).trim(); }).sort().reverse();
      var g = by[id]; return days.length ? { id: id, g: g, name: g ? g.name : 'A past habit', kind: g ? (g.quit || g.kind === 'quit' ? 'Quit' : KIND[g.kind] || 'Habit') : 'Removed', days: days, notes: d } : null;
    }).filter(Boolean).sort(function (a, b) { return a.days[0] < b.days[0] ? 1 : a.days[0] > b.days[0] ? -1 : 0; });
  }
  function color(g) { var p = g && (K.PATHS || []).filter(function (x) { return x.id === g.path; })[0]; return p ? [p.c1 || '#EBC055', p.c2 || p.c1 || '#EBC055'] : ['#EBC055', '#C9962E']; }
  function dlong(k) { return new Date(k + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); }
  function words(t) { t = String(t || '').trim(); return t ? t.split(/\s+/).length : 0; }
  var css = document.createElement('style'); css.id = 'kzgrow-1213b';
  css.textContent = [
    S + '.kz-jtabs .kz-chip{font-size:14px!important;padding:0 10px!important;flex:1 1 auto!important;min-width:0!important;letter-spacing:-.01em!important;white-space:nowrap!important}',
    S + '#kz-glist{display:flex;flex-direction:column;gap:10px;width:100%}',
    'html:has([data-jtab="growth"][aria-selected="true"]) body' + Q + ' .kz-j2-today,html:has([data-jtab="growth"][aria-selected="true"]) body' + Q + ' #kz-otd,html:has([data-jtab="growth"][aria-selected="true"]) body' + Q + ' #kz-jempty{display:none!important}',
    S + '.kzgr-card{' + GL + ';display:flex!important;align-items:flex-start;gap:12px;width:100%;text-align:left;padding:15px 14px 15px 16px!important;border-radius:20px!important;color:#fff;font-family:' + F + ';position:relative;overflow:hidden}',
    S + '.kzgr-card::before{content:"";position:absolute;left:0;top:14px;bottom:14px;width:3px;border-radius:0 3px 3px 0;background:linear-gradient(180deg,var(--c1),var(--c2))}',
    S + '.kzgr-card:active{transform:scale(.985)}',
    S + '.kzgr-card .m{flex:1;min-width:0}.kzgr-card small{display:block;font:700 11px/1 ' + F + ';letter-spacing:1.1px;text-transform:uppercase;color:var(--c1)}',
    S + '.kzgr-card b{display:block;font:700 17px/1.25 ' + F + ';margin-top:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    S + '.kzgr-card p{margin:5px 0 0;font:400 14px/1.35 ' + F + ';color:#A1A1AA;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    S + '.kzgr-card .n{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:4px;font:600 12px ' + F + ';color:#8E8E93;padding-top:1px}',
    S + '.kzgr-card .n i{font-style:normal;font:800 20px/1 ' + F + ';color:#fff}',
    S + '.kzgr-card .n svg{width:14px;height:14px;stroke:#636366;fill:none;stroke-width:2.4;margin-top:6px}',
    S + '.kzgr-empty{' + GL + ';border-radius:20px!important;padding:22px 18px;color:#fff;font-family:' + F + ';text-align:center}.kzgr-empty b{display:block;font:700 17px ' + F + '}.kzgr-empty span{display:block;margin-top:6px;color:#8E8E93;font:400 14px/1.4 ' + F + '}',
    // the page
    '.kzgr-pg{position:fixed;inset:0;z-index:2147483000;background:#000;overflow-y:auto;overflow-x:hidden;overscroll-behavior-x:none;touch-action:pan-y;-webkit-overflow-scrolling:touch;transform:translateX(100%);transition:transform .34s cubic-bezier(.2,.9,.25,1);font-family:' + F + ';color:#fff}',
    '.kzgr-pg.in{transform:none}',
    '.kzgr-pg .hd{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:6px;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px 10px;background:linear-gradient(180deg,#000 70%,rgba(0,0,0,0))}',
    '.kzgr-pg .bk{display:flex;align-items:center;gap:2px;border:0;background:none;color:#EBC055;font:600 17px ' + F + ';padding:6px 4px}.kzgr-pg .bk svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:2.6}',
    '.kzgr-pg .top{padding:6px 20px 4px;position:relative}',
    '.kzgr-pg .top::after{content:"";position:absolute;left:0;right:0;top:-90px;height:260px;background:radial-gradient(60% 60% at 30% 40%,var(--c1),transparent 70%);opacity:.16;pointer-events:none;z-index:-1}',
    '.kzgr-pg .top small{font:700 12px/1 ' + F + ';letter-spacing:1.3px;text-transform:uppercase;color:var(--c1)}',
    '.kzgr-pg h1{margin:8px 0 0;font:800 32px/1.1 ' + F + ';letter-spacing:-.02em}',
    '.kzgr-pg .stats{display:flex;gap:8px;margin:16px 0 4px}.kzgr-pg .stats span{flex:1;' + GL + ';border-radius:16px!important;padding:11px 12px}.kzgr-pg .stats b{display:block;font:800 20px/1 ' + F + '}.kzgr-pg .stats em{display:block;font-style:normal;margin-top:5px;font:600 11.5px ' + F + ';color:#8E8E93}',
    '.kzgr-pg .open{display:inline-flex;align-items:center;gap:6px;margin-top:14px;border-radius:999px;padding:10px 16px;color:#fff;font:600 14px ' + F + ';text-decoration:none;' + GL + '}',
    '.kzgr-pg .mo{margin:26px 20px 10px;font:700 12px/1 ' + F + ';letter-spacing:1.4px;text-transform:uppercase;color:#8E8E93}',
    '.kzgr-pg .ls{padding:0 16px;display:flex;flex-direction:column;gap:10px}',
    '.kzgr-pg .en{display:flex;gap:14px;' + GL + ';border-radius:18px!important;padding:14px 16px 14px 14px}',
    '.kzgr-pg .en .d{flex:none;width:44px;text-align:center;padding-top:2px}.kzgr-pg .en .d b{display:block;font:800 24px/1 ' + F + '}.kzgr-pg .en .d i{display:block;font-style:normal;margin-top:4px;font:700 10.5px ' + F + ';letter-spacing:.8px;text-transform:uppercase;color:var(--c1)}',
    '.kzgr-pg .en .t{flex:1;min-width:0;border-left:1px solid rgba(255,255,255,.08);padding-left:14px;font:400 16px/1.45 ' + F + ';color:#E5E5EA;white-space:pre-wrap;word-wrap:break-word}',
    '.kzgr-pg .en .t small{display:block;margin-top:8px;font:500 12px ' + F + ';color:#636366}',
    '.kzgr-pg .end{padding:28px 20px calc(env(safe-area-inset-bottom,0px) + 40px);text-align:center;color:#48484A;font:500 13px ' + F + '}'
  ].join('\n');
  (document.head || document.documentElement).appendChild(css);

  if (!tabs.querySelector('[data-jtab="growth"]')) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'kz-chip'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', 'false'); b.setAttribute('data-jtab', 'growth'); b.textContent = 'Growth';
    var nt = tabs.querySelector('[data-jtab="notes"]'); if (nt) tabs.insertBefore(b, nt.nextSibling); else tabs.appendChild(b);   // Dec 14 · the founder: Growth sits next to Notes
    var pane = document.createElement('div'); pane.id = 'kz-glist'; pane.setAttribute('data-jpane', 'growth'); pane.hidden = true;
    var after = document.getElementById('kz-qlist') || document.getElementById('kz-jlist'); after.parentNode.insertBefore(pane, after.nextSibling);
  }
  var CH = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>';
  function draw() {
    var p = document.getElementById('kz-glist'); if (!p) return; var L = entries();
    var h = L.length ? L.map(function (x) {
      var c = color(x.g), last = x.notes[x.days[0]];
      return '<button type="button" class="kzgr-card" data-gr="' + esc(x.id) + '" style="--c1:' + c[0] + ';--c2:' + c[1] + '"><span class="m"><small>' + esc(x.kind) + ' · ' + esc(dlong(x.days[0])) + '</small><b>' + esc(x.name) + '</b><p>' + esc(String(last).trim()) + '</p></span>' +
        '<span class="n"><i>' + x.days.length + '</i>' + (x.days.length === 1 ? 'entry' : 'entries') + CH + '</span></button>';
    }).join('') : '<div class="kzgr-empty"><b>No growth journals yet</b><span>Open a habit, goal or quit and write in its journal. Every entry lands here, sorted by what you wrote about.</span></div>';
    if (p.__h !== h) { p.innerHTML = h; p.__h = h; }
  }
  function page(id) {
    var x = entries().filter(function (e) { return e.id === id; })[0]; if (!x) return;
    var c = color(x.g), tot = x.days.reduce(function (a, d) { return a + words(x.notes[d]); }, 0), first = x.days[x.days.length - 1];
    var months = {}, order = []; x.days.forEach(function (d) { var m = d.slice(0, 7); if (!months[m]) { months[m] = []; order.push(m); } months[m].push(d); });
    var body = order.map(function (m) {
      var lab = new Date(m + '-15T12:00:00').toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
      return '<div class="mo">' + esc(lab) + '</div><div class="ls">' + months[m].map(function (d) {
        var dt = new Date(d + 'T12:00:00'), w = words(x.notes[d]);
        return '<div class="en"><span class="d"><b>' + dt.getDate() + '</b><i>' + esc(dt.toLocaleDateString(undefined, { weekday: 'short' })) + '</i></span><span class="t">' + esc(String(x.notes[d]).trim()) + '<small>' + w + (w === 1 ? ' word' : ' words') + '</small></span></div>';
      }).join('') + '</div>';
    }).join('');
    var pg = document.createElement('div'); pg.className = 'kzgr-pg'; pg.style.setProperty('--c1', c[0]); pg.style.setProperty('--c2', c[1]); pg.setAttribute('role', 'dialog'); pg.setAttribute('aria-label', x.name + ' journal');
    pg.innerHTML = '<div class="hd"><button type="button" class="bk" data-gr-back><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>Growth</button></div>' +
      '<div class="top"><small>' + esc(x.kind) + ' journal</small><h1>' + esc(x.name) + '</h1>' +
      '<div class="stats"><span><b>' + x.days.length + '</b><em>' + (x.days.length === 1 ? 'entry' : 'entries') + '</em></span><span><b>' + tot + '</b><em>' + (tot === 1 ? 'word' : 'words') + '</em></span><span><b>' + esc(dlong(first)) + '</b><em>first entry</em></span></div>' +
      (x.g ? '<a class="open" href="' + goalHref(x.id) + '" data-gr-open>Open ' + esc(x.kind.toLowerCase()) + ' ' + CH.replace('<svg', '<svg style="width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2.4"') + '</a>' : '') + '</div>' +
      body + '<div class="end">' + (x.days.length === 1 ? 'Your first entry.' : 'Every entry since ' + esc(dlong(first)) + '.') + '</div>';
    document.body.appendChild(pg); void pg.offsetWidth; pg.classList.add('in');
    try { history.pushState({ kzgr: id }, ''); } catch (e) {}
    function close() { pg.classList.remove('in'); setTimeout(function () { pg.remove(); }, 360); window.removeEventListener('popstate', pop); }
    function pop() { close(); }
    window.addEventListener('popstate', pop);
    pg.addEventListener('click', function (e) {
      if (e.target.closest('[data-gr-back]')) { try { history.back(); } catch (x) { close(); } setTimeout(function () { if (pg.isConnected) close(); }, 400); }
      var o = e.target.closest('[data-gr-open]'); if (o) { e.preventDefault(); go(o.getAttribute('href')); }
    });
    // swipe from the left edge to go back
    var sx = null; pg.addEventListener('touchstart', function (e) { var t = e.touches[0]; sx = t.clientX < 28 ? t.clientX : null; }, { passive: true });
    pg.addEventListener('touchmove', function (e) { if (sx == null) return; var dx = Math.max(0, e.touches[0].clientX - sx); pg.style.transition = 'none'; pg.style.transform = 'translateX(' + dx + 'px)'; }, { passive: true });
    pg.addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; pg.style.transition = ''; pg.style.transform = ''; sx = null; if (dx > 90) pg.querySelector('[data-gr-back]').click(); });
  }
  K.openGrowth = page;
  document.addEventListener('click', function (e) { var c = e.target.closest && e.target.closest('[data-gr]'); if (c) { try { window.webkit.messageHandlers.kz.postMessage({ type: 'tapFeel' }); } catch (x) {} page(c.getAttribute('data-gr')); } });
  draw(); tabs.addEventListener('click', function (e) { if (e.target.closest('[data-jtab="growth"]')) draw(); }, true); document.addEventListener('kz:gnote', draw); document.addEventListener('visibilitychange', function () { if (!document.hidden) draw(); });
  window.addEventListener('storage', function (e) { if (!e.key || /gnotes/.test(e.key)) draw(); });
  function hash() { if (location.hash === '#growth') { var b2 = tabs.querySelector('[data-jtab="growth"]'); if (b2 && b2.getAttribute('aria-selected') !== 'true') b2.click(); } }
  setTimeout(hash, 30); window.addEventListener('hashchange', hash);
  }
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzgdesc-1213 ==== */ ;try{(function(){
  /* Dec 13 · the founder:
     1. Every habit, goal and quit (the 66 Day Challenge too) gets an editable description under its name, with a switch
        "Show on Today". When it's on, the description shows under the name on Today (and replaces the 66 card's tagline).
     2. The goal page drops the "days done / streak" card.
     3. "Keep a journal for this …" is glass. Tapping it turns the journal on and opens a glass pop-up that says where the
        entries live (Journal → Growth). After that the button reads "Write in my journal" and opens today's box. */
  function boot() { if (window.__kzgdesc) return; if (!window.KZ || !document.body) { setTimeout(boot, 60); return; } window.__kzgdesc = 1; init(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  function init() {
  var K = window.KZ;
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var Q = ':not(' + Array(780).join('#Q') + ')', S = 'html body' + Q + ' ', F = '-apple-system,system-ui,"SF Pro Text",sans-serif';
  var G = 'background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.04))!important;background-color:transparent!important;border:1px solid rgba(255,255,255,.16)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 6px 18px rgba(0,0,0,.35)!important;color:#fff!important;-webkit-text-fill-color:#fff!important';
  var KN = { daily: 'habit', long: 'goal', quit: 'quit' };
  function all() { return (K.allGoals ? K.allGoals() : K.goals()) || []; }
  function goal(id) { return all().filter(function (g) { return g.id === id; })[0] || null; }
  function gid() { try { return new URLSearchParams(location.search).get('id') || ''; } catch (e) { return ''; } }
  function post(m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} }
  var css = document.createElement('style'); css.id = 'kzgdesc-1213';
  css.textContent = [
    S + '#kz-goalpage .kzgc,' + S + '#kz-goalpage .kz-g1stats{display:none!important}',
    S + 'form.kzpq button{' + G + ';border-radius:999px!important}',   // Dec 13 · the founder: the quick to-do Add is glass
    S + '#kz-goalpage .kzgp-go,' + S + '#kz-goalpage .kzgp-go.done{' + G + ';border-radius:18px!important}' + S + '#kz-goalpage .kzgp-go svg{stroke:#fff!important}' + S + '#kz-goalpage .kzgp-go.done svg{stroke:#34C759!important}',   // Dec 14 · check-in buttons are glass
    S + '#kz-goalpage.kzfin-on .kz-goal.kz-grow{display:none!important}',
    S + '#kzt2 .kzt-done .kzt-row .kzt-ck,' + S + '#kzt2 .kzt-row.is-done .kzt-ck{opacity:1!important}',   // Dec 14 · done checks stay bright neon white; only the words dim
    // Dec 14 · the founder: every check that's done is green neon glass (To-dos list, plan rows, Next up)
    S + '.kz-todos li .kzq-chk.on,' + S + '.kz-todos li .kz-tcheck.on,' + S + '.kz-todos li.done .kzq-chk,' + S + '.kz-todos li.done .kz-tcheck,' + S + '.kzpn-ck.on{background:linear-gradient(160deg,#FFFFFF,#EDEDF2 55%,#D9D9E0)!important;background-color:#fff!important;border-color:rgba(255,255,255,.95)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,1),inset 0 -2px 3px rgba(0,0,0,.14),0 0 14px rgba(255,255,255,.55),0 0 2px rgba(255,255,255,.9),0 2px 6px rgba(0,0,0,.35)!important;opacity:1!important;filter:none!important}' + S + '.kz-todos li .kzq-chk.on svg,' + S + '.kz-todos li .kzq-chk.on svg path,' + S + '.kz-todos li .kz-tcheck.on svg,' + S + '.kz-todos li .kz-tcheck.on svg path{stroke:#111!important;color:#111!important;opacity:1!important}',
    S + '.kze-mini .kze-mck{width:26px!important;height:26px!important;min-width:26px!important;margin:0 4px!important;border-radius:30%!important}' + S + '.kze-mini .kze-mck svg{width:15px!important;height:15px!important}',   // Dec 14 · the 66 check-off is the same size as the habit rows
    S + '.kzfin{display:flex;align-items:center;gap:14px;width:100%;text-align:left;padding:18px 18px 18px 20px;border-radius:22px;font-family:' + F + ';' + G + '}',
    S + '.kzfin .m{flex:1;min-width:0}' + S + '.kzfin b{display:block;font:700 18px/1.2 ' + F + ';color:#fff}' + S + '.kzfin small{display:block;margin-top:4px;font:400 14px/1.35 ' + F + ';color:#8E8E93}',
    S + '.kzfin i{flex:none;width:34px;height:34px;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(255,255,255,.85);display:flex;align-items:center;justify-content:center}' + S + '.kzfin i svg{width:18px;height:18px;stroke:#fff;fill:none;stroke-width:2.6;opacity:.35}',
    S + '.kzfin:active i{background:#fff}' + S + '.kzfin:active i svg{stroke:#111;opacity:1}',
    '.kzgp-pop .row{display:flex;gap:10px;margin-top:20px}.kzgp-pop .row button{margin-top:0;flex:1}.kzgp-pop .row .no{background:none!important;border-color:transparent!important;box-shadow:none!important;color:#8E8E93!important;-webkit-text-fill-color:#8E8E93!important}',
    S + '#kz-goaljournal .kz-g1off button,' + S + '#kz-goaljournal .kzgw-btn{' + G + ';border-radius:999px!important;min-height:50px!important;padding:0 26px!important;font:600 16px ' + F + '!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:8px!important}',
    S + '#kz-goaljournal .kzgw-btn svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2.2}',
    S + '#kz-goaljournal .kzgw{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%;padding:4px 0}',
    S + '#kz-goaljournal .kzgw p{margin:0;text-align:center;color:#8E8E93;font:400 14px/1.4 ' + F + '}',
    S + '#kz-goaljournal.kzgw-closed [data-g1="today"] > :not(.kzgw){display:none!important}',
    // description
    S + '.kzgd{width:100%;margin:2px 0 4px;font-family:' + F + '}',
    S + '.kzgd-t{display:block;width:100%;text-align:left;background:none;border:0;padding:0;color:#C7C7CC;font:400 16px/1.45 ' + F + ';white-space:pre-wrap;word-wrap:break-word}',
    S + '.kzgd-t.empty{color:#636366}.kzgd-t.empty::before{content:"+ ";color:#8E8E93}',
    S + '.kzgd-ed{display:flex;flex-direction:column;gap:10px}',
    S + '.kzgd-ed textarea{width:100%;min-height:84px;box-sizing:border-box;border-radius:16px;padding:12px 14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);color:#fff;font:400 16px/1.4 ' + F + ';resize:none;outline:none}',
    S + '.kzgd-ed .r{display:flex;gap:8px;justify-content:flex-end}',
    S + '.kzgd-ed button{height:40px;padding:0 18px;border-radius:999px;font:600 15px ' + F + ';' + G + '}',
    S + '.kzgd-ed button.ghost{background:none!important;border-color:transparent!important;box-shadow:none!important;color:#8E8E93!important;-webkit-text-fill-color:#8E8E93!important}',
    S + '.kzgd-sw{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:10px;padding:10px 4px 2px;border-top:1px solid rgba(255,255,255,.08);color:#8E8E93;font:500 14px ' + F + '}',
    S + '.kzgd-sw button{flex:none;position:relative;width:51px;height:31px;border-radius:999px;border:0;background:#3A3A3C;transition:background .2s;padding:0}',
    S + '.kzgd-sw button::after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.35);transition:transform .22s cubic-bezier(.3,1.3,.5,1)}',
    S + '.kzgd-sw button[aria-checked="true"]{background:#34C759}' + S + '.kzgd-sw button[aria-checked="true"]::after{transform:translateX(20px)}',
    // Today
    S + '#kzt2 .kzt-tx em.kzt-desc{display:block;font-style:normal;margin-top:3px;color:#8E8E93;font:400 13.5px/1.35 ' + F + ';white-space:normal;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}',
    // pop-up
    '.kzgp-pop{position:fixed;inset:0;z-index:2147483200;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);opacity:0;transition:opacity .22s;font-family:' + F + '}',
    '.kzgp-pop.in{opacity:1}',
    '.kzgp-pop .c{width:100%;max-width:340px;border-radius:28px;padding:26px 22px 20px;text-align:center;color:#fff;background:linear-gradient(180deg,rgba(60,60,66,.82),rgba(28,28,32,.9));border:1px solid rgba(255,255,255,.14);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 24px 60px rgba(0,0,0,.6);-webkit-backdrop-filter:blur(24px) saturate(1.4);backdrop-filter:blur(24px) saturate(1.4);transform:scale(.92);transition:transform .32s cubic-bezier(.2,1.4,.4,1)}',
    '.kzgp-pop.in .c{transform:none}',
    '.kzgp-pop .ic{width:58px;height:58px;margin:0 auto 14px;border-radius:18px;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.16)}',
    '.kzgp-pop .ic svg{width:28px;height:28px;stroke:#EBC055;fill:none;stroke-width:2}',
    '.kzgp-pop h3{margin:0;font:700 21px/1.2 ' + F + '}',
    '.kzgp-pop p{margin:10px 0 0;color:#AEAEB2;font:400 15px/1.45 ' + F + '}.kzgp-pop p b{color:#fff;font-weight:600}',
    '.kzgp-pop .path{display:inline-flex;align-items:center;gap:6px;margin-top:14px;padding:8px 14px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);font:600 14px ' + F + ';color:#fff}.kzgp-pop .path i{font-style:normal;color:#8E8E93}',
    '.kzgp-pop button{display:block;width:100%;margin-top:20px;height:50px;border-radius:999px;font:600 16px ' + F + ';' + G + '}'
  ].join('\n');
  (document.head || document.documentElement).appendChild(css);

  // ---------- goal page ----------
  var open = {};   // goal ids whose journal box you opened this visit
  function pop(kind) {
    var d = document.createElement('div'); d.className = 'kzgp-pop'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.innerHTML = '<div class="c"><div class="ic"><svg viewBox="0 0 24 24"><path d="M6 4h10a2 2 0 0 1 2 2v14l-4-2-4 2-4-2V6a2 2 0 0 1 2-2z"/><path d="M9 9h6M9 13h4"/></svg></div>' +
      '<h3>Your ' + kind + ' journal is on</h3><p>Write a few lines here any day. <b>Every entry is saved</b> with its date, so you can look back on how it went.</p>' +
      '<span class="path">Journal <i>›</i> Growth</span><button type="button">Got it</button></div>';
    document.body.appendChild(d); void d.offsetWidth; d.classList.add('in'); post({ type: 'haptic', n: 1 });
    function close() { d.classList.remove('in'); setTimeout(function () { d.remove(); }, 240); }
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('button')) close(); });
  }
  document.addEventListener('click', function (e) {
    var on = e.target.closest && e.target.closest('[data-g1logon]');
    if (on) {
      e.preventDefault(); e.stopPropagation();
      var id = gid(), g = goal(id); if (!g) return;
      K.updateGoal(id, { log: true }); try { K.track && K.track('kz_goal_journal_on'); } catch (x) {}
      try { document.dispatchEvent(new CustomEvent('kz:goals')); } catch (x) {}
      setTimeout(page, 30); pop(g.quit || g.kind === 'quit' ? 'quit' : KN[g.kind] || 'goal'); return;
    }
    var fz = e.target.closest && e.target.closest('[data-kzfin]');
    if (fz) {
      e.preventDefault(); var fid = gid(), fg = goal(fid); if (!fg) return;
      var d = document.createElement('div'); d.className = 'kzgp-pop'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
      d.innerHTML = '<div class="c"><div class="ic"><svg viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 6h3a3 3 0 0 1-3 4M7 6H4a3 3 0 0 0 3 4"/></svg></div><h3></h3><p>You reached it. It moves to <b>Archived goals</b> as achieved, with every step you took.</p><div class="row"><button type="button" class="no">Not yet</button><button type="button" class="yes">Finish goal</button></div></div>';
      d.querySelector('h3').textContent = 'Finish \u201c' + fg.name + '\u201d?';
      document.body.appendChild(d); void d.offsetWidth; d.classList.add('in'); post({ type: 'haptic', n: 1 });
      var close = function () { d.classList.remove('in'); setTimeout(function () { d.remove(); }, 240); };
      d.addEventListener('click', function (ev) {
        if (ev.target === d || ev.target.closest('.no')) { close(); return; }
        if (ev.target.closest('.yes')) {
          K.updateGoal(fid, { won: K.key(K.today()) }); K.archiveGoal(fid); try { K.track && K.track('kz_goal_won'); } catch (x) {}
          post({ type: 'haptic', n: 2 }); if (K.toast) K.toast('Achieved: ' + fg.name + '. It\u2019s saved in Archived goals.');
          close(); setTimeout(function () { try { history.length > 1 ? history.back() : (location.href = '/'); } catch (x) {} }, 700);
        }
      });
      return;
    }
    // Dec 14 d · the founder: saving today's note posts it into Earlier notes (top, with a flash) and the box closes
    var sv = e.target.closest && e.target.closest('#kz-goaljournal [data-gnsave]');
    if (sv) {
      var bx = sv.closest('[data-gnote]'), ta = bx && bx.querySelector('textarea');
      if (ta && ta.value.trim()) setTimeout(function () {
        var id2 = gid(); open[id2] = 0; try { ta.blur(); } catch (x) {}
        document.dispatchEvent(new CustomEvent('kz:changed')); page();
        setTimeout(function () { var d = document.getElementById('d-' + K.key(K.today())); if (d) { d.classList.remove('kz-flash'); void d.offsetWidth; d.classList.add('kz-flash', 'kzgw-posted'); d.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, 120);
      }, 350);
    }
    var w = e.target.closest && e.target.closest('[data-gwrite]');
    if (w) { e.preventDefault(); open[gid()] = 1; page(); setTimeout(function () { var b = document.querySelector('#kz-goaljournal [data-g1="today"] textarea'); if (b) { try { b.focus(); } catch (x) {} } }, 60); }
  }, true);

  function page() {
    var gp = document.getElementById('kz-goalpage'); if (!gp) return;
    var id = gid(), g = goal(id); if (!g) return;
    var kind = g.quit || g.kind === 'quit' ? 'quit' : KN[g.kind] || 'goal', Kind = kind.charAt(0).toUpperCase() + kind.slice(1);
    // journal label and button words follow the kind
    var jw = document.getElementById('kz-goaljournal');
    if (jw) {
      var lab = jw.querySelector('.kz-label'); if (lab && lab.textContent !== Kind + ' journal') lab.textContent = Kind + ' journal';
      var kb = jw.querySelector('[data-g1logon]'); if (kb && kb.textContent !== 'Keep a journal for this ' + kind) kb.textContent = 'Keep a journal for this ' + kind;
      var kp = jw.querySelector('.kz-g1off p'); if (kp) { var t0 = 'Keep a daily note just for this ' + kind + ': what you did, how it felt, what to change.'; if (kp.textContent !== t0) kp.textContent = t0; }
      var today = jw.querySelector('[data-g1="today"]'), tk = K.key(K.today()), has = !!((K.gnotes(id) || {})[tk] || '').trim();
      var closed = !!(g.log && !open[id] && today && today.querySelector('textarea'));   // Dec 14 d: a saved note lives in Earlier notes, the box closes
      jw.classList.toggle('kzgw-closed', closed);
      var wb = today && today.querySelector(':scope > .kzgw');
      if (closed && !wb) { wb = document.createElement('div'); wb.className = 'kzgw'; wb.innerHTML = '<button type="button" class="kzgw-btn" data-gwrite><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M14 6l4 4"/></svg>Write in my journal</button><p>Find every entry in Journal › Growth.</p>'; today.insertBefore(wb, today.firstChild); }
      if (!closed && wb) wb.remove();
    }
    // Dec 14 · the founder: on a goal, "Today's step" lives on Today. Here the row becomes "Finish goal"; tapping it finishes the goal.
    var isGoal = g.kind === 'long' && !g.quit, srow = gp.querySelector('.kz-goal.kz-grow');
    gp.classList.toggle('kzfin-on', !!(isGoal && srow));
    if (srow) { if (isGoal) { if (srow.style.getPropertyValue('display') !== 'none') srow.style.setProperty('display', 'none', 'important'); } else if (srow.style.getPropertyValue('display') === 'none') srow.style.removeProperty('display'); }
    var fin = gp.querySelector('.kzfin');
    if (isGoal && srow) {
      if (!fin) { fin = document.createElement('button'); fin.type = 'button'; fin.className = 'kzfin'; fin.setAttribute('data-kzfin', ''); fin.innerHTML = '<span class="m"><b>Finish goal</b><small>Tap when you\u2019ve reached it. Your daily step stays on Today.</small></span><i><svg viewBox="0 0 24 24"><path d="M6 12.5l4 4L18 8"/></svg></i>'; }
      if (fin.previousElementSibling !== srow) srow.parentNode.insertBefore(fin, srow.nextSibling);
    } else if (fin) fin.remove();
    // description under the name
    var h1 = gp.querySelector('h1.kz-g1name'); if (!h1) return;
    var box = gp.querySelector('.kzgd');
    if (!box) { box = document.createElement('div'); box.className = 'kzgd'; }
    // other modules put things right after the name too (the area chip, the check-in button); only move the box when it's
    // not already below the name and above the check-in button, so we never fight over the same spot
    var go = gp.querySelector('.kzgp-go');
    var ok = box.parentNode === h1.parentNode && (h1.compareDocumentPosition(box) & 4) && (!go || go.parentNode !== h1.parentNode || (box.compareDocumentPosition(go) & 4));
    if (!ok) h1.parentNode.insertBefore(box, go && go.parentNode === h1.parentNode && (h1.compareDocumentPosition(go) & 4) ? go : h1.nextSibling);
    try { var o1 = getComputedStyle(h1).order; if (box.style.order !== o1) box.style.order = o1; } catch (x) {}   // the page sorts its blocks with flex order
    if (box.__editing) return;
    var sig = id + '|' + (g.desc || '') + '|' + !!g.descToday;
    if (box.__sig === sig) return; box.__sig = sig;
    box.innerHTML = '<button type="button" class="kzgd-t' + (g.desc ? '' : ' empty') + '" data-gd-edit>' + (g.desc ? esc(g.desc) : 'Add a description') + '</button>' +
      (g.desc ? '<div class="kzgd-sw"><span>Show on Today</span><button type="button" role="switch" aria-checked="' + !!g.descToday + '" aria-label="Show the description on Today" data-gd-sw></button></div>' : '');
  }
  document.addEventListener('click', function (e) {
    var box = e.target.closest && e.target.closest('.kzgd'); if (!box) return;
    var id = gid(), g = goal(id); if (!g) return;
    if (e.target.closest('[data-gd-sw]')) { var on = !g.descToday; K.updateGoal(id, { descToday: on }); post({ type: 'haptic', n: 1 }); box.__sig = ''; page(); return; }
    if (e.target.closest('[data-gd-edit]')) {
      box.__editing = true;
      box.innerHTML = '<div class="kzgd-ed"><textarea maxlength="280" placeholder="Why this matters, or what it looks like when it’s done">' + esc(g.desc || '') + '</textarea><div class="r"><button type="button" class="ghost" data-gd-cancel>Cancel</button><button type="button" data-gd-save>Save</button></div></div>';
      var ta = box.querySelector('textarea'); try { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } catch (x) {}
      return;
    }
    if (e.target.closest('[data-gd-save]')) {
      var v = (box.querySelector('textarea').value || '').trim().slice(0, 280), patch = { desc: v };
      if (v && !g.desc && g.descToday == null) patch.descToday = true;   // a new description shows on Today unless you switch it off
      K.updateGoal(id, patch); box.__editing = false; box.__sig = ''; post({ type: 'haptic', n: 1 }); page(); return;
    }
    if (e.target.closest('[data-gd-cancel]')) { box.__editing = false; box.__sig = ''; page(); }
  });

  // ---------- Today ----------
  function today() {
    var gs = {}; all().forEach(function (g) { gs[g.id] = g; });
    [].forEach.call(document.querySelectorAll('#kzt2 .kzt-row[data-k]'), function (r) {
      var k = r.getAttribute('data-k') || '', m = k.match(/^(?:hab|goal|quit|k66):(.+)$/), g = m && gs[m[1]], tx = r.querySelector('.kzt-tx'); if (!tx) return;
      var want = g && g.descToday && g.desc ? g.desc : '', em = tx.querySelector(':scope > em.kzt-desc');
      if (want) { if (!em) { em = document.createElement('em'); em.className = 'kzt-desc'; tx.appendChild(em); } if (em.textContent !== want) em.textContent = want; }
      else if (em) em.remove();
    });
    var why = document.querySelector('.kze .kze-top .kze-why');
    if (why) {
      var run = (K.get('k66', null) || {}).run, g6 = run && gs[run.goal];
      if (!why.hasAttribute('data-orig')) why.setAttribute('data-orig', why.textContent);
      var w = g6 && g6.descToday && g6.desc ? g6.desc : why.getAttribute('data-orig');
      if (why.textContent !== w) why.textContent = w;
    }
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(function () { q = 0; page(); today(); }); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzgd, .kzgp-pop')) continue; soon(); return; } }).observe(document.body, { childList: true, subtree: true, characterData: true });
  ['kz:goals', 'kz:changed', 'kz:gnote', 'kz:k66'].forEach(function (n) { document.addEventListener(n, function () { setTimeout(soon, 0); }); });
  soon();
  }
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzmigweed-1214 ==== */ ;try{(function(){
  /* Dec 14 · the founder, his own data: "add 52 days to the quit weed because my data didn't transfer over. The past 52 days,
     consistently, no skips, no misses." Runs once. Only touches a quit whose name has "weed" in it, made in the last
     14 days (a fresh copy, like his), so nobody else's real streak is changed. Marks the 52 days before today clean
     and moves the start date back to the first of them. Today is left for him to check in. */
  function boot() { if (window.__kzmigw) return; if (!window.KZ || !document.body) { setTimeout(boot, 120); return; } window.__kzmigw = 1; run(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  function run() {
    var K = window.KZ; try { if (K.get('mig_weed52', null)) return; } catch (e) { return; }
    var all = (K.allGoals ? K.allGoals() : K.goals()) || [], today = K.today(), tk = K.key(today), cut = K.key(K.addDays(today, -14));
    var q = all.filter(function (g) { return g && (g.quit || g.kind === 'quit') && /weed/i.test(g.name || '') && !g.archived && (!g.created || String(g.created).slice(0, 10) >= cut); })[0];
    if (!q) return;
    var d = K.get('done', {}) || {}; d[q.id] = d[q.id] || {};
    var first = K.key(K.addDays(today, -52));
    for (var i = 1; i <= 52; i++) d[q.id][K.key(K.addDays(today, -i))] = 1;
    K.set('done', d);
    var gs = K.get('goals', null);
    if (gs && gs.length) { gs.forEach(function (g) { if (g.id === q.id) { if (!g.created || String(g.created).slice(0, 10) > first) g.created = first; if (g.slips && g.slips.length) g.slips = g.slips.filter(function (s) { return s < first || s >= tk; }); } }); K.set('goals', gs); }
    K.set('mig_weed52', { id: q.id, at: tk, first: first });
    try { document.dispatchEvent(new CustomEvent('kz:changed')); document.dispatchEvent(new CustomEvent('kz:goals')); } catch (e) {}
  }
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzsheetglass-1214 ==== */ ;try{(function(){
  /* Dec 14 · the founder: every button in the add sheet is glass (type switch, areas, When, Repeat, Time of day, ideas, Exact time,
     No specific time, the time box, Why I'm quitting, Milestones, Break it down). Picked ones are white glass.
     Glass here has no blur behind it: blur inside a scrolling sheet made iOS redraw and jump while you scrolled. */
  if (window.__kzsg) return; window.__kzsg = 1;
  var SH = '.kz-addsheet', Q8 = ':not(' + Array(780).join('#Q') + ')';
  var G = { bg: 'linear-gradient(160deg,rgba(255,255,255,.13),rgba(255,255,255,.05) 60%,rgba(255,255,255,.03))', bd: '1px solid rgba(255,255,255,.15)',
    sh: 'inset 0 1px 0 rgba(255,255,255,.22),inset 0 -1px 2px rgba(0,0,0,.25),0 4px 12px rgba(0,0,0,.32)', c: '#F2F2F5' };
  var W = { bg: 'linear-gradient(160deg,#FFFFFF,#EDEDF2 55%,#D9D9E0)', bd: '1px solid rgba(255,255,255,.9)',
    sh: 'inset 0 1px 0 #fff,inset 0 -2px 3px rgba(0,0,0,.14),0 0 14px rgba(255,255,255,.35),0 4px 12px rgba(0,0,0,.35)', c: '#111' };
  function tint(pc) { return { bg: 'linear-gradient(160deg,color-mix(in srgb,' + pc + ' 62%,rgba(255,255,255,.25)),color-mix(in srgb,' + pc + ' 34%,transparent))',
    bd: '1px solid color-mix(in srgb,' + pc + ' 70%,#fff)', sh: 'inset 0 1px 0 rgba(255,255,255,.35),inset 0 -2px 3px rgba(0,0,0,.18),0 0 12px color-mix(in srgb,' + pc + ' 45%,transparent),0 4px 12px rgba(0,0,0,.32)', c: '#fff' }; }
  var css = [
    SH + ' .kz-kindseg{background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.03))!important;border:1px solid rgba(255,255,255,.12)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 4px 14px rgba(0,0,0,.3)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',
    SH + ' .kz-kindseg button[aria-checked="true"]{background:' + W.bg + '!important;color:#111!important;-webkit-text-fill-color:#111!important;box-shadow:' + W.sh + '!important;border:0!important}',
    SH + ' .kz-kindseg button[aria-checked="false"]{background:transparent!important;color:#E5E5EA!important;-webkit-text-fill-color:#E5E5EA!important;box-shadow:none!important}',
    SH + ' [class*="picks"] button,' + SH + ' [data-q-pick],' + SH + ' .kzbd-btn,' + SH + ' .kzhb-btn,' + SH + ' .kz-morebtn,' + SH + ' .kzbd-add,' + SH + ' input[type="time"]{background:' + G.bg + '!important;border:' + G.bd + '!important;box-shadow:' + G.sh + '!important;color:' + G.c + '!important;-webkit-text-fill-color:' + G.c + '!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',
    SH + ' .kzhb-btn,' + SH + ' .kzbd-btn,' + SH + ' .kz-morebtn{border-radius:16px!important;padding-left:16px!important;padding-right:14px!important;box-sizing:border-box!important}',
    SH + ' .kz-moregrp.kzhb-open > .kzhb-btn,' + SH + ' .kzhb-btn[aria-expanded="true"],' + SH + ' .kzbd-btn[aria-expanded="true"],' + SH + ' .kz-morebtn[aria-expanded="true"]{border-color:rgba(255,255,255,.22)!important}',
    SH + ' label.kzr4-wf > .kz-label49{min-height:56px!important;box-sizing:border-box!important;padding:9px 44px 9px 16px!important;border-radius:14px!important;background:' + G.bg + '!important;border:' + G.bd + '!important;box-shadow:' + G.sh + '!important}',
    SH + ' .kz-btn.gold{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',
    /* Dec 14 · the founder: no grey card behind Why I'm quitting when it's closed; Milestones fills its border */
    'html body' + Q8 + ' ' + SH + ' label.kzr4-wf:not(.kzr4-open){background:none!important;padding:0!important;box-shadow:none!important;border:0!important}',
    'html body' + Q8 + ' ' + SH + ' label.kzr4-wf:not(.kzr4-open) > .kz-label49{margin:0!important;width:100%!important;border-radius:18px!important}',
    'html body' + Q8 + ' ' + SH + ' label.kzr4-wf.kzr4-open > .kz-label49{margin:-16px -16px 10px!important;width:calc(100% + 32px)!important;border-radius:18px 18px 14px 14px!important}',
    'html body' + Q8 + ' ' + SH + ' .kzbd{border:0!important}',
    'html body' + Q8 + ' ' + SH + ' .kzbd > .kzbd-btn{margin:0 -16px!important;width:calc(100% + 32px)!important;max-width:none!important;border-radius:22px!important;box-sizing:border-box!important}',
    'html body' + Q8 + ' ' + SH + ' .kzbd:has(> .kzbd-btn[aria-expanded="true"]) > .kzbd-btn{border-radius:22px 22px 14px 14px!important;margin-bottom:12px!important}',
    'html body' + Q8 + ' ' + SH + ' .kzbd:has(> .kzbd-btn[aria-expanded="false"]){background:none!important;box-shadow:none!important}',
    /* the seven day buttons fit the row as rounded glass squares */
    'html body' + Q8 + ' ' + SH + ' .kzrp-days{display:grid!important;grid-template-columns:repeat(7,minmax(0,1fr))!important;gap:6px!important;width:100%!important}',
    'html body' + Q8 + ' ' + SH + ' .kzrp-days button{width:100%!important;min-width:0!important;height:58px!important;padding:0!important;border-radius:16px!important;aspect-ratio:auto!important;margin:0!important;line-height:1.15!important;font-size:15px!important}',
    /* Achievements: no "you are here" circle on the trail */
    'html body' + Q8 + ' .kzcl-me{display:none!important}',
    /* the sheet scrolls on its own and never drags anything around it */
    SH + ' .kz-sheet-in{overscroll-behavior:contain!important;overflow-anchor:none!important}',
    SH + ' .kz-sheet-in *{overflow-anchor:none!important}'
  ].join('\n');
  function addCss() { if (document.getElementById('kzsg-css')) return; var st = document.createElement('style'); st.id = 'kzsg-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st); }
  function put(el, k, v) { if (el.style.getPropertyValue(k) !== v || el.style.getPropertyPriority(k) !== 'important') el.style.setProperty(k, v, 'important'); }
  function paint(el, s) { put(el, 'background', s.bg); put(el, 'border', s.bd); put(el, 'box-shadow', s.sh); put(el, 'color', s.c); put(el, '-webkit-text-fill-color', s.c); }
  function run() {
    q = 0; addCss();
    // Dec 14 · the founder: When and Repeat buttons float on their own (no dark track behind them)
    [].forEach.call(document.querySelectorAll(SH + ' .kz-chips49[data-t="twhen"], ' + SH + ' .kzrp-seg, ' + SH + ' .kz-chips49[data-t="tpart"]'), function (t) {
      put(t, 'background', 'transparent'); put(t, 'box-shadow', 'none'); put(t, 'border', '0'); put(t, 'padding', '0'); put(t, 'gap', '8px');
    });
    [].forEach.call(document.querySelectorAll(SH + ' .kz-chips49 button, ' + SH + ' .kz-tl-link, ' + SH + ' [data-q-pick], ' + SH + ' [class*="picks"] button, ' + SH + ' .kzhb-btn, ' + SH + ' .kzbd-btn, ' + SH + ' .kz-morebtn'), function (b) {
      var on = b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-checked') === 'true';
      var pc = b.style.getPropertyValue('--pc').trim();
      paint(b, on ? (pc ? tint(pc) : W) : G);
      if (/kzbd-btn|kzhb-btn|kz-morebtn/.test(b.className)) { put(b, 'padding-left', '16px'); put(b, 'padding-right', '14px'); put(b, 'box-sizing', 'border-box'); }
    });
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  function start() {
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest(SH)) { soon(); return; } }
    }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-checked', 'style', 'hidden', 'class'] });
    soon();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzringsun-1214 ==== */ ;try{(function(){
  /* Dec 14 · the founder: the ring around + starts neon yellow and turns into a sunset orange as the day fills in.
     The color follows the ring itself (a straight gradient can't), so it is drawn as short pieces, each its own color. */
  if (window.__kzrsun) return; window.__kzrsun = 1;
  var N = 48, R = 23, C = 2 * Math.PI * R, SEG = C / N;
  var STOPS = [[0, [110, 240, 255]], [0.5, [63, 169, 255]], [1, [26, 104, 240]]];   // Dec 22 (the founder): water blue, light to deep (was yellow to orange)
  function col(x) { for (var i = 1; i < STOPS.length; i++) if (x <= STOPS[i][0]) { var a = STOPS[i - 1], b = STOPS[i], t = (x - a[0]) / (b[0] - a[0]); return 'rgb(' + a[1].map(function (v, k) { return Math.round(v + (b[1][k] - v) * t); }).join(',') + ')'; } return 'rgb(26,104,240)'; }
  function pin(el, p, v) { if (el.style.getPropertyValue(p) !== v || el.style.getPropertyPriority(p) !== 'important') el.style.setProperty(p, v, 'important'); }
  function paint() {
    [].forEach.call(document.querySelectorAll('.kz-hadd > .kzrg'), function (g) {
      var fg = g.querySelector('.fg'); if (!fg) return;
      var off = parseFloat(fg.getAttribute('stroke-dashoffset')); var f = isNaN(off) ? 0 : Math.max(0, Math.min(1, 1 - off / C));
      pin(fg, 'visibility', 'hidden');
      var grp = g.querySelector('.kzseg');
      if (!grp) {
        grp = document.createElementNS('http://www.w3.org/2000/svg', 'g'); grp.setAttribute('class', 'kzseg'); grp.setAttribute('transform', 'rotate(-90 25 25)');
        var h = '';
        for (var i = 0; i < N; i++) h += '<circle cx="25" cy="25" r="' + R + '" stroke-dasharray="' + (SEG + 0.35).toFixed(3) + ' ' + C.toFixed(3) + '" stroke-dashoffset="' + (-i * SEG).toFixed(3) + '"></circle>';
        h += '<circle class="cap" cx="25" cy="25" r="' + R + '" stroke-dasharray="0.01 ' + C.toFixed(3) + '"></circle>';
        grp.innerHTML = h; g.appendChild(grp); pin(grp, 'transform', 'rotate(-90deg)'); pin(grp, 'transform-origin', '25px 25px'); pin(grp, 'transform-box', 'view-box');
        [].forEach.call(grp.children, function (c, i) { pin(c, 'fill', 'none'); pin(c, 'stroke-width', '3px'); pin(c, 'filter', 'none'); pin(c, 'stroke', c.classList.contains('cap') ? col(0) : col((i + 0.5) / N)); pin(c, 'stroke-linecap', c.classList.contains('cap') ? 'round' : 'butt'); pin(c, 'transition', 'opacity .25s'); });
      }
      var shown = f * N, sig = shown.toFixed(2);
      if (grp.__sig === sig) return; grp.__sig = sig;
      [].forEach.call(grp.children, function (c, i) {
        if (c.classList.contains('cap')) { pin(c, 'display', f > 0 ? 'inline' : 'none'); pin(c, 'opacity', '1'); return; }
        var part = Math.max(0, Math.min(1, shown - i));
        pin(c, 'display', part > 0 ? 'inline' : 'none'); pin(c, 'opacity', '1');
        c.setAttribute('stroke-dasharray', (part >= 1 ? SEG + 0.35 : SEG * part).toFixed(3) + ' ' + C.toFixed(3));
      });
      // round tip at the end of the arc, in the tip's color
      var tip = grp.__tip; if (!tip) { tip = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); tip.setAttribute('r', '1.5'); grp.appendChild(tip); grp.__tip = tip; }
      var ang = f * 2 * Math.PI; tip.setAttribute('cx', (25 + R * Math.cos(ang)).toFixed(3)); tip.setAttribute('cy', (25 + R * Math.sin(ang)).toFixed(3));
      pin(tip, 'fill', col(Math.max(0, f - 0.5 / N))); pin(tip, 'stroke', 'none'); pin(tip, 'display', f > 0 && f < 1 ? 'inline' : 'none');
    });
  }
  var raf = 0; function soon() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(); }); }
  function start() { soon(); (window.KZwatch || function (fn) { setInterval(fn, 400); })(soon); new MutationObserver(soon).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['stroke-dashoffset'] }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}


/* ==== kzpabar-1214 ==== */ ;try{(function(){
  /* Dec 14 · the founder: no "2 of 6 done · 4 left" under the bar; the bar alone, above Next up. Keep Next up right after the bar. */
  if (window.__kzpab) return; window.__kzpab = 1;
  var st = document.createElement('style'); st.textContent = 'html body:not(' + Array(800).join('#Q') + ') .kzpa-top .kzpa-line{display:none!important}html body:not(' + Array(800).join('#Q') + ') .kzpa-top{margin:10px 0 12px!important}';
  (document.head || document.documentElement).appendChild(st);
  function fix() { var top = document.querySelector('.kz-pday > .kzpa-top'), card = document.querySelector('.kz-pday > .kzpn'); if (top && card && top.nextElementSibling !== card) top.parentNode.insertBefore(card, top.nextSibling); }
  (window.KZwatch || function (f) { setInterval(f, 400); })(fix);
})();}catch(e){setTimeout(function(){throw e},0)}


/* ==== kzvnkb-1214 ==== */ ;try{(function(){
  /* Dec 14 · the founder's recording: tapping Type instead in Quick note pushed the whole screen up with the keyboard, so Cancel
     and Done went off the top and you couldn't get out. While the keyboard is up, the note screen fits the space above it
     (top and height follow the visible area), and the mic hides so the text and the buttons fit. */
  if (window.__kzvnkb) return; window.__kzvnkb = 1;
  var st = document.createElement('style'); st.textContent = '.kzvn.kzvn-kb .kzvn-mid,.kzvn.kzvn-kb .kzvn-wave{display:none!important}.kzvn.kzvn-kb{bottom:auto!important;padding-bottom:10px!important}.kzvn.kzvn-kb textarea{min-height:0!important}';
  (document.head || document.documentElement).appendChild(st);
  var vv = window.visualViewport;
  function place() {
    var o = document.querySelector('.kzvn'); if (!o) return;
    var kb = !!(vv && innerHeight - vv.height > 80) && document.activeElement && o.contains(document.activeElement);
    o.classList.toggle('kzvn-kb', kb);
    if (kb) { o.style.setProperty('top', vv.offsetTop + 'px', 'important'); o.style.setProperty('height', vv.height + 'px', 'important'); }
    else { o.style.removeProperty('top'); o.style.removeProperty('height'); }
  }
  if (vv) { vv.addEventListener('resize', place); vv.addEventListener('scroll', place); }
  document.addEventListener('focusin', function () { setTimeout(place, 50); setTimeout(place, 350); });
  document.addEventListener('focusout', function () { setTimeout(place, 50); setTimeout(place, 350); });
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kztodayglass-1214 ==== */ ;try{(function(){
  /* Dec 14 c · the founder ("make these glass" with circles on Today's habit, goal, quit and to-do blocks, the swipe Edit and
     Delete, and the Reminders sheet): all of them are glass now, and the words you tap to open a habit, goal or quit press
     in a little when you touch them. No blur behind any of it (blur in a scrolling list made iOS redraw and jump). */
  if (window.__kztg) return; window.__kztg = 1;
  var P = 'html body:not(' + Array(840).join('#Q') + ') ';
  var G = 'background:linear-gradient(165deg,rgba(255,255,255,.10),rgba(255,255,255,.04) 55%,rgba(255,255,255,.025))!important;border:1px solid rgba(255,255,255,.12)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 -1px 2px rgba(0,0,0,.25),0 8px 22px rgba(0,0,0,.35)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important';
  var B = 'background:linear-gradient(160deg,rgba(255,255,255,.15),rgba(255,255,255,.06) 60%,rgba(255,255,255,.04))!important;border:1px solid rgba(255,255,255,.16)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.24),inset 0 -1px 2px rgba(0,0,0,.25),0 4px 12px rgba(0,0,0,.32)!important;color:#F2F2F5!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important';
  var W = 'background:linear-gradient(160deg,#FFFFFF,#EDEDF2 55%,#D9D9E0)!important;border:1px solid rgba(255,255,255,.9)!important;box-shadow:inset 0 1px 0 #fff,inset 0 -2px 3px rgba(0,0,0,.14),0 0 14px rgba(255,255,255,.3),0 4px 12px rgba(0,0,0,.35)!important;color:#111!important;-webkit-text-fill-color:#111!important';
  var RED = 'background:linear-gradient(160deg,rgba(255,105,97,.55),rgba(255,69,58,.28))!important;border:1px solid rgba(255,140,130,.55)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.3),inset 0 -2px 3px rgba(0,0,0,.2),0 0 12px rgba(255,69,58,.3),0 4px 12px rgba(0,0,0,.35)!important;color:#fff!important';
  var css = [
    // Today: each block (66, habits, goals, quit, to-dos, done) and the Tonight card
    P + '#kzt2 .kzt-sec > ul,' + P + '#kzt2 .kztn-card{' + G + '}',
    P + '#kzt2 .kzt-sec > ul > li.kzt-row:not(.kzt-sw){background:transparent!important}',
    // the words that open a habit, goal or quit press in when touched
    P + '#kzt2 a.kzt-tx{transition:transform .25s cubic-bezier(.3,1.5,.5,1),opacity .2s!important;transform-origin:left center!important;will-change:transform}',
    P + '#kzt2 a.kzt-tx:active,' + P + '#kzt2 a.kzt-tx.kztg-press{transform:scale(.95)!important;opacity:.65!important}',
    // swipe actions
    P + '#kzt2 .kzt-edit{' + B + '}',
    P + '#kzt2 .kzt-del{' + RED + '}',
    // Reminders sheet
    P + '.kzn-sheet .kzn-card,' + P + '.kzn-sheet .kzn-prev{' + G + '}',
    P + '.kzn-sheet .kzn-seg,' + P + '.kzn-sheet .kznr-seg{' + G + ';box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 4px 14px rgba(0,0,0,.3)!important}',
    P + '.kzn-sheet .kzn-seg .kzn-chip:not(.on),' + P + '.kzn-sheet .kznr-seg button:not(.on):not([aria-pressed="true"]){background:transparent!important;box-shadow:none!important;border:0!important;color:#E5E5EA!important}',
    P + '.kzn-sheet .kzn-seg .kzn-chip.on,' + P + '.kzn-sheet .kznr-seg button.on,' + P + '.kzn-sheet .kznr-seg button[aria-pressed="true"]{' + W + '}',
    // goal page ··· menu: no grey card behind the buttons, they float
    P + '.kzgp-menu{background:transparent!important;border:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;padding:0!important;display:flex!important;flex-direction:column!important;gap:10px!important;overflow:visible!important}',
    P + '.kzgp-menu > button{' + B + ';box-shadow:inset 0 1px 0 rgba(255,255,255,.24),inset 0 -1px 2px rgba(0,0,0,.25),0 10px 26px rgba(0,0,0,.55)!important;margin:0!important}',
    P + '.kzgp-menu > button.red{' + RED + ';box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 0 12px rgba(255,69,58,.3),0 10px 26px rgba(0,0,0,.55)!important}',
    P + '.kzgp-menu > button.sep::before,' + P + '.kzgp-menu > button.sep::after{display:none!important}',
    // the big check-in button on a habit, goal or quit page: gold glass
    P + '.kzgp-go{background:linear-gradient(160deg,rgba(255,214,110,.62),rgba(235,192,85,.34) 55%,rgba(200,150,50,.26))!important;border:1px solid rgba(255,222,140,.65)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.45),inset 0 -2px 4px rgba(0,0,0,.18),0 0 18px rgba(235,192,85,.28),0 8px 22px rgba(0,0,0,.4)!important;color:#FFF7E0!important;-webkit-text-fill-color:#FFF7E0!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',
    P + '.kzgp-go svg,' + P + '.kzgp-go svg path{stroke:#FFF7E0!important;color:#FFF7E0!important}',
    P + '.kzn-sheet .kzx-test,' + P + '.kzn-sheet .kzn-card input[type="time"],' + P + '.kzn-sheet .kzn-row .tm{' + B + '}',
    // Dec 14 d · the founder: Today's quick to-do row is glass like the block under it
    P + '#kzt2 .kzt-sec > form.kzt-add{background:linear-gradient(170deg,rgba(255,255,255,.10),rgba(255,255,255,.075))!important;border:1px solid rgba(255,255,255,.12)!important;border-bottom:1px solid rgba(255,255,255,.07)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',
    // To-dos tab: every block (Anytime with its quick to-do row, Morning, Done...) is glass like Today
    P + 'ul.kzpa[data-p="day-list"] > li.kz-todo{background:rgba(255,255,255,.065)!important;border-left:1px solid rgba(255,255,255,.12)!important;border-right:1px solid rgba(255,255,255,.12)!important;border-top-color:rgba(255,255,255,.07)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',
    P + 'ul.kzpa[data-p="day-list"] > li.kz-todo.kzs-first:not(.kzpq-under){border-top:1px solid rgba(255,255,255,.12)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16)!important}',
    P + 'ul.kzpa[data-p="day-list"] > li.kz-todo.kzs-last{border-bottom:1px solid rgba(255,255,255,.12)!important;box-shadow:0 12px 20px -10px rgba(0,0,0,.5)!important}',
    P + 'ul.kzpa[data-p="day-list"] > li.kz-todo.kzs-first.kzs-last:not(.kzpq-under){box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 12px 20px -10px rgba(0,0,0,.5)!important}',
    P + 'ul.kzpa[data-p="day-list"] > li.kzpq-li form.kzpq{background:linear-gradient(170deg,rgba(255,255,255,.10),rgba(255,255,255,.07))!important;border:1px solid rgba(255,255,255,.12)!important;border-bottom:0!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',
    P + 'form.kzpq:not(.kzpq-li form){background:linear-gradient(170deg,rgba(255,255,255,.10),rgba(255,255,255,.07))!important;border:1px solid rgba(255,255,255,.12)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16)!important}',
    // the add sheet's month calendar: every day you can pick is a glass chip like the week row, picked ones white
    P + '.kz-mcal-g button[data-cal]:not([disabled]):not(.kzx-pk):not(.end):not(.in){' + B + ';box-shadow:inset 0 1px 0 rgba(255,255,255,.2),inset 0 -1px 2px rgba(0,0,0,.25),0 3px 8px rgba(0,0,0,.3)!important}',
    P + '.kz-mcal-g button[data-cal].kzx-pk,' + P + '.kz-mcal-g button[data-cal].end{' + W + '}',
    P + '.kz-mcal-g button[data-cal].today:not(.kzx-pk):not(.end){color:#F2C14E!important;-webkit-text-fill-color:#F2C14E!important}'
  ].join('\n');
  // Dec 14 c · the founder (the goal page jumped and bounced near the bottom while scrolling): no rubber-band bounce there
  if (/\/goal(\.html)?$/.test(location.pathname)) css += '\nhtml,body{overscroll-behavior-y:none!important}';
  var st = document.createElement('style'); st.id = 'kztg-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  // the check-in button carries its own strong styling, so the gold glass goes on it directly
  var GOLD = { 'background': 'linear-gradient(160deg,rgba(255,214,110,.62),rgba(235,192,85,.34) 55%,rgba(200,150,50,.26))', 'border': '1px solid rgba(255,222,140,.65)',
    'box-shadow': 'inset 0 1px 0 rgba(255,255,255,.45),inset 0 -2px 4px rgba(0,0,0,.18),0 0 18px rgba(235,192,85,.28),0 8px 22px rgba(0,0,0,.4)', 'color': '#FFF7E0', '-webkit-text-fill-color': '#FFF7E0' };
  function paintGo() {
    Array.prototype.forEach.call(document.querySelectorAll('.kzgp-go'), function (b) {
      var done = b.classList.contains('done');
      for (var k in GOLD) { if (done) { if (b.__kzgo) b.style.removeProperty(k); } else if (b.style.getPropertyValue(k) !== GOLD[k]) b.style.setProperty(k, GOLD[k], 'important'); }
      b.__kzgo = !done;
    });
  }
  var gq = 0; new MutationObserver(function () { if (!gq) gq = requestAnimationFrame(function () { gq = 0; paintGo(); }); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  paintGo();
  // iOS only shows :active on a touch that ends up a tap; this shows the press as soon as a finger lands
  var cur = null;
  function up() { if (cur) { cur.classList.remove('kztg-press'); cur = null; } }
  document.addEventListener('touchstart', function (e) { var a = e.target.closest && e.target.closest('#kzt2 a.kzt-tx'); up(); if (a) { cur = a; a.classList.add('kztg-press'); } }, { passive: true, capture: true });
  ['touchend', 'touchcancel', 'touchmove', 'scroll'].forEach(function (ev) { document.addEventListener(ev, up, { passive: true, capture: true }); });
})();}catch(e){setTimeout(function(){throw e},0)}

try{(function () {
  // Dec 15 · the founder: old code saved every planned to-do as Anytime, but the repeat template kept the real parts.
  // Any day whose plan is all Anytime gets its parts back from the template (matched by text, in order). Runs on open and after a restore.
  function repair() {
    var K = window.KZ; if (!K || !K.get || !K.set) return 0;
    var rep = K.get('planrepeat', null), plans = K.get('plans', null), n = 0;
    if (!rep || !Array.isArray(rep.items) || !plans || typeof plans !== 'object') return 0;
    if (!rep.items.some(function (x) { return x && x.part && x.part !== 'any'; })) return 0;
    Object.keys(plans).forEach(function (d) {
      var p = plans[d]; if (!p || !Array.isArray(p.items) || !p.items.length) return;
      if (rep.from && d < rep.from) return;
      if (p.items.some(function (x) { return x && x.part && x.part !== 'any'; })) return;
      var used = {};
      p.items.forEach(function (it) {
        if (!it || typeof it.txt !== 'string') return;
        var t = it.txt.trim().toLowerCase();
        for (var i = 0; i < rep.items.length; i++) {
          var r = rep.items[i]; if (used[i] || !r || String(r.txt || '').trim().toLowerCase() !== t) continue;
          used[i] = 1; if (r.part && r.part !== 'any') { it.part = r.part; n++; } break;
        }
      });
    });
    if (n) K.set('plans', plans);
    return n;
  }
  window.__kzPartRepair = repair;
  function hook() {
    var K = window.KZ; if (!K) return false;
    if (repair()) { try { document.dispatchEvent(new CustomEvent('kz:plans')); } catch (e) {} }
    if (K.importData && !K.importData.__kzpart) { var imp = K.importData, w = function () { var r = imp.apply(this, arguments); repair(); return r; }; for (var p in imp) w[p] = imp[p]; w.__kzpart = 1; K.importData = w; }
    return true;
  }
  if (!hook()) document.addEventListener('DOMContentLoaded', hook);
})();}catch(e){setTimeout(function(){throw e},0)}


/* ==== kzachclip-1216 ==== Dec 16 · the founder: on Achievements, medals scrolling up used to slide under the see-through
   top card and get smeared by its blur. Now a solid black backing sits behind the card and fades out just below it, so a
   medal passing under it is cleanly cut, never blurred. */
;try{(function(){
  if (window.__kzachclip) return; window.__kzachclip = 1;
  var st = document.createElement('style'); st.id = 'kzachclip-1216';
  var Q = ''; for (var i = 0; i < 30; i++) Q += ':not(#Q)';
  st.textContent = 'html body' + Q + ' .kzcl-hw::before{content:"";position:absolute;left:0;right:0;top:-2px;height:calc(var(--kzach-h,116px) + 28px);' +
    'background:linear-gradient(#000 0,#000 calc(100% - 28px),rgba(0,0,0,0) 100%);pointer-events:none;z-index:1}' +
    'html body' + Q + ' .kzcl-hw > .kzcl-hero{z-index:2}';
  (document.head || document.documentElement).appendChild(st);
  function size() { var h = document.querySelector('.kzcl-hw > .kzcl-hero'), w = h && h.parentNode; if (!h) return;
    var v = Math.round(h.getBoundingClientRect().bottom - w.getBoundingClientRect().top) + 'px'; if (w.style.getPropertyValue('--kzach-h') !== v) w.style.setProperty('--kzach-h', v); }
  var raf = 0; function soon() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; size(); }); }
  function go() { if (!/calendar/.test(location.pathname)) return; size(); setTimeout(size, 600); setTimeout(size, 1500); window.addEventListener('resize', soon); document.addEventListener('kz:changed', soon); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzlight-1216 ==== Dec 16 · the founder: "the app feels heavy and slow when scrolling", and on Achievements the top
   card still got cut by the blur. Every live background blur is redrawn on each scroll frame on the iPhone, so blurs that
   sit on solid black (where they change nothing you can see) are turned off:
   · each habit check circle had its own blur (20 on Today) over a dark card
   · the top bar stacked 6 blurs, but its black backing covers all except the lowest two
   · the Achievements top card blurred the solid black backing behind it
   Achievements: the card now sits above the top bar's fade, so its top edge is never dimmed or blurred. */
;try{(function(){
  if (window.__kzlight) return; window.__kzlight = 1;
  var Q = ''; for (var i = 0; i < 40; i++) Q += ':not(#Q)';
  var st = document.createElement('style'); st.id = 'kzlight-1216';
  st.textContent =
    'html body:not(' + Array(901).join('#Q') + ') #kzt2 .kzt-ck,html body:not(' + Array(901).join('#Q') + ') .kzt-ck{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' +
    'html body' + Q + ' .kzcl-hw > .kzcl-hero{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' +
    'html body' + Q + ' .kzcl-hw{z-index:50!important}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}


/* ==== kz66orange-1218 ==== Dec 18 · the founder: the 66 Day Challenge goes back to orange instead of yellow.
   The squares' own colours come from KZSUN (now orange to a red glow by day 66); this turns the card's gold
   details orange too: the next square's pulse, checkpoint and day 66 outlines, the checkpoint day and the button. */
;try{(function(){
  // Dec 21 · the founder: the squares are an ocean now, neon light blue on day 1 down to navy by day 66 (KZSUN). Outlines match.
  if (window.__kz66or) return; window.__kz66or = 1;
  var Q = 'html body:not(' + Array(901).join('#Q') + ') ';
  var st = document.createElement('style'); st.id = 'kz66orange-1218';
  st.textContent =
    Q + '.kze .kze-c.nx{box-shadow:inset 0 0 0 1.5px rgba(84,205,255,.45)!important;animation:kzsqEmbO 1.6s ease-in-out infinite!important}' +
    '@keyframes kzsqEmbO{0%,100%{box-shadow:inset 0 0 0 1.5px rgba(84,205,255,.4)}50%{box-shadow:inset 0 0 0 1.5px #54CDFF,0 0 10px rgba(84,205,255,.5)}}' +
    Q + '.kze .kze-c.cp:not(.on){box-shadow:inset 0 0 0 1.5px rgba(84,205,255,.55)!important}' +
    Q + '.kze .kze-c.end:not(.on){box-shadow:inset 0 0 0 1.5px #54CDFF!important}' +
    Q + '.kze .kze-gax b,' + Q + '#kzt2 .kzt-sec .kze .kze-gax span b{color:#54CDFF!important}' +
    Q + '.kze .kze-go,' + Q + '#kzt2 .kzt-sec .kze .kze-go{color:#FF8C42!important}' +
    Q + '.kze .kze-go svg,' + Q + '#kzt2 .kzt-sec .kze .kze-go svg{stroke:currentColor!important;color:#FF8C42!important}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}


/* ==== kzquiettop-1218 ==== Dec 18 · the founder: the top of Today is your one 66 Day habit, then your list.
   Dec 19 · the founder: the Quick note and Journal buttons sit right under the Today date, above the 66 card, and never move. The original row stays where other
   code expects it (hidden); the copy at the bottom passes each tap on to the real button. */
;try{(function(){
  if (window.__kzqt || !/^\/(index(\.html)?)?$/.test(location.pathname)) return; window.__kzqt = 1;
  var Q = 'html body:not(' + Array(401).join('#Q') + ') ';
  var st = document.createElement('style'); st.id = 'kzquiettop-1218';
  st.textContent = Q + '#kz-main > .kznx-q:not(.kzqt-row){display:none!important}' + Q + '.kznx-q.kzqt-row{margin:4px 16px 18px!important}';
  (document.head || document.documentElement).appendChild(st);
  var busy = 0;
  function place() {
    if (busy) return;
    var row = document.querySelector('#kz-main > .kznx-q:not(.kzqt-row)'), list = document.getElementById('kzt2'), main = document.getElementById('kz-main');
    if (!row || !list || !main || list.parentElement !== main) return;
    var copy = document.querySelector('.kzqt-row');
    var sig = row.innerHTML.length + '|' + row.className;
    if (copy && copy.__sig === sig && copy.nextElementSibling === main) return;
    busy = 1;
    if (!copy) { copy = document.createElement('div'); copy.addEventListener('click', function (e) {
      var b = e.target.closest('button, a'); if (!b) return; e.preventDefault(); e.stopPropagation();
      var i = [].indexOf.call(copy.querySelectorAll('button, a'), b), rr = document.querySelector('#kz-main > .kznx-q:not(.kzqt-row)'), real = rr && rr.querySelectorAll('button, a')[i];
      if (real) real.click(); }); }
    copy.className = row.className + ' kzqt-row';
    copy.innerHTML = row.innerHTML; copy.__sig = sig;
    if (copy.nextElementSibling !== main) main.parentNode.insertBefore(copy, main);
    busy = 0;
  }
  function start() {
    if (!document.getElementById('kz-main')) return;
    place(); setTimeout(place, 800); setTimeout(place, 2500);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) place(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzplanplus-1221 ==== */ ;try{(function(){
/* Dec 21 · UX review fix 02: on To-dos, + opens New to-do for the day you have selected in the week strip (Goal, Daily habit
   and Quit are still one tap away). The save button names the day, so nobody saves a to-do on the wrong day by accident. */
  if (window.__kzplanplus) return; window.__kzplanplus = 1;
  if (!/\/plan(\.html)?$/.test(location.pathname)) return;
  function K(){ return window.KZ; }
  function f(k){ return new Date(k + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); }
  function sel(){ var t = document.querySelector('[role="tab"][aria-selected="true"][data-day]'); return t ? t.getAttribute('data-day') : null; }
  function setSave(sh, txt){
    var btn = sh.querySelector('button[type="submit"]'); if (!btn) return;
    var s = btn.querySelector('[data-t="submit-l"]');
    if (s) { s.textContent = txt; return; }
    var tn = [].filter.call(btn.childNodes, function (x) { return x.nodeType === 3 && x.data.trim(); }).pop();
    if (tn) tn.data = txt;
  }
  function label(sh, day){
    var td = K().key(K().today()), tm = K().key(K().addDays(K().today(), 1));
    var txt = day === td ? 'Add to-do for today' : day === tm ? 'Add to-do for tomorrow' : 'Add to-do for ' + f(day);
    setSave(sh, txt); setTimeout(function () { if (sh.__kzppDay === day) setSave(sh, txt); }, 120);   // after the sheet finishes styling its button
  }
  function pickDay(sh, day, tries){
    var b = sh.querySelector('.kz-mcal-g button[data-cal="' + day + '"]');
    if (b) { b.click(); label(sh, day); return; }
    var nx = sh.querySelector('[data-calnav="1"]');
    if (nx && tries > 0) { nx.click(); setTimeout(function () { pickDay(sh, day, tries - 1); }, 0); }
  }
  function open(){
    var k = K(); if (!k || !k.openAdd) return false;
    var day = sel(), td = k.key(k.today()), tm = k.key(k.addDays(k.today(), 1));
    if (!day || day < td) day = td;
    k.openAdd();
    var sh = (K().addSheet && K().addSheet.el) || [].filter.call(document.querySelectorAll('.kz-addsheet'), function (x) { return !x.hidden; })[0]; if (!sh) return true;
    var kb = sh.querySelector('[data-kind="todo"]'); if (kb) kb.click();
    sh.__kzppDay = day;
    var w = sh.querySelector('[data-w="' + (day === td ? 'today' : day === tm ? 'tmr' : 'pick') + '"]'); if (w) w.click();
    if (day !== td && day !== tm) setTimeout(function () { pickDay(sh, day, 3); }, 60);   // after the date picker paints
    else label(sh, day);
    return true;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#kz-header .kz-hadd'); if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation(); open();
  }, true);
  // Changing the type or the day by hand puts the plain save label back
  document.addEventListener('click', function (e) {
    var sh = e.target.closest && e.target.closest('.kz-addsheet'); if (!sh || !sh.__kzppDay) return;
    if (e.isTrusted && e.target.closest('[data-kind],[data-w],[data-cal],[data-calnav]')) { sh.__kzppDay = null; var kd = sh.querySelector('[data-kind][aria-checked="true"]'); if (kd && kd.dataset.kind === 'todo') setTimeout(function () { setSave(sh, 'Add to-do'); }, 0); }
  }, true);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzreadable-1221 ==== */ ;try{(function(){
/* Dec 21 · UX review fix 05: days you can pick and small hints were so dim they looked switched off. Brighter neutral for
   available days and hints; the white outline still marks the selected day, and the darkest shade stays for things you can't tap. */
  if (window.__kzreadable) return; window.__kzreadable = 1;
  var Q = ':not(' + Array(41).join('#Q') + ')', M = 'html body' + Q + ' ';
  var st = document.createElement('style'); st.id = 'kzreadable-1221';
  st.textContent =
    M + '.kz-qc-card .kz-qc-back i{color:rgba(235,235,245,.8)!important}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}
