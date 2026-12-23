/* ==== kzoak-1221 ==== */ ;try{(function(){
  /* Dec 21 · the founder: the focus habit grows an oak. This is the only place that decides the stage. Today, the Feed and the numbers
     sent to the widget all use it (the widget's copy is KZOak in KZModel.swift; change both together).
     n = finished check-offs, never the streak, so a missed day only pauses the tree. */
  if (window.KZOAK) return;
  // the 66 squares: neon light blue down to navy, like going out to sea
  window.KZSUN = function (k) { var p = Math.max(0, Math.min(1, (k - 1) / 65)) * 3, S = [[110, 240, 255], [36, 178, 255], [26, 104, 240], [28, 54, 158]], i = Math.min(2, Math.floor(p)), a = S[i], b = S[i + 1]; return a.map(function (v, j) { return Math.round(v + (b[j] - v) * (p - i)); }); };
  var AT = [0, 3, 7, 14, 30, 45, 66], NAME = ['Seed', 'Sprout', 'Seedling', 'Sapling', 'Young tree', 'Tall tree', 'Full tree'];
  function stage(n) { n = Math.max(0, Math.min(66, Math.floor(+n || 0))); var i = 0; while (i < 6 && n >= AT[i + 1]) i++; return i; }
  window.KZSEED = function (w) { return '<svg viewBox="0 0 24 30" width="' + w + '" height="' + Math.round(w * 1.25) + '" aria-hidden="true"><path d="M12 2.500c5.500 4 8.500 9 8.500 14.500A8.500 10 0 0 1 12 27.500 8.500 10 0 0 1 3.500 17C3.500 11.500 6.500 6.500 12 2.500z" fill="#EBC055"/><path d="M12 6v17" stroke="#8A6A1E" stroke-width="1.600" stroke-linecap="round" opacity=".7"/><path d="M8 12c-1.300 2-1.900 4-1.800 6" stroke="#FFF0C2" stroke-width="1.600" stroke-linecap="round" fill="none"/></svg>'; };
  window.KZPAIL = function (v, w) {   // Dec 22 · the founder: a watering can now, not a bucket. See-through, so you see how much water the tree has coming; the spout fills with it.
    var W = Math.round(w * 1.24), B = 'M15.5 11.500H31.500L33.300 28.900A3 3 0 0 1 30.300 32.200H16.700A3 3 0 0 1 13.700 28.900L13.900 26.900L6.100 14.700L9.700 12.300L14.800 19.400Z', full = v >= 100;
    return '<svg class="kz-pail" viewBox="0 0 44 35" width="' + W + '" height="' + Math.round(W * 35 / 44) + '" aria-hidden="true"><defs><clipPath id="kzpl' + w + '"><path d="' + B + '"/></clipPath><linearGradient id="kzpg' + w + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6EF0FF"/><stop offset=".5" stop-color="#3FA9FF"/><stop offset="1" stop-color="#1A68F0"/></linearGradient><linearGradient id="kzps' + w + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#8FA3B8"/></linearGradient></defs>' +
    '<g fill="none" stroke="url(#kzps' + w + ')" stroke-linecap="round" stroke-linejoin="round"><path d="M32 14.800C42.500 12.800 43.300 26.300 33 27.300" stroke-width="2.100"/><path d="M17.600 11.200C18.200 4.400 28.800 4.400 29.400 11.200" stroke-width="2.100"/></g>' +
    '<path d="' + B + '" fill="rgba(255,255,255,.1)"/><g clip-path="url(#kzpl' + w + ')"><g class="kz-pw" style="transform:translateY(' + (21 - v * .21).toFixed(1) + 'px);transition:transform .7s ease"><rect x="2" y="11" width="34" height="23" fill="url(#kzpg' + w + ')"/><rect x="2" y="11" width="34" height="1.500" fill="#D6FBFF" fill-opacity=".9"/></g></g>' +
    '<path d="M29.300 15.200L30.600 27.200" stroke="#fff" stroke-opacity=".35" stroke-width="1.500" stroke-linecap="round"/><path d="' + B + '" fill="none" stroke="url(#kzps' + w + ')" stroke-width="1.700" stroke-linejoin="round"/><path d="M3.900 15.700L11.300 10.800" stroke="url(#kzps' + w + ')" stroke-width="2.800" stroke-linecap="round"/>' +
    (full ? '<g fill="#6EF0FF"><path d="M3.200 19.200c1 1.500 1.500 2.300 1.500 3.100a1.500 1.500 0 0 1-3 0c0-.8.5-1.600 1.500-3.100z"/><path d="M7 23.600c.8 1.200 1.200 1.900 1.200 2.500a1.200 1.200 0 0 1-2.400 0c0-.6.4-1.300 1.200-2.500z"/></g>' : '') + '</svg>'; };

  window.KZOAK = {
    at: AT, stage: stage, name: function (n) { return NAME[stage(n)]; },
    // a little bigger with every check-off inside a stage, full size on the day before the next picture
    scale: function (n) { n = Math.max(0, Math.min(66, n)); var i = stage(n); if (i === 6) return 1; var a = n >= 55 ? 55 : AT[i], len = (n >= 45 && n < 55 ? 55 : AT[i + 1]) - a - 1; return +(0.9 + 0.1 * (len > 0 ? (n - a) / len : 1)).toFixed(3); },
    src: function (i, small) { return '/art/tree/oak/' + i + (small ? '_sm' : '') + '.webp'; },
    // the picture for day n of any tree. Day 55 has its own (fuller, not full yet).
    img: function (n, sp, small) { var i = stage(n), S = window.KZWATER; sp = S && S.trees[sp] ? sp : 'oak'; return '/art/tree/' + sp + '/' + (i === 5 && n >= 55 ? '5b' : i) + (small ? '_sm' : '') + '.webp'; },
    next: function (n) { var a = AT.filter(function (x) { return x > n; })[0]; return a ? { day: a, name: NAME[AT.indexOf(a)], left: a - n } : null; },
    say: function (n) { return NAME[stage(n)] + ', day ' + Math.max(0, Math.min(66, n)) + ' of 66.'; }
  };
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kztap-1214 ==== */ ;try{(function(){
  if (window.__kztap) return; window.__kztap = 1;
  /* Dec 14 c · the founder ("make it so you can spam click checkoffs without it lagging"): each check-off woke up dozens of page
     helpers that watch the page for changes, and each one re-measured the screen. While you're tapping check-offs, those
     helpers now wait until you pause for a moment, then run once. The check itself still flips the instant you tap. */
  var MO = window.MutationObserver; if (!MO) return;
  var last = 0, HOLD = 320;
  var CK = '.kzt-ck,.kze-ock,.kze-mck,.kznx-ck,.kz-tcheck,.kzq-chk,.kz-check,[data-k66="check"],.kzpn-ck,.kzgp-go,.kztn-ck,.kz-pcheck,.kzq-btn,.kzqp-ok,.kzqp-sl';
  function mark(e) { var t = e.target; if (t && t.closest && t.closest(CK)) last = Date.now(); }
  document.addEventListener('touchstart', mark, { capture: true, passive: true });
  document.addEventListener('mousedown', mark, true);
  document.addEventListener('click', mark, true);
  function quiet() { return Date.now() - last >= HOLD; }
  function Wrapped(cb) {
    var q = [], t = 0, self;
    function flush() {
      t = 0; var wait = HOLD - (Date.now() - last);
      if (wait > 0) { t = setTimeout(flush, wait + 10); return; }
      var r = q; q = []; if (r.length) { try { cb.call(self, r, self); } catch (x) { setTimeout(function () { throw x; }, 0); } }
    }
    self = new MO(function (recs) {
      if (quiet() && !q.length) { cb.call(self, recs, self); return; }
      // Dec 15 · the founder's recording: the To-dos and Today lists lost their headings for half a second after a check-off,
      // because the helpers that draw them were waiting too. Changes inside those lists always go through at once.
      for (var k = 0; k < recs.length; k++) { var tg = recs[k].target, el = tg && (tg.nodeType === 1 ? tg : tg.parentElement); if (el && el.closest && el.closest('[data-p="day-list"], #kzt2, .kzt-sec')) { var all = q.concat(recs); q = []; if (t) { clearTimeout(t); t = 0; } cb.call(self, all, self); return; } }
      for (var i = 0; i < recs.length; i++) q.push(recs[i]);
      if (!t) t = setTimeout(flush, Math.max(16, HOLD - (Date.now() - last) + 10));
    });
    var take = self.takeRecords.bind(self), disc = self.disconnect.bind(self);
    self.takeRecords = function () { var r = q.concat(take()); q = []; return r; };
    self.disconnect = function () { q = []; if (t) { clearTimeout(t); t = 0; } disc(); };
    return self;
  }
  Wrapped.prototype = MO.prototype;
  window.MutationObserver = Wrapped;
  window.__kzTapQuiet = quiet;

  /* Dec 14 c · the founder: every button gets the same press feel, it shrinks a little while your finger is on it, like a
     pressure plate, and springs back when you let go. Small buttons press in more than big cards. */
  var PB = 'button,a[href],[role="button"],.kz-btn,summary,label.kz-tog,.kzt-ck,.kze-ock,.kze-mck,.kznx-ck,.kz-tcheck,.kzq-chk,.kz-check';
  var SKIP = 'input,textarea,select,[contenteditable="true"],.kzo-lift,.kz-tabbar,a.kzt-tx,[data-noprs]';
  var cur = null, sx = 0, sy = 0, st = document.createElement('style');
  st.textContent = '.kzprs{transition:scale .32s cubic-bezier(.3,1.6,.5,1)!important}.kzprs.kzprs-on{transition:scale .1s ease-out!important}';
  (document.head || document.documentElement).appendChild(st);
  function up() { if (!cur) return; var c = cur; cur = null; c.classList.remove('kzprs-on'); c.style.removeProperty('scale'); setTimeout(function () { if (cur !== c) c.classList.remove('kzprs'); }, 360); }
  document.addEventListener('touchstart', function (e) {
    up(); var t = e.target; if (!t || !t.closest) return;
    var b = t.closest(PB); if (!b || b.closest(SKIP) || b.disabled) return;
    var r = b.getBoundingClientRect(); if (!r.width || r.width > innerWidth * 1.02 && r.height > 260) return;
    var big = r.width * r.height, s = big > 40000 ? .975 : big > 9000 ? .96 : .93;
    var p = e.touches && e.touches[0]; sx = p ? p.clientX : 0; sy = p ? p.clientY : 0;
    cur = b; b.classList.add('kzprs', 'kzprs-on'); b.style.setProperty('scale', String(s), 'important');
  }, { capture: true, passive: true });
  document.addEventListener('touchmove', function (e) { if (!cur) return; var p = e.touches && e.touches[0]; if (p && (Math.abs(p.clientX - sx) > 8 || Math.abs(p.clientY - sy) > 8)) up(); }, { capture: true, passive: true });
  ['touchend', 'touchcancel', 'scroll'].forEach(function (ev) { document.addEventListener(ev, up, { capture: true, passive: true }); });
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzgrip-1221 ==== */ ;try{(function(){
  /* Dec 21 · the founder: a soft grey bar at the top of every note sheet. Hold it and drag up: the note opens to a full page. Drag down and
     it goes back, drag down again and it closes (never while there's something you haven't saved). A tap does the same as the drag.
     K.openText opens any saved writing (a reflection, your take on a quote) in the same sheet, so every tab works the same way. */
  if (window.__kzgrip) return; window.__kzgrip = 1;
  var F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)', S = '.kznt-back .kznt-sheet';
  var st = document.createElement('style'); st.id = 'kzgrip-css'; st.textContent = '@layer kzgrip{' +
    '.kznt-grip{-webkit-appearance:none!important;appearance:none!important;display:block!important;position:relative!important;flex:none!important;width:100%!important;height:26px!important;min-height:0!important;margin:0 0 -12px!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;touch-action:none!important;z-index:3!important;cursor:grab;transform:none!important}' +
    '.kznt-grip i{position:absolute!important;left:50%!important;top:9px!important;width:44px!important;height:5px!important;margin-left:-22px!important;border-radius:3px!important;background:rgba(235,235,245,.32)!important;transition:background .18s ease,transform .18s ease!important}' +
    S + '.kzg-hold .kznt-grip i{background:rgba(235,235,245,.7)!important;transform:scaleX(1.18)!important}.kznt-grip:focus-visible{outline:2px solid #EBC055!important;outline-offset:-4px!important;border-radius:12px!important}' +
    S + ' .kznt-bar{touch-action:none!important}' +
    // while it is being dragged, and once it is a full page: the sheet has a set height and the writing takes all the room there is
    '.kznt-back.kzg-x{padding-top:0!important}' + S + '.kzg-x{margin-top:auto!important;flex:0 0 auto!important;height:var(--kzg-h,100%)!important;max-height:100%!important;padding-top:calc(env(safe-area-inset-top,0px)*var(--kzg-t,1))!important;border-radius:calc(22px*(1 - var(--kzg-t,1))) calc(22px*(1 - var(--kzg-t,1))) 0 0!important}' +
    S + '.kzg-x .kznt-body{flex:1 1 0!important;min-height:0!important;display:flex!important;flex-direction:column!important}' + S + '.kzg-x .kznt-body>*{flex:none!important}' +
    S + '.kzg-x .kznt-body>.kznt-txt{flex:1 1 0!important;height:auto!important;min-height:120px!important;max-height:none!important}' +
    S + '.kzg-ease{transition:height .34s cubic-bezier(.2,.9,.25,1),padding-top .34s cubic-bezier(.2,.9,.25,1),border-radius .34s ease,transform .34s cubic-bezier(.2,.9,.25,1)!important}' + S + '.kzg-pull{transform:translateY(var(--kzg-y,0px))!important}' +
    // a reflection or a quote: the question or the quote on top, and only the mic below (areas and reminders belong to notes)
    '.kznt-plain .kzntc-area,.kznt-plain .kzntc-rem,.kznt-plain .kznt-lab,.kznt-plain .kznt-chips{display:none!important}.kznt-qn{margin:0 0 6px!important;padding:4px 2px!important;font:600 17px/1.4 ' + F + '!important;color:#fff!important;max-height:32vh!important;overflow-y:auto!important}.kznt-qn small{display:block!important;margin-top:4px!important;font:500 14px/1.3 ' + F + '!important;color:#8E8E93!important}' +
    '@media (prefers-reduced-motion:reduce){' + S + '.kzg-ease{transition:none!important}}}';
  (document.head || document.documentElement).appendChild(st);
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var vals = function (b) { return [].map.call(b.querySelectorAll('.kznt-title,.kznt-txt'), function (x) { return x.value; }).join('\n'); };
  function dress(back) {
    var sh = back.querySelector('.kznt-sheet'); if (!sh || sh.querySelector('.kznt-grip')) return;
    var g = document.createElement('button'); g.type = 'button'; g.className = 'kznt-grip'; g.innerHTML = '<i></i>'; sh.insertBefore(g, sh.firstChild); say(sh);
    setTimeout(function () { back.__kzg0 = vals(back); }, 60);
  }
  function say(sh) { var g = sh.querySelector('.kznt-grip'), f = !!sh.__full; if (g) { g.setAttribute('aria-label', f ? 'Make the note smaller' : 'Open the note as a full page'); g.setAttribute('aria-expanded', String(f)); } }
  function px(sh, h, room, h0) { sh.style.setProperty('--kzg-h', h + 'px'); sh.style.setProperty('--kzg-t', Math.max(0, Math.min(1, (h - h0) / Math.max(1, room - h0))).toFixed(3)); }
  function base(sh) { if (!sh.__full) { sh.__h0 = sh.offsetHeight; } return sh.__h0 || sh.offsetHeight; }
  function live(sh, on) { sh.classList.toggle('kzg-x', on); sh.parentNode.classList.toggle('kzg-x', on); }
  function settle(sh, full) {
    var back = sh.parentNode, room = back.clientHeight, h0 = Math.min(sh.__h0 || room * .7, room - 10), was = !!sh.__full; sh.__full = full; say(sh);
    void sh.offsetHeight; sh.classList.add('kzg-ease'); px(sh, full ? room : h0, room, h0); if (was !== full) post({ type: 'haptic', n: 1 });
    clearTimeout(sh.__kzgt); sh.__kzgt = setTimeout(function () { sh.classList.remove('kzg-ease'); if (sh.__full) { sh.style.setProperty('--kzg-h', '100%'); sh.style.setProperty('--kzg-t', '1'); } else { live(sh, false); sh.style.removeProperty('--kzg-h'); sh.style.removeProperty('--kzg-t'); } }, 360);
  }
  function toggle(sh) { var h0 = base(sh), room = sh.parentNode.clientHeight; live(sh, true); px(sh, sh.__full ? room : h0, room, h0); settle(sh, !sh.__full); }
  var d = null;
  var spot = function (t) { var g = t && t.closest && t.closest('.kznt-grip,.kznt-bar'); return g && !t.closest('.kznt-bar button') ? g.closest('.kznt-sheet') : null; };
  function start(e) {
    if (e.touches.length !== 1) { d = null; return; } var sh = spot(e.target); if (!sh) return; e.stopImmediatePropagation();
    var y = e.touches[0].clientY; clearTimeout(sh.__kzgt); sh.classList.remove('kzg-ease'); d = { sh: sh, y0: y, y: y, h0: base(sh), room: sh.parentNode.clientHeight, full: !!sh.__full, on: false, v: 0, t: e.timeStamp }; d.from = d.full ? d.room : d.h0; sh.classList.add('kzg-hold');
  }
  function move(e) {
    if (!d) return; e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); var y = e.touches[0].clientY, dt = Math.max(1, e.timeStamp - d.t); d.v = d.v * .5 + (y - d.y) / dt * .5; d.y = y; d.t = e.timeStamp;
    if (!d.on) { if (Math.abs(y - d.y0) < 5) return; d.on = true; live(d.sh, true); px(d.sh, d.from, d.room, d.h0); post({ type: 'tick' }); }
    if (!d.q) d.q = requestAnimationFrame(function () { if (!d) return; d.q = 0; var h = d.from + d.y0 - d.y, low = Math.min(d.h0, d.room); px(d.sh, Math.max(low, Math.min(d.room, h)), d.room, d.h0); var under = Math.max(0, low - h); if (d.full) under *= .25; d.sh.classList.toggle('kzg-pull', under > 0); d.sh.style.setProperty('--kzg-y', under + 'px'); d.under = under; });
  }
  function end(e) {
    if (!d) return; var x = d; d = null; e.stopImmediatePropagation(); if (x.q) cancelAnimationFrame(x.q); x.sh.classList.remove('kzg-hold');
    if (!x.on) { if (e.type === 'touchend' && e.target.closest && e.target.closest('.kznt-grip')) { if (e.cancelable) e.preventDefault(); toggle(x.sh); } return; }
    if (e.cancelable) e.preventDefault(); var h = x.from + x.y0 - x.y, back = x.sh.parentNode, under = Math.max(0, x.h0 - h);
    if (under > 0) {
      var go = !x.full && (under > 130 || (under > 30 && x.v > .7)) && vals(back) === back.__kzg0; x.sh.classList.add('kzg-ease');
      if (go) { x.sh.style.setProperty('--kzg-y', back.clientHeight + 'px'); var c = x.sh.querySelector('[data-nt="cancel"]'); setTimeout(function () { if (c) c.click(); }, 120); return; }
      x.sh.style.setProperty('--kzg-y', '0px'); setTimeout(function () { x.sh.classList.remove('kzg-pull'); }, 350); return settle(x.sh, false);
    }
    settle(x.sh, x.v < -.35 ? true : x.v > .35 ? false : h > (x.h0 + x.room) / 2);
  }
  window.addEventListener('touchstart', start, { capture: true, passive: true }); window.addEventListener('touchmove', move, { capture: true, passive: false }); window.addEventListener('touchend', end, { capture: true, passive: false }); window.addEventListener('touchcancel', end, { capture: true, passive: false });
  document.addEventListener('click', function (e) { var g = e.target.closest && e.target.closest('.kznt-grip'); if (g) { e.stopPropagation(); toggle(g.closest('.kznt-sheet')); } }, true);   // VoiceOver and keyboard

  // any saved writing in the note sheet. o: title, head, by, text, save(text), del (its label), empty (true = saving nothing is allowed)
  function openText(o) {
    if (document.querySelector('.kznt-back')) return; var K = window.KZ, esc = K.esc, back = document.createElement('div'); back.className = 'kznt-back kznt-plain'; back.setAttribute('role', 'dialog'); back.setAttribute('aria-modal', 'true'); back.setAttribute('aria-label', o.title);
    back.innerHTML = '<div class="kznt-sheet"><div class="kznt-bar"><button type="button" class="kznt-cancel" data-nt="cancel">Cancel</button><h2>' + esc(o.title) + '</h2><button type="button" class="kznt-save" data-nt="save">Save</button></div><div class="kznt-body">' + (o.head ? '<p class="kznt-qn">' + esc(o.head) + (o.by ? '<small>' + esc(o.by) + '</small>' : '') + '</p>' : '') +
      '<textarea class="kznt-txt" rows="4" maxlength="4000" placeholder="' + esc(o.hint || 'Write anything.') + '" aria-label="' + esc(o.title) + '">' + esc(o.text || '') + '</textarea><div class="kznt-mic"></div>' + (o.del && o.text ? '<button type="button" class="kznt-del" data-nt="del">' + esc(o.del) + '</button>' : '') + '</div></div>';
    document.body.appendChild(back); document.body.classList.add('kz-noscroll'); dress(back);
    var ta = back.querySelector('.kznt-txt'), sv = back.querySelector('.kznt-save'), check = function () { sv.disabled = !ta.value.trim(); }; ta.addEventListener('input', check); check();
    try { if (K.autoGrow) K.autoGrow(ta); } catch (e) {} try { if (K.dictate) K.dictate(ta, back.querySelector('.kznt-mic')); } catch (e) {}
    function close() { back.classList.remove('on'); ta.blur(); setTimeout(function () { back.remove(); document.body.classList.remove('kz-noscroll'); }, 280); }
    back.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    back.addEventListener('click', function (e) { var b = e.target.closest('[data-nt]'), a = b && b.getAttribute('data-nt'); if (e.target === back || a === 'cancel') return close();
      if (a === 'save' && ta.value.trim()) { o.save(ta.value.trim()); post({ type: 'dirty' }); post({ type: 'haptic', n: 2 }); close(); if (K.toast) K.toast('Saved'); }
      if (a === 'del') { if (b.classList.contains('sure')) { o.save(''); post({ type: 'dirty' }); close(); if (K.toast) K.toast('Deleted'); } else { b.classList.add('sure'); b.textContent = 'Tap again to delete'; } } });
    requestAnimationFrame(function () { requestAnimationFrame(function () { back.classList.add('on'); }); });
  }
  function boot() { if (window.KZ) window.KZ.openText = openText; new MutationObserver(function (ms) { ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.classList && n.classList.contains('kznt-back')) dress(n); }); }); }).observe(document.body, { childList: true }); }
  if (document.body && window.KZ) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();}catch(e){setTimeout(function(){throw e},0)}


/* ==== kznavt-1222 ==== Dec 22 (the founder): on pages with a back arrow the heading sits in the top bar, centered and grey, instead of big below it.
   A habit or goal page keeps its big name, since the name is what the page is about. */
;(function () {
  if (window.__kznavt) return; window.__kznavt = 1;
  var m = /^\/(?:pages\/)?(journal|calendar|profile|growth|my-goals|goals|archived-goals|archive|account)(?:\.html)?$/.exec(location.pathname); if (!m) return;
  var de = document.documentElement, Q = ':not(' + Array(761).join('#Q') + ')', B = 'html.kznavt body' + Q + ' ', st = document.createElement('style'); st.id = 'kznavt-1222';
  st.textContent = B + '#kz-header .kz-htitle{visibility:hidden!important}' + B + '.kzlt-title,' + B + '#kz-main .kzp-title,' + B + '#kz-main .kz-section.first h1.kz-serif-title{display:none!important}' +
    B + '#kz-header .kznavt-t{position:absolute!important;left:50%!important;top:calc(env(safe-area-inset-top,0px) + 2px)!important;transform:translateX(-50%)!important;height:44px!important;max-width:52vw!important;margin:0!important;padding:0!important;display:block!important;overflow:hidden!important;white-space:nowrap!important;text-overflow:ellipsis!important;font:600 17px/44px var(--kz-sans,-apple-system,system-ui,sans-serif)!important;letter-spacing:-.01em!important;color:rgba(235,235,245,.6)!important;pointer-events:none!important;opacity:1!important}' +
    (/^(calendar|profile|growth)$/.test(m[1]) ? B + '#kz-header .kz-hright > .kzdy-q,' + B + '#kz-header .kz-hright > .kz-hadd{display:none!important}' : /^archive/.test(m[1]) ? B + '#kz-main .kz-section.first{padding-top:14px!important}' : /goals$/.test(m[1]) ? B + '#kz-main .kz-goals49{padding-top:26px!important}' : '');
  (document.head || de).appendChild(st); de.classList.add('kznavt');
  function paint() {
    var h = document.getElementById('kz-header'); if (!h) return;
    var b = h.querySelector('.kz-htitle b') || h.querySelector('.kz-htitle'), t = /^archive/.test(m[1]) ? 'Archived goals' : b ? b.textContent.trim() : ''; if (!t) return;
    var e = h.querySelector(':scope > .kznavt-t'); if (!e) { e = document.createElement('div'); e.className = 'kznavt-t'; e.setAttribute('aria-hidden', 'true'); h.appendChild(e); }
    if (e.textContent !== t) e.textContent = t;
  }
  function boot() { paint(); var h = document.getElementById('kz-header'), q = 0; if (h) new MutationObserver(function () { if (q) return; q = 1; requestAnimationFrame(function () { q = 0; paint(); }); }).observe(h, { childList: true, subtree: true, characterData: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();


/* ==== kzfirst-1222 ==== Dec 22 (the founder): looks for setup, the tour and the Settings heading. */
;(function () {
  var S = 'html body:not(' + Array(801).join('#Q') + ') ', st = document.createElement('style'); st.id = 'kzfirst-1222';
  var AP = S + '#kz-welcome [data-w-step="9"] .kz-wl-act button.kzw-apple[data-w="acctgo"]';
  st.textContent = AP + ',' + AP + ':active,' + AP + ':focus{display:flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;background:#fff!important;border:0!important;box-shadow:none!important;color:#000!important;-webkit-text-fill-color:#000!important;font-family:-apple-system,system-ui,sans-serif!important;font-weight:600!important}' + AP + ' svg{width:16px!important;height:20px!important;fill:#000!important;flex:none!important;margin-top:-3px!important}' + AP + ':disabled{opacity:.6!important}' +
    S + '.kzst-top{min-height:44px!important}' + S + '.kzst-top b{position:absolute!important;left:64px!important;right:64px!important;text-align:center!important;font:600 17px/44px var(--kz-sans,-apple-system,system-ui,sans-serif)!important;letter-spacing:-.01em!important;color:rgba(235,235,245,.6)!important;pointer-events:none!important}' +
    S + '.fd-tour button.nx{background:linear-gradient(160deg,rgba(255,255,255,.2),rgba(255,255,255,.07))!important;border:1px solid rgba(255,255,255,.16)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.2)!important;color:#fff!important;-webkit-text-fill-color:#fff!important}';
  (document.head || document.documentElement).appendChild(st);
})();


/* ==== kzlogo-1222 ==== Dec 22 (the founder): Quick note and Journal moved off the top of Today into the Kaizen mark, with the quote and the question.
   The mark drops a small glass menu instead of a sheet from the bottom. Same symbols, same words. Drawn in its own shadow root.
   Later the same day: works like Apple's own menus. It springs out of the mark and back into it, and you can press, slide to a row and let go. */
;(function () {
  if (window.KZlogoMenu) return;
  var IC = { n: '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:19px;height:19px"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3.5M9 21.5h6"/><path d="M20.3 4.2l-1-1a1.2 1.2 0 00-1.7 0L5 15.8 4 20l4.2-1L20.8 6.4a1.2 1.2 0 000-1.7z" style="stroke:#141416;stroke-width:4.2"/><path d="M20.3 4.2l-1-1a1.2 1.2 0 00-1.7 0L5 15.8 4 20l4.2-1L20.8 6.4a1.2 1.2 0 000-1.7zM16.6 4.9l2.5 2.5" style="stroke:#fff;stroke-width:1.7"/></svg>', j: '<svg viewBox="0 0 32 32" aria-hidden="true" style="width:20px;height:20px;overflow:visible"><defs><linearGradient id="kznxjc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2F2F5"/><stop offset="1" stop-color="#8E8E96"/></linearGradient><linearGradient id="kznxjp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#BDBDC4"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient></defs><rect x="8.5" y="4.2" width="18.5" height="24" rx="2.6" style="fill:url(#kznxjp);stroke:none"/><path d="M25.2 6.5v19.5M26.3 7.5v17.5" style="stroke:#9A9AA0;stroke-width:.5;fill:none"/><rect x="5.5" y="3" width="19.5" height="25.5" rx="3" style="fill:url(#kznxjc);stroke:none"/><rect x="5.5" y="3" width="4.6" height="25.5" rx="2.2" style="fill:#5E5E66;stroke:none"/><rect x="9.6" y="3" width=".7" height="25.5" style="fill:#3E3E44;stroke:none"/><rect x="20.2" y="3" width="2.3" height="25.5" style="fill:#4A4A52;stroke:none"/><rect x="13" y="9" width="6" height="1.7" rx=".85" style="fill:#76767E;stroke:none"/><rect x="13" y="12.6" width="4.2" height="1.7" rx=".85" style="fill:#8E8E96;stroke:none"/></svg>', q: '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white"><path d="M10.2 6.5H6.6A2.6 2.6 0 0 0 4 9.1v3.6a2.1 2.1 0 0 0 2.1 2.1h2.1c-.25 1.45-1.05 2.5-2.75 3.1l.65 1.6c3.1-.9 4.1-3.4 4.1-6.4V6.5Zm9.8 0h-3.6a2.6 2.6 0 0 0-2.6 2.6v3.6a2.1 2.1 0 0 0 2.1 2.1H18c-.25 1.45-1.05 2.5-2.75 3.1l.65 1.6c3.1-.9 4.1-3.4 4.1-6.4V6.5Z"/></svg>', a: '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.2 9a2.9 2.9 0 1 1 4.2 2.6c-.9.5-1.4 1.1-1.4 2.1v.6"/><path d="M12 17.6h.01"/></svg>' };
  var ROWS = [['n', 'Quick note'], ['j', 'Journal'], ['q', 'Quote of the day'], ['a', 'Today’s question']], menu = null, bg = null, from = null;
  var calm = function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var CSS = ':host{all:initial;display:block}*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}.m{border-radius:26px;overflow:hidden;padding:7px;background:linear-gradient(165deg,rgba(64,64,70,.88),rgba(36,36,40,.92) 60%,rgba(28,28,32,.94));-webkit-backdrop-filter:blur(30px) saturate(170%);backdrop-filter:blur(30px) saturate(170%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.16),inset 0 1px 0 rgba(255,255,255,.18)}' +
    'button{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:13px;width:100%;min-height:50px;padding:7px 20px 7px 11px;border-radius:19px;cursor:pointer;color:#fff;font:600 16px/1.25 var(--kz-sans,-apple-system,system-ui,sans-serif)}button.on,button:focus-visible{background:rgba(255,255,255,.16)}' +
    'i{flex:none;width:28px;height:28px;display:grid;place-items:center}svg{display:block;width:21px!important;height:21px!important;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}i[data-i=q] svg{fill:#fff;stroke:none}';
  function act(w) {
    var K = window.KZ || {};
    if (w === 'n') { if (window.KZvoiceNote) window.KZvoiceNote(); else if (K.openNote) K.openNote(); }
    else if (w === 'q') { if (K.openQuoteCard) K.openQuoteCard(); }
    else if (w === 'a') { if (K.openQuestion) K.openQuestion(); }
    else { var a = document.createElement('a'); a.href = '/pages/journal'; a.style.display = 'none'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 0); }
  }
  // Apple's spring (response .36 s, damping .8), written out as frames so every iPhone plays it the same
  var SPR = (function () { var o = 2 * Math.PI / .36, z = .8, d = o * Math.sqrt(1 - z * z), l = []; for (var i = 0; i <= 30; i++) { var t = i / 30 * .5; l.push(i === 30 ? 1 : 1 - Math.exp(-z * o * t) * (Math.cos(d * t) + z * o / d * Math.sin(d * t))); } return l; })();
  var spring = function (el, a, fade) { if (el.animate) return el.animate(SPR.map(function (x, i) { var k = { transform: 'scale(' + (a + (1 - a) * x).toFixed(4) + ')' }; if (fade != null) k.opacity = Math.min(1, fade + (1 - fade) * i / 7); return k; }), { duration: 500, easing: 'linear' }); };
  function place() {
    if (!menu || !from) return; var r = from.getBoundingClientRect(), W = innerWidth, w = menu.offsetWidth, right = Math.max(12, Math.min(W - r.right, W - w - 12)), top = Math.round(r.bottom + 8);
    menu.style.setProperty('top', top + 'px', 'important'); menu.style.setProperty('right', Math.round(right) + 'px', 'important');
    menu.style.setProperty('transform-origin', Math.round(r.left + r.width / 2 - (W - right - w)) + 'px ' + Math.round(r.top + r.height / 2 - top) + 'px', 'important');   // the middle of the mark
  }
  // the row under the finger lights up, with a light tick when it changes (also while sliding from the mark without letting go)
  var hot = null;
  function light(x, y) {
    var b = null; if (menu && x != null) [].forEach.call(menu.shadowRoot.querySelectorAll('button'), function (e) { var r = e.getBoundingClientRect(); if (x >= r.left - 7 && x <= r.right + 7 && y >= r.top && y < r.bottom) b = e; });
    if (b === hot) return b; if (hot) hot.classList.remove('on'); if (b) { b.classList.add('on'); post({ type: 'pick' }); } hot = b; return b;
  }
  function choose(b) { if (!b || !menu) return; var w = b.getAttribute('data-a'); b.classList.add('on'); close(function () { act(w); }); }
  function close(then) {
    if (!menu) { if (then) then(); return; } var m = menu, b = bg, f = from; menu = bg = from = hot = null; if (f) { f.setAttribute('aria-expanded', 'false'); if (dim) { dim.cancel(); dim = null; if (!calm()) spring(f, .8, .4); } }
    removeEventListener('resize', place); document.removeEventListener('keydown', key, true);
    var end = function () { m.remove(); b.remove(); if (then) then(); };
    b.style.setProperty('opacity', '0', 'important'); b.style.setProperty('pointer-events', 'none', 'important');
    if (m.animate) { var an = m.animate(calm() ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: 'none', opacity: 1 }, { opacity: .85, offset: .45 }, { transform: 'scale(.12)', opacity: 0 }], { duration: 190, easing: 'cubic-bezier(.4,0,.7,.6)', fill: 'forwards' }), did = 0, fin = function () { if (!did) { did = 1; end(); } }; an.onfinish = fin; setTimeout(fin, 300); } else end();
  }
  function key(e) {
    if (!menu) return; if (e.key === 'Escape') { e.preventDefault(); var f = from; close(); if (f) f.focus(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; e.preventDefault(); var l = [].slice.call(menu.shadowRoot.querySelectorAll('button')), i = l.indexOf(menu.shadowRoot.activeElement); l[(i + (e.key === 'ArrowDown' ? 1 : l.length - 1) + l.length) % l.length].focus();
  }
  var dim = null;
  function open(btn) {
    from = btn; btn.setAttribute('aria-haspopup', 'menu'); btn.setAttribute('aria-expanded', 'true'); post({ type: 'tick' });
    var tour = !!document.querySelector('.kztour'), z = tour ? 2147482000 : 2147482600;
    bg = document.createElement('div'); bg.className = 'kzlm-bg'; bg.setAttribute('aria-hidden', 'true');
    bg.style.cssText = 'position:fixed!important;inset:0!important;z-index:' + z + '!important;background:rgba(0,0,0,.3)!important;opacity:0;transition:opacity .2s ease;touch-action:none!important';
    menu = document.createElement('div'); menu.className = 'kzlm'; menu.__kzkeep = 1;
    menu.style.cssText = 'position:fixed!important;z-index:' + (z + 1) + '!important;width:max-content!important;min-width:226px!important;max-width:calc(100vw - 24px)!important;border-radius:26px!important;touch-action:none!important;-webkit-user-select:none!important;box-shadow:0 18px 50px rgba(0,0,0,.6)!important;margin:0!important';
    menu.attachShadow({ mode: 'open' }).innerHTML = '<style>' + CSS + '</style><div class="m" role="menu" aria-label="Write and reflect">' + ROWS.map(function (r) { return '<button type="button" role="menuitem" data-a="' + r[0] + '"><i data-i="' + r[0] + '">' + IC[r[0]] + '</i>' + r[1] + '</button>'; }).join('') + '</div>';
    document.body.appendChild(bg); document.body.appendChild(menu); place(); void bg.offsetWidth; bg.style.setProperty('opacity', '1');
    if (calm()) { if (menu.animate) menu.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 }); } else { spring(menu, .12, 0); if (btn.animate) dim = btn.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.8)', opacity: .4 }], { duration: 160, easing: 'ease-out', fill: 'forwards' }); }
    menu.shadowRoot.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || !menu) return; e.stopPropagation(); choose(b); });
    var sl = function (e) { var t = e.touches[0]; if (t) light(t.clientX, t.clientY); }; menu.addEventListener('touchstart', sl, { passive: true }); menu.addEventListener('touchmove', sl, { passive: true });
    menu.addEventListener('touchend', function (e) { e.preventDefault(); if (hot) choose(hot); }, { passive: false }); menu.addEventListener('touchcancel', function () { light(null); });
    bg.addEventListener('touchstart', function (e) { e.preventDefault(); close(); }, { passive: false }); bg.addEventListener('click', function () { close(); }); bg.addEventListener('wheel', function () { close(); }, { passive: true });
    addEventListener('resize', place); document.addEventListener('keydown', key, true);
    if (!tour) try { menu.shadowRoot.querySelector('button').focus({ preventScroll: true }); menu.shadowRoot.activeElement.blur(); } catch (e) {}
  }
  window.KZlogoMenu = function (on, btn) { if (on === false) return close(); if (menu) return close(); btn = btn || document.querySelector('.kzda-b, .kzdy-q'); if (btn) open(btn); };
  // press and hold the mark (or press and slide): the menu opens under the finger; letting go on a row opens it, anywhere else leaves the menu up
  var hold = null, eat = 0;
  function up() { if (!hold) return; clearTimeout(hold.t); hold = null; }
  document.addEventListener('touchstart', function (e) {
    var b = e.target.closest && e.target.closest('.kzda-b, .kzdy-q'); if (!b || menu || e.touches.length > 1 || document.querySelector('.kztour')) return up();
    var t = e.touches[0], h = hold = { b: b, x: t.clientX, y: t.clientY, on: 0, go: function () { if (h !== hold || h.on || !b.isConnected) return; h.on = 1; post({ type: 'tapFeel' }); window.KZlogoMenu(true, b); } }; h.t = setTimeout(h.go, 220);
  }, { passive: true, capture: true });
  document.addEventListener('touchmove', function (e) { if (!hold) return; var t = e.touches[0]; if (!hold.on && Math.hypot(t.clientX - hold.x, t.clientY - hold.y) > 9) { clearTimeout(hold.t); hold.go(); } if (hold && hold.on) light(t.clientX, t.clientY); }, { passive: true, capture: true });
  document.addEventListener('touchend', function () { if (hold && hold.on) { eat = Date.now(); if (hot) choose(hot); } up(); }, { passive: true, capture: true });
  document.addEventListener('touchcancel', function () { if (hold && hold.on) light(null); up(); }, { passive: true, capture: true });
  addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.kzda-b, .kzdy-q'); if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); if (Date.now() - eat < 500) return; window.KZlogoMenu(true, b); }, true);
  document.addEventListener('visibilitychange', function () { if (document.hidden && menu && !document.querySelector('.kztour')) { if (dim) { dim.cancel(); dim = null; } menu.remove(); bg.remove(); menu = bg = from = hot = null; } });
  // the two buttons at the top of Today step aside (still in the page: the Home Screen widget presses them)
  var st = document.createElement('style'); st.id = 'kzlogo-1222'; st.textContent = 'html body:not(' + Array(841).join('#Q') + '):not(' + Array(1002).join('#Q') + ') .kznx-q.kznx-q.kznx-q.kznx-q.kznx-q{display:none!important}.kzda-b,.kzdy-q{touch-action:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}'; (document.head || document.documentElement).appendChild(st);
})();


