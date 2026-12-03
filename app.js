/* Navigation, sessions d'entraînement et tests blancs. */
(function (L) {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $('#app');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clock = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  Object.assign(L, { $, $$, app, esc, clock });

  const VIS = ['series','matrices','intrus','analogies','spatial'];
  const SEQ = ['num','lettres','alnum','dominos','carres','codes'];
  const EXAMS = [
    { id: 'warm', name: 'Format court', desc: '12 questions expertes mélangées, 10 minutes.', parts: [{ n: 12, min: 10, cats: ['num','lettres','series','matrices','data','deduction'] }] },
    { id: 'conseil', name: 'Complet conseil et M&A', desc: '30 questions, 30 minutes, toutes familles.', parts: [{ n: 30, min: 30, cats: ['num','series','matrices','data','deduction','verbal','latin','switch','carres','enigmes'] }] },
    { id: 'bain', name: 'Format proche Bain SOVA', desc: '15 numériques en 18 min puis 15 logiques en 15 min.', parts: [{ name: 'Numérique', n: 15, min: 18, cats: ['data'] }, { name: 'Logique', n: 15, min: 15, cats: ['series','matrices'] }] },
    { id: 'inductif', name: 'Logique abstraite (type SHL)', desc: '24 questions de figures, 25 minutes.', parts: [{ n: 24, min: 25, cats: VIS }] },
    { id: 'suites', name: 'Suites sans calculatrice', desc: '20 questions à réponse libre, 15 minutes.', parts: [{ n: 20, min: 15, cats: SEQ }] },
    { id: 'sprint', name: 'Sprint 6 minutes', desc: 'Le plus de grilles et d’opérateurs possible (esprit Aon).', parts: [{ n: 60, min: 6, cats: ['latin','switch'], open: true }] }
  ];

  /* Tire des questions en privilégiant celles jamais vues, réparties entre catégories. */
  function draw(cats, levels, n) {
    const last = L.store.last(), r = L.rng(Date.now() + ':' + Math.random());
    const pools = cats.map(c => {
      const all = levels.flatMap(lv => Array.from({ length: L.bankSize(L.cat(c), lv) }, (_, i) => [c, lv, i + 1]));
      return r.shuffle(all).sort((a, b) => (last[a.join(':')] ? last[a.join(':')].date : 0) - (last[b.join(':')] ? last[b.join(':')].date : 0));
    });
    const out = [], order = r.shuffle(pools);
    for (let k = 0; out.length < n && order.some(p => p.length); k++) { const p = order[k % order.length]; if (p.length) out.push(p.shift()); }
    return r.shuffle(out);
  }

  let S = null, timer = null;
  function saveSession() {
    if (!S || S.saved) return;
    const exam = S.mode === 'exam', log = S.log.filter(x => !x.timeout), total = exam ? S.total : log.length;
    if (!total) return;
    S.saved = true;
    L.store.addSession({ sid: S.sid, mode: S.mode, label: S.label, date: Date.now(), ok: log.filter(x => x.a.ok).length, total, answered: log.length, dur: exam ? S.used : log.reduce((s, x) => s + x.a.t, 0) });
  }
  /* Quitter un entraînement l'enregistre ; quitter un test blanc l'annule. */
  function stop() { if (S && S.mode === 'train') saveSession(); clearInterval(timer); timer = null; S = null; document.body.classList.remove('exam'); }

  function startTraining(refs, label, endless) {
    stop();
    S = { mode: 'train', sid: 's' + Date.now(), refs, label, endless, i: 0, log: [] };
    go('session');
  }
  function startExam(preset) {
    stop();
    S = { mode: 'exam', sid: 'e' + Date.now(), preset, label: preset.name, part: -1, log: [] };
    go('session');
  }
  L.startTraining = startTraining;

  function nextPart() {
    S.part++;
    const p = S.preset.parts[S.part];
    if (!p) return finish();
    S.refs = draw(p.cats, [3], p.n);
    S.i = 0; S.ready = false;
    showBrief();
  }
  function showBrief() {
    const p = S.preset.parts[S.part];
    app.innerHTML = '<div class="question card center"><h2 style="margin-top:0">' + S.preset.name + (p.name ? ' : partie ' + p.name.toLowerCase() : '') + '</h2><p style="margin:auto">' + (p.open ? 'Autant de questions que possible' : S.refs.length + ' questions') + ' en ' + p.min + ' minutes. Pas de correction pendant le test, pas de retour en arrière. Aucune pénalité pour une erreur.</p>' +
      '<p class="small mute" style="margin:10px auto">' + (p.cats.includes('data') ? 'Calculatrice admise pour les tableaux. Brouillon autorisé.' : 'Sans calculatrice. Brouillon autorisé.') + '</p><div class="row center"><button class="primary" id="go">Lancer le chronomètre</button><a class="btn" href="#play">Annuler</a></div></div>';
    $('#go').onclick = () => { S.ready = true; S.deadline = Date.now() + p.min * 60000; document.body.classList.add('exam'); timer = setInterval(tick, 250); showQuestion(); };
    $('#go').focus();
  }

  function tick() {
    if (!S) return;
    const el = $('#clock');
    if (S.mode === 'exam') {
      const left = S.deadline - Date.now();
      if (el) { el.textContent = clock(left); el.classList.toggle('over', left < 60000); }
      if (left <= 0) { record(null, true); endPart(); }
    } else if (!S.done) {
      const t = elapsed();
      if (el) { el.textContent = clock(t); el.classList.toggle('over', t > S.q.target * 1000); }
    }
  }
  const elapsed = () => Date.now() - S.t0 - S.hidden - (S.hiddenAt ? Date.now() - S.hiddenAt : 0);
  document.addEventListener('visibilitychange', () => {
    if (!S || S.mode !== 'train' || S.done) return;
    if (document.hidden) S.hiddenAt = Date.now(); else if (S.hiddenAt) { S.hidden += Date.now() - S.hiddenAt; S.hiddenAt = 0; }
  });

  function showQuestion() {
    const [c, lv, n] = S.refs[S.i], q = L.build(c, lv, n), cat = L.cat(c), exam = S.mode === 'exam';
    Object.assign(S, { q, t0: Date.now(), hidden: 0, hiddenAt: 0, done: false });
    const open = exam && S.preset.parts[S.part].open;
    const count = S.endless || open ? 'Question ' + (S.i + 1) : 'Question ' + (S.i + 1) + ' sur ' + S.refs.length;
    let input = '';
    if (q.kind === 'qcm') input = '<div class="choices">' + q.choices.map((ch, i) => { const text = !ch.startsWith('<svg') && cat.id !== 'switch'; return '<button class="choice' + (text ? ' text' : '') + '" data-i="' + i + '" aria-label="Proposition ' + (i + 1) + '"><kbd>' + (i + 1) + '</kbd>' + (cat.id === 'switch' ? '<span class="op">' + ch + '</span>' : ch) + '</button>'; }).join('') + '</div>';
    else if (q.kind === 'domino') input = '<form class="answer"><label>Haut<input class="pip" id="a0" inputmode="numeric" maxlength="1" autocomplete="off"></label><label>Bas<input class="pip" id="a1" inputmode="numeric" maxlength="1" autocomplete="off"></label><button class="primary">Valider</button></form>';
    else input = '<form class="answer"><input id="a0" aria-label="Ta réponse" inputmode="' + (q.inputmode || 'text') + '" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Réponse"><button class="primary">Valider</button></form>';
    app.innerHTML = '<div class="question fam-' + L.family(cat).id + '"><div class="bar"><div><b>' + (exam ? S.label : cat.name) + '</b><div class="small mute">' + count + (exam ? '' : ', niveau ' + lv + ', cible ' + q.target + ' s') + '</div></div><div class="clock" id="clock" aria-label="' + (exam ? 'Temps restant' : 'Temps sur la question') + '">' + (exam ? clock(S.deadline - Date.now()) : '0:00') + '</div><button id="quit" class="danger">' + (exam ? 'Abandonner' : 'Terminer') + '</button></div>' +
      (S.endless || open ? '' : '<div class="progress"><i style="width:' + (S.i / S.refs.length * 100) + '%"></i></div>') +
      '<div class="card stage"><p class="prompt">' + q.prompt + '</p>' + q.html + input + '<div class="row center"><button id="skip">' + (exam ? 'Passer' : 'Je ne sais pas') + '</button></div></div><div id="fb" aria-live="polite"></div></div>';
    $$('.choice').forEach(b => b.onclick = () => answer(+b.dataset.i));
    const f = $('form.answer');
    if (f) {
      f.onsubmit = e => { e.preventDefault(); const v = $$('input', f).map(x => x.value.trim()); if (v.some(x => !x)) { $$('input', f).find(x => !x.value.trim()).focus(); return; } answer(q.kind === 'domino' ? v : v[0]); };
      $('#a0').focus({ preventScroll: true });
      if (q.kind === 'domino') $('#a0').oninput = () => { if ($('#a0').value) $('#a1').focus(); };
    }
    $('#skip').onclick = () => answer(null);
    $('#quit').onclick = e => {
      if (!exam) return summary();
      if (e.target.dataset.sure) { stop(); go('play'); } else { e.target.dataset.sure = 1; e.target.textContent = 'Confirmer l’abandon'; }
    };
    window.scrollTo(0, 0);
    if (!exam) { clearInterval(timer); timer = setInterval(tick, 250); }
  }

  function record(given, timeout) {
    if (S.done) return null;
    S.done = true;
    const q = S.q, ok = L.check(q, given);
    const a = { id: q.id, cat: q.cat, level: q.level, rule: q.rule, ok, skip: given == null, t: Math.max(200, elapsed()), target: q.target, v: L.BANK, mode: S.mode, sid: S.sid, date: Date.now() };
    /* Une question coupée par la fin du temps ne compte pas dans les statistiques. */
    if (!timeout) L.store.add(a);
    S.log.push({ q, given, a, timeout });
    return a;
  }
  function answer(given) {
    const a = record(given);
    if (!a) return;
    if (S.mode === 'exam') return advance();
    clearInterval(timer);
    const q = S.q;
    $$('.answer input, .answer button, #skip, .choice').forEach(x => x.disabled = true);
    if (q.kind === 'qcm') { const bs = $$('.choice'); bs[q.correct].classList.add('good'); if (given != null && !a.ok) bs[given].classList.add('bad'); }
    const slow = a.t > q.target * 1000;
    const last = !S.endless && S.i === S.refs.length - 1;
    $('#fb').innerHTML = '<div class="fb ' + (a.ok ? 'ok' : 'ko') + '"><h3>' + (a.ok ? 'Juste en ' + clock(a.t) + (slow ? ', au-dessus de la cible' : '') : (given == null ? 'Voici la solution' : 'Faux') + ' (' + clock(a.t) + ')') + '</h3>' +
      (a.ok ? '<details><summary>Voir la logique</summary>' + explain(q, given, true) + '</details>' : explain(q, given)) +
      '<div class="row" style="margin-top:16px"><button class="primary" id="next">' + (last ? 'Voir le bilan' : 'Question suivante') + '</button></div><details><summary>Rappel du cours</summary><ol>' + L.courses[q.cat].steps.map(s => '<li>' + s + '</li>').join('') + '</ol><p><b>Pièges.</b> ' + L.courses[q.cat].traps.join(' ') + '</p></details></div>';
    $('#next').onclick = advance;
    $('#next').focus({ preventScroll: true });
    $('#fb').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  const shownAnswer = q => q.kind === 'qcm' ? q.choices[q.correct] : q.kind === 'domino' ? q.answer[0] + ' en haut, ' + q.answer[1] + ' en bas' : (q.display || (typeof q.answer === 'number' ? L.fr(q.answer) : q.answer));
  const shownGiven = (q, g) => g == null ? 'aucune' : q.kind === 'qcm' ? q.choices[g] : q.kind === 'domino' ? esc(g[0]) + ' en haut, ' + esc(g[1]) + ' en bas' : esc(g);
  function inline(v) { return String(v).startsWith('<svg') ? '<span class="cell" style="display:inline-grid;vertical-align:middle">' + v + '</span>' : '<b>' + v + '</b>'; }
  function explain(q, given, brief) {
    const cat = L.cat(q.cat);
    return (brief ? '' : '<p>Ta réponse : ' + inline(shownGiven(q, given)) + ' &nbsp; Bonne réponse : ' + inline(shownAnswer(q)) + '</p>') +
      '<h4>La logique</h4><ol>' + q.steps.map(s => '<li>' + s + '</li>').join('') + '</ol>' +
      '<h4>Typologie : ' + q.rule + '</h4><p><b>Comment la repérer.</b> ' + q.spot + '</p><p class="mute"><b>Méthode pour « ' + cat.name.toLowerCase() + ' ».</b> ' + cat.reflex + '</p>';
  }
  function advance() {
    S.i++;
    if (S.endless && S.i >= S.refs.length) S.refs.push(...draw(S.endless.cats, S.endless.levels, 20));
    if (S.i < S.refs.length) return showQuestion();
    S.mode === 'exam' ? endPart() : summary();
  }
  function endPart() {
    clearInterval(timer); timer = null;
    const p = S.preset.parts[S.part];
    S.total = (S.total || 0) + (p.open ? S.log.filter(x => x.part === undefined && !x.timeout).length : S.refs.length);
    S.log.forEach(x => { if (x.part === undefined) x.part = S.part; });
    S.used = (S.used || 0) + Math.min(p.min * 60000, p.min * 60000 - (S.deadline - Date.now()));
    nextPart();
  }
  function finish() { summary(); }

  function summary() {
    if (!S) return go('play');
    clearInterval(timer); timer = null; document.body.classList.remove('exam');
    const exam = S.mode === 'exam', log = S.log.filter(x => !x.timeout), ok = log.filter(x => x.a.ok).length;
    const total = exam ? S.total : log.length;
    if (!total) { stop(); return go('play'); }
    const mean = log.length ? log.reduce((s, x) => s + x.a.t, 0) / log.length : 0;
    saveSession();
    const by = {}; log.forEach(x => { const b = by[x.q.cat] || (by[x.q.cat] = [0, 0, 0]); b[0] += x.a.ok; b[1]++; b[2] += x.a.t; });
    const review = S.log.filter(x => !x.a.ok);
    const done = S;
    stop(); S = null;
    app.innerHTML = '<h1>' + ok + ' / ' + total + '</h1><p>' + done.label + '. ' + Math.round(ok / total * 100) + ' % de réussite, ' + log.length + ' question(s) traitée(s)' + (log.length ? ', ' + clock(mean) + ' en moyenne.' : '.') + (total > log.length ? ' ' + (total - log.length) + ' non traitée(s), comptée(s) comme manquées.' : '') + '</p>' +
      '<div class="card scroll"><table><thead><tr><th>Famille</th><th>Réussite</th><th>Temps moyen</th></tr></thead><tbody>' + Object.entries(by).map(([c, b]) => '<tr><td>' + L.cat(c).name + '</td><td>' + b[0] + ' / ' + b[1] + '</td><td>' + clock(b[2] / b[1]) + '</td></tr>').join('') + '</tbody></table></div>' +
      '<div class="row" style="margin:18px 0"><a class="btn primary" href="#play">Nouvelle session</a><a class="btn" href="#stats">Voir les analytics</a></div>' +
      (review.length ? (exam ? '<details id="corr"><summary>Voir la correction des ' + review.length + ' question(s) manquée(s)</summary>' : '<h2>À revoir</h2><div>') + review.map(x => '<details><summary>' + L.cat(x.q.cat).name + ' : ' + x.q.rule + ' (' + (x.timeout ? 'temps écoulé' : clock(x.a.t)) + ')</summary><div class="card stage fam-' + L.family(L.cat(x.q.cat)).id + '" style="margin-top:10px"><p class="prompt">' + x.q.prompt + '</p>' + x.q.html + explain(x.q, x.given) + '</div></details>').join('') + (exam ? '</details>' : '</div>') : '');
    window.scrollTo(0, 0);
  }

  document.addEventListener('keydown', e => {
    if (!S || !S.q || S.done || S.q.kind !== 'qcm' || e.ctrlKey || e.metaKey || e.altKey) return;
    const b = $$('.choice')[+e.key - 1];
    if (b) { e.preventDefault(); b.click(); }
  });

  /* ---------- Vues ---------- */
  function home() {
    const a = L.store.data.attempts, total = L.categories.reduce((s, c) => s + [1,2,3].reduce((x, l) => x + L.bankSize(c, l), 0), 0);
    app.innerHTML = '<section class="hero"><h1>Trouve la case manquante.</h1><p>' + total.toLocaleString('fr-FR') + ' exercices corrigés, ' + L.categories.length + ' familles, chronométrés. Pour les tests d’entrée en conseil et en M&amp;A.</p>' +
      '<div class="tiles"><span class="tile">2</span><span class="tile">6</span><span class="tile">12</span><span class="tile">20</span><span class="tile">30</span><input class="tile" id="demo" aria-label="Essaie : quel est le terme suivant ?" placeholder="?" inputmode="numeric" autocomplete="off"></div><p class="small mute" id="demomsg">Essaie directement : quel est le terme suivant ?</p></section>' +
      '<div class="doors"><a class="door play" href="#play"><b>Play</b><span>Entraînement corrigé ou test blanc en conditions réelles.</span></a><a class="door learn" href="#cours"><b>Cours</b><span>Méthodes, typologies illustrées, formats des employeurs.</span></a></div>' +
      (a.length ? '<p style="margin-top:22px">' + a.length + ' réponses enregistrées, ' + Math.round(a.filter(x => x.ok).length / a.length * 100) + ' % de réussite. <a href="#stats">Voir le détail</a></p>' : '');
    $('#demo').oninput = e => { const w = e.target.value.trim() === '42'; e.target.classList.toggle('won', w); $('#demomsg').textContent = w ? 'Juste : les écarts (4, 6, 8, 10, 12) augmentent de 2.' : 'Essaie directement : quel est le terme suivant ?'; };
  }

  const groups = () => L.families.map(f => f.group);
  const catsOf = f => L.categories.filter(c => c.group === f.group);
  const LEVELS = [['Standard', 'Le socle, déjà exigeant.'], ['Difficile', 'Plusieurs règles à combiner.'], ['Expert', 'Le niveau des tests blancs.']];
  const crumbs = list => '<p class="crumbs">' + list.map(([t, h]) => h ? '<a href="#' + h + '">' + t + '</a>' : '<span>' + t + '</span>').join(' / ') + '</p>';
  function play() {
    app.innerHTML = '<h1>Play</h1><div class="modes"><a class="mode training" href="#train"><b>Entraînement libre</b><span>Combine les thèmes. Correction expliquée après chaque erreur.</span></a><a class="mode exam-mode" href="#exam"><b>Test blanc</b><span>Niveau expert, temps limité, aucune explication pendant l’épreuve.</span></a></div>' +
      '<h2>Banques</h2><div class="families">' + L.families.map(f => '<a class="fambox fam-' + f.id + '" href="#fam-' + f.id + '"><i aria-hidden="true">' + f.glyph + '</i><b>' + f.name + '</b><span>' + f.blurb + '</span></a>').join('') + '</div>';
  }
  /* Famille -> type -> niveau -> lancement. */
  function famille(id) {
    const f = L.families.find(x => x.id === id); if (!f) return play();
    const list = catsOf(f); if (list.length === 1) return niveau(list[0].id);
    app.innerHTML = '<div class="fam-' + f.id + '">' + crumbs([['Play', 'play'], [f.name]]) + '<h1>' + f.name + '</h1><p>Quel type ?</p><div class="types">' + list.map(c => '<a class="typebox" href="#niveau-' + c.id + '"><b>' + c.name + '</b><span>' + c.blurb + '</span></a>').join('') + '<a class="typebox all" href="#niveau-mix_' + f.id + '"><b>Tout mélangé</b><span>Tous les types de la famille.</span></a></div></div>';
  }
  function niveau(id) {
    const mix = id.startsWith('mix_'), f = mix ? L.families.find(x => x.id === id.slice(4)) : L.cat(id) && L.family(L.cat(id));
    if (!f) return play();
    const list = mix ? catsOf(f) : [L.cat(id)], name = mix ? f.name + ', tout mélangé' : list[0].name, last = Object.values(L.store.last());
    const single = catsOf(f).length === 1;
    app.innerHTML = '<div class="fam-' + f.id + '">' + crumbs([['Play', 'play'], ...(single ? [] : [[f.name, 'fam-' + f.id]]), [mix ? 'Tout mélangé' : name]]) + '<h1>' + name + '</h1><p>Choisis un niveau : la série démarre tout de suite.' + (mix ? '' : ' <a href="#cours-' + id + '">Lire le cours</a>') + '</p><div class="levels">' + LEVELS.map(([t, d], i) => {
      const lv = i + 1, total = list.reduce((s, c) => s + L.bankSize(c, lv), 0), mine = last.filter(a => a.level === lv && list.some(c => c.id === a.cat)), ok = mine.filter(a => a.ok).length;
      return '<button class="levelbox l' + lv + '" data-lv="' + lv + '"><i>Niveau ' + lv + '</i><b>' + t + '</b><span>' + d + '</span><small>' + mine.length + ' / ' + total + ' vues' + (mine.length ? ', ' + Math.round(ok / mine.length * 100) + ' % justes' : '') + '</small></button>'; }).join('') + '</div></div>';
    $$('[data-lv]').forEach(b => b.onclick = () => { const lv = +b.dataset.lv; startTraining(draw(list.map(c => c.id), [lv], Math.min(15, list.reduce((s, c) => s + L.bankSize(c, lv), 0))), name + ', niveau ' + lv); });
  }
  const pick = { cats: ['num','series'], level: 0, n: 10 };
  function train() {
    const chip = (attr, v, label, on) => '<button class="chip" data-' + attr + '="' + v + '" aria-pressed="' + on + '">' + label + '</button>';
    app.innerHTML = crumbs([['Play', 'play'], ['Entraînement libre']]) + '<h1>Entraînement libre</h1>' + L.families.map(f => '<div class="fam-' + f.id + '"><h3 class="famtitle">' + f.name + '</h3><div class="chips">' + catsOf(f).map(c => chip('c', c.id, c.name, pick.cats.includes(c.id))).join('') + '</div></div>').join('') +
      '<div class="row" style="margin-bottom:14px"><button id="all">Tout sélectionner</button><button id="none">Tout effacer</button></div>' +
      '<h3>Niveau</h3><div class="chips">' + [[0,'Mélangé'],[1,'1 : standard'],[2,'2 : difficile'],[3,'3 : expert']].map(([v, t]) => chip('l', v, t, pick.level === v)).join('') + '</div>' +
      '<h3>Nombre de questions</h3><div class="chips">' + [[10,'10'],[20,'20'],[40,'40'],[0,'Sans limite']].map(([v, t]) => chip('n', v, t, pick.n === v)).join('') + '</div><button class="primary" id="start">Commencer</button>';
    $$('[data-c]').forEach(b => b.onclick = () => { const c = b.dataset.c; pick.cats = pick.cats.includes(c) ? pick.cats.filter(x => x !== c) : [...pick.cats, c]; train(); });
    $$('[data-l]').forEach(b => b.onclick = () => { pick.level = +b.dataset.l; train(); });
    $$('[data-n]').forEach(b => b.onclick = () => { pick.n = +b.dataset.n; train(); });
    $('#all').onclick = () => { pick.cats = L.categories.map(c => c.id); train(); };
    $('#none').onclick = () => { pick.cats = []; train(); };
    $('#start').disabled = !pick.cats.length;
    $('#start').onclick = () => { const levels = pick.level ? [pick.level] : [1,2,3]; startTraining(draw(pick.cats, levels, pick.n || 20), 'Entraînement', pick.n ? null : { cats: pick.cats, levels }); };
  }
  function exam() {
    app.innerHTML = crumbs([['Play', 'play'], ['Test blanc']]) + '<h1>Test blanc</h1><p>Toutes les questions sont de niveau 3. Les durées sont des approximations d’entraînement, pas des copies des tests officiels.</p><div class="grid">' + EXAMS.map(e => '<div class="card examcard"><h3>' + e.name + '</h3><p>' + e.desc + '</p><button class="primary" data-e="' + e.id + '">Choisir</button></div>').join('') + '</div>';
    $$('[data-e]').forEach(b => b.onclick = () => startExam(EXAMS.find(e => e.id === b.dataset.e)));
  }
  function cours(id) {
    if (id === 'panorama') return void (app.innerHTML = '<p><a href="#cours">Tous les cours</a></p><h1>Qui fait passer quoi</h1>' + L.panorama());
    if (id === 'reflexes') return void (app.innerHTML = '<p><a href="#cours">Tous les cours</a></p><h1>À connaître par cœur</h1>' + L.reflexes());
    const c = id && L.cat(id);
    if (!c) {
      app.innerHTML = '<h1>Cours</h1><div class="grid"><a class="card" href="#cours-panorama"><h3>Qui fait passer quoi</h3><p>Formats rapportés en conseil et en banque, avec sources.</p></a><a class="card" href="#cours-reflexes"><h3>À connaître par cœur</h3><p>Alphabet, carrés, premiers, fractions, temps.</p></a></div>' +
        groups().map(g => '<h2>' + g + '</h2><div class="grid">' + L.categories.filter(x => x.group === g).map(x => '<a class="card tinted fam-' + L.family(x).id + '" href="#cours-' + x.id + '"><h3>' + x.name + '</h3><p>' + x.blurb + '</p></a>').join('') + '</div>').join('');
      return;
    }
    const k = L.courses[id], ex = new Map();
    [1,2,3].forEach(lv => { for (let n = 1; n <= L.bankSize(c, lv); n++) { const q = L.build(id, lv, n); const key = id === 'verbal' ? 'Niveau ' + lv : q.rule; if (!ex.has(key)) ex.set(key, q); } });
    app.innerHTML = '<p><a href="#cours">Tous les cours</a></p><h1>' + c.name + '</h1><p>' + k.what + '</p><p class="mute">Où on le rencontre : ' + k.where + '</p><h2>Méthode</h2><ol>' + k.steps.map(s => '<li>' + s + '</li>').join('') + '</ol><h2>Pièges</h2><ul>' + k.traps.map(s => '<li>' + s + '</li>').join('') + '</ul>' +
      '<div class="row"><button class="primary" id="drill">S’entraîner sur ce thème</button><a class="btn" href="#niveau-' + id + '">Choisir un niveau</a></div><h2>Typologies, avec un exemple résolu</h2>' +
      [...ex].map(([name, q]) => '<details><summary>' + name + ' <span class="tag">niveau ' + q.level + '</span></summary><div class="card question" style="margin-top:10px"><p class="prompt">' + q.prompt + '</p>' + q.html + (q.kind === 'qcm' ? '<div class="choices">' + q.choices.map((ch, i) => '<span class="cell" style="width:auto;min-width:96px;height:auto;min-height:96px">' + (ch.startsWith('<svg') ? ch : '<b>' + ch + '</b>') + '</span>').join('') + '</div>' : '') + '<details><summary>Voir la solution</summary>' + explain(q, null, true) + '<p>Bonne réponse : ' + inline(shownAnswer(q)) + '</p></details></div></details>').join('');
    $('#drill').onclick = () => startTraining(draw([id], [1,2,3], 10).sort((a, b) => a[1] - b[1]), c.name);
  }

  /* ---------- Routeur (état interne, avec reflet dans le hash) ---------- */
  function render(route) {
    const [head, ...rest] = route.split('-'), arg = rest.join('-');
    if (head === 'session' && S) { if (S.mode === 'exam') { if (S.part < 0) nextPart(); } else showQuestion(); }
    else {
      stop(); $('#tip').hidden = true;
      if (head === 'play') play(); else if (head === 'train') train(); else if (head === 'exam') exam(); else if (head === 'fam') famille(arg); else if (head === 'niveau') niveau(arg); else if (head === 'cours') cours(arg); else if (head === 'stats') L.stats(); else home();
      window.scrollTo(0, 0);
    }
    const section = ['cours', 'stats'].includes(head) ? head : ['play','train','exam','fam','niveau','session'].includes(head) ? 'play' : '';
    $$('#nav a').forEach(a => a.getAttribute('href') === '#' + section ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  }
  let current = '';
  function go(route) { current = route; try { history.replaceState(null, '', '#' + route); } catch (e) {} render(route); }
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); go(a.getAttribute('href').slice(1)); } });
  window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h !== current) go(h); });
  window.addEventListener('DOMContentLoaded', () => go(location.hash.slice(1) === 'session' ? 'play' : location.hash.slice(1) || 'accueil'));
})(window.LAB);
