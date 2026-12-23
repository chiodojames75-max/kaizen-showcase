/* ==== kzgrowth-1221 ==== Dec 21 · Growth (Me > Dashboard), in place of Achievements: today's bucket, trees you've started, all 15 trees, medals.
   Drawn in its own shadow root on the same page address, so the phone opens it exactly like before. Old medals are kept under Earlier medals. */
(function () {
  var K = window.KZ; if (!K || K.openGrowth) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var INFO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>';
  var CSS = ':host{display:block;font-family:var(--kz-sans,-apple-system,system-ui,sans-serif);color:#fff;padding:4px 0 40px;-webkit-text-size-adjust:inherit}*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}button:active{opacity:.7}:focus-visible{outline:2px solid #EBC055;outline-offset:2px}' +
    '.card{display:block;width:100%;padding:16px;border-radius:22px;background:linear-gradient(160deg,rgba(255,255,255,.075),rgba(255,255,255,.025));box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}.b{display:flex;align-items:center;gap:16px;text-align:left}.b>div,.b>span{flex:1;min-width:0}.b b{display:block;font-size:22px;font-weight:700;font-variant-numeric:tabular-nums}.b p{font-size:15px;color:rgba(235,235,245,.6);margin-top:2px;line-height:1.35}.kz-pail,.b>.sd{flex:none}.b>.sd{width:54px;display:grid;place-items:center}.i{flex:none;width:44px;height:44px;display:grid;place-items:center;color:rgba(235,235,245,.6)}.full{margin-bottom:12px;background:radial-gradient(90% 140% at 12% 50%,rgba(235,192,85,.34),rgba(235,192,85,.07));box-shadow:inset 0 0 0 1px rgba(235,192,85,.55)}' +
    'h2{font-size:22px;font-weight:700;margin:34px 0 12px}h3{font-size:16px;font-weight:600;color:rgba(235,235,245,.6);margin:18px 0 6px}h3:first-child{margin-top:0}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 6px}.t{display:block;width:100%;text-align:center;min-width:0}.t img{display:block;width:100%;height:auto}.t b{display:block;font-size:14px;font-weight:600;line-height:1.25;margin-top:4px;overflow-wrap:anywhere}.t em{display:block;font-style:normal;font-size:14px;line-height:1.3;color:rgba(235,235,245,.6);margin-top:1px;font-variant-numeric:tabular-nums}.t.no img{opacity:.32}.t.no b{color:rgba(235,235,245,.6)}.t.up em:last-child{color:#EBC055}' +
    '.nx{display:flex;justify-content:space-between;gap:12px;font-size:16px;font-weight:600}.nx span{color:rgba(235,235,245,.6);font-weight:500;text-align:right}.bar{height:8px;border-radius:4px;background:#232326;overflow:hidden;margin:12px 0 18px}.bar i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#6EF0FF,#1A68F0)}.m{display:grid;grid-template-columns:repeat(4,1fr);gap:16px 4px;text-align:center}.m svg{display:block;margin:0 auto;width:60px;height:60px}.m b{display:block;font-size:14px;font-weight:600;margin-top:5px;font-variant-numeric:tabular-nums}.m .no b{color:rgba(235,235,245,.6);font-weight:500}.tot{font-size:15px;color:rgba(235,235,245,.6);text-align:center;margin-top:18px}' +
    '.more{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:54px;margin-top:14px;padding:12px 16px;font-size:17px;font-weight:600;text-align:left}.more span{color:rgba(235,235,245,.6);font-weight:500}.e{margin-top:12px}.e .m{grid-template-columns:repeat(3,1fr)}.e .m svg,.e .m img{width:64px;height:auto}.e .m div>span{display:block;font-size:13px;color:rgba(235,235,245,.6);margin-top:1px}.none{font-size:15px;color:rgba(235,235,245,.6);line-height:1.4}';
  // a gold medal with a drop of water in it. Not earned yet: the same shape, unlit.
  function medal(on) {
    return '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" fill="' + (on ? 'url(#mr)' : '#1C1C1E') + '" stroke="' + (on ? '#F6DE93' : '#3A3A3C') + '" stroke-width="1.500"/><circle cx="30" cy="30" r="20.500" fill="' + (on ? '#17130A' : '#141416') + '" stroke="' + (on ? '#8A6A1E' : '#2C2C2E') + '"/><path d="M30 17c5.500 6.500 8.500 10.800 8.500 15a8.500 8.500 0 0 1-17 0c0-4.200 3-8.500 8.500-15z" fill="' + (on ? 'url(#mw)' : '#3A3A3C') + '"/>' + (on ? '<path d="M26 31.500c0 2.500 1.300 4.200 3.300 4.900" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.600" stroke-linecap="round"/>' : '') + '</svg>';
  }
  var DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="mr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBE7A6"/><stop offset=".5" stop-color="#EBC055"/><stop offset="1" stop-color="#8A6A1E"/></linearGradient><linearGradient id="mw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6EF0FF"/><stop offset="1" stop-color="#1A68F0"/></linearGradient></defs></svg>';

  // the medals earned before water. Written down once and never taken away.
  function earlier(s) {
    var l = K.get('medals1', null); if (Array.isArray(l)) return l; if (!s.before) return []; l = [];
    try { var d = K.daysShownUp ? K.daysShownUp() : 0; (K.MILESTONES || []).forEach(function (m) { if (d >= m[0]) l.push({ n: String(m[0]), t: m[1], s: 'Days shown up', k: window.KZmedal ? KZmedal.tierFor(m[0]) : 'gold' }); }); } catch (e) {}
    try { (K.achCats ? K.achCats() : []).forEach(function (c) { var lv = c[3]; lv.forEach(function (x, i) { if (c[2] < x) return; var f = (i + 1) / lv.length; l.push({ n: x >= 1000 ? x / 1000 + 'k' : String(x), t: c[0], s: x.toLocaleString(), k: f >= 1 ? 'kaizen' : f >= .85 ? 'obsidian' : f >= .7 ? 'diamond' : f >= .55 ? 'platinum' : f >= .35 ? 'gold' : f >= .15 ? 'silver' : 'bronze' }); }); }); } catch (e) {}
    K.set('medals1', l); return l;
  }
  var host = null, root = null, last = '', openOld = false;
  function html() {
    var W = K.water, s = W.state(), S = W.settings, O = window.KZOAK, h = '', r = s.ready[0];
    if (r) h += '<button type="button" class="card b full" data-a="open">' + (r.kind === 'surprise' ? '<span class="sd">' + window.KZSEED(40) + '</span>' : window.KZPAIL(100, 54)) + '<span><b>' + (r.kind === 'surprise' ? 'A surprise tree' : 'You got a tree drop') + '</b><p>Tap to spin.</p></span></button>';
    h += '<section class="card b">' + window.KZPAIL(s.bucket, 54) + '<div><b>' + s.bucket + ' of ' + W.oz(s.size) + '</b><p>' + (s.held ? 'Your full watering can counts tomorrow.' : s.dayDone ? 'That\'s all the water for today.' : W.oz(s.today) + ' today.') + '</p></div><button type="button" class="i" data-a="odds" aria-label="How water and trees work">' + INFO + '</button></section>';
    h += '<h2>Trees you\'ve started</h2>';
    var st = s.trees.slice().reverse().sort(function (a, b) { return (b.state === 'growing') - (a.state === 'growing'); });
    // Dec 22 (the founder): each row is only as tall as its biggest tree, so seeds don't sit under empty space
    var tall = function (t) { return t.day >= 66 ? 1 : t.day >= 55 ? .97 : [.26, .48, .62, .65, .79, .9, 1][O.stage(t.day)]; };
    var rowH = function (i) { var r = i - i % 3; return Math.round(262 * Math.max.apply(null, st.slice(r, r + 3).map(tall))); };
    h += '<section class="card">' + (st.length ? '<div class="g">' + st.map(function (t, i) {
      var w = t.state === 'growing' ? 'Growing' : t.state === 'finished' ? 'Finished' : 'Stopped'; return '<button type="button" class="t' + (t.state === 'growing' ? ' up' : '') + '" data-sp="' + t.sp + '" aria-label="' + esc(t.name) + ', ' + esc(W.name(t.sp)) + ', day ' + t.day + ', ' + w + '"><img style="aspect-ratio:300/' + rowH(i) + ';object-fit:cover;object-position:50% 100%" src="' + O.img(t.day, t.sp, true) + '" alt="" loading="lazy" decoding="async" width="240" height="210"><b>' + esc(t.name || W.name(t.sp)) + '</b><em>Day ' + t.day + '</em><em>' + w + '</em></button>'; }).join('') + '</div>' : '<p class="none">Pick a focus habit on Today to plant your first tree.</p>') + '</section>';
    h += '<h2>Your trees</h2><section class="card">' + S.levels.map(function (l) {
      return '<h3>' + l.name + '</h3><div class="g">' + l.trees.map(function (sp) { var c = s.spares[sp] || 0, had = s.got[sp] || c || s.trees.some(function (t) { return t.sp === sp; }); return '<button type="button" class="t' + (had ? '' : ' no') + '" data-sp="' + sp + '" aria-label="' + esc(W.name(sp)) + ', ' + (had ? 'unlocked, you have ' + c : 'locked') + '. See every stage."><img src="' + O.img(66, sp, true) + '" alt="" loading="lazy" decoding="async" width="240" height="210"><b>' + esc(W.name(sp)) + '</b><em>' + (had ? 'Unlocked' + (c ? ' · x' + c : '') : 'Locked') + '</em></button>'; }).join('') + '</div>'; }).join('') + '</section>';
    var prev = s.medals[s.medals.length - 1] || 0;
    h += '<h2>Medals</h2><section class="card">' + (s.nextMedal ? '<div class="nx"><b>Next medal: ' + W.oz(s.nextMedal) + '</b><span>' + W.oz(s.toNext) + ' left</span></div><div class="bar"><i style="width:' + Math.max(2, 100 * (s.lifetime - prev) / (s.nextMedal - prev)).toFixed(1) + '%"></i></div>' : '') +
      '<div class="m">' + S.medals.map(function (m) { var on = s.lifetime >= m; return '<div class="' + (on ? '' : 'no') + '" role="img" aria-label="' + m.toLocaleString() + ' milliliters, ' + (on ? 'earned' : 'not yet') + '">' + medal(on) + '<b>' + m.toLocaleString() + '</b></div>'; }).join('') + '</div><p class="tot">' + W.oz(s.lifetime) + ' of water so far.</p></section>';
    var old = earlier(s);
    if (old.length) h += '<button type="button" class="card more" data-a="old" aria-expanded="' + openOld + '">Earlier medals<span>' + old.length + '</span></button>' + (openOld ? '<section class="card e"><div class="m">' + old.map(function (m) { var a = ''; try { a = window.KZmedal.medal(m.k, m.n, 64, { noshine: true }); } catch (e) {} return '<div>' + a + '<b>' + esc(m.t) + '</b><span>' + esc(m.s) + '</span></div>'; }).join('') + '</div></section>' : '');
    return h;
  }
  function paint() { if (!root) return; var h = html(), k = h.replace(/<svg[\s\S]*?<\/svg>/g, ''); if (k === last) return; last = k; root.querySelector('.r').innerHTML = h; }
  function tap(e) {
    var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a'), sp = b.getAttribute('data-sp');
    if (sp) return K.openFocus(null, 'stages', sp); if (a === 'odds') return K.openFocus(null, 'odds'); if (a === 'open') return K.openBucket(b); if (a === 'old') { openOld = !openOld; paint(); }
  }
  K.openGrowth = function (at) {
    if (!K.water || !K.water.state || !K.openFocus) { if (!host) setTimeout(function () { K.openGrowth(at); }, 60); return; }
    if (host && host.isConnected) return;
    host = document.createElement('section'); host.id = 'kzgrow'; host.__kzkeep = 1; host.setAttribute('aria-label', 'Growth'); root = host.attachShadow({ mode: 'open' }); root.innerHTML = '<style>' + CSS + '</style>' + DEFS + '<div class="r"></div>'; last = '';
    at.parentNode.insertBefore(host, at); root.addEventListener('click', tap); paint();
    try { K.set('medseen', K.water.state().medals.length); } catch (e) {}
  };
  // one set of medals: the old milestones row on Progress is under Earlier medals now
  if (!/only=/.test(location.search)) { var st = document.createElement('style'); st.textContent = '@layer kzgrow{.kzpc-ms,.kza{display:none!important}}'; document.head.appendChild(st); }
  document.addEventListener('kz:water', paint);
})();