/* ==== kzblue-1222 ==== Dec 22 (the founder): progress is water blue, light to deep, like the bucket: the bars at the top of setup, the bar on To-dos,
   and the lit bar in the chart on Me. */
;(function () {
  var P = 'html body:not(' + Array(843).join('#Q') + '):not(' + Array(1004).join('#Q') + ') ', st = document.createElement('style'); st.id = 'kzblue-1222';
  var D = P + '#kz-welcome .kz-w-dots.kz-w-dots.kz-w-dots i', on = function (n, a, b) { return D + '.on:nth-child(' + n + '),' + D + '.done:nth-child(' + n + '){background:linear-gradient(90deg,' + a + ',' + b + ')!important;box-shadow:0 0 9px rgba(64,170,255,.55)!important}'; };
  st.textContent = on(1, '#6EF0FF', '#52C3FA') + on(2, '#52C3FA', '#3695F5') + on(3, '#3695F5', '#1A68F0') +
    P + '.kzpa-bar.kzpa-bar.kzpa-bar > i{background:linear-gradient(90deg,#6EF0FF,#3FA9FF 55%,#1A68F0)!important;box-shadow:0 0 10px rgba(64,170,255,.5)!important}' +
    P + '.kzmc.kzmc.kzmc i.hi{background:linear-gradient(180deg,#6EF0FF,#3FA9FF 45%,#1A68F0)!important;box-shadow:0 0 16px rgba(48,150,255,.6)!important}' +
    P + '.fd-tour.fd-tour.fd-tour button.nx{background:linear-gradient(160deg,rgba(255,255,255,.2),rgba(255,255,255,.07))!important;border:1px solid rgba(255,255,255,.16)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.2)!important;color:#fff!important;-webkit-text-fill-color:#fff!important}';
  (document.head || document.documentElement).appendChild(st);
})();

