/* Analytics : précision, vitesse, progression, comparaison. */
(function (L) {
  const { $, $$, app, esc, clock } = L;
  const median = a => { const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m-1] + s[m]) / 2) : 0; };
  /* Intervalle de Wilson à 95 % sur un taux de réussite. */
  const wilson = (k, n) => { const z = 1.96, p = k / n, d = 1 + z*z/n, c = (p + z*z/(2*n)) / d, h = z * Math.sqrt(p*(1-p)/n + z*z/(4*n*n)) / d; return [Math.max(0, c - h), Math.min(1, c + h)]; };
  const MIN = 8, GOAL = .7;
  function group(list, keyf) {
    const m = new Map();
    list.forEach(a => { const k = keyf(a); if (!m.has(k)) m.set(k, []); m.get(k).push(a); });
    return [...m].map(([key, x]) => { const ok = x.filter(a => a.ok).length; return { key, n: x.length, ok, acc: ok / x.length, ci: wilson(ok, x.length), t: median(x.map(a => a.t)), ratio: median(x.map(a => a.t / 1000 / a.target)) }; });
  }
  const verdict = g => g.n < MIN ? ['Échantillon faible', ''] : g.acc >= GOAL ? (g.ratio <= 1 ? ['Point fort', 'ok'] : ['Précis mais lent', '']) : (g.ratio <= 1 ? ['Rapide mais fragile', ''] : ['Priorité', 'ko']);
  const pct = v => Math.round(v * 100) + ' %';
  const bar = g => '<div class="acc" data-tip="' + g.ok + ' justes sur ' + g.n + '. Intervalle à 95 % : ' + pct(g.ci[0]) + ' à ' + pct(g.ci[1]) + '"><i style="width:' + g.acc*100 + '%"></i><u style="left:' + g.ci[0]*100 + '%;width:' + (g.ci[1]-g.ci[0])*100 + '%"></u></div>';

  function scatter(gs) {
    const W = 720, H = 340, X0 = 48, X1 = 700, Y0 = 300, Y1 = 16, max = Math.max(2, Math.ceil(Math.max(...gs.map(g => g.ratio)) * 2) / 2);
    const x = v => X0 + v / max * (X1 - X0), y = v => Y0 - v * (Y0 - Y1);
    let s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Réussite selon la vitesse, par famille">';
    [0,.25,.5,.75,1].forEach(v => s += '<line class="grid-l" x1="' + X0 + '" x2="' + X1 + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (X0-8) + '" y="' + (y(v)+4) + '" text-anchor="end">' + v*100 + '%</text>');
    for (let v = 0; v <= max; v += .5) s += '<text x="' + x(v) + '" y="' + (Y0+18) + '" text-anchor="middle">' + L.fr(v) + '×</text>';
    s += '<line x1="' + x(1) + '" x2="' + x(1) + '" y1="' + Y1 + '" y2="' + Y0 + '" stroke="currentColor" stroke-dasharray="4 4" opacity=".45"/><line x1="' + X0 + '" x2="' + X1 + '" y1="' + y(GOAL) + '" y2="' + y(GOAL) + '" stroke="currentColor" stroke-dasharray="4 4" opacity=".45"/>';
    s += '<text x="' + (X0+6) + '" y="' + (Y1+10) + '">rapide et juste</text><text x="' + X1 + '" y="' + (Y1+10) + '" text-anchor="end">juste mais lent</text><text x="' + X1 + '" y="' + (Y0-8) + '" text-anchor="end">priorité</text><text x="' + ((X0+X1)/2) + '" y="' + (H-4) + '" text-anchor="middle">temps médian / temps cible</text>';
    gs.forEach(g => { const name = L.cat(g.key).name, px = x(g.ratio), py = y(g.acc); s += '<g data-tip="' + name + ' : ' + pct(g.acc) + ' de réussite, ' + clock(g.t) + ' (médiane), ' + g.n + ' réponses"><circle cx="' + px + '" cy="' + py + '" r="14" fill="transparent"/><circle class="dot" cx="' + px + '" cy="' + py + '" r="6"/></g>'; if (gs.length <= 6) s += '<text x="' + (px + (px > 560 ? -10 : 10)) + '" y="' + (py+4) + '" text-anchor="' + (px > 560 ? 'end' : 'start') + '">' + name + '</text>'; });
    return s + '</svg>';
  }
  function trend(ss) {
    const W = 720, H = 220, X0 = 48, X1 = 700, Y0 = 188, Y1 = 14;
    const x = i => ss.length === 1 ? (X0+X1)/2 : X0 + 8 + i / (ss.length-1) * (X1-X0-16), y = v => Y0 - v * (Y0-Y1);
    let s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Réussite par session">';
    [0,.5,1].forEach(v => s += '<line class="grid-l" x1="' + X0 + '" x2="' + X1 + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (X0-8) + '" y="' + (y(v)+4) + '" text-anchor="end">' + v*100 + '%</text>');
    s += '<polyline class="ln" points="' + ss.map((q, i) => x(i) + ',' + y(q.ok/q.total)).join(' ') + '"/>';
    ss.forEach((q, i) => s += '<g data-tip="' + esc(q.label) + ', ' + new Date(q.date).toLocaleDateString('fr-FR') + ' : ' + q.ok + ' / ' + q.total + '"><circle cx="' + x(i) + '" cy="' + y(q.ok/q.total) + '" r="13" fill="transparent"/><circle class="dot" cx="' + x(i) + '" cy="' + y(q.ok/q.total) + '" r="5"/></g>');
    return s + '<text x="' + ((X0+X1)/2) + '" y="' + (H-6) + '" text-anchor="middle">20 dernières sessions, de la plus ancienne à la plus récente</text></svg>';
  }
  document.addEventListener('pointermove', e => {
    const t = e.target.closest && e.target.closest('[data-tip]'), tip = $('#tip');
    if (!t) { tip.hidden = true; return; }
    tip.textContent = t.dataset.tip; tip.hidden = false;
    tip.style.left = Math.max(6, Math.min(e.clientX + 12, innerWidth - tip.offsetWidth - 6)) + 'px'; tip.style.top = (e.clientY + 14) + 'px';
  });

  let friend = null;
  L.stats = function () {
    const D = L.store.data, A = D.attempts.filter(a => L.cat(a.cat));
    let html = '<h1>Analytics</h1>';
    if (!L.store.persisted) html += '<p class="tag ko">Ce navigateur bloque le stockage : la progression sera perdue à la fermeture.</p>';
    if (!A.length) html += '<div class="card"><p>Aucune donnée pour l’instant. Réponds à quelques questions et les résultats apparaîtront ici.</p><a class="btn primary" href="#train">Commencer un entraînement</a></div>';
    else {
      const all = group(A, () => 1)[0], good = A.filter(a => a.ok), bad = A.filter(a => !a.ok);
      const cats = group(A, a => a.cat).sort((a, b) => a.acc - b.acc);
      const rules = group(A, a => a.cat + '|' + a.rule).filter(g => g.n >= 2 && g.acc < 1).sort((a, b) => a.acc - b.acc || b.n - a.n).slice(0, 8);
      const last = L.store.last(), missed = Object.values(last).filter(a => !a.ok && L.cat(a.cat));
      const slow = A.slice().sort((a, b) => b.t / b.target - a.t / a.target).slice(0, 5);
      const kpi = (v, t) => '<div class="card kpi"><b>' + v + '</b><span class="mute small">' + t + '</span></div>';
      html += '<div class="kpis">' + kpi(A.length, 'réponses') + kpi(pct(all.acc), 'de réussite') + kpi(clock(all.t), 'temps médian par question') + kpi((good.length ? clock(median(good.map(a => a.t))) : '–') + ' / ' + (bad.length ? clock(median(bad.map(a => a.t))) : '–'), 'médiane juste / faux') + '</div>' +
        '<h2>Par famille</h2><p class="small mute">Seuil retenu : ' + pct(GOAL) + ' de réussite dans le temps cible. Un verdict exige au moins ' + MIN + ' réponses. Le trait noir est l’intervalle de confiance à 95 % : s’il est large, on ne peut pas encore conclure.</p>' +
        '<div class="card scroll"><table><thead><tr><th>Famille</th><th style="text-align:left">Réussite</th><th>%</th><th>n</th><th>Temps médian</th><th>vs cible</th><th>Verdict</th></tr></thead><tbody>' + cats.map(g => { const v = verdict(g); return '<tr><td><a href="#cours-' + g.key + '">' + L.cat(g.key).name + '</a></td><td>' + bar(g) + '</td><td>' + pct(g.acc) + '</td><td>' + g.n + '</td><td>' + clock(g.t) + '</td><td>' + L.fr(g.ratio) + '×</td><td><span class="tag ' + v[1] + '">' + v[0] + '</span></td></tr>'; }).join('') + '</tbody></table></div>' +
        '<h2>Vitesse contre précision</h2><div class="card">' + scatter(cats) + '<p class="small mute">Survole un point pour voir la famille.</p></div>';
      if (D.sessions.length) html += '<h2>Progression</h2><div class="card">' + trend(D.sessions.slice(-20)) + '<p class="small mute">La difficulté varie d’une session à l’autre : compare des formats identiques.</p></div>';
      if (rules.length) html += '<h2>Règles les plus ratées</h2><div class="card scroll"><table><thead><tr><th>Règle</th><th>Réussite</th><th>Temps médian</th><th></th></tr></thead><tbody>' + rules.map(g => { const [c, r] = g.key.split('|'); return '<tr><td>' + esc(r) + ' <span class="small mute">' + L.cat(c).name + '</span></td><td>' + g.ok + ' / ' + g.n + '</td><td>' + clock(g.t) + '</td><td><a href="#cours-' + c + '">Cours</a></td></tr>'; }).join('') + '</tbody></table></div>';
      html += '<h2>Questions les plus lentes</h2><div class="card scroll"><table><thead><tr><th>Question</th><th>Temps</th><th>Cible</th><th>Résultat</th></tr></thead><tbody>' + slow.map(a => '<tr><td>' + L.cat(a.cat).name + ' : ' + esc(a.rule) + '</td><td>' + clock(a.t) + '</td><td>' + clock(a.target * 1000) + '</td><td>' + (a.ok ? 'juste' : 'faux') + '</td></tr>').join('') + '</tbody></table></div>';
      const ex = D.sessions.filter(s => s.mode === 'exam').reverse();
      if (ex.length) html += '<h2>Tests blancs</h2><div class="card scroll"><table><thead><tr><th>Format</th><th>Date</th><th>Score</th><th>Durée</th></tr></thead><tbody>' + ex.map(s => '<tr><td>' + esc(s.label) + '</td><td>' + new Date(s.date).toLocaleDateString('fr-FR') + '</td><td>' + s.ok + ' / ' + s.total + '</td><td>' + clock(s.dur) + '</td></tr>').join('') + '</tbody></table></div>';
      if (missed.length) html += '<div class="row" style="margin-top:20px"><button class="primary" id="redo">Rejouer mes erreurs (' + missed.length + ')</button></div>';
      L._missed = missed;
    }
    if (friend) {
      const mine = new Map(group(A, a => a.cat).map(g => [g.key, g])), his = new Map(group(friend.attempts.filter(a => L.cat(a.cat)), a => a.cat).map(g => [g.key, g]));
      const cell = g => g ? pct(g.acc) + ', ' + clock(g.t) + ' <span class="mute small">(n=' + g.n + ')</span>' : '–';
      html += '<h2>Comparaison avec ' + esc(friend.name || 'ton ami') + '</h2><div class="card scroll"><table><thead><tr><th>Famille</th><th>Moi</th><th>' + esc(friend.name || 'Ami') + '</th></tr></thead><tbody>' + L.categories.filter(c => mine.has(c.id) || his.has(c.id)).map(c => '<tr><td>' + c.name + '</td><td>' + cell(mine.get(c.id)) + '</td><td>' + cell(his.get(c.id)) + '</td></tr>').join('') + '</tbody></table></div>';
    }
    html += '<h2>Mes données</h2><div class="card"><p>La progression reste dans ce navigateur. Pour la sauvegarder, changer d’appareil ou te comparer avec un ami, échange le texte exporté.</p>' +
      '<p><label>Ton prénom (inclus dans l’export) <input id="name" value="' + esc(D.name) + '" style="font:inherit;padding:6px 10px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink)"></label></p>' +
      '<textarea id="io" aria-label="Zone d’export et d’import" placeholder="Colle ici un export, ou clique sur Exporter."></textarea><div class="row" style="margin-top:10px"><button id="exp">Exporter et copier</button><button id="imp">Fusionner avec mes données</button><button id="cmp">Comparer sans fusionner</button><label class="btn">Charger un fichier<input type="file" id="file" accept=".json,.txt" hidden></label><button id="reset" class="danger">Tout effacer</button></div><p id="msg" class="small" aria-live="polite"></p></div>';
    app.innerHTML = html;
    const msg = t => $('#msg').textContent = t;
    $('#name').onchange = e => { D.name = e.target.value.trim(); L.store.save(); };
    $('#exp').onclick = () => { const io = $('#io'); io.value = JSON.stringify(L.store.data); io.select(); const fail = () => msg('Copie le texte sélectionné (Ctrl ou Cmd + C).'); try { navigator.clipboard.writeText(io.value).then(() => msg('Exporté et copié.'), fail); } catch (e) { fail(); } };
    const read = () => { try { return L.store.parse($('#io').value); } catch (e) { msg('Texte illisible : colle un export complet, du premier { au dernier }.'); return null; } };
    $('#imp').onclick = () => { const d = read(); if (d) { L.store.merge(d); L.stats(); } };
    $('#cmp').onclick = () => { const d = read(); if (d) { friend = d; L.stats(); } };
    $('#file').onchange = e => { const f = e.target.files[0]; if (f) f.text().then(t => { $('#io').value = t; msg('Fichier chargé : choisis Fusionner ou Comparer.'); }); };
    $('#reset').onclick = e => { if (e.target.dataset.sure) { L.store.reset(); friend = null; L.stats(); } else { e.target.dataset.sure = 1; e.target.textContent = 'Confirmer l’effacement'; } };
    if ($('#redo')) $('#redo').onclick = () => L.startTraining(L._missed.slice(-40).map(a => { const [c, l, n] = a.id.split(':'); return [c, +l, +n]; }).filter(([c, l, n]) => n <= L.bankSize(L.cat(c), l)), 'Mes erreurs');
  };
})(window.LAB);
