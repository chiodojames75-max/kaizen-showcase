/* kzadd1-1211 · Dec 11 · the founder: "the plus on Plan should be the same code as Today's." Today's add sheet, moved out of the
   Today page into one shared piece. Today keeps its markup where it always was; Plan, Me and Progress get the same markup
   added when the page loads. Same fields, same code, same patches. Editing a goal still uses the edit sheet (kzgs). */
;try{(function () {
  if (window.__kzadd1) return; window.__kzadd1 = 1;
  var K = window.KZ; if (!K) return;
  var HTML = "  <div class=\"kz-sheet49 kz-addsheet\" data-t=\"sheet\" hidden role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"kz-add-t-s1\">\n    <form class=\"kz-sheet-in\" data-t=\"form\" novalidate>\n      <div class=\"kz-sheet-top\"><h2 class=\"kz-t49\" id=\"kz-add-t-s1\" data-t=\"sheet-t\">New goal</h2><button type=\"button\" class=\"kz-iconbtn\" data-t=\"close\" aria-label=\"Close\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg></button></div>\n      <div class=\"kz-kindseg\" role=\"radiogroup\" aria-label=\"Type\" data-t=\"kinds\"><button type=\"button\" role=\"radio\" data-kind=\"long\" aria-checked=\"true\">Long-term</button><button type=\"button\" role=\"radio\" data-kind=\"daily\" aria-checked=\"false\">Daily habit</button><button type=\"button\" role=\"radio\" data-kind=\"todo\" aria-checked=\"false\">To-do</button></div>\n      <label class=\"kz-field49\"><span class=\"kz-label49\" data-t=\"gname-l\">The goal</span><input data-t=\"gname\" maxlength=\"90\" placeholder=\"Finish a sprint triathlon in June\" autocomplete=\"off\" required></label>\n      <button type=\"button\" class=\"kz-morebtn\" data-t=\"more\" aria-expanded=\"false\" aria-controls=\"kz-add-more\"><span>Make it stick <i class=\"kz-opt\">(optional)</i></span><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 9l6 6 6-6\"/></svg></button><div class=\"kz-moregrp\" id=\"kz-add-more\" data-t=\"moreBox\" hidden>\n        <label class=\"kz-field49\" data-t=\"gstep-w\"><span class=\"kz-label49\">Daily habit for it <i class=\"kz-opt\">(optional)</i></span><input data-t=\"gstep\" maxlength=\"140\" placeholder=\"Run for 20 minutes\" autocomplete=\"off\"></label>\n        <label class=\"kz-field49\" data-t=\"gcue-w\"><span class=\"kz-label49\">When will you do it? <i class=\"kz-opt\">(optional)</i></span><span class=\"kz-cuein\"><b>After I\u2026</b><input data-t=\"gcue\" maxlength=\"80\" placeholder=\"pour my morning coffee\" autocomplete=\"off\"></span><small class=\"kz-hint49\">Tie it to something you already do. Plans like this make follow-through more likely.</small></label>\n        <label class=\"kz-field49\" data-t=\"gmini-w\"><span class=\"kz-label49\">Bad-day version <i class=\"kz-opt\">(optional)</i></span><input data-t=\"gmini\" maxlength=\"80\" placeholder=\"Put on my running shoes\" autocomplete=\"off\"><small class=\"kz-hint49\">A 2-minute version. On a rough day, doing it still counts. Never miss twice.</small></label>\n        <label class=\"kz-steprow kz-switchrow\" data-t=\"glog-w\"><span><strong>Keep a log</strong><em>A daily note box to go with it</em></span><input type=\"checkbox\" class=\"kz-sw49\" data-t=\"glog\"></label>\n      </div>\n      <div class=\"kz-field49\" data-t=\"picks-wrap\"><span class=\"kz-label49 gold\">Quick picks</span><div class=\"kz-picks49\" data-t=\"picks\"></div><div class=\"kz-pdots49\" data-t=\"pdots\" aria-hidden=\"true\"></div></div>\n      \n      <div class=\"kz-tfields\" data-t=\"tfields\" hidden>\n        <div class=\"kz-field49\"><span class=\"kz-label49\">When</span><div class=\"kz-chips49\" data-t=\"twhen\" role=\"group\" aria-label=\"When\"><button type=\"button\" data-w=\"today\" aria-pressed=\"true\">Today</button><button type=\"button\" data-w=\"tmr\" aria-pressed=\"false\">Tomorrow</button><button type=\"button\" data-w=\"week\" aria-pressed=\"false\">This week</button><button type=\"button\" data-w=\"pick\" aria-pressed=\"false\">Pick dates</button></div></div>\n        <div class=\"kz-mcal\" data-t=\"tcal\" hidden></div>\n        <p class=\"kz-trange\" data-t=\"trange\"></p>\n        <div class=\"kz-field49\" data-t=\"tpart-w\"><span class=\"kz-label49\">Time of day</span><div class=\"kz-chips49\" data-t=\"tpart\" role=\"group\" aria-label=\"Part of the day\"></div></div>\n        <label class=\"kz-steprow kz-switchrow kz-tuse-old\" hidden><span><strong>At a set time</strong><em>With a reminder on your phone</em></span><input type=\"checkbox\" class=\"kz-sw49\" data-t=\"tuse\"></label>\n        <div class=\"kz-ttime\" data-t=\"ttime-w\" hidden>\n          <label class=\"kz-field49\"><span class=\"kz-label49\">Time</span><input type=\"time\" data-t=\"ttime\" value=\"09:00\"></label>\n          <label class=\"kz-field49\"><span class=\"kz-label49\">Remind me</span><select data-t=\"tremind\"></select></label>\n          <button type=\"button\" class=\"kz-tl-link\" data-tl=\"parts\">No specific time</button>\n        </div>\n      </div>\n      <div class=\"kz-field49\" data-t=\"pillars-w\"><span class=\"kz-label49\">Branch</span><div class=\"kz-chips49\" data-t=\"pillars\" role=\"group\" aria-label=\"Pillar\"></div></div>\n      \n      <p class=\"kz-err49\" data-t=\"err\" hidden>Name your goal first.</p>\n      <button type=\"submit\" class=\"kz-btn gold\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3.4\" stroke-linecap=\"round\"><path d=\"M12 5v14M5 12h14\"/></svg><span data-t=\"submit-l\">Add goal</span></button>\n    </form>\n  </div>";
  var el = document.querySelector('.kz-addsheet[data-t="sheet"]');
  if (!el) {
    var box = document.createElement('div'); box.innerHTML = HTML; el = box.firstElementChild;
    (document.body || document.documentElement).appendChild(el);
  }
  var $ = function (k) { return k === 'sheet' ? el : el.querySelector('[data-t="' + k + '"]'); };
  var page = document.getElementById('kz-today-s1') ? 'today' : (location.pathname.split('/').pop() || 'page').replace('.html', '');
  K.addSheet = { el: el };   // claims the + before the page core's own add sheet does
  function wire() {
  // ---------- Add-goal sheet ----------
  var sheet = $('sheet'), form = $('form'), path = '', kind = 'long', when = 'today', tFrom = '', tTo = '', tPart = 'any', calM = null, calFresh = false;
  var KINDS = { long: ['New long-term goal', 'The goal', 'Run a half marathon', 'Add goal'], daily: ['New daily habit', 'Every day, I will…', 'Drink 3 bottles of water', 'Add habit'], todo: ['New to-do', 'The to-do', 'Email my professor', 'Add to-do'] };
  function paintKind() {
    $('kinds').querySelectorAll('[data-kind]').forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.kind === kind)); });
    var k = KINDS[kind]; $('sheet-t').textContent = k[0]; $('gname-l').textContent = k[1]; $('gname').placeholder = k[2]; $('submit-l').textContent = k[3];
    var td = kind === 'todo'; $('tfields').hidden = !td; ['gstep-w', 'pillars-w', 'glog-w', 'gcue-w', 'gmini-w', 'more'].forEach(function (x) { $(x).hidden = td; }); if (td) setMore(false); $('gstep-w').hidden = kind !== 'long'; paintPicks(); $('picks-wrap').hidden = td || !$('picks')._list || !$('picks')._list.length;
    if (td) paintWhen();
  }
  var kd = function (d) { return K.key(d); };
  function setWhen(w) {
    when = w; var t = K.today();
    if (w === 'today') { tFrom = kd(t); tTo = ''; } else if (w === 'tmr') { tFrom = kd(K.addDays(t, 1)); tTo = ''; }
    else if (w === 'week') { tFrom = kd(t); tTo = kd(K.addDays(t, (7 - t.getDay()) % 7)); }
    else if (w === 'pick') { tFrom = kd(t); tTo = ''; calFresh = true; }
    paintWhen();
  }
  function paintWhen() {
    $('twhen').querySelectorAll('[data-w]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.w === when)); });
    var useT = $('tuse').checked; $('ttime-w').hidden = !useT; $('tpart-w').hidden = useT;
    // Oct 22: time of day as a day bar (Morning / Afternoon / Evening / Night), Anytime and exact time as links under it
    var BAR = K.PARTS.filter(function (q) { return q[0] !== 'any'; }), cur = K.PARTS.filter(function (q) { return q[0] === tPart; })[0];
    $('tpart').innerHTML = '<div class="kz-tl-bar" role="radiogroup" aria-label="Time of day">' + BAR.map(function (q) { return '<button type="button" role="radio" class="kz-tl-' + q[0] + '" data-part="' + q[0] + '" aria-checked="' + (q[0] === tPart) + '">' + q[1] + '</button>'; }).join('') + '</div>' +
      '<div class="kz-tl-ticks" aria-hidden="true"><span>Morning</span><span>12 PM</span><span>5 PM</span><span>9 PM</span><span>Late</span></div>' +
      '<div class="kz-tl-row"><span class="kz-tl-now">' + (tPart === 'any' ? 'Anytime' : (cur ? cur[1] : 'Anytime')) + ' \u00b7 no reminder</span><span class="kz-tl-acts">' + (tPart !== 'any' ? '<button type="button" class="kz-tl-link" data-part="any">Anytime</button>' : '') + '<button type="button" class="kz-tl-link" data-tl="time">Exact time</button></span></div>';
    $('tcal').hidden = when !== 'pick'; if (when === 'pick') paintCal();
    var f = function (k) { return new Date(k + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); };
    $('trange').textContent = tTo && tTo !== tFrom ? 'Shows on Today from ' + f(tFrom) + ' to ' + f(tTo) + '. Done any day in between counts.' : when === 'pick' ? 'Shows on Today on ' + f(tFrom) + '. Tap a second day to make it a stretch of days.' : when === 'tmr' ? 'Shows up tomorrow.' : when === 'week' ? 'Shows every day until ' + f(tTo) + ', or until you check it off.' : 'Just for today.';
  }
  function paintCal() {
    var t = K.today(); if (!calM) calM = new Date(t.getFullYear(), t.getMonth(), 1);
    var y = calM.getFullYear(), m = calM.getMonth(), first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate(), lead = first.getDay(), tk = kd(t), cells = '';
    for (var i = 0; i < lead; i++) cells += '<span></span>';
    for (var d = 1; d <= days; d++) { var k = kd(new Date(y, m, d)), past = k < tk, inR = tFrom && tTo && k > tFrom && k < tTo, ends = k === tFrom || k === tTo;
      cells += '<button type="button" data-cal="' + k + '"' + (past ? ' disabled' : '') + ' class="' + (ends ? 'end' : inR ? 'in' : '') + (k === tk ? ' today' : '') + '">' + d + '</button>'; }
    var canBack = y > t.getFullYear() || m > t.getMonth();
    $('tcal').innerHTML = '<div class="kz-mcal-h"><button type="button" data-calnav="-1" aria-label="Previous month"' + (canBack ? '' : ' disabled') + '>‹</button><b>' + first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) + '</b><button type="button" data-calnav="1" aria-label="Next month">›</button></div>' +
      '<div class="kz-mcal-w">' + ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(function (x) { return '<i>' + x + '</i>'; }).join('') + '</div><div class="kz-mcal-g">' + cells + '</div>';
  }
  $('kinds').addEventListener('click', function (e) { var b = e.target.closest('[data-kind]'); if (!b) return; kind = b.dataset.kind; paintKind(); try { navigator.vibrate(4); } catch (er) {} });
  $('twhen').addEventListener('click', function (e) { var b = e.target.closest('[data-w]'); if (b) setWhen(b.dataset.w); });
  $('tremind').innerHTML = K.REMIND.map(function (r) { return '<option value="' + r[0] + '">' + r[1] + '</option>'; }).join('') + '<option value="-1">No reminder</option>';
  $('tuse').addEventListener('change', function () { paintWhen(); if (this.checked) { var hr = new Date().getHours() + 1; if (when === 'today' && hr < 24) $('ttime').value = (hr < 10 ? '0' : '') + hr + ':00'; } });
  $('tpart').addEventListener('click', function (e) { var b = e.target.closest('[data-part]'); if (b) { tPart = b.dataset.part; paintWhen(); return; } if (e.target.closest('[data-tl="time"]')) { var u = $('tuse'); u.checked = true; u.dispatchEvent(new Event('change')); } });
  $('ttime-w').addEventListener('click', function (e) { if (e.target.closest('[data-tl="parts"]')) { var u = $('tuse'); u.checked = false; u.dispatchEvent(new Event('change')); } });
  $('tcal').addEventListener('click', function (e) {
    var n = e.target.closest('[data-calnav]'); if (n) { calM = new Date(calM.getFullYear(), calM.getMonth() + +n.dataset.calnav, 1); paintCal(); return; }
    var c = e.target.closest('[data-cal]'); if (!c || c.disabled) return; var k = c.dataset.cal;
    if (calFresh || !tFrom || tTo || k < tFrom) { tFrom = k; tTo = ''; calFresh = false; } else if (k === tFrom) { tTo = ''; } else tTo = k;
    paintWhen(); try { navigator.vibrate(4); } catch (er) {}
  });
  var pillars = function () { return (K.PATHS || []).slice(0, 8); };
  function paintPicks() {
    var list = K.libraryList ? K.libraryList(path || (pillars()[0] || {}).id) : [];
    $('picks-wrap').hidden = !list.length;
    $('picks').innerHTML = list.slice(0, 30).map(function (x, i) { return (kind === 'daily' ? '<button type="button" data-pick="' + i + '"><b>' + K.esc(x.s || x.n) + '</b></button>' : '<button type="button" data-pick="' + i + '"><b>' + K.esc(x.n) + '</b>' + (x.s ? '<i>Daily</i><span>' + K.esc(x.s) + '</span>' : '') + '</button>'); }).join('');
    $('picks')._list = list;
  }
  // Suggested pillars (greyed, dashed) from what you type. Tap one to add it as a pillar and file the goal there.
  var PSUG = [
    [/\b(run|running|gym|lift|lifting|bench|squat|triathlon|swim|bike|cycling|marathon|5k|10k|bulk|cut|muscle|workout|train|wrestl|jiu|bjj|sport|athlet|cardio|abs)\w*/i, 'Fitness'],
    [/\b(eat|diet|calorie|protein|meal|nutrition|cook|water|sugar|fast)\w*/i, 'Nutrition'],
    [/\b(study|class|gpa|exam|test|homework|school|college|grade|course|midterm|final|lecture|major)\w*/i, 'Education'],
    [/\b(save|saving|money|invest|budget|debt|stock|trade|trading|futures|finance|income|\$)\w*/i, 'Finances'],
    [/\b(job|career|internship|resume|interview|work|promotion|network|linkedin)\w*/i, 'Career'],
    [/\b(business|startup|brand|sell|selling|clothing|shop|store|client|marketing|tiktok|content)\w*/i, 'Business'],
    [/\b(read|reading|book|pages)\w*/i, 'Reading'],
    [/\b(pray|prayer|church|bible|faith|god|mass)\w*/i, 'Faith'],
    [/\b(mom|dad|family|brother|sister|grandma|grandpa|parents|home)\w*/i, 'Family'],
    [/\b(friend|girlfriend|boyfriend|date|dating|chapter|frat|social|call)\w*/i, 'Relationships'],
    [/\b(sleep|bed|wake|morning)\w*/i, 'Sleep'],
    [/\b(meditat|journal|mindful|therapy|calm|stress|phone|screen)\w*/i, 'Mind'],
    [/\b(guitar|piano|music|draw|paint|write|writing|design|photo|film|art|creat)\w*/i, 'Creativity'],
    [/\b(skin|skincare|style|groom|hair|clean|room|organiz)\w*/i, 'Self-care']
  ];
  function pillarSugs() {
    var txt = $('gname').value || '', have = (K.PATHS || []).map(function (p) { return p.name.toLowerCase(); }), out = [];
    if ((K.PATHS || []).length >= (K.MAX_PILLARS || 8)) return out;
    PSUG.forEach(function (x) { if (out.length < 3 && x[0].test(txt) && have.indexOf(x[1].toLowerCase()) < 0 && out.indexOf(x[1]) < 0) out.push(x[1]); });
    return out;
  }
  function paintPillars() {
    $('pillars').innerHTML = pillars().map(function (p) { return '<button type="button" data-p="' + p.id + '" aria-pressed="' + (p.id === path) + '" style="--pc: ' + p.c2 + '">' + K.esc(p.name) + '</button>'; }).join('') +
      pillarSugs().map(function (n) { return '<button type="button" class="sug" data-psug="' + K.esc(n) + '" aria-label="Add ' + K.esc(n) + ' as a branch">' + K.esc(n) + '</button>'; }).join('');
  }
  function setMore(on) { $('more').setAttribute('aria-expanded', String(on)); $('moreBox').hidden = !on; }
  $('more').addEventListener('click', function () { setMore($('more').getAttribute('aria-expanded') !== 'true'); });
  function openSheet(o) {
    o = o || {}; form.reset(); $('err').hidden = true; setMore(false); path = o.path && pillars().some(function (p) { return p.id === o.path; }) ? o.path : (function () { var l = '', ps = pillars(); try { l = localStorage.getItem('kz_lastarea') || ''; } catch (x) {} return (ps.filter(function (p) { return p.id === l; })[0] || ps.filter(function (p) { return p.id === 'passion'; })[0] || ps[0] || {}).id || ''; })(); window.__kzHandArea = 0;   /* QA 2: a guess from the name never overrides an Area you tapped */ paintPillars(); paintPicks();
    kind = o.kind === 'todo' || o.kind === 'daily' ? o.kind : 'long'; tPart = 'any'; calM = null; tFrom = ''; setWhen('today'); paintKind();
    sheet.hidden = false; document.body.classList.add('kz-noscroll'); setTimeout(function () { $('gname').focus(); }, 60); K.track('kz_add_open');
  }
  function closeSheet() { sheet.hidden = true; document.body.classList.remove('kz-noscroll'); }
  var gT = 0;
  $('gname').addEventListener('input', function () { $('err').hidden = true; var el = this; clearTimeout(gT); gT = setTimeout(function () { guess.call(el); }, 180); });
  function guess() {
    var gp = K.guessPath ? K.guessPath(this.value) : ''; if (kind !== 'todo' && !window.__kzHandArea && gp && gp !== path && this.value.length > 3 && pillars().some(function (p) { return p.id === gp; })) { path = gp; paintPicks(); } paintPillars();
  }
  $('pillars').addEventListener('click', function (e) {
    var sg = e.target.closest('[data-psug]');
    if (sg) { var id = K.addPillar ? K.addPillar(sg.dataset.psug) : null; if (id) { path = id; K.track('kz_pillar_suggested', { name: sg.dataset.psug }); } paintPillars(); paintPicks(); return; }
    var b = e.target.closest('[data-p]'); if (!b) return; path = b.dataset.p; if (e.isTrusted) { window.__kzHandArea = 1; try { localStorage.setItem('kz_lastarea', path); } catch (x) {} } paintPillars(); paintPicks(); });
  $('picks').addEventListener('click', function (e) { var b = e.target.closest('[data-pick]'); if (!b) return; var x = $('picks')._list[+b.dataset.pick]; if (kind === 'daily') { $('gname').value = x.s || x.n; $('gstep').value = ''; } else { $('gname').value = x.n; $('gstep').value = x.s || ''; } $('err').hidden = true; if ($('gstep').value) setMore(true); });
  $('close').addEventListener('click', closeSheet);
  sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) closeSheet(); });

  form.addEventListener('submit', function (e) {
    e.preventDefault(); var name = $('gname').value.trim();
    if (!name) { $('err').hidden = false; $('gname').focus(); return; }
    var done = window.__kzAddDone;   // the page says what to do after an add (Today: repaint and glow the new row)
    if (kind === 'todo') { var useT = $('tuse').checked; K.addTodo({ txt: name, from: tFrom, to: tTo, part: tPart, time: useT ? $('ttime').value : '', remind: useT ? +$('tremind').value : -1 }); closeSheet();
      if (done) done('todo'); else { try { document.dispatchEvent(new CustomEvent('kz:changed')); } catch (er) {} if (K.toast) K.toast(tFrom === K.key(K.today()) && !tTo ? 'To-do added to Today' : 'To-do added'); }
      return; }
    var log = $('glog').checked;
    // The habit is what you check off. A bigger goal, if given, becomes the long-term goal it lives under.
    var gk = kind === 'daily' ? 'daily' : 'long', st = gk === 'long' ? $('gstep').value.trim() : '';
    K.addGoal({ name: name, kind: gk, step: st, cue: $('gcue').value, mini: $('gmini').value, log: log, path: path || K.guessPath(name + ' ' + st) }); $('gcue').value = ''; $('gmini').value = '';
    K.track('kz_goal_added', { from: page, log: log, kind: gk });
    closeSheet(); document.dispatchEvent(new Event('kz:goals'));
    if (done) done(gk); else { try { document.dispatchEvent(new CustomEvent('kz:changed')); } catch (er) {} if (K.toast) K.toast(gk === 'daily' ? 'Habit added' : 'Goal added'); }
  });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-kz-add]')) { e.preventDefault(); openSheet(); } });
  K.openAdd = function (o) { openSheet(o); };
  K.addSheet = { open: openSheet, close: closeSheet, el: el };
  }
  // From kzrow-1028 (Today only): the "e.g." hints and the shake when you tap Add with no name. Pages without kzrow get the same here.
  if (!K.__kzrow) (function () {
    var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  // ---- add sheet: an empty name never fails silently (iOS shows no "fill out this field" bubble in the app) ----
  function hints() {
    Array.prototype.forEach.call(document.querySelectorAll('.kz-sheet49 [data-t="gname"], .kz-sheet49 [data-gx="gname"]'), function (i) {
      var p = i.getAttribute('placeholder') || ''; if (p && !/^e\.g\. /.test(p)) i.setAttribute('placeholder', 'e.g. ' + p);
    });
  }
  document.addEventListener('submit', function (e) {
    var sh = e.target.closest && e.target.closest('.kz-sheet49'); if (!sh) return;
    var inp = sh.querySelector('[data-t="gname"], [data-gx="gname"]'); if (!inp || inp.closest('[hidden]') || inp.value.trim()) { var o = sh.querySelector('.kzr-need'); if (o) o.remove(); return; }
    e.preventDefault(); e.stopImmediatePropagation();
    var f = inp.closest('label') || inp; f.classList.remove('kzt-shake'); void f.offsetWidth; f.classList.add('kzt-shake');
    var need = sh.querySelector('.kzr-need');
    if (!need) { need = document.createElement('p'); need.className = 'kzr-need'; need.setAttribute('role', 'alert'); f.parentNode.insertBefore(need, f.nextSibling); }
    need.textContent = sh.classList.contains('kzq-on') ? 'Type your bad habit, or tap one below.' : 'Give it a name first, or tap a quick pick.';
    try { inp.focus(); } catch (er) {}
    post({ type: 'haptic', n: 3 });
  }, true);
  document.addEventListener('input', function (e) { if (e.target.matches && e.target.matches('[data-t="gname"], [data-gx="gname"]') && e.target.value.trim()) { var sh = e.target.closest('.kz-sheet49'), o = sh && sh.querySelector('.kzr-need'); if (o) o.remove(); } });
  document.addEventListener('click', function (e) { var pk = e.target.closest && e.target.closest('[data-q-pick], [data-kzp-pick]'); if (pk) setTimeout(function () { var sh = pk.closest('.kz-sheet49'), o = sh && sh.querySelector('.kzr-need'); if (o) o.remove(); }, 0); });
    var hq = 0; new MutationObserver(function () { if (!hq) hq = requestAnimationFrame(function () { hq = 0; hints(); }); }).observe(el, { attributes: true, attributeFilter: ['placeholder'], subtree: true });
    hints();
  })();
  // Today has everything ready here; other pages load the reminder and time-of-day lists later
  if (K.REMIND && K.PARTS && K.libraryList) wire(); else document.addEventListener('DOMContentLoaded', wire);
  // the older page cores set their own K.openAdd as they load; this one wins once the page is ready
  window.addEventListener('load', function () { if (K.addSheet.open) K.openAdd = function (o) { K.addSheet.open(o); }; });
})();}catch(kzadd1Err){setTimeout(function(){throw kzadd1Err},0)}
