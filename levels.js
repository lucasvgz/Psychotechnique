/* Calibrage des niveaux : 1 = standard exigeant, 2 = difficile, 3 = expert (utilisé par les tests blancs).
   Chargé après les générateurs : il décale les anciennes règles et ajoute le niveau expert. */
(function (g) {
  const L = g.LAB, { chr, pos, mod, tiles, sg, fr, qcm } = L;
  const V = L.viz, { svg, shape, arrow, dots, series, range, FILLS, lines, chiral, rot, mir, key, norm, moved, draw } = V;

  /* ---------- Outils ---------- */
  function seqQ(r, s, rule, steps, spot, gap) {
    const k = gap && r() < .5 ? r.int(s.length - 4, s.length - 2) : s.length - 1;
    return { kind: 'input', prompt: k === s.length - 1 ? 'Quel élément complète la suite ?' : 'Quel élément manque dans la suite ?', html: tiles(s.map((v, i) => i === k ? null : v)), answer: s[k], rule, steps: [...steps, 'Suite complète : ' + s.join(', ') + '. Réponse : ' + s[k] + '.'], spot, inputmode: 'text' };
  }
  const gen = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const rec = (init, n, f) => { const s = init.slice(); while (s.length < n) s.push(f(s, s.length)); return s; };

  /* QCM sur figures composées : chaque piège ne diffère de la bonne réponse que par UN attribut. */
  function near(r, state, alts, render) {
    const good = render(state), bads = [];
    for (const k of r.shuffle(Object.keys(alts))) for (const v of r.shuffle(alts[k])) { const x = render(Object.assign({}, state, { [k]: v })); if (x !== good && !bads.includes(x)) { bads.push(x); break; } }
    for (const k of r.shuffle(Object.keys(alts))) for (const v of alts[k]) { const x = render(Object.assign({}, state, { [k]: v })); if (x !== good && !bads.includes(x)) bads.push(x); }
    return qcm(r, good, bads);
  }

  /* ---------- Suites numériques expertes ---------- */
  const num3 = [
    r => { const a = r.int(2, 9), b = r.int(20, 35), c = r.int(50, 70), d = r.int(3, 7), e = r.int(2, 4), f = r.int(4, 9);
      const s = gen(11, i => i % 3 === 0 ? a + (i/3) * d : i % 3 === 1 ? b + ((i-1)/3) * ((i-1)/3 + 1) / 2 * e : c - ((i-2)/3) * f);
      return seqQ(r, s, 'Trois suites entrelacées', ['Lis un terme sur trois.', 'Série A : +' + d + '. Série B : écarts +' + e + ', +' + 2*e + ', +' + 3*e + '. Série C : −' + f + '.'], 'Suite très longue sans cohérence à un ou à un sur deux : teste un sur trois.'); },
    r => { const a = r.int(1, 12), d = r.int(2, 9), e = r.int(1, 4); let x = a, y = d; const s = gen(7, i => { const v = x; x += y; y += e * 2 ** i; return v; });
      return seqQ(r, s, 'Écarts des écarts géométriques', ['Écarts : ' + s.slice(1).map((v, i) => v - s[i]).join(', ') + '.', 'Les écarts de ces écarts doublent : ' + gen(5, i => e * 2 ** i).join(', ') + '.'], 'Descends d’un étage : si les écarts ne donnent rien, calcule leurs écarts puis leurs quotients.'); },
    r => { const a = r.int(3, 9), k = r.int(1, 4); const s = rec([a], 8, (s, i) => i % 2 ? s[i-1] * 2 + (k + (i >> 1)) : s[i-1] * 2 - (k + (i >> 1) - 1));
      return seqQ(r, s, 'Double et correction mobile', ['Chaque terme = précédent × 2, puis correction.', 'Corrections successives : ' + s.slice(1).map((v, i) => sg(v - 2 * s[i])).join(', ') + '.'], 'Quotient proche de 2 : note le reste « terme − 2 × précédent » et cherche sa propre logique.'); },
    r => { let p = r.int(1, 3), q = p + r.int(1, 3); const s = gen(5, () => { const v = p + '/' + q; const np = p + q; q = np + q; p = np; return v; });
      const x = seqQ(r, s, 'Fractions chaînées', ['Nouveau numérateur = ancien numérateur + ancien dénominateur.', 'Nouveau dénominateur = nouveau numérateur + ancien dénominateur.'], 'Compare le haut d’une fraction au haut et au bas de la précédente.'); x.prompt = 'Quelle fraction complète la suite ? (format a/b)'; return x; },
    r => { const st = r.int(2, 5), k = r.int(-3, 3); const s = gen(6, i => (st+i) ** 3 - (st+i) ** 2 + k);
      return seqQ(r, s, 'n³ − n²', ['Termes : n³ − n²' + (k ? ' ' + sg(k) : '') + ' pour n = ' + st + ' à ' + (st+5) + '.', 'Équivalent : n² × (n − 1).'], 'Compare chaque terme aux carrés et cubes voisins.', true); },
    r => { const a = r.int(5, 30), F = [r.int(1, 4), r.int(2, 6)]; while (F.length < 7) F.push(F[F.length-1] + F[F.length-2]); const s = rec([a], 8, (s, i) => s[i-1] + (i % 2 ? 1 : -1) * F[i-1]);
      return seqQ(r, s, 'Écarts de Fibonacci à signe alterné', ['Écarts : ' + s.slice(1).map((v, i) => sg(v - s[i])).join(', ') + '.', 'En valeur absolue, chaque écart est la somme des deux précédents ; le signe alterne.'], 'Analyse séparément le signe et la taille des écarts.'); },
    r => { const a = r.int(2, 6), b = r.int(3, 8); const s = rec([a, b], 7, (s, i) => 2 * s[i-1] + s[i-2] - i);
      return seqQ(r, s, 'Récurrence pondérée', ['Terme = 2 × précédent + avant-précédent − rang (en partant de 0).', 'Exemple : ' + s[2] + ' = 2 × ' + s[1] + ' + ' + s[0] + ' − 2.'], 'Si le quotient tend vers 2,4, teste 2 × précédent + avant-précédent, puis le reste.'); }
  ];

  /* ---------- Lettres expertes ---------- */
  const LS = 'Convertis tout en rangs et travaille colonne par colonne ou un terme sur n.';
  const let3 = [
    r => { const a = r.int(1, 26), b = r.int(1, 26), c = r.int(1, 26), d = r.int(2, 4), e = r.int(2, 5); const s = gen(10, i => chr(i%3 === 0 ? a + (i/3)*d : i%3 === 1 ? b - ((i-1)/3)*e : c + ((i-2)/3) * ((i-2)/3 + 1)));
      return seqQ(r, s, 'Trois alphabets entrelacés', ['Un terme sur trois.', 'Série A : +' + d + '. Série B : −' + e + '. Série C : +2, +4, +6.'], LS); },
    r => { const a = r.int(1, 20), b = r.int(1, 20); const s = gen(5, i => chr(a + i*(i+1)/2) + chr(b - i*i) + chr(a + b + i*3));
      return seqQ(r, s, 'Triplets à pas variables', ['1re lettre : +1, +2, +3, +4.', '2e lettre : −1, −3, −5, −7.', '3e lettre : +3 constant.'], LS); },
    r => { const a = r.int(1, 12), d = r.int(1, 3); const s = gen(5, i => { const x = a + i*d, y = x + i + 2; return chr(x) + chr(y) + chr(x + y); });
      return seqQ(r, s, 'Troisième lettre = somme', ['1re lettre : +' + d + '.', 'Écart entre 1re et 2e : 2, 3, 4, 5, 6.', '3e lettre : somme des rangs des deux premières, modulo 26.'], 'Teste une opération entre les lettres d’un même bloc.'); },
    r => { const a = r.int(1, 26), k = r.int(2, 3); const s = rec([a], 7, (s, i) => 27 - s[i-1] + k * i).map(v => chr(v));
      return seqQ(r, s, 'Miroir puis décalage croissant', ['Chaque lettre = miroir de la précédente (27 − rang), décalé de +' + k + ', +' + 2*k + ', +' + 3*k + '…'], 'Sauts énormes et alternés : compare chaque lettre au miroir de la précédente.'); },
    r => { const a = r.int(1, 6), b = r.int(1, 6); const s = rec([a, b], 8, (s, i) => s[i-1] + s[i-2] + 1).map(v => chr(v));
      return seqQ(r, s, 'Fibonacci augmenté', ['Rang = somme des deux précédents + 1, modulo 26.'], 'Presque une somme : mesure l’écart constant.'); }
  ];
  const aln3 = [
    r => { const a = r.int(1, 8), d = r.int(2, 4), n = r.int(2, 6); const s = rec([n], 5, (s, i) => s[i-1] * 2 + pos(chr(a + i*d))).map((v, i) => chr(a + i*d) + v);
      return seqQ(r, s, 'Nombre récursif lié à la lettre', ['Lettre : +' + d + '.', 'Nombre = 2 × nombre précédent + rang de la lettre du bloc.'], 'Si le nombre fait à peu près ×2, regarde le reste et compare-le à la lettre.'); },
    r => { const a = r.int(1, 7), b = r.int(18, 26), d = r.int(1, 3); const s = gen(5, i => chr(a + i*d) + ((b - i*2) - (a + i*d)) + chr(b - i*2));
      return seqQ(r, s, 'Nombre = écart des rangs', ['1re lettre : +' + d + '. Dernière lettre : −2.', 'Nombre = rang de la dernière − rang de la première.'], 'Quand le nombre est encadré de lettres, teste somme, écart et produit des rangs.'); },
    r => { const a = r.int(1, 6), n = r.int(3, 9), e = r.int(2, 5); const s = gen(8, i => i % 2 ? chr(26 - a - ((i-1)/2) * 3) + ((n + (i-1)/2) ** 2) : chr(a + (i/2)*(i/2+1)/2) + (n * 10 - (i/2) * e));
      return seqQ(r, s, 'Deux suites alphanumériques entrelacées', ['Blocs impairs : lettre +1, +2, +3 ; nombre −' + e + '.', 'Blocs pairs : lettre −3 ; carrés consécutifs.'], 'Huit blocs : sépare d’abord les rangs pairs et impairs.'); }
  ];

  /* ---------- Dominos experts ---------- */
  const m7 = v => mod(v, 7);
  const domQ = (list, rule, steps) => ({ kind: 'domino', prompt: 'Quel domino complète la série ?', html: '<div class="dominos">' + list.slice(0, -1).map(L.domino).join('') + L.domino(['?','?']) + '</div>', answer: list[list.length-1], rule, steps: [...steps, 'Les dominos comptent en boucle de 0 à 6.', 'Réponse : ' + list[list.length-1][0] + ' en haut, ' + list[list.length-1][1] + ' en bas.'], spot: 'Si aucune ligne n’est régulière, calcule somme et différence de chaque domino, puis compare avec le suivant.' });
  const dom3 = [
    r => { let t = r.int(0,6), b = r.int(1,6); const k = r.pick([1,2,3,-2]); return domQ(gen(7, () => { const v = [t, b]; t = m7(t + b); b = m7(b + k); return v; }), 'Haut cumulatif', ['Nouveau haut = haut + bas du domino précédent.', 'Bas : ' + sg(k) + ' à chaque fois.']); },
    r => { const a = r.int(0,6), b = r.int(0,6), c = r.int(0,6), d = r.int(0,6); return domQ(gen(8, i => { const j = i >> 1; return i % 2 ? [m7(c - j*(j+1)/2), m7(d + 3*j)] : [m7(a + j*j), m7(b - 2*j)]; }), 'Entrelacement à pas croissants', ['Dominos impairs : haut +1, +3, +5 ; bas −2.', 'Dominos pairs : haut −1, −2, −3 ; bas +3.']); },
    r => { let t = r.int(0,6), b = r.int(0,6); if (!t && !b) b = 3; return domQ(gen(7, () => { const v = [t, b]; [t, b] = [m7(t + b), m7(t + 2*b)]; return v; }), 'Dépendance croisée', ['Nouveau haut = haut + bas.', 'Nouveau bas = nouveau haut + ancien bas.']); }
  ];

  /* ---------- Carrés experts ---------- */
  function gridQ(r, f, rule, text) {
    const rows = [0,1,2].map(() => { const [a, b] = f.pick(r); return [a, b, f.op(a, b)]; });
    return { kind: 'input', prompt: 'Quel nombre manque dans le carré ?', html: '<div class="ngrid">' + rows.map((row, i) => row.map((v, j) => i === 2 && j === 2 ? '<span class="tile q">?</span>' : '<span class="tile">' + v + '</span>').join('')).join('') + '</div>', answer: rows[2][2], rule, steps: [text, 'Ligne 3 : ' + rows[2][0] + ' et ' + rows[2][1] + ' donnent ' + rows[2][2] + '.'], spot: 'Teste les identités sur la ligne 1 puis valide sur la ligne 2 : carrés, produit corrigé, chiffres.', inputmode: 'text' };
  }
  const pair = (lo, hi) => r => [r.int(lo, hi), r.int(lo, hi)];
  const ds = n => String(n).split('').reduce((s, c) => s + +c, 0);
  const car3 = [
    r => gridQ(r, { pick: pair(3, 13), op: (a, b) => a*a + b*b - a*b }, 'Identité à trois termes', '3e case = a² + b² − a × b.'),
    r => gridQ(r, { pick: pair(14, 89), op: (a, b) => ds(a) * ds(b) }, 'Produit des sommes de chiffres', '3e case = (somme des chiffres de a) × (somme des chiffres de b).'),
    r => gridQ(r, { pick: r => { const b = r.int(2, 9); return [b + r.int(3, 12), b]; }, op: (a, b) => (a - b) ** 2 + a + b }, 'Écart au carré plus somme', '3e case = (a − b)² + a + b.'),
    r => gridQ(r, { pick: r => [2 * r.int(2, 9), r.int(3, 12)], op: (a, b) => a * b / 2 + a - b }, 'Demi-produit corrigé', '3e case = a × b / 2 + a − b.')
  ];

  /* ---------- Codes experts ---------- */
  const WORDS = ['CHAT','LUNE','PORTE','VENTE','BILAN','MARGE','DETTE','FONDS','ACTIF','RENTE','PLAN','CLIENT','MARQUE','PRIME','COURS','FUSION','ACHAT','VALEUR','GAIN','LIVRE','TABLE','NUAGE','ROUTE','PIANO','SUCRE','TIGRE','BRAVO','CARTE','MONDE','CAPITAL','TRAVAIL','JARDIN'];
  function codeQ(r, f, rule, steps) {
    const w = r.shuffle(WORDS), second = w.slice(1).find(x => x.length !== w[0].length), ex = [w[0], second], t = w.slice(1).find(x => x !== second);
    return { kind: 'input', prompt: 'Même code : comment s’écrit « ' + t + ' » ?', html: '<div class="codes">' + ex.map(x => '<div><b>' + x + '</b><span>devient</span><b>' + f(x) + '</b></div>').join('') + '<div><b>' + t + '</b><span>devient</span><b class="qm">?</b></div></div>', answer: f(t), rule, steps: [...steps, t + ' donne ' + f(t) + '.'], spot: 'Compare les décalages selon la nature de la lettre (voyelle, consonne), sa position et la longueur du mot.', inputmode: 'text' };
  }
  const map = (w, f) => w.split('').map((c, i) => chr(f(pos(c), i, w, c))).join('');
  const cod3 = [
    r => { const v = r.int(2, 5), c = r.pick([-1,-2,-3]); return codeQ(r, w => map(w, (p, i, x, ch) => p + ('AEIOUY'.includes(ch) ? v : c)), 'Voyelles et consonnes', ['Voyelles : +' + v + '. Consonnes : ' + sg(c) + '.']); },
    r => { const s = r.pick([1,-1]); return codeQ(r, w => map(w.slice(Math.ceil(w.length/2)) + w.slice(0, Math.ceil(w.length/2)), (p, i) => p + s * (i + 1)), 'Moitiés échangées + décalage', ['Les deux moitiés du mot sont échangées (la première garde la lettre centrale).', 'Puis décalage de ' + sg(s) + ', ' + sg(2*s) + ', ' + sg(3*s) + '… selon la position.']); },
    r => { const s = r.pick([1,-1]); return codeQ(r, w => map(w, (p, i, x) => 27 - p + s * x.length), 'Miroir + longueur du mot', ['Lettre miroir (27 − rang), puis ' + (s > 0 ? '+' : '−') + ' le nombre de lettres du mot.']); },
    r => codeQ(r, w => map(w, (p, i, x) => p + pos(x[(i + 1) % x.length])), 'Somme avec la lettre suivante', ['Chaque lettre codée = rang de la lettre + rang de la suivante (la dernière reboucle sur la première), modulo 26.'])
  ];

  /* ---------- Données expertes (esprit PE / M&A) ---------- */
  const table = (head, rows) => '<div class="scroll"><table class="data"><thead><tr>' + head.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map(x => '<tr>' + x.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const dq = (html, prompt, v, unit, steps, rule, tol = .15) => { const a = Math.round(v * 10) / 10; return { kind: 'input', html, prompt: prompt + ' (en ' + unit + ', 1 décimale)', answer: a, tol, steps: [...steps, 'Résultat : ' + fr(a) + ' ' + unit + '.'], rule, spot: 'Décompose en étapes intermédiaires et écris chacune : l’erreur vient presque toujours d’une base ou d’une unité.', inputmode: 'text' }; };
  const data3 = [
    r => { const e = r.int(20, 60), m1 = r.int(14, 18) / 2, g1 = r.int(30, 90), x = r.pick([-1, 0, .5, 1]), m2 = m1 + x, d0 = Math.round(e * m1 * r.int(40, 60) / 100), d1 = Math.round(d0 * r.int(30, 70) / 100), e2 = Math.round(e * (1 + g1/100));
      const q0 = e * m1 - d0, q1 = e2 * m2 - d1, moic = q1 / q0;
      return dq(table(['LBO', 'Entrée', 'Sortie (5 ans)'], [['EBITDA (M€)', e, e2], ['Multiple VE / EBITDA', fr(m1) + 'x', fr(m2) + 'x'], ['Dette nette (M€)', d0, d1]]), 'Quel est le TRI annuel de l’investisseur en capital, sans dividendes ?', (moic ** .2 - 1) * 100, '%', ['Equity entrée : ' + e + ' × ' + fr(m1) + ' − ' + d0 + ' = ' + fr(q0) + '.', 'Equity sortie : ' + e2 + ' × ' + fr(m2) + ' − ' + d1 + ' = ' + fr(q1) + '.', 'MOIC = ' + fr(moic) + 'x ; TRI = MOIC^(1/5) − 1.'], 'TRI de LBO', .6); },
    r => { const A = r.int(30, 80) * 10, mA = r.int(10, 20), B = r.int(10, 29) * 10, mB = r.int(22, 34), gA = r.int(3, 9), gB = r.int(15, 30);
      const sA = A * (1 + gA/100), sB = B * (1 + gB/100), v = (sA * mA + sB * mB) / (sA + sB) - (A * mA + B * mB) / (A + B);
      return dq(table(['Division', 'CA N (M€)', 'Marge', 'Croissance N+1'], [['Cœur', A, mA + ' %', gA + ' %'], ['Digital', B, mB + ' %', gB + ' %']]), 'À marges constantes par division, de combien évolue la marge du groupe en N+1 ?', v, 'points', ['CA N+1 : ' + fr(sA) + ' et ' + fr(sB) + '.', 'Marge N : ' + fr((A*mA+B*mB)/(A+B)) + ' % ; marge N+1 : ' + fr((sA*mA+sB*mB)/(sA+sB)) + ' %.'], 'Effet mix', .1); },
    r => { const s = r.int(40, 90) * 10, p = r.int(4, 9), vol = -r.int(2, 8), vc = r.int(45, 65), fx = r.int(12, 25);
      const e0 = s * (1 - vc/100 - fx/100), s1 = s * (1 + p/100) * (1 + vol/100), e1 = s1 - s * vc/100 * (1 + vol/100) - s * fx/100;
      return dq(table(['Compte N', 'Valeur'], [['CA', s + ' M€'], ['Coûts variables', vc + ' % du CA'], ['Coûts fixes', fx + ' % du CA'], ['Scénario N+1', 'prix +' + p + ' %, volumes ' + vol + ' %']]), 'Variation de l’EBITDA en N+1 ? Mets le signe', (e1 / e0 - 1) * 100, '%', ['EBITDA N : ' + fr(e0) + '.', 'Le prix touche le CA seul ; le volume touche CA et coûts variables.', 'EBITDA N+1 : ' + fr(e1) + '.'], 'Pont prix-volume', .2); },
    r => { const s = r.int(30, 80) * 10, g1 = r.int(15, 35), g2 = -r.int(5, 20), g3 = r.int(8, 25);
      const end = s * (1 + g1/100) * (1 + g2/100) * (1 + g3/100);
      return dq(table(['Année', 'N', 'N+1', 'N+2', 'N+3'], [['Croissance du CA', '–', '+' + g1 + ' %', g2 + ' %', '+' + g3 + ' %'], ['CA (M€)', s, '', '', '']]), 'TCAM du chiffre d’affaires entre N et N+3 ?', ((end / s) ** (1/3) - 1) * 100, '%', ['Multiple total : ' + [g1, g2, g3].map(x => fr(1 + x/100)).join(' × ') + ' = ' + (end/s).toFixed(3).replace('.', ',') + '.', 'TCAM = multiple^(1/3) − 1.'], 'TCAM composé', .25); }
  ];

  /* ---------- Séries de figures expertes ---------- */
  const SP = 'Traite les attributs un par un. Les pièges ne diffèrent de la bonne réponse que sur un seul détail : vérifie-les tous.';
  const pt = (a, R) => [50 + R * Math.sin(a * Math.PI / 4), 50 - R * Math.cos(a * Math.PI / 4)];
  const needle = (a, R, w) => { const [x, y] = pt(a, R); return '<line x1="50" y1="50" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="currentColor" stroke-width="' + w + '" stroke-linecap="round"/>'; };
  const clockFig = s => { const [x, y] = pt(s.c, 42); return svg('<circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" stroke-width="2" opacity=".35"/>' + needle(s.a, 18, 8) + needle(s.b, 34, 3) + '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6" ' + (s.f ? 'fill="currentColor"' : 'fill="none"') + ' stroke="currentColor" stroke-width="2.5"/>'); };
  const multi = s => { const RING = V.RING; let o = '<g stroke="currentColor" stroke-opacity=".28" fill="none" stroke-width="1.5">' + range(9).map(i => '<rect x="' + (8 + i%3*28) + '" y="' + (8 + (i/3|0)*28) + '" width="28" height="28"/>').join('') + '</g>';
    [['p', 0], ['q', 1], ['t', 2]].forEach(([k, kind]) => { const [c, w] = RING[mod(s[k], 8)], x = 22 + c*28, y = 22 + w*28;
      o += kind === 0 ? '<circle cx="' + x + '" cy="' + y + '" r="5" fill="currentColor"/>' : kind === 1 ? '<rect x="' + (x-10) + '" y="' + (y-10) + '" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6"/>' : '<circle cx="' + x + '" cy="' + y + '" r="12.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="4 3"/>'; });
    return svg(o); };
  const combo = s => svg(shape(s.n, 'vide', 50, 43, 41) + '<g transform="translate(23.5 16.5) scale(.53)">' + arrow(s.r * 45, FILLS[mod(s.f, 3)]) + '</g>' + range(s.d).map(i => '<circle cx="' + (50 - (s.d - 1) * 6 + i * 12) + '" cy="93" r="4.5" fill="currentColor"/>').join(''));
  const sq = (r, st, render, alts, rule, steps, shown = 5) => Object.assign({ prompt: 'Quelle figure vient ensuite ?', html: series(range(shown).map(i => render(st(i)))), rule, steps, spot: SP }, near(r, st(shown), alts(st(shown)), render));
  const ser3 = [
    r => { const a = r.int(0,7), b = r.int(0,7), c = r.int(0,7), d = r.pick([1,3,-1,-3]), e = r.pick([2,-2,3,-3]); const st = i => ({ a: mod(a + i*d, 8), b: mod(b + i*(i+1)/2, 8), c: mod(c + i*e, 8), f: i % 3 === 0 ? 1 : 0 });
      return sq(r, st, clockFig, s => ({ a: [mod(s.a+1,8), mod(s.a-1,8), mod(s.a+4,8)], b: [mod(s.b+1,8), mod(s.b-1,8), mod(s.b+4,8)], c: [mod(s.c+1,8), mod(s.c-1,8)], f: [1 - s.f] }), 'Cadran à quatre règles', ['Aiguille épaisse : ' + sg(d*45) + '° par case.', 'Aiguille fine : +45°, +90°, +135°… (accélération).', 'Pastille : ' + sg(e*45) + '° par case.', 'La pastille est noire une case sur trois.'], 6); },
    r => { const a = r.int(0,7), b = r.int(0,7), c = r.int(0,7), d = r.pick([1,3,-3]), e = r.pick([-1,-2,2]); const st = i => ({ p: mod(a + i*d, 8), q: mod(b + i*e, 8), t: mod(c + i*(i+1)/2, 8) });
      return sq(r, st, multi, s => ({ p: [mod(s.p+1,8), mod(s.p-1,8), mod(s.p+4,8)], q: [mod(s.q+1,8), mod(s.q-1,8)], t: [mod(s.t+1,8), mod(s.t-1,8), mod(s.t+4,8)] }), 'Trois mobiles', ['Point : ' + sg(d) + ' case(s) sur le pourtour.', 'Carré : ' + sg(e) + ' case(s).', 'Cercle pointillé : +1, +2, +3, +4… (accélération).'], 5); },
    r => { const n = r.int(0,2), a = r.int(0,7), d = r.pick([3,-3,5]), o = r.int(0,2); const N = [3,4,5,6]; const st = i => ({ n: N[mod(n + i, 4)], r: mod(a + i*d, 8), f: mod(o - i, 3), d: 1 + mod(i * 3, 4) });
      return sq(r, st, combo, s => ({ n: N.filter(x => x !== s.n), r: [mod(s.r+1,8), mod(s.r-2,8), mod(s.r+4,8)], f: [mod(s.f+1,3), mod(s.f+2,3)], d: [1,2,3,4].filter(x => x !== s.d) }), 'Quatre cycles superposés', ['Contour : cycle de 4 formes (3, 4, 5, 6 côtés).', 'Flèche : ' + sg(d*45) + '° par case.', 'Remplissage : cycle de 3, en sens inverse.', 'Points : +3 modulo 4 à chaque case.'], 6); },
    r => { const a = r.int(0,7), b = r.int(0,7), n = r.int(0,1); const st = i => i % 2 ? { n: [6,5,4,3][(i-1)/2], r: mod(b - ((i-1)/2) * 3, 8), f: mod((i-1)/2, 3), d: 1 + (i-1)/2 } : { n: [3,4,5,6][i/2], r: mod(a + (i/2) * (i/2+1)/2, 8), f: mod(n + i/2 + 1, 3), d: 4 - i/2 };
      return sq(r, st, combo, s => ({ n: [3,4,5,6].filter(x => x !== s.n), r: [mod(s.r+1,8), mod(s.r-1,8), mod(s.r+4,8)], f: [mod(s.f+1,3), mod(s.f+2,3)], d: [1,2,3,4].filter(x => x !== s.d) }), 'Deux séries entrelacées', ['Cases impaires : un côté de plus, rotation +45°, +90°, +135°, un point de moins.', 'Cases paires : un côté de moins, rotation −135°, un point de plus.', 'Chaque série a son propre cycle de remplissage.'], 6); }
  ];

  /* ---------- Matrices expertes ---------- */
  const RPOS = gen(8, i => pt(i, 40));
  const layered = s => svg('<g transform="translate(14 14) scale(.72)">' + lines(new Set(s.l)) + '</g>' + s.p.map(i => '<circle cx="' + RPOS[i][0].toFixed(1) + '" cy="' + RPOS[i][1].toFixed(1) + '" r="4.8" fill="currentColor"/>').join(''));
  const SO = { xor: (a, b) => [...a, ...b].filter(x => !(a.includes(x) && b.includes(x))), union: (a, b) => [...new Set([...a, ...b])], inter: (a, b) => a.filter(x => b.includes(x)), minus: (a, b) => a.filter(x => !b.includes(x)) };
  const NAMES = { xor: 'OU exclusif (les éléments communs disparaissent)', union: 'réunion (tout est conservé)', inter: 'intersection (seul le commun reste)', minus: 'soustraction (1re case moins 2e)' };
  const toggle = (a, v) => a.includes(v) ? a.filter(x => x !== v) : [...a, v];
  const norml = a => a.slice().sort((x, y) => x - y);
  const matrix = (cells) => '<div class="matrix">' + cells.slice(0, 8).map(c => '<div class="cell">' + c + '</div>').join('') + '<div class="cell q">?</div></div>';
  const MSP = 'Sépare les calques (traits, points, formes) et teste pour chacun : réunion, intersection, OU exclusif, soustraction.';
  function layerQ(opL, opP, rule) {
    return r => {
      const draw3 = (op) => { for (;;) { const a = r.shuffle(range(8)).slice(0, r.int(3,5)), b = r.shuffle(range(8)).slice(0, r.int(3,4)), c = SO[op](a, b); if (c.length >= 1 && c.length <= 6 && a.some(x => b.includes(x)) && b.some(x => !a.includes(x))) return [norml(a), norml(b), norml(c)]; } };
      const rows = range(3).map(() => { const l = draw3(opL), p = draw3(opP); return range(3).map(j => ({ l: l[j], p: p[j] })); });
      const ans = rows[2][2];
      const alts = { l: r.shuffle(range(8)).map(v => norml(toggle(ans.l, v))).filter(x => x.length), p: r.shuffle(range(8)).map(v => norml(toggle(ans.p, v))).filter(x => x.length) };
      return Object.assign({ prompt: 'Quelle figure complète la matrice ?', html: matrix(rows.flat().map(layered)), rule, spot: MSP, steps: ['Traits : ' + NAMES[opL] + '.', 'Points périphériques : ' + NAMES[opP] + '.', 'Les deux calques sont indépendants et se lisent ligne par ligne.'] }, near(r, ans, alts, layered));
    };
  }
  const mat3 = [
    layerQ('xor', 'union', 'Deux calques : exclusif et réunion'),
    layerQ('minus', 'xor', 'Deux calques : soustraction et exclusif'),
    r => { const o = r.int(0,2), p = r.int(0,2), q = r.int(0,2), a = range(3).map(() => r.int(0,7)), inc = r.shuffle([1,2,3]); const N = r.shuffle([3,4,5,6]).slice(0,3);
      const lat = (i, j, s, k) => mod(s + j + k * i, 3);
      const st = (i, j) => ({ n: N[lat(i,j,o,1)], f: lat(i,j,p,2), r: mod(a[i] + j * inc[i], 8), d: 1 + lat(i,j,q,1) });
      const ans = st(2,2);
      return Object.assign({ prompt: 'Quelle figure complète la matrice ?', html: matrix(range(9).map(k => combo(st(k/3|0, k%3)))), rule: 'Quatre attributs croisés', spot: MSP, steps: ['Contour : chaque forme apparaît une fois par ligne et colonne.', 'Remplissage : même principe, indépendamment.', 'Points : 1, 2, 3 répartis une fois par ligne.', 'Flèche : rotation constante dans une ligne, mais différente d’une ligne à l’autre (' + inc.map(x => x*45 + '°').join(', ') + ').'] },
        near(r, ans, { n: N.filter(x => x !== ans.n), f: [mod(ans.f+1,3), mod(ans.f+2,3)], r: [mod(ans.r+1,8), mod(ans.r-1,8), mod(ans.r+4,8)], d: [1,2,3].filter(x => x !== ans.d) }, combo)); },
    layerQ('inter', 'minus', 'Deux calques : intersection et soustraction')
  ];

  /* ---------- Pièces marquées : rotation, intrus, analogies ---------- */
  const mturn = (m, k) => { let c = m.c, d = m.d; for (let i = 0; i < mod(k,4); i++) { c = c.map(([a, b]) => [-b, a]); d = [-d[1], d[0]]; } return mshift(c, d); };
  const mflip = m => mshift(m.c.map(([a, b]) => [-a, b]), [-m.d[0], m.d[1]]);
  function mshift(c, d) { const x = Math.min(...c.map(p => p[0])), y = Math.min(...c.map(p => p[1])); return { c: norm(c), d: [d[0] - x, d[1] - y] }; }
  const mdraw = m => { const w = Math.max(...m.c.map(p => p[0])) + 1, h = Math.max(...m.c.map(p => p[1])) + 1, u = Math.min(19, 92 / Math.max(w, h)), ox = (100 - w*u)/2, oy = (100 - h*u)/2;
    return svg(m.c.map(([x, y]) => '<rect x="' + (ox+x*u).toFixed(1) + '" y="' + (oy+y*u).toFixed(1) + '" width="' + u.toFixed(1) + '" height="' + u.toFixed(1) + '" fill="currentColor" fill-opacity=".82" stroke="var(--card)" stroke-width="1.8"/>').join('') + '<circle cx="' + (ox+(m.d[0]+.5)*u).toFixed(1) + '" cy="' + (oy+(m.d[1]+.5)*u).toFixed(1) + '" r="' + (u*.28).toFixed(1) + '" fill="#ffd43b"/>'); };
  const marked = (r, n) => { const c = chiral(r, n), d = r.pick(c); return { c, d }; };
  const dotMoved = (r, m) => { const near = m.c.filter(p => Math.abs(p[0]-m.d[0]) + Math.abs(p[1]-m.d[1]) === 1); return { c: m.c, d: r.pick(near) }; };
  const RSP = 'Repère la position de la pastille par rapport à la plus longue branche, dans le sens horaire. Un seul carré d’écart suffit à invalider.';
  const spa3 = [r => { const m = marked(r, 9), good = mturn(m, r.int(1,3)); const k = r.shuffle([0,1,2,3]);
    const bads = [mturn(dotMoved(r, m), k[0]), mturn(mflip(m), k[1]), mturn(dotMoved(r, m), k[2]), mturn(mflip(dotMoved(r, m)), k[3]), mturn(dotMoved(r, m), k[3])];
    return Object.assign({ prompt: 'Quelle proposition est la même pièce tournée, pastille comprise ?', html: '<div class="figrow solo"><div class="cell">' + mdraw(m) + '</div></div>', rule: 'Rotation d’une pièce marquée', spot: RSP, steps: ['La bonne réponse s’obtient par rotation seule : contour et pastille tournent ensemble.', 'Les pièges ont la pastille décalée d’un carré, ou sont des images miroir.'] }, qcm(r, mdraw(good), r.shuffle(bads).map(mdraw))); }];
  const hands = (a, off) => svg('<circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" stroke-width="2" opacity=".35"/>' + needle(a, 18, 8) + needle(a + off[0], 34, 3) + (() => { const [x, y] = pt(a + off[1], 42); return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6.5" fill="currentColor"/>'; })());
  const int3 = [
    r => { const m = marked(r, 8), k = r.shuffle([0,1,2,3]); const bad = mturn(dotMoved(r, m), k[3]);
      return Object.assign({ prompt: 'Quelle figure est l’intrus ?', html: '', rule: 'Pastille déplacée', spot: RSP, steps: ['Trois figures sont la même pièce marquée, tournée.', 'Dans l’intrus, la pastille est décalée d’un carré.'] }, qcm(r, mdraw(bad), k.slice(0,3).map(i => mdraw(mturn(m, i))))); },
    r => { const o = [r.pick([1,2,3]), r.pick([5,6,7])], rots = r.shuffle(range(8)).slice(0,4); const which = r.int(0,1); const wrong = o.slice(); wrong[which] = mod(o[which] + r.pick([1,-1]), 8);
      return Object.assign({ prompt: 'Quelle figure est l’intrus ? (les cadrans peuvent être tournés)', html: '', rule: 'Angles relatifs', spot: 'Prends l’aiguille épaisse comme midi et mesure les deux autres éléments en pas de 45°.', steps: ['Depuis l’aiguille épaisse, sens horaire : aiguille fine à ' + o[0]*45 + '° et pastille à ' + o[1]*45 + '° dans trois figures.', 'L’intrus a ' + (which ? 'la pastille' : 'l’aiguille fine') + ' à ' + wrong[which]*45 + '°.'] }, qcm(r, hands(rots[3], wrong), rots.slice(0,3).map(a => hands(a, o)))); },
    r => { const m = marked(r, 9), k = r.shuffle([0,1,2,3]);
      return Object.assign({ prompt: 'Quelle figure est l’intrus ?', html: '', rule: 'Miroir d’une grande pièce marquée', spot: RSP, steps: ['Trois figures sont des rotations de la même pièce.', 'L’intrus est son image miroir.'] }, qcm(r, mdraw(mturn(mflip(m), k[3])), k.slice(0,3).map(i => mdraw(mturn(m, i))))); }
  ];
  const anaWrap = (a, b, c) => '<div class="figrow analogy"><div class="cell">' + a + '</div><i>est à</i><div class="cell">' + b + '</div><i>comme</i><div class="cell">' + c + '</div><i>est à</i><div class="cell q">?</div></div>';
  const ASP = 'Écris la transformation attribut par attribut avant de regarder les propositions.';
  const ana3 = [
    r => { const dn = r.pick([1,-1]), dr = r.pick([3,-3,1]), df = r.int(1,2), dd = r.pick([1,2]);
      const mk = () => ({ n: r.pick([4,5]), r: r.int(0,7), f: r.int(0,2), d: r.int(1,2) });
      const T = s => ({ n: s.n + dn, r: mod(s.r + dr, 8), f: mod(s.f + df, 3), d: s.d + dd });
      const a = mk(), c = mk(); c.n = 9 - a.n; c.r = mod(a.r + r.int(2,6), 8); const ans = T(c);
      return Object.assign({ prompt: 'A est à B ce que C est à…', html: anaWrap(combo(a), combo(T(a)), combo(c)), rule: 'Quatre transformations simultanées', spot: ASP, steps: ['Contour : ' + sg(dn) + ' côté.', 'Flèche : rotation de ' + sg(dr*45) + '°.', 'Remplissage : avance de ' + df + ' dans le cycle vide → grisé → noir.', 'Points : +' + dd + '.'] }, near(r, ans, { n: [ans.n+1, ans.n-1].filter(x => x >= 3), r: [mod(ans.r+2,8), mod(ans.r-2,8), mod(ans.r+4,8)], f: [mod(ans.f+1,3), mod(ans.f+2,3)], d: [ans.d+1, ans.d-1].filter(x => x >= 1 && x <= 5) }, combo)); },
    r => { const k = r.int(1,3), d = r.pick([1,2,-1]);
      const T = s => ({ p: mod(s.p + 2*k, 8), q: mod(s.q + 2*k + d, 8), t: mod(s.t + 2*k - d, 8) });
      const a = { p: r.int(0,7), q: r.int(0,7), t: r.int(0,7) }, c = { p: mod(a.p + 3, 8), q: r.int(0,7), t: r.int(0,7) }, ans = T(c);
      return Object.assign({ prompt: 'A est à B ce que C est à…', html: anaWrap(multi(a), multi(T(a)), multi(c)), rule: 'Rotation globale + glissements', spot: ASP, steps: ['Toute la grille tourne de ' + k*90 + '° dans le sens horaire.', 'Ensuite le carré glisse de ' + sg(d) + ' case et le cercle pointillé de ' + sg(-d) + '.'] }, near(r, ans, { p: [mod(ans.p+2,8), mod(ans.p-2,8)], q: [mod(ans.q - d,8), mod(ans.q+d,8), mod(ans.q+4,8)], t: [mod(ans.t + d,8), mod(ans.t-d,8), mod(ans.t+4,8)] }, multi)); },
    r => { const k = r.int(1,3), a = marked(r, 7), c = marked(r, 8); const T = m => mturn(mflip(m), k); const ans = T(c);
      return Object.assign({ prompt: 'A est à B ce que C est à…', html: anaWrap(mdraw(a), mdraw(T(a)), mdraw(c)), rule: 'Miroir + rotation sur pièce marquée', spot: ASP, steps: ['La pièce est retournée en miroir (gauche / droite).', 'Puis tournée de ' + k*90 + '° dans le sens horaire ; la pastille suit.'] }, qcm(r, mdraw(ans), r.shuffle([mdraw(dotMoved(r, ans)), mdraw(mturn(c, k)), mdraw(mturn(ans, 2)), mdraw(dotMoved(r, ans)), mdraw(mturn(ans, 1))]))); }
  ];

  /* ---------- Logique déductive experte : placements sous contraintes ---------- */
  const PEOPLE = ['Alice','Bruno','Chloé','David','Emma','Farid','Gina','Hugo','Inès','Jules'];
  const perms = n => n === 1 ? [[0]] : perms(n-1).flatMap(p => range(n).map(i => [...p.slice(0,i), n-1, ...p.slice(i)]));
  const P6 = {}; 
  function placement(n) {
    return r => {
      const who = r.shuffle(PEOPLE).slice(0, n), all = P6[n] || (P6[n] = perms(n));
      const sol = r.shuffle(range(n)); /* sol[personne] = place */
      const cands = [];
      for (const a of range(n)) for (const b of range(n)) if (a !== b) {
        const A = who[a], B = who[b], g = Math.abs(sol[a] - sol[b]) - 1;
        if (sol[a] < sol[b]) cands.push({ t: A + ' est quelque part à gauche de ' + B + '.', f: s => s[a] < s[b] });
        if (a < b) {
          if (g === 0) cands.push({ t: A + ' et ' + B + ' sont voisins.', f: s => Math.abs(s[a]-s[b]) === 1 });
          else cands.push({ t: 'Il y a exactement ' + g + ' personne(s) entre ' + A + ' et ' + B + '.', f: s => Math.abs(s[a]-s[b]) === g+1 });
        }
      }
      for (const a of range(n)) { if (sol[a] > 0 && sol[a] < n-1) cands.push({ t: who[a] + ' n’est à aucune extrémité.', f: s => s[a] > 0 && s[a] < n-1 }); }
      let used = [], left = all;
      for (const c of r.shuffle(cands)) { const x = left.filter(c.f); if (x.length < left.length) { used.push(c); left = x; } if (left.length === 1) break; }
      for (let i = used.length - 1; i >= 0; i--) { const t = used.filter((_, j) => j !== i); if (all.filter(s => t.every(c => c.f(s))).length === 1) used = t; }
      const order = range(n).map(p => who[sol.indexOf(p)]), k = r.int(1, n-2);
      return Object.assign({ prompt: 'Qui occupe la place n°' + (k+1) + ' en partant de la gauche ?', html: '<p class="passage">' + n + ' personnes sont alignées sur un banc : ' + who.slice().sort().join(', ') + '.</p><ul class="facts">' + used.map(c => '<li>' + c.t + '</li>').join('') + '</ul>', rule: 'Placement sous contraintes (' + n + ')', spot: 'Dessine ' + n + ' cases. Commence par les distances les plus grandes : elles laissent le moins de positions possibles. Puis teste les symétries.', steps: ['Les contraintes n’admettent qu’un seul arrangement : ' + order.join(' | ') + '.', 'Point d’entrée : « ' + used.slice().sort((a, b) => all.filter(a.f).length - all.filter(b.f).length)[0].t + ' » est la contrainte la plus restrictive.', 'Place n°' + (k+1) + ' : ' + order[k] + '.'] }, qcm(r, order[k], r.shuffle(order.filter(x => x !== order[k]))));
    };
  }

  /* ---------- Assemblage des niveaux ---------- */
  const procedural = { num: num3, lettres: let3, alnum: aln3, dominos: dom3, carres: car3, codes: cod3, data: data3, series: ser3, matrices: mat3, spatial: spa3, intrus: int3, analogies: ana3, latin: [V.latinQ(6, 15)], switch: [V.switchQ(4)] };
  for (const [id, hard] of Object.entries(procedural)) {
    const c = L.cat(id), old = c.rules;
    c.rules = { 1: old[2], 2: old[3], 3: hard };
    c.target = [c.target[1], c.target[2], Math.round(c.target[2] * 1.3 / 5) * 5];
  }
  /* Les initiales de jours et de mois sont trop connues : retirées du niveau 1. */
  L.cat('lettres').rules[1] = L.cat('lettres').rules[1].slice(0, 4);
  L.cat('latin').rules[1] = [V.latinQ(4, 5)];
  L.cat('latin').rules[2] = [V.latinQ(5, 9)];

  const shift = c => { c.items = c.items.filter(i => i.level > 1).map(i => Object.assign({}, i, { level: i.level - 1 })); c.target = [c.target[1], c.target[2], Math.round(c.target[2] * 1.3 / 5) * 5]; };
  const E = (text, answer, why, rule, display, tol) => ({ level: 3, text, answer, why, rule, display, tol });
  const eni = L.cat('enigmes'); shift(eni);
  eni.items.push(
    E('Un fonds investit 100 et récupère 300 au bout de 5 ans. Quel TRI approximatif, en % (entier le plus proche) ?', 25, '3^(1/5) ≈ 1,2457.', 'TRI mental', null, .6),
    E('A remplit un bassin en 4 h, B en 6 h, et une fuite le vide en 12 h. Tout ouvert, combien d’heures pour le remplir ?', 3, '1/4 + 1/6 − 1/12 = 1/3.', 'Débits'),
    E('Un prix baisse de 20 %, puis encore de 25 %. De combien de % doit-il remonter pour revenir au départ (1 décimale) ?', 66.7, '0,8 × 0,75 = 0,6 ; 1 / 0,6 = 1,667.', 'Asymétrie des variations', '66,7', .05),
    E('Deux trains distants de 300 km roulent l’un vers l’autre à 70 et 80 km/h. Une mouche à 120 km/h fait des allers-retours entre eux jusqu’au choc. Distance parcourue en km ?', 240, 'Ils se rencontrent en 2 h ; la mouche vole 2 h.', 'Raccourci temporel'),
    E('Une famille a deux enfants, dont au moins un garçon. Probabilité que les deux soient des garçons (fraction) ?', 1/3, 'Cas possibles : GG, GF, FG.', 'Probabilité conditionnelle', '1/3'),
    E('Une urne contient 5 boules rouges et 3 bleues. On en tire 2 sans remise. Probabilité qu’elles soient de la même couleur (fraction) ?', 13/28, '(5×4 + 3×2) / (8×7) = 26/56.', 'Tirage sans remise', '13/28'),
    E('Combien de diagonales possède un polygone convexe à 20 côtés ?', 170, '20 × 17 / 2.', 'Combinaisons'),
    E('Quel est le plus petit angle entre les aiguilles à 7 h 40, en degrés ?', 10, 'Minutes à 240°, heures à 230°.', 'Horloge'),
    E('Un nombre à deux chiffres vaut 4 fois la somme de ses chiffres, et le chiffre des unités dépasse celui des dizaines de 4. Quel est ce nombre ?', 48, '10d + u = 4(d + u) donne u = 2d ; u = d + 4 donne d = 4.', 'Mise en équation'),
    E('En moyenne, combien de lancers d’une pièce équilibrée faut-il pour obtenir deux faces consécutives ?', 6, 'E = 2 + 4 par états successifs.', 'Espérance'),
    E('Une société croît de 10 % par an. En combien d’années entières dépasse-t-elle le triple de son CA initial ?', 12, '1,1^11 ≈ 2,85 ; 1,1^12 ≈ 3,14.', 'Composition'),
    E('Dans un groupe de 100, 70 parlent anglais, 60 espagnol, 50 allemand. Quel est le nombre minimal de personnes parlant les trois ?', 0, 'La somme 180 permet 80 personnes à deux langues et 20 à une seule.', 'Bornes d’ensembles'));
  const eniMake = eni.make;
  eni.make = (it, r) => { const q = eniMake(it, r); if (it.level === 3 && (it.display !== undefined || it.tol !== undefined)) { if (it.display) q.display = it.display; if (it.tol) q.tol = it.tol; } return q; };

  const verbal = L.cat('verbal'); shift(verbal);
  const W = (text, claim, a, why) => ({ level: 3, text, claim, a, why });
  const U1 = 'Une société n’est éligible au fonds que si elle réalise au moins 30 millions d’euros de chiffre d’affaires et dégage un EBITDA positif. Certaines sociétés éligibles sont écartées pour des raisons sectorielles. L’an dernier, aucune société de la santé n’a été écartée pour ce motif.';
  const U2 = 'Entre 2023 et 2025, la part de marché d’un fabricant est passée de 18 % à 15 %. Sur la période, ses ventes en volume ont augmenté. Le prix moyen pratiqué par l’ensemble du secteur a, lui, baissé.';
  const U3 = 'La direction affirme que la réorganisation sera abandonnée à moins que deux conditions soient réunies : l’accord du conseil et un financement confirmé. Le conseil a donné son accord en juin. La réorganisation a finalement été abandonnée en septembre.';
  verbal.items.push(
    W(U1,'Une société de 45 millions de chiffre d’affaires avec un EBITDA positif est forcément éligible.',2,'Les deux critères sont nécessaires ; rien ne dit qu’ils suffisent.'),
    W(U1,'Une société à EBITDA négatif ne peut pas être éligible.',0,'« Que si… et » : chaque critère est nécessaire.'),
    W(U1,'L’an dernier, toutes les sociétés de santé éligibles ont été retenues.',2,'Elles n’ont pas été écartées pour motif sectoriel ; d’autres motifs restent possibles.'),
    W(U2,'Le marché total en volume a progressé plus vite que les ventes en volume du fabricant.',2,'La part de marché n’est pas précisée en volume ou en valeur.'),
    W(U2,'Le chiffre d’affaires du fabricant a baissé sur la période.',2,'Le prix du fabricant et la taille du marché ne sont pas donnés.'),
    W(U2,'Les ventes en volume du fabricant ont reculé entre 2023 et 2025.',1,'Le texte indique une hausse.'),
    W(U3,'Le financement n’a pas été confirmé.',2,'Réunir les conditions évite l’abandon obligatoire, sans interdire d’abandonner pour une autre raison.'),
    W(U3,'Sans financement confirmé, la direction annonce que la réorganisation sera abandonnée.',0,'« À moins que » les deux conditions soient réunies.'),
    W(U3,'Le conseil a refusé la réorganisation.',1,'Il a donné son accord en juin.'));

  const ded = L.cat('deduction');
  const syl = ded.items.filter(i => i.syl);
  ded.items = [
    ...syl.filter(i => i.level === 2).map(i => ({ level: 1, syl: i.syl })), ...gen(18, () => ({ level: 1 })),
    ...syl.filter(i => i.level === 3).map(i => ({ level: 2, syl: i.syl })), ...gen(22, () => ({ level: 2 })),
    ...gen(30, () => ({ level: 3 }))
  ];
  const dedMake = ded.make;
  ded.make = (it, r) => it.syl ? dedMake(it, r) : placement(it.level + 4)(r);
  ded.target = [60, 90, 130];

  L.cat('codes').group = 'Déduction';

  /* Les cinq grandes familles, dans l'ordre d'affichage. */
  L.families = [
    { id: 'suites', name: 'Suites', group: 'Suites', blurb: 'Nombres, lettres, alphanumériques, dominos.', glyph: '2 · 6 · 12 · ?' },
    { id: 'chiffres', name: 'Chiffres', group: 'Chiffres', blurb: 'Carrés logiques, données, énigmes.', glyph: '% × ÷' },
    { id: 'formes', name: 'Formes', group: 'Formes', blurb: 'Séries, matrices, rotation, intrus, analogies.', glyph: '▲ ◼ ● ?' },
    { id: 'deduction', name: 'Déduction', group: 'Déduction', blurb: 'Grilles, opérateurs, codes, logique.', glyph: 'A ⇒ B' },
    { id: 'verbal', name: 'Verbal', group: 'Verbal', blurb: 'Vrai, faux ou impossible à dire.', glyph: 'V / F / ?' }
  ];
  L.family = c => L.families.find(f => f.group === c.group);
})(typeof window !== 'undefined' ? window : globalThis);
