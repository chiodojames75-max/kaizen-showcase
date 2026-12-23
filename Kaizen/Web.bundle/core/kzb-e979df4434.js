/* ==== kzpa-1103b.js ==== */
;try {
/* Nov 3 b · the done chips stay on one line, shrinking as more parts finish; long names end in … (the founder).
   Nov 3 · Plan A "One clean list" (the founder: "it's the easiest to adjust … some people get out of order with stuff, and they
   still want to organize their thoughts"). Replaces Plan C (kzpn-1102c) on the Plan page:
   - no boxes; what's left is one list, each part of the day a small label ("Evening · now" in gold on today)
   - check off any row in any order; done rows leave the list; a part that's all done becomes a chip at the top
   - a line + bar at the top: "7 of 12 done · 5 left"; tap a chip to see (or hide) what you've done
   - drag to move still works (same rows, same order rules). Keeps kzpn-1102c's Plan tomorrow bits (multiplier text, kzpn-pm).
   Styles: kzpa-1103.css */
(function () {
  if (window.__kzpa1103) return; window.__kzpa1103 = 1;   // (1103b: same flag, replaces 1103)
  var showDone = {}, first = true, seen = {}, hold = {}, fresh = false;
  function nowPart() { var h = new Date().getHours(); try { if (window.KZ && KZ.now) h = new Date(KZ.now()).getHours(); } catch (e) {} return h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : h < 21 ? 'Evening' : 'Night'; }
  function set(el, a, v) { if (v == null) { if (el.hasAttribute(a)) el.removeAttribute(a); } else if (el.getAttribute(a) !== v) el.setAttribute(a, v); }
  function cls(el, c, on) { if (el.classList.contains(c) !== !!on) el.classList.toggle(c, !!on); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function run() {
    q = 0;
    if (document.documentElement.classList.contains('kzo-dragging') && !document.querySelector('.kzo-lift')) document.documentElement.classList.remove('kzo-dragging');   // Dec 14 b: never stuck after a cancelled drag
    if (document.documentElement.classList.contains('kzo-dragging')) { if (!run.__w) { run.__w = 1; (function w() { if (document.documentElement.classList.contains('kzo-dragging')) return requestAnimationFrame(w); run.__w = 0; soon(); })(); } return; }   // Dec 14 · the founder (moving to-dos showed a second "Anytime"): headings stay put while a to-do is lifted, then redraw once on drop
    [].forEach.call(document.querySelectorAll('.kz-pm-count'), function (pc) { var t = pc.textContent, u = t.replace(/\s*·\s*up to ×\d+.*$/, '').replace(/\s*·\s*\d+ more for ×\d+/, ''); if (u !== t) pc.textContent = u; });
    var pmOn = [].some.call(document.querySelectorAll('.kz-planmodal'), function (m) { return !m.hidden && m.getClientRects().length && getComputedStyle(m).visibility !== 'hidden' && getComputedStyle(m).opacity !== '0'; });
    cls(document.documentElement, 'kzpn-pm', pmOn);
    var ul = document.querySelector('[data-p="day-list"]'); if (!ul) return;
    cls(ul, 'kzpa', true); cls(ul, 'kzpn', false);
    // Dec 10 · the founder: a checked to-do goes to the bottom, under "Done", like Today (it used to stay where it was, or vanish).
    // Parts of the day are worked out in the list's own order (inline order from dragging, then page order); done rows are
    // then shown last by CSS (.kzpa-dn), and the first of them carries the "Done" label.
    var lis = [].slice.call(ul.querySelectorAll(':scope > li.kz-todo')).map(function (li, i) { return { li: li, i: i, o: parseFloat(li.style.order) || 0 }; }).sort(function (a, b) { return a.o - b.o || a.i - b.i; }).map(function (x) { return x.li; });
    var parts = [], cur = null;
    lis.forEach(function (li) { if (li.hasAttribute('data-kzlab') || !cur) { cur = { lab: li.getAttribute('data-kzlab') || 'Anytime', rows: [] }; parts.push(cur); } cur.rows.push(li); });
    var sel = document.querySelector('[data-p="week"] [aria-selected="true"]'), day = sel ? sel.getAttribute('data-day') : '';
    var tk = ''; try { tk = KZ.key(KZ.today()); } catch (e) {}
    var isToday = !!(sel && (sel.classList.contains('kzwf-today') || day === tk)), np = isToday ? nowPart() : '';
    fresh = run.__day !== day; run.__day = day;   // a day you just opened: what's done is already done
    var total = lis.length, doneN = 0, doneRows = [];
    parts.forEach(function (p) {
      var firstShown = null;
      p.rows.forEach(function (r) {
        var dn = r.classList.contains('done'), id = day + '|' + (r.getAttribute('data-kzk') || r.textContent);
        if (dn) doneN++;
        if (dn && !seen[id]) { seen[id] = 1; if (!first && !fresh) { hold[id] = 1; setTimeout(function () { delete hold[id]; soon(); }, 900); } } else if (!dn) { delete seen[id]; delete hold[id]; }
        var down = dn && !hold[id];   // a row you just checked stays a moment (a quick tap can undo it), then drops to Done
        if (down && !r.classList.contains('kzpa-dn') && !first && !fresh) { r.classList.add('kzpa-mv'); setTimeout(function () { r.classList.remove('kzpa-mv'); }, 450); }
        cls(r, 'kzpa-dn', down); cls(r, 'kzpa-hide', false); cls(r, 'kzpa-now', p.lab === np && !down);
        if (down) doneRows.push(r); else if (!firstShown) firstShown = r;
      });
      p.rows.forEach(function (r) { if (r.classList.contains('kzpa-dn')) return; set(r, 'data-kzpah', r === firstShown ? p.lab + (p.lab === np ? ' · now' : '') : null); cls(r, 'kzpa-h', r === firstShown); });
    });
    doneRows.sort(function (a, b) { return lis.indexOf(a) - lis.indexOf(b); });
    doneRows.forEach(function (r, k) { set(r, 'data-kzpah', k === 0 ? 'Done' : null); cls(r, 'kzpa-h', k === 0); });
    if (!document.getElementById('kzpa-done-css')) { var cs0 = document.createElement('style'); cs0.id = 'kzpa-done-css';
      cs0.textContent = 'html body ul.kzpa[data-p="day-list"] > li.kz-todo.kzpa-dn{order:999999!important}html body ul.kzpa[data-p="day-list"] > li.kz-todo.kzpa-mv{animation:kzpaMv .4s ease both}@keyframes kzpaMv{from{opacity:0}to{opacity:1}}';
      (document.head || document.documentElement).appendChild(cs0); }
    var sd = false, chips = [], looseDone = 0;
    // the top: count, bar, chips
    var host = ul.parentNode, top = host.querySelector(':scope > .kzpa-top');
    if (!top) { top = document.createElement('div'); top.className = 'kzpa-top'; host.insertBefore(top, ul); }
    var left = total - doneN, pc = total ? Math.round(doneN / total * 100) : 0;
    var h = '';
    if (total) {
      h += '<div class="kzpa-line"><b>' + doneN + ' of ' + total + ' done</b><span>' + (left ? left + ' left' : 'All done') + '</span></div><div class="kzpa-bar"><i style="width:' + pc + '%"></i></div>';
      var cs = chips.map(function (c) { return '<button type="button" class="kzpa-chip" data-kzpa-sd><i></i><span>' + esc(c.lab) + ' · ' + c.n + '</span></button>'; });
      if (looseDone) cs.push('<button type="button" class="kzpa-chip" data-kzpa-sd><i></i><span>' + looseDone + ' more done</span></button>');
      if (cs.length) h += '<div class="kzpa-chips" data-n="' + (cs.length + (sd ? 1 : 0)) + '">' + cs.join('') + (sd ? '<button type="button" class="kzpa-chip kzpa-hd" data-kzpa-sd><span>Hide</span></button>' : '') + '</div>';
      // Dec 8 · the founder: the extra 'Everything's done' line pushed the whole list down when the last item was checked; the 'All done' above says it already
    }
    if (top.__h !== h) { top.__h = h; top.innerHTML = h; }
    first = false;
    cls(top, 'kzpa-sd', sd); top.__day = day;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-kzpa-sd]'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); var t = b.closest('.kzpa-top'), d = t ? t.__day : '';
    showDone[d] = !showDone[d]; try { navigator.vibrate(4); } catch (er) {} run();
  }, true);
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var m = ms[i], t = m.target; if (t.closest && t.closest('.kzpa-top')) continue; if (m.type === 'childList' && (function () { var u = document.querySelector('[data-p="day-list"]'); return !!u && (t === u || t === u.parentNode || [].some.call(m.addedNodes, function (a) { return a === u || (a.contains && a.contains(u)); })); })()) { queueMicrotask(function () { queueMicrotask(function () { if (q) { cancelAnimationFrame(q); q = 0; } run(); }); }); return; }   /* Dec 15 b: a redrawn list gets its headings before it is painted (it showed one frame without them, and the page jumped) */ if (m.type === 'attributes' && t.tagName === 'LI' && t.closest && t.closest('ul.kzpa') && (m.attributeName === 'data-kzpah' || (m.attributeName === 'class' && !/\bdone\b/.test(m.oldValue || '') === !t.classList.contains('done')))) continue; if (m.type === 'attributes' && t.tagName === 'UL' && t.classList.contains('kzpa') && m.attributeName === 'class') continue; soon(); return; } })
    .observe(document.body, { childList: true, subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'aria-selected', 'hidden', 'style', 'data-kzpah'] });
  setInterval(soon, 60000); soon();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzwk-1103.js ==== */