/* ==== kzrain-1222 ==== Dec 22 (the founder): "make checking anything off have the rain on the screen for a brief second, as if the bucket is filling".
   Whenever a check-off puts water in the bucket, drops cross the whole screen for about a second. It goes by the water itself, so habits,
   goals, quits, to-dos and the focus habit all do it, on every page. Four sheets of drops move, nothing else, and taps go straight through. */
;(function () {
  var was = null, tap = 0, last = 0, el = null, off = 0;
  function sum() { try { return window.KZ.water.lifetime(); } catch (e) { return null; } }
  function calm() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function rain() {
    var now = Date.now(); window.__kzRainAt = Math.max(window.__kzRainAt || 0, now - 1800);   // "Day complete" waits for the last drops
    if (calm() || document.hidden || now - last < 450) return; last = now;
    var H = innerHeight, h = '', k, j;
    for (k = 0; k < 4; k++) { h += '<b style="animation-delay:' + k * 95 + 'ms">'; for (j = 0; j < 14; j++) h += '<i style="left:' + ((k * 23.7 + j * 7.3 + (j % 3) * 2.1) % 98 + 1).toFixed(1) + '%;top:' + (j * 37 + k * 19) % 97 + '%;height:' + (16 + (j * 5 + k * 3) % 13) + 'px;opacity:' + (.55 + ((j + k) % 4) * .13).toFixed(2) + '"></i>'; h += '</b>'; }
    if (el) el.remove(); clearTimeout(off);
    el = document.createElement('div'); el.className = 'kzrain'; el.setAttribute('aria-hidden', 'true'); el.__kzkeep = 1;
    el.style.cssText = 'position:fixed!important;inset:0!important;z-index:2147481000!important;pointer-events:none!important;overflow:hidden!important;background:none!important;margin:0!important;contain:strict';
    el.attachShadow({ mode: 'open' }).innerHTML = '<style>b{position:absolute;left:0;right:0;top:-62%;height:60%;opacity:0;will-change:transform;animation:d .74s cubic-bezier(.35,.1,.8,.8) both}i{position:absolute;width:2px;border-radius:2px;background:linear-gradient(rgba(110,240,255,0),rgba(110,200,255,.95))}@keyframes d{0%{transform:translate3d(0,0,0);opacity:0}12%{opacity:1}78%{opacity:1}100%{transform:translate3d(0,' + Math.round(H * 1.62) + 'px,0);opacity:0}}</style>' + h;
    document.body.appendChild(el); off = setTimeout(function () { if (el) el.remove(); el = null; }, 1100);
  }
  ['touchend', 'click', 'keydown'].forEach(function (n) { addEventListener(n, function () { tap = Date.now(); }, { capture: true, passive: true }); });
  document.addEventListener('kz:water', function () { var n = sum(); if (n === null) return; if (was !== null && n > was && Date.now() - tap < 2500) rain(); was = n; });
  function start() { var n = sum(); if (n === null) return setTimeout(start, 400); if (was === null) was = n; }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* ==== kzfour-1222 ==== Dec 22 (the founder, four photos from his phone): the ... menu's rows, the end of a goal page, the quit's week lines. */
;(function () {
  var P = 'html body:not(' + Array(844).join('#Q') + '):not(' + Array(1005).join('#Q') + ') ';
  var GR = 'linear-gradient(160deg,#96EEAC,#34C759 60%,#2AA84A)';
  var css = [
    // a look-only rule for glass buttons also reset how they lay out, so the symbol fell behind the word and rode up like an exponent
    P + '.kzgp-menu > button{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;gap:13px!important;min-height:50px!important;padding:0 18px!important;line-height:1.2!important;text-align:left!important}',
    P + '.kzgp-menu > button > svg{order:-1!important;flex:none!important;display:block!important;width:20px!important;height:20px!important;margin:0!important;position:static!important;transform:none!important;vertical-align:middle!important}',
    // the last seven days on a quit's own page
    P + '.kzgq-wk{display:flex!important;gap:6px!important;width:100%!important;margin:0!important;padding:0!important}',
    P + '.kzgq-wkb{order:9!important;display:block!important;width:100%!important;margin:4px 0 2px!important}' + P + '.kzgq-wkb > span{display:block!important;margin:0 0 9px!important;font:500 13px/1.2 var(--kz-sans,-apple-system,system-ui,sans-serif)!important;color:#8E8E93!important;-webkit-text-fill-color:#8E8E93!important}',
    P + '.kzgq-wk i{display:block!important;flex:1 1 0!important;height:7px!important;margin:0!important;border-radius:4px!important;box-sizing:border-box!important;background:#2A2A2E!important}',
    P + '.kzgq-wk i.c{background:' + GR + '!important;box-shadow:0 0 8px rgba(52,199,89,.28)!important}',
    P + '.kzgq-wk i.x{background:#8A3A30!important}' + P + '.kzgq-wk i.na{background:#1C1C1F!important}' + P + '.kzgq-wk i.q{background:transparent!important;border:1.5px dashed #4A4A4E!important}'
  ];
  // the last card on a goal, habit or quit page clears the floating tab bar: the room comes after whatever is last, once.
  // In the app the page itself only keeps 34 pt at the bottom and the bar's top edge is at 83, so 86 more leaves about 37 pt of air
  if (/\/goal(\.html)?$/.test(location.pathname)) css.push(
    P + '#kz-main > #kz-goalpage#kz-goalpage{padding-bottom:14px!important}', P + '#kz-main > #kz-goaljournal#kz-goaljournal{padding-bottom:0!important}',
    P + '#kz-main#kz-main{padding-bottom:86px!important}');
  var st = document.createElement('style'); st.id = 'kzfour-1222'; st.textContent = css.join('\n'); (document.head || document.documentElement).appendChild(st);
  // Today: anywhere on a quit's top line opens it, the number too
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('#kzt2 .kzq2-top'); if (!t || e.target.closest('a,button')) return; var a = t.querySelector('a.kzq2-nm'); if (a) a.click(); });
})();

