/* Catégories visuelles, toutes en QCM à 4 propositions. */
(function (g) {
  const L = g.LAB, { mod, qcm } = L;
  const svg = (body, label) => '<svg class="fig" viewBox="0 0 100 100" role="img" aria-label="' + (label || 'figure') + '">' + body + '</svg>';
  const poly = (n, cx, cy, R, rot) => Array.from({ length: n }, (_, i) => { const a = (i / n * 360 + (rot || 0) - 90) * Math.PI / 180; return (cx + R * Math.cos(a)).toFixed(1) + ',' + (cy + R * Math.sin(a)).toFixed(1); }).join(' ');
  const FILL = { vide: 'fill="none"', plein: 'fill="currentColor"', trame: 'fill="currentColor" fill-opacity=".32"' };
  const FILLS = ['vide', 'trame', 'plein'];
  const shape = (n, fill, cx = 50, cy = 50, R = 30, rot = 0) => {
    const a = FILL[fill] + ' stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"';
    if (n === 0) return '<circle cx="' + cx + '" cy="' + cy + '" r="' + (R * .9) + '" ' + a + '/>';
    return '<polygon points="' + poly(n, cx, cy, R, rot + (n === 4 ? 45 : 0)) + '" ' + a + '/>';
  };
  const arrow = (rot, fill) => '<g transform="rotate(' + mod(rot, 360) + ' 50 50)"><path d="M50 14 L72 42 H59 V84 H41 V42 H28 Z" ' + FILL[fill] + ' stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/></g>';
  const dots = (n) => { const P = { 1:[[50,50]], 2:[[36,50],[64,50]], 3:[[50,34],[35,62],[65,62]], 4:[[36,36],[64,36],[36,64],[64,64]], 5:[[34,34],[66,34],[50,50],[34,66],[66,66]], 6:[[36,28],[64,28],[36,50],[64,50],[36,72],[64,72]], 7:[[34,28],[66,28],[34,50],[50,50],[66,50],[34,72],[66,72]], 8:[[28,28],[50,28],[72,28],[36,50],[64,50],[28,72],[50,72],[72,72]], 9:[[28,28],[50,28],[72,28],[28,50],[50,50],[72,50],[28,72],[50,72],[72,72]] };
    return (P[n] || []).map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="7" fill="currentColor"/>').join(''); };
  const series = cells => '<div class="figrow">' + cells.map(c => '<div class="cell">' + c + '</div>').join('') + '<div class="cell q">?</div></div>';

  /* ---------- Séries de figures ---------- */
  function sq(r, frames, bads, rule, steps, spot) {
    const good = svg(frames[frames.length - 1]);
    return Object.assign({ prompt: 'Quelle figure vient ensuite ?', html: series(frames.slice(0, -1).map(f => svg(f))), rule, steps, spot }, qcm(r, good, r.shuffle(bads.map(b => svg(b)))));
  }
  const range = n => Array.from({ length: n }, (_, i) => i);
  const RING = [[0,0],[1,0],[2,0],[2,1],[2,2],[1,2],[0,2],[0,1]];
  const board = marks => { let s = '<g stroke="currentColor" stroke-opacity=".28" fill="none" stroke-width="1.5">' + range(9).map(i => '<rect x="' + (8 + i%3*28) + '" y="' + (8 + (i/3|0)*28) + '" width="28" height="28"/>').join('') + '</g>';
    marks.forEach(([p, kind]) => { const [c, rw] = p === 8 ? [1,1] : RING[mod(p, 8)], x = 22 + c*28, y = 22 + rw*28;
      s += kind === 'dot' ? '<circle cx="' + x + '" cy="' + y + '" r="8" fill="currentColor"/>' : '<rect x="' + (x-10) + '" y="' + (y-10) + '" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3.5"/>'; });
    return s; };
  L.viz = { svg, poly, shape, arrow, dots, board, series, range, FILLS, FILL, RING };
  const SP = 'Isole un seul attribut à la fois : position, rotation, nombre, remplissage, forme. Élimine les propositions qui violent le premier attribut résolu.';
  const shapes = {
    1: [
      r => { const a = r.int(0,7)*45, d = r.pick([45,90,-45,-90]), f = r.pick(FILLS); const fr = range(5).map(i => arrow(a+i*d, f));
        return sq(r, fr, [arrow(a+4*d+180, f), arrow(a+4*d+45, f), arrow(a+4*d-45, f), arrow(a+4*d+90, f)], 'Rotation régulière', ['La flèche tourne de ' + Math.abs(d) + '° ' + (d > 0 ? 'dans le sens horaire' : 'dans le sens antihoraire') + ' à chaque case.'], SP); },
      r => { const a = r.int(1,3), f = r.pick(FILLS); const fr = range(5).map(i => dots(a+i)); const n = a+4;
        return sq(r, fr, [dots(n-1), dots(n+1), dots(n-2), dots(n+2)], 'Comptage', ['Un point de plus à chaque case : ' + range(5).map(i => a+i).join(', ') + '.'], SP); },
      r => { const o = r.int(0,2), n = r.pick([3,4,5,6]); const mk = (i, m = n) => shape(m, FILLS[mod(o+i, 3)]); const fr = range(5).map(i => mk(i));
        return sq(r, fr, [mk(5), mk(3), mk(4, n === 6 ? 5 : n+1), mk(5, n === 3 ? 4 : n-1)], 'Cycle de remplissage', ['Le remplissage suit un cycle de 3 : vide, grisé, noir.', 'La forme ne change pas.'], SP); }
    ],
    2: [
      r => { const a = r.int(0,7)*45, d = r.pick([45,90,135,-135]); const mk = (rot, i) => arrow(rot, i % 2 ? 'plein' : 'vide'); const fr = range(5).map(i => mk(a+i*d, i));
        return sq(r, fr, [mk(a+4*d, 1), mk(a+4*d+180, 0), mk(a+4*d+180, 1), mk(a+4*d+90, 0), mk(a+4*d-45, 0)], 'Rotation + alternance', ['Rotation de ' + sg(d) + '° à chaque case.', 'Le remplissage alterne vide / noir.'], SP); },
      r => { const a = r.int(0,7), d = r.pick([1,2,3,-1,-3]); const fr = range(5).map(i => board([[a+i*d,'dot']])); const p = a+4*d;
        return sq(r, fr, [board([[p+1,'dot']]), board([[p-1,'dot']]), board([[p+4,'dot']]), board([[8,'dot']])], 'Déplacement sur grille', ['Le point avance de ' + Math.abs(d) + ' case(s) ' + (d > 0 ? 'dans le sens horaire' : 'dans le sens antihoraire') + ' sur le pourtour.'], 'Numérote les 8 cases du pourtour et traite la position comme une suite numérique.'); },
      r => { const o = r.int(0,2), N = r.pick([[3,4,5,6,7],[8,7,6,5,4]]); const mk = (n, i) => shape(n, FILLS[mod(o+i,3)]); const fr = range(5).map(i => mk(N[i], i)); const n = N[4];
        const alt = n === 7 ? 6 : 5; return sq(r, fr, [mk(n, 5), mk(alt, 4), mk(n, 6), mk(alt, 5), mk(0, 4)], 'Côtés + remplissage', ['Le nombre de côtés suit ' + N.join(', ') + '.', 'Le remplissage suit un cycle de 3.'], SP); }
    ],
    3: [
      r => { const a = r.int(0,7), b = mod(a + r.int(2,5), 8), d = r.pick([1,2,3]), e = r.pick([-1,-2,-3]); const mk = (p, q) => board([[q,'sq'],[p,'dot']]); const fr = range(5).map(i => mk(a+i*d, b+i*e)); const p = a+4*d, q = b+4*e;
        return sq(r, fr, [mk(p, q+1), mk(p+1, q), mk(q, p), mk(p, q-1), mk(p-1, q), mk(p+4, q)], 'Deux mobiles', ['Le point avance de ' + d + ' (sens horaire).', 'Le carré recule de ' + Math.abs(e) + ' (sens antihoraire).'], 'Suis un seul objet à travers toutes les cases avant de regarder l’autre.'); },
      r => { const a = r.int(0,7)*45, d = r.pick([1,-1]); const rot = i => a + d*45*i*(i+1)/2; const mk = (x, f) => arrow(x, f); const fr = range(5).map(i => mk(rot(i), FILLS[i%3]));
        return sq(r, fr, [mk(rot(4), FILLS[2]), mk(rot(4)+180, FILLS[1]), mk(rot(3)+d*135, FILLS[1]), mk(rot(4)+90, FILLS[1]), mk(rot(4)-90, FILLS[0])], 'Rotation accélérée', ['L’angle de rotation augmente : 45°, 90°, 135°, 180°.', 'Remplissage en cycle de 3.'], 'Quand la rotation paraît irrégulière, écris l’angle entre chaque paire de cases.'); },
      r => { const n0 = r.pick([3,4]), c = r.int(1,2); const sides = [n0, n0+1, n0+2, n0+3, n0+4]; const mk = (n, k) => shape(n > 8 ? 0 : n, 'vide', 50, 50, 42) + '<g transform="translate(25 25) scale(.5)">' + dots(k) + '</g>'; const fr = range(5).map(i => mk(sides[i], c + (i % 2 ? 2 : 0) + (i>>1)));
        const n = sides[4], k = c + 2; return sq(r, fr, [mk(n, k+1), mk(n, k+2), mk(n-1, k), mk(n, k-1), mk(n-1, k+2)], 'Côtés + points entrelacés', ['La forme gagne un côté à chaque case.', 'Les points : cases impaires ' + [c, c+1, c+2].join(', ') + ' ; cases paires ' + [c+2, c+3].join(', ') + '.'], SP); }
    ]
  };
  const sg = L.sg;
  L.register({ id: 'series', group: 'Formes', name: 'Séries de figures', blurb: 'Quelle image vient ensuite ?', target: [25, 40, 60], rules: shapes, reflex: SP });

  /* ---------- Matrices ---------- */
  const SEGS = [[18,18,82,18],[82,18,82,82],[82,82,18,82],[18,82,18,18],[18,18,82,82],[82,18,18,82],[50,18,50,82],[18,50,82,50]];
  const lines = set => [...set].sort().map(i => { const [a,b,c,d] = SEGS[i]; return '<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>'; }).join('');
  function mq(r, cells, bads, rule, steps, spot) {
    return Object.assign({ prompt: 'Quelle figure complète la matrice ?', html: '<div class="matrix">' + cells.slice(0, 8).map(c => '<div class="cell">' + svg(c) + '</div>').join('') + '<div class="cell q">?</div></div>', rule, steps, spot },
      qcm(r, svg(cells[8]), r.shuffle(bads.map(b => svg(b)))));
  }
  const MS = 'Lis ligne par ligne, puis colonne par colonne. Chaque attribut a généralement sa propre règle.';
  const grid9 = f => range(9).map(i => f(i/3|0, i%3));
  const latin = (r, rw, c, o, d) => mod(o + c + d * rw, 3);
  function segMatrix(r, op) {
    const rows = range(3).map(() => { for (;;) { const A = new Set(r.shuffle(range(8)).slice(0, r.int(3,4))), B = new Set(r.shuffle(range(8)).slice(0, r.int(3,4))); const C = op(A, B); if (C.size >= 2 && C.size <= 6 && [...A].some(x => B.has(x))) return [A, B, C]; } });
    return rows;
  }
  const OPS = { union: (a, b) => new Set([...a, ...b]), xor: (a, b) => new Set([...a, ...b].filter(x => !(a.has(x) && b.has(x)))), inter: (a, b) => new Set([...a].filter(x => b.has(x))) };
  function opQ(r, key, rule, text) {
    const rows = segMatrix(r, OPS[key]); const [A, B, C] = rows[2];
    const t = s => { const c = new Set(C); c.has(s) ? c.delete(s) : c.add(s); return c; };
    const bads = [...Object.keys(OPS).filter(k => k !== key).map(k => OPS[k](A, B)), A, B, ...r.shuffle(range(8)).map(t)].filter(s => s.size);
    return mq(r, rows.flat().map(lines), r.shuffle(bads.slice(0, 6)).map(lines), rule, [text, 'La règle se vérifie sur les lignes 1 et 2, puis s’applique à la ligne 3.'], 'Superpose mentalement les deux premières cases et note quels traits disparaissent, restent ou s’ajoutent.');
  }
  const matrices = {
    1: [
      r => { const S = r.shuffle([0,3,4,5,6]).slice(0,3), F = r.shuffle(FILLS); const mk = (a, b) => shape(S[a], F[b]);
        return mq(r, grid9((rw, c) => mk(rw, c)), [mk(2,0), mk(2,1), mk(1,2), mk(0,2)], 'Forme par ligne, fond par colonne', ['Chaque ligne garde la même forme.', 'Chaque colonne garde le même remplissage.'], MS); },
      r => { const s = r.shuffle([0,3,4,5,6])[0], o = r.int(1,2); const mk = n => '<g>' + dots(n) + '</g>';
        return mq(r, grid9((rw, c) => mk(rw + c + o)), [mk(o+3), mk(o+5), mk(o+2), mk(o+6)], 'Comptage en matrice', ['Le nombre de points augmente de 1 vers la droite et de 1 vers le bas.'], MS); }
    ],
    2: [
      r => { const S = r.shuffle([0,3,4,6]).slice(0,3), o = r.int(0,2), p = r.int(0,2); const mk = (a, b) => shape(S[a], FILLS[b]);
        const cells = grid9((rw, c) => mk(latin(r, rw, c, o, 1), latin(r, rw, c, p, 2))); const a = latin(r,2,2,o,1), b = latin(r,2,2,p,2);
        return mq(r, cells, [mk(a, mod(b+1,3)), mk(mod(a+1,3), b), mk(mod(a+2,3), b), mk(a, mod(b+2,3)), mk(mod(a+1,3), mod(b+1,3))], 'Distribution de trois valeurs', ['Chaque ligne et chaque colonne contient une fois chaque forme.', 'Même règle pour les remplissages, de façon indépendante.'], 'Cherche ce qui manque dans la dernière ligne, attribut par attribut : logique de sudoku.'); },
      r => opQ(r, 'union', 'Superposition', 'La 3e case superpose tous les traits des deux premières.'),
      r => { const a = r.int(0,7)*45, d = r.pick([45,90]), e = r.pick([90,135,180]); const mk = (x, f) => arrow(x, f);
        const cells = grid9((rw, c) => mk(a + c*d + rw*e, FILLS[rw])); const x = a + 2*d + 2*e;
        return mq(r, cells, [mk(x+180, FILLS[2]), mk(x+45, FILLS[2]), mk(x, FILLS[1]), mk(x-45, FILLS[2]), mk(x, FILLS[0])], 'Rotation en ligne et colonne', ['Vers la droite : +' + d + '°.', 'Vers le bas : +' + e + '°.', 'Un remplissage par ligne.'], MS); }
    ],
    3: [
      r => opQ(r, 'xor', 'OU exclusif', 'Les traits communs aux deux premières cases disparaissent ; les autres restent.'),
      r => opQ(r, 'inter', 'Intersection', 'Seuls les traits communs aux deux premières cases sont conservés.'),
      r => { const S = r.shuffle([0,3,4,6]).slice(0,3), o = r.int(0,2); const mk = (s, n) => shape(S[s], 'vide', 50, 50, 44) + '<g transform="translate(25 25) scale(.5)">' + dots(n) + '</g>';
        const base = [[1,2,3],[2,1,3],[1,3,4],[3,2,5],[2,3,5],[4,1,5]]; const rows = r.shuffle(base).slice(0,3);
        const cells = grid9((rw, c) => mk(latin(r, rw, c, o, 2), rows[rw][c])); const s = latin(r,2,2,o,2), n = rows[2][2];
        return mq(r, cells, [mk(s, n-1), mk(mod(s+1,3), n), mk(mod(s+2,3), n), mk(s, n+1), mk(mod(s+1,3), n-1)], 'Addition + distribution', ['Points : colonne 3 = colonne 1 + colonne 2.', 'Chaque forme apparaît une fois par ligne et par colonne.'], MS); }
    ]
  };
  L.register({ id: 'matrices', group: 'Formes', name: 'Matrices', blurb: 'Grilles 3×3 façon matrices progressives.', target: [30, 50, 75], rules: matrices, reflex: MS });

  /* ---------- Polyominos : rotation spatiale et intrus ---------- */
  const norm = c => { const mx = Math.min(...c.map(p => p[0])), my = Math.min(...c.map(p => p[1])); return c.map(p => [p[0]-mx, p[1]-my]).sort((a, b) => a[0]-b[0] || a[1]-b[1]); };
  const key = c => JSON.stringify(norm(c));
  const rot = (c, k) => { let x = c; for (let i = 0; i < mod(k,4); i++) x = x.map(([a, b]) => [-b, a]); return norm(x); };
  const mir = c => norm(c.map(([a, b]) => [-a, b]));
  function chiral(r, n) {
    for (;;) {
      const c = [[0,0]];
      while (c.length < n) { const [a, b] = r.pick(c), [dx, dy] = r.pick([[1,0],[-1,0],[0,1],[0,-1]]), p = [a+dx, b+dy]; if (!c.some(q => q[0] === p[0] && q[1] === p[1])) c.push(p); }
      const rs = new Set([0,1,2,3].map(k => key(rot(c, k)))), w = Math.max(...norm(c).map(p => p[0])), h = Math.max(...norm(c).map(p => p[1]));
      if (rs.size === 4 && !rs.has(key(mir(c))) && w < (n > 7 ? 5 : 4) && h < (n > 7 ? 5 : 4) && w > 0 && h > 0) return norm(c);
    }
  }
  const draw = c => { const w = Math.max(...c.map(p => p[0])) + 1, h = Math.max(...c.map(p => p[1])) + 1, u = 19, ox = (100 - w*u)/2, oy = (100 - h*u)/2;
    return svg(c.map(([x, y]) => '<rect x="' + (ox+x*u) + '" y="' + (oy+y*u) + '" width="' + u + '" height="' + u + '" fill="currentColor" fill-opacity=".82" stroke="var(--card)" stroke-width="2"/>').join('')); };
  const moved = (r, c) => { const rs = new Set(); [c, mir(c)].forEach(s => [0,1,2,3].forEach(k => rs.add(key(rot(s,k)))));
    for (;;) { const x = c.slice(); x.splice(r.int(0, x.length-1), 1); const [a, b] = r.pick(x), [dx, dy] = r.pick([[1,0],[-1,0],[0,1],[0,-1]]), p = [a+dx, b+dy];
      if (x.some(q => q[0] === p[0] && q[1] === p[1])) continue; x.push(p);
      const connected = (() => { const seen = [x[0]]; for (let i = 0; i < seen.length; i++) x.forEach(q => { if (!seen.includes(q) && Math.abs(q[0]-seen[i][0]) + Math.abs(q[1]-seen[i][1]) === 1) seen.push(q); }); return seen.length === x.length; })();
      if (connected && !rs.has(key(x))) return norm(x); } };
  const RS = 'Choisis un repère (la branche la plus longue) et décris le reste dans le sens horaire : « long, puis crochet à droite ». Un miroir inverse l’ordre.';
  function spatialQ(n, mode) {
    return r => { const s = chiral(r, n), good = rot(s, r.int(1,3)); const m = r.shuffle([0,1,2,3]).map(k => rot(mir(s), k));
      const alt = mode === 'mirror' ? m : mode === 'mix' ? [m[0], rot(moved(r, s), r.int(0,3)), m[1]] : [rot(moved(r, s), r.int(0,3)), m[0], rot(moved(r, s), r.int(0,3)), m[1]];
      return Object.assign({ prompt: 'Quelle proposition est la même pièce, simplement tournée ?', html: '<div class="figrow solo"><div class="cell">' + draw(s) + '</div></div>', rule: 'Rotation mentale', spot: RS,
        steps: ['La bonne pièce s’obtient par rotation du modèle, sans retournement.', mode === 'mirror' ? 'Les trois autres sont des images miroir (retournées).' : 'Les autres sont soit retournées (miroir), soit modifiées d’un carré.'] }, qcm(r, draw(good), alt.map(draw))); };
  }
  L.register({ id: 'spatial', group: 'Formes', name: 'Rotation spatiale', blurb: 'Reconnaître une pièce tournée parmi des pièges.', target: [25, 35, 50], rules: { 1: [spatialQ(5, 'mirror')], 2: [spatialQ(6, 'mix')], 3: [spatialQ(7, 'hard')] }, reflex: RS });

  Object.assign(L.viz, { lines, chiral, rot, mir, key, norm, moved, draw });

  /* ---------- Intrus ---------- */
  function odd(r, good, others, rule, steps, spot) {
    return Object.assign({ prompt: 'Quelle figure est l’intrus ?', html: '', rule, steps, spot }, qcm(r, good, others));
  }
  const mirrorOdd = n => r => { const s = chiral(r, n), ks = r.shuffle([0,1,2,3]); return odd(r, draw(rot(mir(s), r.int(0,3))), ks.slice(0,3).map(k => draw(rot(s, k))), 'Intrus miroir', ['Trois figures sont la même pièce tournée.', 'L’intrus est son image dans un miroir : aucune rotation ne le superpose aux autres.'], RS); };
  const nest = (o, i, fo) => svg(shape(o, 'vide', 50, 50, 42) + shape(i, fo, 50, 50, 17));
  const intrus = {
    1: [
      r => { const S = r.shuffle([0,3,4,5,6]), F = r.shuffle(FILLS); const others = [0,1,2].map(i => nest(S[i], S[i], F[i])); const bad = nest(S[3], S[4], r.pick(FILLS));
        return odd(r, bad, others, 'Forme intérieure ≠ extérieure', ['Dans trois figures, la forme intérieure reproduit la forme extérieure.', 'L’intrus associe deux formes différentes.'], 'Cherche la propriété commune à trois figures. Le remplissage est ici un leurre.'); },
      mirrorOdd(5)
    ],
    2: [
      r => { const S = r.shuffle([3,4,5,6]); const mk = (n, k) => svg(shape(n, 'vide', 50, 50, 46) + '<g transform="translate(22.5 22.5) scale(.55)">' + dots(k) + '</g>'); const bad = S[3];
        return odd(r, mk(bad, bad === 3 ? 4 : bad - 1), S.slice(0,3).map(n => mk(n, n)), 'Points = côtés', ['Trois figures ont autant de points que de côtés.', 'L’intrus ne respecte pas cette égalité.'], 'Compte tout : côtés, points, angles. La règle relie souvent deux comptages.'); },
      mirrorOdd(6)
    ],
    3: [
      r => { const S = r.shuffle([3,4,5,6]); const mk = (n, k) => svg(shape(n, 'vide', 50, 50, 46) + '<g transform="translate(22.5 22.5) scale(.55)">' + dots(k) + '</g>'); const last = S[3];
        return odd(r, mk(last, last + 3), S.slice(0,3).map(n => mk(n, n + 2)), 'Points = côtés + 2', ['Dans trois figures, nombre de points = nombre de côtés + 2.', 'L’intrus a côtés + 3.'], 'Si l’égalité échoue partout, calcule la différence points − côtés.'); },
      mirrorOdd(7)
    ]
  };
  L.register({ id: 'intrus', group: 'Formes', name: 'Intrus', blurb: 'Trois figures partagent une règle, pas la quatrième.', target: [25, 35, 50], rules: intrus, reflex: 'Nomme la propriété partagée par trois figures : comptage, symétrie, orientation, inclusion.' });

  /* ---------- Analogies visuelles ---------- */
  function ana(r, a, b, c, d, bads, rule, steps) {
    return Object.assign({ prompt: 'A est à B ce que C est à…', html: '<div class="figrow analogy"><div class="cell">' + a + '</div><i>est à</i><div class="cell">' + b + '</div><i>comme</i><div class="cell">' + c + '</div><i>est à</i><div class="cell q">?</div></div>', rule, steps, spot: 'Formule la transformation A → B en une phrase, puis applique-la à C sans regarder les propositions.' }, qcm(r, d, r.shuffle(bads)));
  }
  const inv = f => f === 'vide' ? 'plein' : f === 'plein' ? 'vide' : 'trame';
  const analogies = {
    1: [
      r => { const [s, t] = r.shuffle([0,3,4,5,6]); const m = (n, f) => svg(shape(n, f)); return ana(r, m(s,'vide'), m(s,'plein'), m(t,'vide'), m(t,'plein'), [m(t,'vide'), m(s,'plein'), m(t,'trame'), m(s,'vide')], 'Changement de fond', ['La forme reste, le fond passe de vide à noir.']); },
      r => { const x = r.int(0,7)*45, y = x + r.pick([90,135,180,-135]), d = r.pick([90,-90,180]); const m = a => svg(arrow(a, 'plein')); return ana(r, m(x), m(x+d), m(y), m(y+d), [m(y+d+180), m(y+d+45), m(y+d-45), m(y+d+90)], 'Rotation', ['La transformation est une rotation de ' + Math.abs(d) + '°' + (Math.abs(d) < 180 ? (d > 0 ? ' horaire' : ' antihoraire') : '') + '.']); }
    ],
    2: [
      r => { const [s, t] = r.shuffle([3,4,5]), f = r.pick(['vide','plein']); const m = (n, ff) => svg(shape(n, ff)); return ana(r, m(s,f), m(s+1,inv(f)), m(t,f), m(t+1,inv(f)), [m(t+1,f), m(t,inv(f)), m(t+2,inv(f)), m(t-1 < 3 ? 0 : t-1, inv(f))], 'Un côté de plus + inversion', ['La forme gagne un côté.', 'Le fond s’inverse.']); },
      r => { const x = r.int(0,7)*45, y = x + r.pick([45,135,-90]), d = r.pick([45,135,-90]); const m = (a, f) => svg(arrow(a, f)); return ana(r, m(x,'vide'), m(x+d,'plein'), m(y,'plein'), m(y+d,'vide'), [m(y+d,'plein'), m(y-d,'vide'), m(y+d+180,'vide'), m(y+d+45,'vide'), m(y-d,'plein')], 'Rotation + inversion', ['Rotation de ' + L.sg(d) + '°.', 'Le fond s’inverse.']); }
    ],
    3: [
      r => { const [o, i, p, q] = r.shuffle([0,3,4,5,6]); const m = (a, b, f) => nest(a, b, f); return ana(r, m(o,i,'plein'), m(i,o,'vide'), m(p,q,'plein'), m(q,p,'vide'), [m(p,q,'vide'), m(q,p,'plein'), m(p,p,'vide'), m(q,q,'vide')], 'Échange intérieur / extérieur', ['La forme intérieure et la forme extérieure s’échangent.', 'La forme centrale passe de noire à vide.']); },
      r => { const s = chiral(r, 5), t = chiral(r, 6), k = r.int(1,3); return ana(r, draw(s), draw(rot(mir(s), k)), draw(t), draw(rot(mir(t), k)), [draw(rot(t, k)), draw(rot(mir(t), k+1)), draw(rot(mir(t), k+2)), draw(rot(mir(t), k+3))], 'Miroir puis rotation', ['La pièce est retournée en miroir (gauche/droite).', 'Puis tournée de ' + k*90 + '° dans le sens horaire.']); }
    ]
  };
  L.register({ id: 'analogies', group: 'Formes', name: 'Analogies visuelles', blurb: 'Reproduire une transformation.', target: [20, 35, 55], rules: analogies, reflex: 'Décompose la transformation : forme, fond, orientation, miroir.' });

  /* ---------- Grilles déductives ---------- */
  const SYM = [shape(0,'plein'), shape(3,'plein'), shape(4,'plein'), '<path d="M38 18h24v20h20v24H62v20H38V62H18V38h20z" fill="currentColor"/>', shape(0,'vide'), shape(3,'vide')];
  function deductible(g, n, tr, tc) {
    const x = g.map(r => r.slice());
    const cand = (i, j) => range(n).filter(v => !x[i].includes(v) && !x.some(row => row[j] === v));
    for (let guard = 0; guard < 60; guard++) {
      if (x[tr][tc] !== null) return true;
      let moved = false;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (x[i][j] === null) { const c = cand(i, j); if (c.length === 1) { x[i][j] = c[0]; moved = true; } }
      for (let v = 0; v < n; v++) for (let i = 0; i < n; i++) {
        if (!x[i].includes(v)) { const s = range(n).filter(j => x[i][j] === null && cand(i, j).includes(v)); if (s.length === 1) { x[i][s[0]] = v; moved = true; } }
        if (!x.some(row => row[i] === v)) { const s = range(n).filter(k => x[k][i] === null && cand(k, i).includes(v)); if (s.length === 1) { x[s[0]][i] = v; moved = true; } }
      }
      if (!moved) return x[tr][tc] !== null;
    }
    return false;
  }
  const NAMES = ['disque noir','triangle noir','carré noir','croix','anneau','triangle vide'];
  /* Chaîne de déductions la plus courte trouvée jusqu'à la case « ? ». */
  function chain(p, n, tr, tc) {
    const cand = (x, i, j) => range(n).filter(v => !x[i].includes(v) && !x.some(row => row[j] === v));
    const forced = (x, [i, j, v, why]) => x[i][j] === null && cand(x, i, j).includes(v) && (
      why === 'seul' ? cand(x, i, j).length === 1 :
      why === 'ligne' ? range(n).filter(k => x[i][k] === null && cand(x, i, k).includes(v)).length === 1 :
      range(n).filter(k => x[k][j] === null && cand(x, k, j).includes(v)).length === 1);
    const next = x => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (x[i][j] === null) for (const v of cand(x, i, j)) for (const why of ['seul','ligne','colonne']) if (forced(x, [i, j, v, why])) return [i, j, v, why]; };
    const x = p.map(a => a.slice()), moves = [];
    while (x[tr][tc] === null) { const m = next(x); if (!m) return []; moves.push(m); x[m[0]][m[1]] = m[2]; }
    const works = list => { const y = p.map(a => a.slice()); for (const m of list) { if (!forced(y, m)) return false; y[m[0]][m[1]] = m[2]; } return y[tr][tc] !== null; };
    let best = moves;
    for (let k = best.length - 2; k >= 0; k--) { const t = best.filter((_, i) => i !== k); if (works(t)) best = t; k = Math.min(k, best.length - 1); }
    return best.map(([i, j, v, why]) => 'Ligne ' + (i+1) + ', colonne ' + (j+1) + (i === tr && j === tc ? ' (la case « ? »)' : '') + ' : ' + NAMES[v] + ', car ' + (why === 'seul' ? 'tous les autres symboles sont déjà dans sa ligne ou sa colonne' : 'c’est la seule place possible pour lui dans cette ' + why) + '.');
  }
  const latinQ = (n, keep) => r => {
    const perm = r.shuffle(range(n)), rs = r.shuffle(range(n)), cs = r.shuffle(range(n));
    const full = range(n).map(i => range(n).map(j => perm[(rs[i] + cs[j]) % n]));
    const tr = r.int(0,n-1), tc = r.int(0,n-1), p = full.map(x => x.slice()); p[tr][tc] = null; let filled = n*n - 1;
    for (const k of r.shuffle(range(n*n))) { if (filled <= keep) break; const i = k/n|0, j = k%n; if (p[i][j] === null) continue; const old = p[i][j]; p[i][j] = null; if (deductible(p, n, tr, tc)) filled--; else p[i][j] = old; }
    const ans = full[tr][tc];
    const html = '<div class="latin n' + n + '">' + range(n*n).map(k => { const i = k/n|0, j = k%n; return i === tr && j === tc ? '<div class="cell q">?</div>' : '<div class="cell">' + (p[i][j] === null ? '' : svg(SYM[p[i][j]])) + '</div>'; }).join('') + '</div>';
    return Object.assign({ prompt: 'Chaque symbole apparaît une seule fois par ligne et par colonne. Que vaut « ? »', html, rule: 'Carré latin n°' + n, spot: 'Commence par la ligne ou la colonne la plus remplie. Si la case « ? » garde deux options, résous d’abord une voisine.',
      steps: chain(p, n, tr, tc) },
      qcm(r, svg(SYM[ans]), r.shuffle(range(n).filter(v => v !== ans)).map(v => svg(SYM[v]))));
  };
  L.register({ id: 'latin', group: 'Déduction', name: 'Grilles déductives', blurb: 'Mini-sudokus de symboles (type scales lst).', target: [20, 35, 60], rules: { 1: [latinQ(4, 9)], 2: [latinQ(4, 6)], 3: [latinQ(5, 9)] }, reflex: 'Élimination ligne + colonne, puis case forcée voisine.' });

  /* ---------- Opérateurs de permutation ---------- */
  const OPSYM = [shape(0,'plein'), shape(3,'plein'), shape(4,'plein'), shape(0,'vide')];
  L.viz.latinQ = (n, k) => latinQ(n, k);
  const apply = (code, arr) => code.split('').map(d => arr[+d - 1]);
  const undo = (code, arr) => { const o = []; code.split('').forEach((d, i) => o[+d - 1] = arr[i]); return o; };
  const words = a => a.map(v => ['disque noir','triangle','carré','anneau'][v]).join(', ');
  const row = a => '<div class="oprow">' + a.map(v => '<div class="cell sm">' + svg(OPSYM[v]) + '</div>').join('') + '</div>';
  const PERMS = (() => { const o = []; const f = (p, rest) => rest.length ? rest.split('').forEach(c => f(p + c, rest.replace(c, ''))) : o.push(p); f('', '1234'); return o.filter(p => p !== '1234'); })();
  const switchQ = k => r => {
    const start = r.shuffle([0,1,2,3]), codes = range(k).map(() => r.pick(PERMS)), hide = r.int(0, k-1);
    let cur = start; codes.forEach(c => cur = apply(c, cur));
    const before = codes.slice(0, hide).reduce((a, c) => apply(c, a), start), after = codes.slice(hide + 1).reduceRight((a, c) => undo(c, a), cur);
    const bads = r.shuffle(PERMS.filter(p => p !== codes[hide])).sort((a, b) => dist(a, codes[hide]) - dist(b, codes[hide])).slice(0, 8);
    function dist(a, b) { return a.split('').filter((c, i) => c !== b[i]).length; }
    const box = (c, i) => '<div class="op' + (i === hide ? ' q' : '') + '">' + (i === hide ? '?' : c) + '</div>';
    return Object.assign({ prompt: 'Quel code remplace « ? » ? Le chiffre en position n indique quelle position d’entrée vient en n.', html: '<div class="switch">' + row(start) + codes.map(box).join('') + row(cur) + '</div>',
      rule: k === 1 ? 'Permutation simple' : 'Permutations enchaînées (' + k + ')',
      steps: ['Juste avant « ? »' + (hide ? ' (après les codes du dessus)' : '') + ' : ' + words(before) + '.', 'Juste après « ? »' + (hide < k - 1 ? ' (en remontant les codes du dessous)' : '') + ' : ' + words(after) + '.', 'Pour chaque symbole d’après, on note sa position avant : ' + after.map(v => before.indexOf(v) + 1).join(', ') + '. Le code est ' + codes[hide] + '.'],
      spot: 'Suis un seul symbole à la fois. Dès le premier chiffre, tu élimines souvent deux propositions.' }, qcm(r, codes[hide], bads));
  };
  L.viz.switchQ = switchQ;
  L.register({ id: 'switch', group: 'Déduction', name: 'Opérateurs (switch)', blurb: 'Retrouver le code qui permute des symboles.', target: [20, 40, 60], rules: { 1: [switchQ(1)], 2: [switchQ(2)], 3: [switchQ(3)] }, reflex: 'Entrée → connu → inconnu ← connu ← sortie. Un symbole à la fois.' });
})(typeof window !== 'undefined' ? window : globalThis);