;try {
/* Nov 3 · Plan week strip, mockup B "Progress rings" (the founder). Each day with tasks gets a thin ring around its date that fills
   gold as the day's tasks get done; days with nothing are dimmed; no dots. Reads the same tasks the strip already counts
   (to-dos for that day + that day's plan). Styles: kzwk-1103.css */
(function () {
  if (window.__kzwk1103) return; window.__kzwk1103 = 1;
  function pct(k) {
    var K = window.KZ; if (!K || !K.todosFor) return null;
    var td = [], pl = [];
    try { td = K.todosFor(k) || []; } catch (e) {}
    try { var p = K.plan && K.plan(k); pl = p && p.items ? p.items : []; } catch (e) {}
    var tot = td.length + pl.length, dn = td.filter(function (t) { return t.done; }).length + pl.filter(function (x) { return x.done; }).length;
    if (!tot) { var past = 0; try { past = K.todosDoneOn ? K.todosDoneOn(k).length : 0; } catch (e) {} return past ? 100 : -1; }
    return Math.round(dn / tot * 100);
  }
  function run() {
    [].forEach.call(document.querySelectorAll('.kz-week7 > button[data-day]'), function (b) {
      var p = pct(b.getAttribute('data-day')); if (p === null) return;
      var v = p < 0 ? 'none' : p >= 100 ? 'full' : 'some', s = String(Math.max(p, 0));
      if (b.getAttribute('data-kzwr') !== v) b.setAttribute('data-kzwr', v);
      var n = b.querySelector('b'); if (n && n.style.getPropertyValue('--kzwr') !== s + '%') n.style.setProperty('--kzwr', s + '%');
    });
  }
  var q = 0; function soon() { if (!q) { q = 1; requestAnimationFrame(function () { q = 0; run(); }); } }
  function start() {
    run();
    new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) if (m[i].type === 'childList') { soon(); return; } }).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('click', function () { setTimeout(run, 60); }, true);
    document.addEventListener('visibilitychange', run);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzinput-1104.js ==== */
;try {
/* Nov 4: the add sheet's title follows the To-do tab ("New to-do"); it kept the previous tab's title. The to-do hint drops "e.g." to match Quit's */
(function () {
  function fix(s) { if (!s.classList.contains('kzk-todo')) return; var h = s.querySelector('h2.kz-t49'); if (h && h.textContent !== 'New to-do') h.textContent = 'New to-do';
    var i = s.querySelector('input.kzta-in'); if (false && i) i.placeholder = i.placeholder.replace(/^e\.g\. /, ''); }
  function watch(s) { if (s.__kzin) return; s.__kzin = 1; fix(s); new MutationObserver(function () { fix(s); }).observe(s, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true, characterData: true }); }
  function scan() { [].forEach.call(document.querySelectorAll('.kz-addsheet'), watch); }
  scan(); new MutationObserver(scan).observe(document.body, { childList: true });
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzgm-1104.js ==== */
;try {
/* Nov 4 (the founder: "Delete is where the back would be"): in the goal menu, Delete moves up to the header, across from the
   goal's name, away from where a thumb lands to swipe the sheet away. It still asks twice, and the second tap only
   counts 0.6 s after the first, so a double tap can't delete a goal. */
(function () {
  if (window.__kzgm1104) return; window.__kzgm1104 = 1;
  function lift(m) {
    if (m.__kzgm4) return; var hd = m.querySelector('.kzgm-hd'), del = m.querySelector('.kzm-it[data-k="del"]'); if (!hd || !del) return;
    m.__kzgm4 = 1; m.classList.add('kzgm4');
    // keep the header where it is (the tile layout keys off it), just put the name in a span and Delete beside it
    if (!hd.querySelector('.kzgm4-nm')) { var nm = document.createElement('span'); nm.className = 'kzgm4-nm'; nm.textContent = hd.textContent; hd.textContent = ''; hd.appendChild(nm); }
    var grp = del.parentNode; hd.appendChild(del); del.classList.add('kzgm4-del');
    if (grp && grp !== m && !grp.querySelector('.kzm-it')) grp.classList.add('kzgm4-empty');
  }
  function run() { q = 0; [].forEach.call(document.querySelectorAll('.kzm.kzgm'), lift); }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
  soon();
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.kzm-it[data-k="del"]'); if (!b) return;
    if (!b.classList.contains('sure')) { b.__kzSureAt = Date.now(); return; }
    if (Date.now() - (b.__kzSureAt || 0) < 600) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzpmadd-1104.js ==== */
;try {
/* Nov 4 (the founder: "add as many tasks as you want" on Plan tomorrow): there was never a cap, but it felt like one.
   "Add a task" now takes every tap: the app-wide double-tap guard (kzlock, 600 ms) matched it by its data-t, so a
   quick second tap was dropped. Each tap gets its own key for that guard; Lock in my plan keeps the guard.
   The 2 / 4 / 6 / 8 / 10+ row (the old XP multiplier) is hidden in kzpmadd-1104.css. */
(function () {
  if (window.__kzpmadd) return; window.__kzpmadd = 1;
  var n = 0, held = null;
  window.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-t="pm-add"]'); if (!b) return;
    held = b; b.setAttribute('data-t', 'pm-add-' + (++n));   // the guard keys on this, so every tap looks new to it
  }, true);
  document.addEventListener('click', function () { if (held) { held.setAttribute('data-t', 'pm-add'); held = null; } }, true);   // runs after the guard
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzsb-1106.js ==== */
;try {
/* Nov 6 · copy of kzsb-1103c: the Milestones box on Progress also has the class .kzm, so opening the medals counted as an open
   sheet (tab bar hidden, page scroll locked: the founder got stuck). Milestones are now excluded. */
/* Nov 3 c · also tells the app to hide its own tab bar (the phone's bar is native, not this page's).
   Nov 3 b · also the add sheet (New to-do, Quit…), edit sheets and any open dialog (the founder's Quit screenshot).
   Nov 3 · the founder: the tab bar (Today / Plan / Growth / Progress / Me) sometimes showed on top of a sheet (timer, quick menu,
   goal menu) and the sheets left room for it at the bottom. While any sheet is open the bar now goes away (html.kzsb), and
   it comes back a moment after the sheet closes so it can't flash through the closing animation. Styles: kzsb-1103.css */
(function () {
  if (window.__kzsb1103) return; window.__kzsb1103 = 1;
  var de = document.documentElement, off = 0, q = 0;
  var KNOWN = '.kztm-pick.on, .kz-planmodal:not([hidden]), .kzm:not([hidden]):not(.kza .kzm):not(.kza > .kzm), .kzf-qs.on, .kzf-qs:not([hidden]) .kzf-qs-in, .kz-addsheet:not([hidden]), .kzo-sheet, [role=dialog]:not([hidden]), dialog[open]';
  function vis(x) {
    for (var e = x; e && e !== document.body; e = e.parentElement) { var c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; }
    return true;
  }
  function sheetOpen() {
    var vh = innerHeight, vw = innerWidth, k = document.querySelectorAll(KNOWN);
    for (var i = 0; i < k.length; i++) { var r = k[i].getBoundingClientRect(); if (r.height > 40 && vis(k[i])) return true; }
    var all = document.body.querySelectorAll('div, section, aside, dialog, form');
    for (var j = 0; j < all.length; j++) { var x = all[j];
      if (x.closest('.kz-tabbar')) continue;
      var r2 = x.getBoundingClientRect(); if (r2.width < vw * .9 || r2.height < vh * .22 || r2.top < vh * .12 || Math.abs(r2.bottom - vh) > 3) continue;
      var c = getComputedStyle(x); if (c.position !== 'fixed' && c.position !== 'absolute') continue;
      if ((parseInt(c.zIndex, 10) || 0) < 50) continue;
      if (vis(x)) return true; }
    return false;
  }
  // Nov 3 c · on the phone the tab bar is the app's own (native) bar: tell the app to hide it, the same message other sheets
  // send (pageScroll on:false hides the bar and holds the page still; on:true brings both back)
  var told = null;
  function post(open) { try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'pageScroll', on: !open }); } catch (e) {} }
  // the founder's phone still showed the bar over the timer, so while a sheet stays open the hide is repeated (harmless if it's hidden)
  var again = 0;
  function tell(open) { if (told === open) return; told = open; post(open); clearInterval(again); if (open) again = setInterval(function () { if (told === true && !document.hidden) post(true); }, 700); }
  function run() {
    q = 0; var o = sheetOpen();
    if (o) { clearTimeout(off); off = 0; if (!de.classList.contains('kzsb')) de.classList.add('kzsb'); tell(true); }
    else if (de.classList.contains('kzsb') && !off) off = setTimeout(function () { off = 0; if (!sheetOpen()) { de.classList.remove('kzsb'); tell(false); } }, 380);
  }
  function soon() { if (!q) { q = 1; requestAnimationFrame(run); } }
  function start() {
    run();
    new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) { var t = m[i].target; if (t === de) continue; var e = t.nodeType === 1 ? t : t.parentElement; if (e && e.closest && e.closest('#kzt2, #kz-today-s1 > .kz-wrap49, .kzmx-sc, .kz-week7, .kztb, .kzcl-hw, .kzsc')) continue;   /* Dec 16 · the top bar fade and the Achievements trail change while you scroll; they never open a sheet */ soon(); return; } })
      .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style', 'open', 'aria-hidden'] });
    document.addEventListener('click', function () { soon(); setTimeout(soon, 120); setTimeout(soon, 400); }, true);
    addEventListener('resize', soon);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzsheets-1106.js ==== */
;try {
/* Nov 6 · the founder picked sheet mockups: Journal C (write first), Timer B + Stopwatch C under one shared tab header,
   Goal options C (goal first). Restyles the existing sheets; every action still goes through the sheets' own buttons
   or the same saves (K.addNote, the 'journal' map) so nothing about what gets stored changes. Styles: kzsheets-1106.css */
(function () {
  var K = window.KZ; if (window.__kzsh6) return; window.__kzsh6 = 1;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var clean = function (t) { return String(t || '').replace(/\s*NEXT\s*$/, '').trim(); };

  /* ---------- Timer B / Stopwatch C ---------- */
  var RING = '<div class="kzs6-ring" aria-hidden="true"><svg viewBox="0 0 240 240"><circle cx="120" cy="120" r="104" fill="none" stroke="#2C2C2E" stroke-width="12"/>' +
    '<path d="M120 28v10M212 120h-10M120 212v-10M28 120h10" stroke="#48484A" stroke-width="2" stroke-linecap="round"/></svg><div><b>0:00</b><span>counts up</span></div></div>';
  function timer(ps) {
    var body = ps.querySelector('.kztm-body'), go = ps.querySelector('[data-kztm-go]'); if (!body || !go) return;
    if (!ps.querySelector('.kzs6-ring')) { var r = document.createElement('div'); r.className = 'kzs6-rw'; r.innerHTML = RING; body.insertBefore(r, body.firstChild); }
    var on = ps.classList.contains('kztmd-on'), d = ps.querySelector('.kztmd'), n = d ? parseInt(d.getAttribute('aria-valuenow'), 10) || 0 : 0;
    var lab = on ? (n > 0 ? 'Start ' + (n >= 60 && n % 60 === 0 ? (n / 60) + ' hr' : n + ' min') : 'Start') : 'Start';
    if (go.textContent !== lab) go.textContent = lab;
  }
  /* ---------- Journal C: write first ---------- */
  function journal(s) {
    var pane = s.querySelector('.kzf-qs-in'); if (!pane || pane.querySelector('.kzj6')) return;
    var x = pane.querySelector('[data-q="x"]'), qq = pane.querySelector('[data-q="q"]'), qa = pane.querySelector('[data-q="a"]');
    if (!x || !K || !K.addNote) return;
    var question = qa ? (qa.querySelector('span') || qa).textContent.trim() : '';
    var day = K.key ? K.key(K.today()) : new Date().toISOString().slice(0, 10);
    var ans = function () { var m = K.get('journal', {}) || {}; return m[day] || ''; };
    s.classList.add('kzj6-on');
    var w = document.createElement('div'); w.className = 'kzj6';
    w.innerHTML = '<div class="kzj6-top"><button type="button" data-j6="x">Cancel</button><span>Journal</span><button type="button" data-j6="save" disabled>Save</button></div>' +
      '<div class="kzj6-chips" role="tablist" aria-label="What to add">' +
      '<button type="button" role="tab" data-j6m="note" aria-selected="true">Note</button>' +
      (qa ? '<button type="button" role="tab" data-j6m="ask" aria-selected="false">Question</button>' : '') +
      (qq ? '<button type="button" data-j6m="quote">Quote</button>' : '') + '</div>' +
      '<p class="kzj6-q" hidden>' + esc(question) + '</p>' +
      '<label class="kzj6-sr" for="kzj6-ta">Journal entry</label><textarea id="kzj6-ta" class="kzj6-ta" rows="6" maxlength="2000" placeholder="What’s on your mind?"></textarea>' +
      '<p class="kzj6-msg" aria-live="polite">Saved to Journal → Notes. Private to you.</p>';
    pane.insertBefore(w, pane.firstChild);
    var ta = w.querySelector('textarea'), save = w.querySelector('[data-j6="save"]'), msg = w.querySelector('.kzj6-msg'), qp = w.querySelector('.kzj6-q'), mode = 'note';
    function setMode(m) {
      mode = m; [].forEach.call(w.querySelectorAll('[data-j6m]'), function (b) { if (b.hasAttribute('aria-selected')) b.setAttribute('aria-selected', String(b.getAttribute('data-j6m') === m)); });
      qp.hidden = m !== 'ask'; ta.placeholder = m === 'ask' ? 'Anything on your mind.' : 'What’s on your mind?';
      if (m === 'ask') { ta.value = ans(); msg.textContent = ans() ? 'Saved. You can change it any time today.' : 'Saved to Journal → Reflections. Private to you.'; }
      else { if (ta.value === ans()) ta.value = ''; msg.textContent = 'Saved to Journal → Notes. Private to you.'; }
      upd();
    }
    function upd() { var v = ta.value.trim(); save.disabled = !v || (mode === 'ask' && v === ans()); }
    ta.addEventListener('input', upd);
    w.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; e.stopPropagation();
      var m = b.getAttribute('data-j6m');
      if (m === 'quote') { qq.click(); return; }
      if (m) { setMode(m); return; }
      if (b.getAttribute('data-j6') === 'x') { x.click(); return; }
      if (b.getAttribute('data-j6') === 'save') {
        var v = ta.value.trim(); if (!v) return;
        try {
          if (mode === 'ask') { var mm = K.get('journal', {}) || {}; mm[day] = v; K.set('journal', mm); try { K.track('kz_reflection_saved', { length: v.length }); } catch (er) {} }
          else K.addNote(v);
          ['kz:changed', 'kz:notes'].forEach(function (n) { document.dispatchEvent(new CustomEvent(n)); });
          post({ type: 'dirty' }); post({ type: 'haptic', n: 2 });
          save.disabled = true; save.textContent = 'Saved'; msg.textContent = mode === 'ask' ? 'Saved to your journal.' : 'Saved to Journal → Notes.';
          setTimeout(function () { x.click(); }, 700);
        } catch (er) { msg.textContent = 'Couldn’t save. Try again.'; }
      }
    });
  }
  /* ---------- Goal options C: goal first ---------- */
  var ICON = { up: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>' };
  function goalInfo(name) {
    try { var gs = (K.allGoals ? K.allGoals() : K.goals ? K.goals() : []) || [], g = gs.filter(function (x) { return x && !x.archived && clean(x.title || x.name) === name; })[0]; if (!g) return '';
      var bits = []; if (g.due) { var dd = Math.round((new Date(g.due + 'T12:00') - new Date(K.key(K.today()) + 'T12:00')) / 864e5); if (!isNaN(dd)) bits.push(dd > 1 ? dd + ' days left' : dd === 1 ? 'Due tomorrow' : dd === 0 ? 'Due today' : 'Past due'); }
      var tk = K.key(K.today()), done = (K.get('done', {}) || {})[g.id]; bits.push(done && done[tk] ? 'Worked on today' : 'Not yet today'); return bits.join(' · ');
    } catch (e) { return ''; } }
  /* No nodes are moved (the menu's own code rebuilds its groups): the order and the layout are CSS (kzsheets-1106.css),
     here only labels and the info line. */
  function goal(m) {
    if (!m.querySelector('[data-k="view"]') || !m.querySelector('[data-k="del"]') || !m.classList.contains('kzgm')) return;
    if (!m.classList.contains('kzg6')) m.classList.add('kzg6');
    var nm = m.querySelector('.kzgm4-nm') || m.querySelector('.kzgm-hd');
    if (nm && !nm.querySelector('*')) { var c = clean(nm.textContent); if (nm.textContent !== c) nm.textContent = c;
      var info = goalInfo(c); if (nm.getAttribute('data-kzg6i') !== info) nm.setAttribute('data-kzg6i', info); }
    var al = m.getAttribute('aria-label') || '', al2 = 'Actions for ' + clean(al.replace(/^Actions for\s+/, '')); if (al !== al2) m.setAttribute('aria-label', al2);
    var v = m.querySelector('[data-k="view"] > span'); if (v && v.textContent !== 'View goal') v.textContent = 'View goal';
    var w = m.querySelector('[data-k="won"] > span'); if (w && w.textContent !== 'Achieved') w.textContent = 'Achieved';
    ['up', 'down'].forEach(function (k) { var b = m.querySelector('[data-k="' + k + '"]'), l = k === 'up' ? 'Move up' : 'Move down'; if (b && b.getAttribute('aria-label') !== l) b.setAttribute('aria-label', l); });
  }
  function run() {
    q = 0;
    [].forEach.call(document.querySelectorAll('.kztm-pick.on .kztm-ps'), timer);
    [].forEach.call(document.querySelectorAll('.kzf-qs'), journal);
    [].forEach.call(document.querySelectorAll('.kzm.kzs.kzgm'), goal);
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(function () { requestAnimationFrame(run); }); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzj6, .kzs6-rw')) continue; soon(); return; } })
    .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-valuenow'] });
  document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('.kztm-ps')) soon(); }, true);
  soon();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzv1-1110.js ==== */
;try {
/* Nov 10 (v1 simplification): Kaizen 66 is the only mountain.
   Every other daily habit is a plain checklist row: no altitude, no checkpoints, no climb art.
   Display only: nothing in saved data changes, so a habit's history is still there if it becomes the Kaizen 66. */
(function () {
  var K = window.KZ; if (!K || window.__kzv1) return; window.__kzv1 = 1;
  var D = document, H = D.documentElement; H.classList.add('kzv1');
  function live66() { try { var st = K.k66 && K.k66.state(), r = st && st.run; return r && (r.state === 'live' || !r.state) && r.goal ? r.goal : null; } catch (e) { return null; } }
  function goals() { try { return K.goals() || []; } catch (e) { return []; } }
  function byId(id) { var gs = goals(); for (var i = 0; i < gs.length; i++) if (gs[i].id === id) return gs[i]; return null; }
  function isHabit(g) { return g && !g.quit && !(K.bd && K.bd.isMs && K.bd.isMs(g)) && !(g.ms && g.ms.length) && g.kind !== 'todo'; }   // anything that climbs today (daily or legacy 'long' with a daily step)
  function idOf(row) { if (row.dataset.goal) return row.dataset.goal; var b = row.querySelector('[data-kz-done]'); return b ? b.getAttribute('data-kz-done') : ''; }
  function hide(e, on) { if (on) { if (e.style.getPropertyValue('display') !== 'none') e.style.setProperty('display', 'none', 'important'); } else if (e.style.getPropertyValue('display') === 'none') e.style.removeProperty('display'); }
  function setText(el, t) { if (el.textContent !== t) el.textContent = t; }

  function rows(L) {
    [].forEach.call(D.querySelectorAll('.kz-goal'), function (row) {
      var id = idOf(row), g = id && byId(id); if (!g) return;
      var plain = isHabit(g) && id !== L;
      row.classList.toggle('kzv1-plain', plain);
      [].forEach.call(row.querySelectorAll('.kzc-line, .kz-gstage, .kzmgc-sub, .kzmgc-bar, .kz-gdots'), function (e) { hide(e, plain); });
      var body = row.querySelector('.kz-gbody'); if (!body) return;
      var s = body.querySelector(':scope > .kzv1-step');
      if (!plain) { if (s) s.remove(); return; }
      var t = (g.step || g.mini || '').trim(); if (!t || t === g.name) { if (s) s.remove(); return; }
      var shown = [].some.call(body.querySelectorAll('span, p, em, small'), function (e) { return e !== s && !e.contains(s) && e.getClientRects().length && e.style.display !== 'none' && e.textContent.trim() === t; });
      if (shown) { if (s) s.remove(); return; }   // the row already says it
      if (!s) { s = D.createElement('span'); s.className = 'kzv1-step'; var nm = body.querySelector('.kz-gname'); if (nm) nm.insertAdjacentElement('afterend', s); else body.appendChild(s); }
      setText(s, t);
    });
  }

  // Nov 11 · the founder: every goal keeps its own mountain on its goal page; only the lists (Today, My goals) stay plain.
  function goalPage(L) {
    if (!D.getElementById('kz-goalpage')) return;
    H.classList.remove('kzv1-gp-plain');
    ['kzmx-scene', 'kzmx-pager'].forEach(function (k) { var e = D.getElementById(k); if (e) hide(e, false); });
    [].forEach.call(D.querySelectorAll('.kzmx-miss, .kz-g1stats > div'), function (e) { hide(e, false); });
  }

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function idIn(a) { return ((a.getAttribute('href') || '').match(/id=([^&]+)/) || [])[1] || ''; }
  // Nov 11 · the founder: on Growth the Kaizen 66 is THE mountain - big and centered. The other climbs are still there, one tap down.
  function hero(root, L) {
    var h = root.querySelector('.kzv1-hero'), car = root.querySelector('.kzmx-car');
    var run = L && car && [].filter.call(car.querySelectorAll('.kzmx-tile'), function (t) { return idIn(t) === L; })[0];
    if (!run || !K.mtnScene) { if (h) h.remove(); if (car) hide(car, false); return false; }
    var name = (run.querySelector('.kzmx-tx b') || {}).textContent || '', sub = (run.querySelector('.kzmx-tx em') || {}).textContent || '';
    var sig = L + '|' + name + '|' + sub;
    if (!h || h.getAttribute('data-sig') !== sig) {
      var W = Math.round(Math.min(358, root.clientWidth || 350)), Hh = Math.round(W * 1.12), inner = null;
      try { inner = K.mtnSceneFull ? K.mtnSceneFull(L, W, Hh) : null; } catch (e) { inner = null; }
      if (!inner) { if (h) h.remove(); hide(car, false); return false; }
      var m = /Day\s+(\d+)/i.exec(sub), ft = /([\d,]+)\s*ft/i.exec(sub);
      if (!h) { h = D.createElement('a'); h.className = 'kzv1-hero'; car.insertAdjacentElement('beforebegin', h); }
      h.setAttribute('href', '/pages/goal?id=' + encodeURIComponent(L)); h.setAttribute('aria-label', name + ', your focus habit. ' + sub);
      h.innerHTML = '<span class="kzv1-hsc"><span class="kzmx-sc climb" style="height:' + Hh + 'px;width:' + W + 'px">' + inner + '</span></span><span class="kzv1-hx"><i>KAIZEN 66' + (m ? ' · DAY ' + m[1] + ' OF 66' : '') + '</i><b>' + esc(name) + '</b>' + '' + '</span>';
      h.setAttribute('data-sig', sig);
    }
    hide(car, true);
    return true;
  }
  function others(root, L, heroOn) {
    var now = root.querySelector('.kzmx-now'), det = root.querySelector('.kzv1-others');
    var rows = now ? [].filter.call(now.querySelectorAll(':scope > .kzmx-row'), function (r) { return idIn(r) !== L; }) : [];
    [].forEach.call(now ? now.querySelectorAll(':scope > .kzmx-row') : [], function (r) { hide(r, heroOn || idIn(r) !== L); });
    [].forEach.call(root.querySelectorAll('h2.kzmx-sh'), function (hh) { if (/climbing now/i.test(hh.textContent)) hide(hh, true); });
    if (!rows.length) { if (det) det.remove(); return; }
    var sig = rows.map(function (r) { return r.getAttribute('aria-label'); }).join('|');
    if (!det) { det = D.createElement('details'); det.className = 'kzv1-others'; (now || root).insertAdjacentElement(now ? 'afterend' : 'beforeend', det); }
    if (det.getAttribute('data-sig') !== sig) {
      var open = det.open;
      det.innerHTML = '<summary><span>Other climbs</span><i>' + rows.length + '</i></summary><div class="kzmx-list">' + rows.map(function (r) { var c = r.cloneNode(true); c.style.removeProperty('display'); return c.outerHTML; }).join('') + '</div>';
      det.setAttribute('data-sig', sig); det.open = open;
    }
  }

  function growth(L) {
    var root = D.getElementById('kzmx-g'); if (!root) return;
    var heroOn = hero(root, L);
    var tiles = root.querySelectorAll('.kzmx-car > .kzmx-tile'), shown = 0, earned = 0;
    [].forEach.call(tiles, function (t) {
      var keep = t.classList.contains('gold') || (!heroOn && L && idIn(t) === L);
      if (t.classList.contains('gold')) earned++;
      hide(t, !keep); if (keep) shown++;
    });
    if (heroOn) { var car = root.querySelector('.kzmx-car'); if (car) hide(car, true); }
    others(root, L, heroOn);
    var first = root.querySelector('h2.kzmx-first'); if (first) setText(first, L ? 'YOUR KAIZEN 66' : earned ? 'HABITS YOU EARNED' : 'YOUR KAIZEN 66');
    root.classList.toggle('kzv1-one', heroOn || shown <= 1);
    var empty = root.querySelector('.kzv1-empty');
    if (!heroOn && !shown) {
      if (!empty) {
        empty = D.createElement('div'); empty.className = 'kzv1-empty';
        empty.innerHTML = '<b>No climb running</b><span>Pick one daily habit for your focus habit. Your tree grows with every check-off.</span><a href="/pages/my-goals">Choose a habit</a>';
        var c2 = root.querySelector('.kzmx-car'); if (c2) c2.insertAdjacentElement('beforebegin', empty); else root.appendChild(empty);
      }
    } else if (empty) empty.remove();
  }

  var busy = false;
  function paint() {
    if (busy) return; busy = true;
    try { var L = live66(); rows(L); goalPage(L); growth(L); } catch (e) {}
    busy = false;
  }
  var t = 0; function soon() { clearTimeout(t); t = setTimeout(paint, 40); }
  // Nov 15 · the founder saw the old Growth layout flash when coming back to the tab: the mountain code redraws the old
  // tiles + "Climbing now" list, and this used to convert it 40 ms later (after a frame was already on screen).
  // Observer callbacks run before the next paint, so Growth is converted right here, in the same frame.
  function nowGrowth() { if (busy) return; busy = true; try { growth(live66()); } catch (e) {} busy = false; }
  new MutationObserver(function (ms) {
    var hit = false, g = false;
    for (var i = 0; i < ms.length; i++) { var n = ms[i].target; if (n.nodeType === 1 && n.closest && n.closest('.kzv1-step, .kzv1-empty, .kzv1-hero, .kzv1-others')) continue; hit = true; if (n.nodeType === 1 && n.closest && n.closest('#kzmx-g')) g = true; else for (var j = 0; j < ms[i].addedNodes.length; j++) { var a = ms[i].addedNodes[j]; if (a.nodeType === 1 && (a.id === 'kzmx-g' || (a.querySelector && a.querySelector('#kzmx-g')))) g = true; } }
    if (g) nowGrowth();
    if (hit) soon();
  }).observe(D.body, { childList: true, subtree: true });
  D.addEventListener('kz:changed', soon); D.addEventListener('kz:sync', soon);
  paint(); setTimeout(paint, 300); setTimeout(paint, 1200);

  // A satisfying finish: the last open item of the day gets the stronger "success" tap
  var wasLeft = -1;
  function leftCount() { try { var l = K.notifyLeft && K.notifyLeft(K.key(K.today()), { inc: { habits: 1, todos: 1, quit: 0, k66: 1 } }); return l ? l.names.length + (l.k66 ? 1 : 0) : -1; } catch (e) { return -1; } }
  D.addEventListener('kz:changed', function () {
    var n = leftCount(); if (wasLeft > 0 && n === 0) { try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'haptic', n: 2 }); } catch (e) {} }
    wasLeft = n;
  });
  setTimeout(function () { wasLeft = leftCount(); }, 800);
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }

/* ==== kzevening-1208 ==== */ ;try{(function(){
  /* Dec 8 · the founder picked mockup C: tomorrow's pill in the week strip gets an orange outline + EDIT tag,
     and a night-toned card under the strip shows how ready tomorrow is. The card is the main tap target. */
  var K = window.KZ; if (!K || K.__kzev) return; K.__kzev = 1;
  var Q = ''; Q += ':not(' + Array(121).join('#Q') + ')';   /* Dec 11 · same priority as 120 separate :not(#Q), checked in one step */
  var H = 'html body #kz-main' + Q, F = 'var(--kz-sans,-apple-system,sans-serif)';
  var css = [
    H + ' .kzev{display:flex;gap:14px;align-items:center;margin:16px 0 4px;padding:16px;border-radius:22px;background:linear-gradient(135deg,#2A1A40,#141416 70%);border:1px solid #3A2A55;font-family:' + F + ';color:#fff;width:100%;text-align:left;-webkit-tap-highlight-color:transparent;transition:transform .15s}',
    H + ' .kzev:active{transform:scale(.98)}',
    'html:not(.kzpt-today) body #kz-main' + Q + ' .kzev{display:none!important}',
    H + ' .kzev-r{width:60px;height:60px;border-radius:50%;flex:none;position:relative;display:grid;place-items:center;background:conic-gradient(#2C2440 0deg,#6EF0FF 8deg,#3FA9FF calc(var(--f)*180deg),#1A68F0 calc(var(--f)*360deg - 10deg),#2C2440 calc(var(--f)*360deg));box-shadow:0 0 14px rgba(64,170,255,.45),0 0 30px rgba(30,110,245,.25)}',
    H + ' .kzev-r.none{background:#2C2440;box-shadow:none}',
    H + ' .kzev-r.full{background:conic-gradient(#6EF0FF,#3FA9FF 25%,#1A68F0 50%,#3FA9FF 75%,#6EF0FF)}'   /* Dec 22 · the founder: water blue, light to deep and back to light, so there is no seam; a part ring fades at both ends. Dec 13 · the founder: neon sunset ring, yellow to orange (was green) */,
    H + ' .kzev-r::after{content:"";position:absolute;inset:6px;border-radius:50%;background:#1A1428}',
    H + ' .kzev-r b{position:relative;z-index:1;font:700 18px ' + F + ';color:#fff}',
    H + ' .kzev-t{flex:1;min-width:0}',
    H + ' .kzev-t small{display:block;font:700 11px ' + F + ';letter-spacing:1px;color:#FFB23A;background:linear-gradient(90deg,#FFD64A,#FF8A30);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 6px rgba(255,150,50,.45))}',
    H + ' .kzev-t strong{display:block;font:700 18px/1.2 ' + F + ';margin:3px 0 2px;color:#fff}',
    H + ' .kzev-t span{display:block;font:500 13px/1.35 ' + F + ';color:#A1A1AA;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    H + ' .kzev-go{flex:none;background:linear-gradient(180deg,rgba(255,255,255,.14),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.16);box-shadow:inset 0 1px 0 rgba(255,255,255,.14);color:#fff;font:800 14px ' + F + ';border-radius:12px;padding:10px 14px}',
    /* the old "Plan tomorrow ›" link is replaced by the card on Today */
    'html.kzpt-today body #kz-main' + Q + ' .kz-pday-h .kzpb-edit{display:none!important}',
    /* tomorrow's pill */
    H + ' .kz-week7wrap,' + H + ' .kz-week7{overflow:visible!important;padding-bottom:4px!important}'
  ].join('');
  var st = document.createElement('style'); st.id = 'kzev-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function td() { return K.key(K.today()); }
  function tm() { return K.key(K.addDays(K.today(), 1)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function items(k) { try { var p = K.plan && K.plan(k); return (p && p.items) || []; } catch (e) { return []; } }
  var last = '';
  function paint() {
    q = 0;
    var t = tm(), pill = null;   // Dec 10 · the founder: no EDIT ring on tomorrow's pill (the Tomorrow card below does that job)
    document.querySelectorAll('.kz-week7 .kzev-tm').forEach(function (b) { if (b !== pill) { b.classList.remove('kzev-tm'); ['box-shadow','background','position','overflow'].forEach(function (x) { b.style.removeProperty(x); }); var g = b.querySelector('.kzev-tag'); if (g) g.remove(); } });
    if (pill) {
      if (!pill.classList.contains('kzev-tm')) pill.classList.add('kzev-tm');
      var S = { 'box-shadow': 'inset 0 0 0 2px #EBC055', 'background': 'rgba(235,192,85,.12)', 'position': 'relative', 'overflow': 'visible' };
      for (var x in S) if (pill.style.getPropertyValue(x) !== S[x]) pill.style.setProperty(x, S[x], 'important');
      if (!pill.querySelector('.kzev-tag')) { var g = document.createElement('em'); g.className = 'kzev-tag'; g.textContent = 'EDIT'; g.setAttribute('aria-hidden', 'true');
        g.style.cssText = 'position:absolute!important;left:50%!important;bottom:-7px!important;transform:translateX(-50%)!important;background:#EBC055!important;color:#000!important;font:800 8px/1 ' + F + '!important;font-style:normal!important;letter-spacing:.5px!important;padding:3px 5px!important;border-radius:5px!important;pointer-events:none!important;display:block!important;width:auto!important;height:auto!important;margin:0!important';
        pill.appendChild(g); }
    }
    var day = document.querySelector('#kz-plan-s1 .kz-pday'); if (!day) return;
    var it = items(t), n = it.length, h = new Date().getHours();
    try { if (K.now) h = new Date(K.now()).getHours(); } catch (e) {}
    var names = it.map(function (x) { return x.txt || x.text || x.t || ''; }).filter(Boolean);
    var html = '<div class="kzev-r' + (n >= 3 ? ' full' : n ? '' : ' none') + '" style="--f:' + Math.min(1, n / 3) + '"><b>' + n + '</b></div>' +
      '<div class="kzev-t"><small>' + (h >= 17 ? 'TONIGHT' : 'TOMORROW') + '</small><strong>' + (n ? 'Tomorrow is set' : 'Tomorrow is empty') + '</strong>' +
      '<span>' + (n ? esc(names.slice(0, 2).join(', ') + (n > 2 ? ' +' + (n - 2) : '')) : 'Wake up with a plan.') + '</span></div>' +
      '<span class="kzev-go">' + (n ? 'Edit' : 'Plan') + '</span>';
    var card = document.querySelector('#kz-plan-s1 .kzev');
    if (!card) { card = document.createElement('button'); card.type = 'button'; card.className = 'kzev'; day.parentNode.insertBefore(card, day); last = ''; }
    if (html !== last) { card.innerHTML = html; last = html; card.setAttribute('aria-label', (n ? 'Edit' : 'Plan') + ' tomorrow, ' + n + ' tasks'); }
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(paint); }
  addEventListener('click', function (e) {
    var c = e.target && e.target.closest && e.target.closest('.kzev'); if (!c || !K.openPlanner) return;
    e.preventDefault(); e.stopImmediatePropagation();
    try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'haptic', n: 1 }); } catch (x) {}
    K.openPlanner(tm());
  }, true);
  function boot() {
    paint();
    new MutationObserver(function (l) { for (var i = 0; i < l.length; i++) { var t = l[i].target; if (t.closest && (t.closest('.kzev') || (t.classList && t.classList.contains('kzev-tm')))) continue; soon(); return; } })
      .observe(document.body, { childList: true, subtree: true });
    ['kz:changed', 'kz:plan'].forEach(function (n) { document.addEventListener(n, soon); });
    addEventListener('pageshow', soon); document.addEventListener('visibilitychange', soon);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzpdempty-1209 ==== */ ;try{(function(){
  // Dec 9 · the founder's walkthrough: with nothing planned, Plan showed a bare "Today" heading over blank space. Own message,
  // shown only when the day's list is empty and the app's own (past-day) message is hidden. It never touches the app's elements.
  if (window.__kzpde) return; window.__kzpde = 1;
  var st = document.createElement('style'); st.textContent =
    '.kzpd-empty{margin:0;padding:18px 20px;border-radius:18px;background:#111113;color:#8E8E93;font-size:15px;line-height:1.4}' +
    '.kzpd-empty b{display:block;color:#fff;font-size:16px;font-weight:600;margin-bottom:2px}' +
    'ul.kz-todos.kzpd-is-empty{min-height:0!important;padding-top:0!important;padding-bottom:0!important;margin-bottom:0!important}';
  (document.head || document.documentElement).appendChild(st);
  function run() {
    var ul = document.querySelector('[data-p="day-list"]'); if (!ul) return;
    var appMsg = document.querySelector('[data-p="day-empty"]'), hasRows = !!ul.querySelector('li');
    var mine = ul.parentNode.querySelector(':scope > .kzpd-empty');
    var want = !hasRows && !(appMsg && !appMsg.hidden);
    if (want && !mine) { mine = document.createElement('div'); mine.className = 'kzpd-empty'; mine.innerHTML = '<b>Nothing planned yet</b>Tap + to add a task for this day.'; ul.parentNode.insertBefore(mine, ul.nextSibling); }
    if (!want && mine) mine.remove();
    if (ul.classList.contains('kzpd-is-empty') !== want) ul.classList.toggle('kzpd-is-empty', want);
    if (want) { if (ul.style.getPropertyValue('padding-bottom') !== '0px') ul.style.setProperty('padding-bottom', '0px', 'important'); } else if (ul.style.getPropertyValue('padding-bottom') === '0px') ul.style.removeProperty('padding-bottom');
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(function () { q = 0; run(); }); }
  function start() { run(); new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}