/* ==== kzvnapple-1222 ==== Dec 22 (the founder): Quick note, simpler. One row at the bottom (area, mic, keyboard), a 60 pt mic in the water blue,
   filled while it listens and glass when it doesn't, and one soft pulse. */
;(function () {
  var P = 'html body:not(' + Array(844).join('#Q') + '):not(' + Array(1005).join('#Q') + ') ', V = P + '.kzvn.kzvn.kzvn ', F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var L = P + '.kzvn.kzvn.kzvn.listen ', G = 'border:0!important;background:rgba(120,120,128,.24)!important;box-shadow:none!important';
  var css = [
    V + '.kzvn-tb{display:grid!important;grid-template-columns:1fr auto 1fr!important;min-height:44px!important}',
    V + '.kzvn-tb button{min-width:44px!important;min-height:44px!important;padding:0!important;font:400 17px/1 ' + F + '!important;color:#fff!important;-webkit-text-fill-color:#fff!important;justify-self:start!important;text-align:left!important}',
    V + '.kzvn-tb button.go{justify-self:end!important;text-align:right!important;font-weight:600!important;color:#4DB2FF!important;-webkit-text-fill-color:#4DB2FF!important}',
    V + '.kzvn-tb .st{font:500 14px/1.2 ' + F + '!important;letter-spacing:0!important;color:#98989F!important;-webkit-text-fill-color:#98989F!important}',
    V + '.kzvn-tb .st.kzvn-undo{color:#4DB2FF!important;-webkit-text-fill-color:#4DB2FF!important}',
    V + 'textarea{margin-top:14px!important;caret-color:#3FA9FF!important}', V + 'textarea::placeholder{color:#6B6B70!important;-webkit-text-fill-color:#6B6B70!important}',
    V + '.kzvn-bot{display:grid!important;grid-template-columns:1fr auto 1fr!important;align-items:center!important;margin:14px 0 6px!important;flex:none!important}',
    V + '.kzvn-bot > div{display:flex!important;align-items:center!important;min-width:0!important}', V + '.kzvn-bot > div:last-child{justify-content:flex-end!important}',
    V + '.kzvn-ah.kzvn-ah.kzvn-ah.kzvn-ah{display:inline-flex!important;align-items:center!important;gap:8px!important;height:44px!important;max-width:100%!important;padding:0 16px 0 14px!important;border-radius:22px!important;font:500 16px/1 ' + F + '!important;' + G + '}',
    V + '.kzvn-ah span{overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;line-height:1.3!important}', V + '.kzvn-ah .d{flex:none!important;background:var(--c,#8E8E93)!important}',
    V + '.kzvn-type.kzvn-type{display:grid!important;place-items:center!important;width:44px!important;height:44px!important;margin:0!important;padding:0!important;border-radius:22px!important;color:#fff!important;' + G + '}',
    P + '.kzvn.kzvn-kb .kzvn-bot .kzvn-type.kzvn-type{visibility:hidden!important}', V + '.kzvn-bot button:active{opacity:.6!important}',
    // the mic
    V + '.kzvn-orb.kzvn-orb{position:relative!important;width:60px!important;height:60px!important;border-radius:50%!important;' + G + '}',
    V + '.kzvn-orb.kzvn-orb svg{width:25px!important;height:25px!important;position:relative!important;z-index:1!important}', V + '.kzvn-orb.kzvn-orb svg *{color:#4DB2FF!important;stroke:#4DB2FF!important;stroke-width:2!important}',
    L + '.kzvn-orb.kzvn-orb.kzvn-orb{background:linear-gradient(180deg,#5FDCFF,#3FA9FF 42%,#1A68F0)!important;box-shadow:0 0 22px rgba(63,169,255,.45)!important}', L + '.kzvn-orb.kzvn-orb.kzvn-orb svg *{color:#fff!important;stroke:#fff!important}',
    V + '.kzvn-orb.kzvn-orb::after{display:none!important}',
    L + '.kzvn-orb.kzvn-orb.kzvn-orb::before{content:""!important;display:block!important;position:absolute!important;inset:0!important;border:0!important;border-radius:50%!important;background:rgba(63,169,255,.38)!important;animation:kzvnSoft 2s cubic-bezier(.2,.6,.35,1) infinite!important}',
    '@keyframes kzvnSoft{from{transform:scale(1);opacity:1}to{transform:scale(1.55);opacity:0}}@media (prefers-reduced-motion:reduce){' + L + '.kzvn-orb.kzvn-orb.kzvn-orb::before{animation:none!important;transform:scale(1.18)!important}}'
  ];
  var st = document.createElement('style'); st.id = 'kzvnapple-1222'; st.textContent = css.join('\n'); (document.head || document.documentElement).appendChild(st);
})();

