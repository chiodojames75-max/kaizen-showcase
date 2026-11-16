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

  // Nov 11 · James: every goal keeps its own mountain on its goal page; only the lists (Today, My goals) stay plain.
  function goalPage(L) {
    if (!D.getElementById('kz-goalpage')) return;
    H.classList.remove('kzv1-gp-plain');
    ['kzmx-scene', 'kzmx-pager'].forEach(function (k) { var e = D.getElementById(k); if (e) hide(e, false); });
    [].forEach.call(D.querySelectorAll('.kzmx-miss, .kz-g1stats > div'), function (e) { hide(e, false); });
  }

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function idIn(a) { return ((a.getAttribute('href') || '').match(/id=([^&]+)/) || [])[1] || ''; }
  // Nov 11 · James: on Growth the Kaizen 66 is THE mountain - big and centered. The other climbs are still there, one tap down.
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
      h.setAttribute('href', '/pages/goal?id=' + encodeURIComponent(L)); h.setAttribute('aria-label', name + ', your Kaizen 66. ' + sub);
      h.innerHTML = '<span class="kzv1-hsc"><span class="kzmx-sc climb" style="height:' + Hh + 'px;width:' + W + 'px">' + inner + '</span></span><span class="kzv1-hx"><i>KAIZEN 66' + (m ? ' · DAY ' + m[1] + ' OF 66' : '') + '</i><b>' + esc(name) + '</b>' + (ft ? '<em>' + ft[1] + ' ft climbed</em>' : '') + '</span>';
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
        empty.innerHTML = '<b>No climb running</b><span>Pick one daily habit for your Kaizen 66. It becomes your mountain for 66 days.</span><a href="/pages/my-goals">Choose a habit</a>';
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
  // Nov 15 · James saw the old Growth layout flash when coming back to the tab: the mountain code redraws the old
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