/* ==== kzgold-1222 ==== Dec 22 (the founder): "make all the yellow buttons look like this" (Check in for today on a habit). One look for every gold
   button, and the + in the top right is white. Drawn screens (Focus, the drop) use the same look as window.KZGOLD. */
;(function () {
  var P = 'html body:not(' + Array(846).join('#Q') + '):not(' + Array(1007).join('#Q') + ') ';
  var G = 'color:#FFF7E0!important;-webkit-text-fill-color:#FFF7E0!important;background:linear-gradient(160deg,rgba(255,214,110,.62),rgba(235,192,85,.34) 55%,rgba(200,150,50,.26))!important;border:1px solid rgba(255,222,140,.65)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.45),inset 0 -2px 4px rgba(0,0,0,.18),0 0 18px rgba(235,192,85,.28),0 8px 22px rgba(0,0,0,.4)!important;text-shadow:none!important';
  window.KZGOLD = 'color:#FFF7E0;background:linear-gradient(160deg,rgba(255,214,110,.62),rgba(235,192,85,.34) 55%,rgba(200,150,50,.26));box-shadow:inset 0 0 0 1px rgba(255,222,140,.65),inset 0 1px 0 rgba(255,255,255,.45),inset 0 -2px 4px rgba(0,0,0,.18),0 0 18px rgba(235,192,85,.28),0 8px 22px rgba(0,0,0,.4);';
  var B = [Array(7).join('.kz-btn.gold'), 'a.kz-quiet.gold', '.kze .kze-go[data-k66-open]', '.kz-wl-act .kz-btn[data-w="next"]', '.kzmc-empty a', '.kztn .kztn-save', '.kzd2 a.kzd2-link', '.fd-wrap .fd-ok', '.kztm-btn.gold', '.kzgp-go', '.kzo-save', '.kzra-c button.a', '.kzsw-btn.gold', '.kz66-go'];
  var st = document.createElement('style'); st.id = 'kzgold-1222';
  st.textContent = P + ':is(' + B.join(',') + '):not(.kzw-apple){' + G + '}' + P + ':is(' + B.join(',') + '):not(.kzw-apple) :is(span,b,svg){color:#FFF7E0!important;-webkit-text-fill-color:#FFF7E0!important}' + P + ':is(' + B.join(',') + '):is(:disabled,[aria-disabled="true"]){opacity:.45!important}' +
    P + '.kz-hadd > svg:not(.kzrg){color:#fff!important;stroke:#fff!important}' + P + '.kz-hadd > svg:not(.kzrg) *{stroke:#fff!important}' + P + '.kz-hadd{color:#fff!important;-webkit-text-fill-color:#fff!important}';
  (document.head || document.documentElement).appendChild(st);
  // Equal rules: the last sheet wins. So this one goes last once the page has loaded.
  var last = function () { var e = document.body && document.body.lastElementChild; if (document.body && e !== st) document.body.appendChild(st); };
  document.addEventListener('DOMContentLoaded', last); addEventListener('load', last);
})();
