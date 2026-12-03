/* Catégories à réponse libre : suites, lettres, dominos, grilles, codes, données. */
(function (g) {
  const L = g.LAB, { chr, pos, sg, mod, tiles, fr } = L;

  /* ---------- Suites numériques ---------- */
  function numQ(r, level, seq, rule, steps, spot, noGap) {
    let k = seq.length - 1;
    if (!noGap && level > 1 && r() < 0.3) k = r.int(Math.max(3, seq.length - 4), seq.length - 2);
    const shown = seq.map((v, i) => i === k ? null : v);
    return { kind: 'input', prompt: k === seq.length - 1 ? 'Quel nombre complète la suite ?' : 'Quel nombre manque dans la suite ?',
      html: tiles(shown), answer: seq[k], rule, steps: [...steps, 'Suite complète : ' + seq.join(', ') + '. Le terme cherché est ' + seq[k] + '.'], spot, inputmode: 'text' };
  }
  const gen = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const rec = (init, n, f) => { const s = init.slice(); while (s.length < n) s.push(f(s, s.length)); return s; };
  const diffs = s => s.slice(1).map((v, i) => sg(v - s[i])).join('  ');

  const num = {
    1: [
      (r, l) => { const a = r.int(2, 40), d = r.pick([3,4,6,7,8,9,11,12,13,-3,-4,-6,-7]); const s = gen(6, i => a + 100 * (d < 0) + i * d);
        return numQ(r, l, s, 'Suite arithmétique', ['Écarts entre termes : ' + diffs(s) + '.', 'L’écart est constant (' + sg(d) + ').'], 'Calcule toujours les écarts en premier. S’ils sont identiques, c’est terminé.'); },
      (r, l) => { const q = r.pick([2,3]), a = r.int(2, q === 2 ? 9 : 5); const s = gen(6, i => a * q ** i);
        return numQ(r, l, s, 'Suite géométrique', ['Chaque terme vaut le précédent × ' + q + '.'], 'Les nombres explosent et les écarts grossissent proportionnellement : teste le quotient entre deux termes.'); },
      (r, l) => { const a = r.int(1, 20), d = r.int(1, 5), k = r.int(1, 3); const s = rec([a], 6, (s, i) => s[i-1] + d + (i-1) * k);
        return numQ(r, l, s, 'Écarts croissants', ['Écarts : ' + diffs(s) + '.', 'Les écarts augmentent eux-mêmes de ' + k + ' à chaque pas.'], 'Si les écarts ne sont pas constants, calcule les écarts des écarts.'); },
      (r, l) => { const a = r.int(10, 40), u = r.int(5, 12), d = r.int(1, 4); const s = rec([a], 7, (s, i) => s[i-1] + (i % 2 ? u : -d));
        return numQ(r, l, s, 'Opérations alternées', ['On alterne +' + u + ' puis −' + d + '.'], 'La suite monte et descend en dents de scie : cherche deux opérations qui alternent.'); }
    ],
    2: [
      (r, l) => { const m = r.pick([2,3]), b = r.pick([-3,-2,-1,1,2,3,4]), a = r.int(3, 7); const s = rec([a], 6, (s, i) => s[i-1] * m + b);
        return numQ(r, l, s, 'Multiplier puis ajouter', ['Chaque terme = précédent × ' + m + ' ' + sg(b) + '.', 'Écarts : ' + diffs(s) + ' (ils sont multipliés par ' + m + ').'], 'Croissance rapide mais quotient jamais exact : teste ×2 ou ×3 puis regarde le reste.'); },
      (r, l) => { const a = r.int(2, 15), b = r.int(40, 70), d = r.int(2, 7), e = r.int(2, 7); const s = gen(8, i => i % 2 ? b - (i >> 1) * e : a + (i >> 1) * d);
        return numQ(r, l, s, 'Deux suites entrelacées', ['Rangs impairs : ' + s.filter((_, i) => !(i % 2)).join(', ') + ' (' + sg(d) + ').', 'Rangs pairs : ' + s.filter((_, i) => i % 2).join(', ') + ' (' + sg(-e) + ').'], 'Suite longue (7 termes ou plus) qui zigzague sans logique apparente : lis un terme sur deux.'); },
      (r, l) => { const k = r.pick([-3,-2,-1,1,2,3,5]), st = r.int(2, 6); const s = gen(6, i => (st + i) ** 2 + k);
        return numQ(r, l, s, 'Carrés décalés', ['Chaque terme est un carré ' + sg(k) + ' : ' + gen(6, i => (st+i) + '²' + sg(k)).join(', ') + '.', 'Écarts : ' + diffs(s) + ' (ils augmentent de 2).'], 'Des écarts impairs consécutifs (+7, +9, +11…) signalent des carrés. Connais-les jusqu’à 25².'); },
      (r, l) => { const a = r.int(1, 7), b = r.int(2, 9); const s = rec([a, b], 7, (s, i) => s[i-1] + s[i-2]);
        return numQ(r, l, s, 'Somme des deux précédents', ['Chaque terme = somme des deux précédents (' + s[0] + ' + ' + s[1] + ' = ' + s[2] + ').'], 'Les écarts reproduisent la suite elle-même, décalée : logique de Fibonacci.'); },
      (r, l) => { const a = r.int(2, 20), d = r.int(1, 4), q = 2; const s = rec([a], 7, (s, i) => s[i-1] + d * q ** (i-1));
        return numQ(r, l, s, 'Écarts géométriques', ['Écarts : ' + diffs(s) + '.', 'Les écarts doublent à chaque pas.'], 'Calcule les écarts : s’ils sont multipliés par une constante, prolonge cette progression.'); },
      (r, l) => { const m = r.pick([2,3]), p = r.int(2, 8), a = r.int(2, 6); const s = rec([a], 7, (s, i) => i % 2 ? s[i-1] * m : s[i-1] - p + (m === 2 ? p * 2 : 0));
        const add = m === 2 ? p : -p;
        return numQ(r, l, s, 'Alternance × puis ±', ['On alterne ×' + m + ' puis ' + sg(add) + '.'], 'Un saut multiplicatif suivi d’un petit pas : compare les termes deux à deux.'); },
      (r, l) => { const n0 = r.int(1, 4), d = r.int(1, 3), m0 = r.int(3, 8), e = r.int(2, 4); const nu = gen(5, i => n0 + i * d), de = gen(5, i => m0 + i * e);
        const s = nu.map((v, i) => v + '/' + de[i]);
        return { kind: 'input', prompt: 'Quelle fraction complète la suite ? (format a/b)', html: tiles([...s.slice(0, 4), null]), answer: s[4], rule: 'Suite de fractions', inputmode: 'text',
          steps: ['Numérateurs : ' + nu.join(', ') + ' (+' + d + ').', 'Dénominateurs : ' + de.join(', ') + ' (+' + e + ').', 'Réponse : ' + s[4] + ' (écriture non simplifiée).'], spot: 'Traite numérateur et dénominateur comme deux suites indépendantes. Ne simplifie pas avant d’avoir trouvé la règle.' }; }
    ],
    3: [
      (r, l) => { const s = rec([r.int(1,4), r.int(1,5), r.int(2,6)], 8, (s, i) => s[i-1] + s[i-2] + s[i-3]);
        return numQ(r, l, s, 'Somme des trois précédents', ['Chaque terme = somme des trois précédents.'], 'Quand la somme de deux termes est un peu trop petite, ajoute le troisième.'); },
      (r, l) => { const k = r.pick([-2,-1,1,2,3]), st = r.int(1, 3); const s = gen(6, i => (st+i) ** 3 + k);
        return numQ(r, l, s, 'Cubes décalés', ['Termes : ' + gen(6, i => (st+i) + '³' + sg(k)).join(', ') + '.'], 'Mémorise 1, 8, 27, 64, 125, 216, 343, 512, 729 : un décalage de 1 ou 2 autour de ces valeurs saute aux yeux.'); },
      (r, l) => { const P = [2,3,5,7,11,13,17,19,23,29,31,37], k = r.int(0, 4), a = r.int(3, 30); const s = rec([a], 7, (s, i) => s[i-1] + P[k+i-1]);
        return numQ(r, l, s, 'Écarts premiers', ['Écarts : ' + diffs(s) + '.', 'Ce sont les nombres premiers consécutifs.'], 'Des écarts qui montent de façon irrégulière (2, 4, 2, 4 entre eux) : pense aux nombres premiers.'); },
      (r, l) => { const a = r.int(2, 5), k = r.pick([-1,1,2]); const s = rec([a], 6, (s, i) => s[i-1] * (i + 1) + k);
        return numQ(r, l, s, 'Multiplicateur croissant', ['×2 ' + sg(k) + ', puis ×3 ' + sg(k) + ', puis ×4 ' + sg(k) + ', etc.'], 'Le quotient entre termes augmente d’environ 1 à chaque pas.'); },
      (r, l) => { const a = r.int(1, 9), b = r.int(2, 9), d = r.int(3, 9); const s = gen(10, i => i % 2 ? b * 2 ** (i >> 1) : a + d * (i >> 1) + (i >> 1) * ((i >> 1) - 1));
        return numQ(r, l, s, 'Entrelacement mixte', ['Rangs impairs : ' + s.filter((_, i) => !(i%2)).join(', ') + ' (écarts croissant de 2).', 'Rangs pairs : ' + s.filter((_, i) => i%2).join(', ') + ' (×2).'], 'Si une suite longue paraît chaotique, sépare-la en deux : chaque moitié peut avoir une règle différente.'); },
      (r, l) => { const a = r.int(2, 20), st = r.int(1, 3); const s = rec([a], 6, (s, i) => s[i-1] + (st + i - 1) ** 2);
        return numQ(r, l, s, 'Écarts carrés', ['Écarts : ' + diffs(s) + '.', 'Ce sont les carrés de ' + st + ', ' + (st+1) + ', ' + (st+2) + '…'], 'Reconnais 1, 4, 9, 16, 25, 36 dans la ligne des écarts.'); },
      (r, l) => { const s = rec([r.int(11, 60)], 6, (s, i) => s[i-1] + String(s[i-1]).split('').reduce((x, y) => x + +y, 0));
        return numQ(r, l, s, 'Ajout de la somme des chiffres', ['Chaque terme = précédent + somme de ses chiffres.', 'Exemple : ' + s[0] + ' → ' + s[0] + ' + (' + String(s[0]).split('').join('+') + ') = ' + s[1] + '.'], 'Écarts petits, irréguliers et sans tendance : regarde les chiffres des termes eux-mêmes.'); },
      (r, l) => { const a = r.pick([[1,2],[2,2],[1,3],[2,3]]), k = r.pick([0,1]); const s = rec(a, 6, (s, i) => s[i-1] * s[i-2] + k);
        return numQ(r, l, s, 'Produit des deux précédents', ['Chaque terme = produit des deux précédents' + (k ? ' ' + sg(k) : '') + '.'], 'Explosion très brutale : teste le produit des deux termes précédents.', true); }
    ]
  };
  L.register({ id: 'num', group: 'Suites', name: 'Suites numériques', blurb: 'Trouver le terme manquant, sans propositions.', target: [30, 45, 60], rules: num,
    reflex: '1) Écarts. 2) Écarts des écarts. 3) Quotients. 4) Un terme sur deux. 5) Somme ou produit des précédents. 6) Carrés, cubes, premiers, chiffres.' });

  /* ---------- Suites de lettres ---------- */
  const AL = 'Écris l’alphabet numéroté (A=1, E=5, J=10, O=15, T=20, Y=25) et raisonne sur les rangs.';
  function letQ(r, items, rule, steps, spot) {
    return { kind: 'input', prompt: 'Qu’est-ce qui complète la suite ?', html: tiles([...items.slice(0, -1), null]), answer: items[items.length-1], rule, steps, spot, inputmode: 'text' };
  }
  const ranks = a => 'Rangs : ' + a.map(pos).join(', ') + '.';
  const initials = (list, label, src) => r => { const len = r.int(5, list.length - 1); const part = list.slice(0, len + 1);
    return letQ(r, part.map(w => w[0]), 'Initiales d’une liste connue', ['Ce sont les initiales ' + label + ' : ' + part.join(', ') + '.', 'Réponse : ' + part[len][0] + '.'], src || 'Si les rangs ne donnent rien, pense à des initiales : jours, mois, nombres, planètes, couleurs, notes.'); };
  const letters = {
    1: [
      r => { const st = r.int(1, 26), d = r.pick([2,3,4,5]); const s = gen(6, i => chr(st + i * d));
        return letQ(r, s, 'Pas constant', [ranks(s), 'On avance de ' + d + ' lettres à chaque fois (après Z on repart à A).'], AL); },
      r => { const st = r.int(1, 26), d = r.pick([1,2,3,4]); const s = gen(6, i => chr(st - i * d));
        return letQ(r, s, 'Pas à rebours', [ranks(s), 'On recule de ' + d + ' à chaque fois.'], AL); },
      r => { const a = r.int(1, 8), d = r.int(1, 3), o = r.int(1, 5); const s = gen(5, i => chr(a + i*d) + chr(a + o + i*d));
        return letQ(r, s, 'Paires parallèles', ['Première lettre : +' + d + '. Deuxième lettre : +' + d + '.'], 'Traite chaque position du groupe comme une suite indépendante.'); }
    ],
    2: [
      r => { const st = r.int(1, 12); const s = rec([st], 7, (s, i) => s[i-1] + i).map(chr);
        return letQ(r, s, 'Pas croissant', [ranks(s), 'Le saut augmente de 1 : +1, +2, +3, +4…'], AL); },
      r => { const st = r.int(5, 15), u = r.int(3, 6), d = r.int(1, 2); const s = rec([st], 7, (s, i) => s[i-1] + (i % 2 ? u : -d)).map(chr);
        return letQ(r, s, 'Sauts alternés', [ranks(s), 'On alterne +' + u + ' et −' + d + '.'], AL); },
      r => { const a = r.int(1, 10), b = r.int(15, 26), d = r.int(1, 3), e = r.int(1, 3); const s = gen(8, i => chr(i % 2 ? b - (i>>1)*e : a + (i>>1)*d));
        return letQ(r, s, 'Deux alphabets entrelacés', ['Rangs impairs : ' + s.filter((_, i) => !(i%2)).join(' ') + ' (+' + d + ').', 'Rangs pairs : ' + s.filter((_, i) => i%2).join(' ') + ' (−' + e + ').'], 'Longue suite qui saute d’un bout à l’autre de l’alphabet : lis un terme sur deux.'); },
      r => { const a = r.int(1, 6), d = r.int(1, 3); const s = gen(5, i => chr(a + i*d) + chr(27 - a - i*d));
        return letQ(r, s, 'Paires miroir', ['La première lettre avance de ' + d + ', la seconde recule de ' + d + '.', 'Les deux lettres sont symétriques : leurs rangs totalisent 27.'], 'A↔Z, B↔Y, C↔X… Si la somme des rangs vaut 27, c’est un miroir.'); },
      initials(['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'], 'des jours de la semaine'),
      initials(['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'], 'des mois')
    ],
    3: [
      r => { const a = r.int(1, 26), b = r.int(1, 26), c = r.int(1, 26), d = r.pick([1,2,3]), e = r.pick([-1,-2,-3]), f = r.pick([4,5]); const s = gen(5, i => chr(a+i*d) + chr(b+i*e) + chr(c+i*f));
        return letQ(r, s, 'Triplets indépendants', ['1re lettre : ' + sg(d) + '. 2e : ' + sg(e) + '. 3e : +' + f + '.'], 'Découpe en colonnes. Résous la plus facile d’abord, puis les autres.'); },
      r => { const k = r.int(0, 3); const s = gen(6, i => chr((i+1) ** 2 + k));
        return letQ(r, s, 'Rangs carrés', [ranks(s), 'Ce sont les carrés 1, 4, 9, 16, 25, 36' + (k ? ' +' + k : '') + ' (modulo 26).'], AL); },
      r => { const a = r.int(1, 4), b = r.int(1, 5); const s = rec([a, b], 7, (s, i) => s[i-1] + s[i-2]).map(chr);
        return letQ(r, s, 'Fibonacci en lettres', [ranks(s), 'Chaque rang = somme des deux précédents, modulo 26.'], AL); },
      r => { const P = [2,3,5,7,11,13,17,19,23,29,31,37,41], k = r.int(0, 3), o = r.int(0, 2); const s = gen(7, i => chr(P[k+i] + o));
        return letQ(r, s, 'Rangs premiers', [ranks(s), 'Nombres premiers consécutifs' + (o ? ' décalés de ' + o : '') + ' (modulo 26).'], AL); },
      r => { const st = r.int(1, 20), q = r.pick([2,3]); const s = rec([st], 6, (s, i) => s[i-1] + q * i).map(chr);
        return letQ(r, s, 'Sauts multiples', [ranks(s), 'Les sauts valent +' + q + ', +' + 2*q + ', +' + 3*q + '… (modulo 26).'], AL); },
      initials(['Un','Deux','Trois','Quatre','Cinq','Six','Sept','Huit','Neuf','Dix'], 'des nombres en toutes lettres'),
      initials(['Mercure','Vénus','Terre','Mars','Jupiter','Saturne','Uranus','Neptune'], 'des planètes dans l’ordre'),
      initials(['Rouge','Orange','Jaune','Vert','Bleu','Indigo','Violet'], 'des couleurs de l’arc-en-ciel')
    ]
  };
  L.register({ id: 'lettres', group: 'Suites', name: 'Suites de lettres', blurb: 'Alphabet, rangs, entrelacements, initiales.', target: [30, 45, 60], rules: letters,
    reflex: 'Convertis en rangs, puis applique la méthode des suites numériques. Sinon : un terme sur deux, colonnes, initiales.' });

  /* ---------- Suites alphanumériques ---------- */
  const mixQ = (r, s, rule, steps, spot) => letQ(r, s, rule, steps, spot || 'Sépare les lettres et les chiffres : deux suites, parfois liées par le rang de la lettre.');
  const alnum = {
    1: [
      r => { const a = r.int(1, 8), d = r.int(1, 3), n = r.int(1, 9), e = r.int(2, 5); const s = gen(5, i => chr(a+i*d) + (n+i*e));
        return mixQ(r, s, 'Lettre et nombre indépendants', ['Lettre : +' + d + '. Nombre : +' + e + '.']); },
      r => { const a = r.int(14, 26), d = r.int(1, 3), n = r.int(2, 4); const s = gen(5, i => (n * 2 ** i) + chr(a - i*d));
        return mixQ(r, s, 'Doublement et recul', ['Nombre : ×2. Lettre : −' + d + '.']); }
    ],
    2: [
      r => { const a = r.int(1, 10), d = r.int(2, 4), m = r.pick([2,3]), k = r.pick([-1,0,1]); const s = gen(5, i => chr(a+i*d) + ((a+i*d)*m + k));
        return mixQ(r, s, 'Nombre lié au rang', ['Lettre : +' + d + '.', 'Nombre = rang de la lettre × ' + m + (k ? ' ' + sg(k) : '') + '.']); },
      r => { const a = r.int(1, 8), st = r.int(1, 4); const s = gen(5, i => chr(a + i*(i+1)/2) + ((st+i) ** 2));
        return mixQ(r, s, 'Saut croissant et carrés', ['Lettre : sauts +1, +2, +3, +4.', 'Nombre : carrés consécutifs à partir de ' + st + '².']); },
      r => { const a = r.int(1, 10), n = r.int(30, 60), d = r.int(3, 7); const s = gen(5, i => chr(a+2*i) + (n - d*i) + chr(26 - a - i));
        return mixQ(r, s, 'Sandwich lettre-nombre-lettre', ['1re lettre : +2. Nombre : −' + d + '. Dernière lettre : −1.']); }
    ],
    3: [
      r => { const a = r.int(1, 6), d = r.int(1, 3); const s = gen(5, i => chr(a+i*d) + chr(a+i*d+2) + (2*(a+i*d)+2));
        return mixQ(r, s, 'Nombre = somme des rangs', ['Les deux lettres avancent de ' + d + '.', 'Le nombre est la somme de leurs rangs.']); },
      r => { const a = r.int(1, 5), s0 = r.int(2, 5), u = r.int(3, 6); const s = gen(6, i => i % 2 ? (s0 * 3 ** (i>>1)) + chr(26 - a - (i>>1)*2) : chr(a + (i>>1)*3) + (50 - (i>>1)*u));
        return mixQ(r, s, 'Alternance de formats', ['Blocs « lettre-nombre » : lettre +3, nombre −' + u + '.', 'Blocs « nombre-lettre » : nombre ×3, lettre −2.'], 'Le format change un terme sur deux : ce sont deux suites distinctes.'); },
      r => { const a = r.int(1, 7), d = r.int(2, 3); const s = gen(5, i => chr(a+i*d) + ((a+i*d) ** 2 - i));
        return mixQ(r, s, 'Rang au carré corrigé', ['Lettre : +' + d + '.', 'Nombre = rang² − position (0, 1, 2, 3, 4).']); }
    ]
  };
  L.register({ id: 'alnum', group: 'Suites', name: 'Suites alphanumériques', blurb: 'Lettres et chiffres combinés.', target: [35, 50, 70], rules: alnum,
    reflex: 'Isole chaque composante, résous-la seule, puis cherche un lien rang ↔ nombre.' });

  /* ---------- Dominos ---------- */
  const PIPS = { 0: [], 1: [[1,1]], 2: [[0,0],[2,2]], 3: [[0,0],[1,1],[2,2]], 4: [[0,0],[2,0],[0,2],[2,2]], 5: [[0,0],[2,0],[1,1],[0,2],[2,2]], 6: [[0,0],[2,0],[0,1],[2,1],[0,2],[2,2]] };
  L.domino = (d) => { const half = (v, y) => v === '?' ? '<text x="25" y="' + (y+34) + '" text-anchor="middle" class="dq">?</text>' : PIPS[v].map(([c, rr]) => '<circle cx="' + (12 + c*13) + '" cy="' + (y + 12 + rr*13) + '" r="4.6" fill="currentColor"/>').join('');
    return '<svg class="domino' + (d[0] === '?' ? ' q' : '') + '" viewBox="0 0 50 100" role="img" aria-label="domino ' + d[0] + ' / ' + d[1] + '"><rect x="1.5" y="1.5" width="47" height="97" rx="8" fill="none" stroke="currentColor" stroke-width="2.2"/><line x1="8" x2="42" y1="50" y2="50" stroke="currentColor" stroke-width="2"/>' + half(d[0], 0) + half(d[1], 50) + '</svg>'; };
  const M7 = 'Les dominos comptent en boucle : après 6 vient 0, avant 0 vient 6.';
  function domQ(list, rule, steps, spot) {
    return { kind: 'domino', prompt: 'Quel domino complète la série ?', html: '<div class="dominos">' + list.slice(0, -1).map(L.domino).join('') + L.domino(['?','?']) + '</div>', answer: list[list.length-1], rule,
      steps: [...steps, M7, 'Réponse : ' + list[list.length-1].join(' en haut, ') + ' en bas.'], spot };
  }
  const m7 = v => mod(v, 7), nz = r => r.pick([1,2,3,-1,-2]);
  const dom = {
    1: [
      r => { const a = r.int(0,6), b = r.int(0,6), d = nz(r), e = nz(r); return domQ(gen(6, i => [m7(a+i*d), m7(b+i*e)]), 'Haut et bas indépendants', ['Haut : ' + sg(d) + ' à chaque domino.', 'Bas : ' + sg(e) + '.'], 'Lis la ligne du haut seule, puis la ligne du bas.'); },
      r => { const a = r.int(0,6), o = r.int(1,6), d = nz(r); return domQ(gen(6, i => [m7(a+i*d), m7(a+i*d+o)]), 'Écart fixe haut-bas', ['Haut : ' + sg(d) + '. Le bas vaut toujours haut +' + o + ' (modulo 7).'], 'Vérifie le lien vertical à l’intérieur de chaque domino.'); }
    ],
    2: [
      r => { const a = r.int(0,6), b = r.int(0,6); return domQ(gen(6, i => [m7(a + i*(i+1)/2), m7(b - i)]), 'Pas croissant', ['Haut : +1, +2, +3, +4, +5.', 'Bas : −1.'], 'Si l’écart change, note la suite des écarts sous les dominos.'); },
      r => { const a = r.int(0,6), b = r.int(0,6), c = r.int(0,6), d = r.int(0,6), e = nz(r), f = nz(r); return domQ(gen(8, i => i % 2 ? [m7(c+(i>>1)*f), m7(d-(i>>1)*e)] : [m7(a+(i>>1)*e), m7(b+(i>>1)*f)]), 'Séries entrelacées', ['Dominos 1, 3, 5, 7 : haut ' + sg(e) + ', bas ' + sg(f) + '.', 'Dominos 2, 4, 6, 8 : haut ' + sg(f) + ', bas ' + sg(-e) + '.'], 'Sept dominos ou plus : compare un domino sur deux.'); },
      r => { const a = r.int(0,6), b = r.int(0,6), d = nz(r); let t = a, u = b; const s = []; for (let i = 0; i < 6; i++) { s.push([t, u]); [t, u] = [m7(u + d), t]; }
        return domQ(s, 'Passage en diagonale', ['Le haut d’un domino devient le bas du suivant.', 'Le nouveau haut = ancien bas ' + sg(d) + '.'], 'Retrouve les valeurs d’un domino dans le suivant, mais à l’autre étage.'); }
    ],
    3: [
      r => { const a = r.int(0,6), u = r.pick([2,3]), d = r.pick([1,-1]); const f = rec([a], 12, (s, i) => s[i-1] + (i % 2 ? u : d)); return domQ(gen(6, i => [m7(f[2*i]), m7(f[2*i+1])]), 'Serpent haut → bas', ['Lis haut, bas, haut, bas… comme une seule suite.', 'On alterne ' + sg(u) + ' et ' + sg(d) + '.'], 'Quand aucune ligne ne marche seule, lis la série en serpent.'); },
      r => { const a = r.int(0,6), b = r.int(0,6); const t = rec([a, r.int(1,6)], 7, (s, i) => m7(s[i-1] + s[i-2])); return domQ(gen(7, i => [t[i], m7(b - 2*i)]), 'Haut en somme modulo 7', ['Haut : somme des deux hauts précédents (modulo 7).', 'Bas : −2.'], 'Teste l’addition des deux dominos précédents.'); },
      r => { const a = r.int(0,6), d = nz(r), s0 = r.int(0,6); return domQ(gen(6, i => [m7(a+i*d), m7(s0 + i - (a+i*d))]), 'Total progressif', ['Haut : ' + sg(d) + '.', 'Haut + bas (modulo 7) augmente de 1 à chaque domino : départ ' + s0 + '.'], 'Calcule le total de chaque domino : il suit parfois sa propre suite.'); }
    ]
  };
  L.register({ id: 'dominos', group: 'Suites', name: 'Dominos', blurb: 'Deux valeurs à trouver, en boucle de 0 à 6.', target: [30, 50, 65], rules: dom,
    reflex: 'Haut seul → bas seul → lien vertical → diagonale → un sur deux → serpent. Toujours modulo 7.' });

  /* ---------- Carrés logiques ---------- */
  function gridQ(r, rows, rule, steps, spot) {
    const ri = r.int(0, 2), ci = r.int(0, 2), ans = rows[ri][ci];
    if (rule.endsWith('(colonne 3)')) return gridAt(rows, 2, 2, rule, steps, spot);
    return gridAt(rows, ri, ci, rule, steps, spot);
  }
  function gridAt(rows, ri, ci, rule, steps, spot) {
    return { kind: 'input', prompt: 'Quel nombre manque dans le carré ?', html: '<div class="ngrid">' + rows.map((row, i) => row.map((v, j) => i === ri && j === ci ? '<span class="tile q">?</span>' : '<span class="tile">' + v + '</span>').join('')).join('') + '</div>',
      answer: rows[ri][ci], rule, steps: [...steps, 'Ligne concernée : ' + rows[ri].join('  ') + '. Réponse : ' + rows[ri][ci] + '.'], spot, inputmode: 'text' };
  }
  const three = f => [0,1,2].map(f);
  const GS = 'Cherche la relation sur une ligne complète, vérifie-la sur la deuxième, applique-la à la ligne trouée. Sinon, passe en colonnes.';
  const grids = {
    1: [
      r => gridQ(r, three(() => { const a = r.int(3,30), b = r.int(3,30); return [a, b, a+b]; }), 'Addition en ligne', ['3e case = 1re + 2e.'], GS),
      r => gridQ(r, three(() => { const a = r.int(2,12), b = r.int(2,9); return [a, b, a*b]; }), 'Multiplication en ligne', ['3e case = 1re × 2e.'], GS),
      r => { const d = r.int(3,9); return gridQ(r, three(() => { const a = r.int(2,40); return [a, a+d, a+2*d]; }), 'Pas constant en ligne', ['Chaque ligne avance de ' + d + '.'], GS); }
    ],
    2: [
      r => { const k = r.int(2,9); return gridQ(r, three(() => { const a = r.int(3,12), b = r.int(2,9); return [a, b, a*b-k]; }), 'Produit corrigé (colonne 3)', ['3e case = 1re × 2e − ' + k + '.'], GS); },
      r => { const T = r.int(30,60); return gridQ(r, three(() => { const a = r.int(5,T/2|0), b = r.int(5,T/2-3|0); return [a, b, T-a-b]; }), 'Somme de ligne constante', ['Chaque ligne totalise ' + T + '.'], 'Additionne les lignes complètes : un total identique est la règle la plus fréquente.'); },
      r => { const q = r.pick([2,3]); return gridQ(r, three(() => { const a = r.int(2,11); return [a, a*q, a*q*q]; }), 'Progression géométrique', ['Chaque case = précédente × ' + q + '.'], GS); },
      r => { const k = r.int(2,4); return gridQ(r, three(() => { const a = r.int(2,15), b = r.int(2,15); return [a, b, (a+b)*k]; }), 'Somme multipliée (colonne 3)', ['3e case = (1re + 2e) × ' + k + '.'], GS); }
    ],
    3: [
      r => gridQ(r, three(() => { const a = r.int(4,12), b = r.int(2,15); return [a, b, a*a-b]; }), 'Carré moins (colonne 3)', ['3e case = (1re)² − 2e.'], 'Si la 3e case est bien plus grande que la 1re, teste son carré.'),
      r => gridQ(r, three(() => { const b = r.int(2,9), a = b + r.int(2,10); return [a, b, a*a-b*b]; }), 'Différence de carrés (colonne 3)', ['3e case = (1re)² − (2e)², soit (a−b)(a+b).'], GS),
      r => gridQ(r, three(() => { const a = r.int(3,14), b = r.int(3,14); return [a, b, a*b+a+b]; }), 'Produit plus somme (colonne 3)', ['3e case = 1re × 2e + 1re + 2e.'], 'Compare la 3e case au produit : regarde ce que vaut le reste.'),
      r => { const a = r.int(2,9), b = r.int(2,9), k = r.int(2,6); const rows = [[a, b, a+b+k]]; const c = r.int(5,15), d = r.int(5,15); rows.push([c, d, c+d+k]); rows.push([a+c, b+d, a+c+b+d+k]);
        return gridAt(rows, 2, 2, 'Lignes liées et constante', ['Ligne 3 : les deux premières cases sont les sommes des colonnes.', '3e case = 1re + 2e + ' + k + ' sur chaque ligne.'], GS); }
    ]
  };
  L.register({ id: 'carres', group: 'Chiffres', name: 'Carrés logiques', blurb: 'Grilles 3×3 de nombres à compléter.', target: [30, 50, 75], rules: grids, reflex: 'Sommes de lignes, puis opération entre cases 1 et 2, puis colonnes.' });

  /* ---------- Codage ---------- */
  const WORDS = ['CHAT','LUNE','PORTE','VENTE','BILAN','MARGE','DETTE','FONDS','ACTIF','RENTE','PLAN','CLIENT','MARQUE','PRIME','TAUX','COURS','FUSION','ACHAT','VALEUR','GAIN','LIVRE','TABLE','NUAGE','ROUTE','PIANO','SUCRE','TIGRE','BRAVO','CARTE','MONDE'];
  const enc = (w, f) => w.split('').map((c, i) => chr(f(pos(c), i, w.length))).join('');
  function codeQ(r, f, rule, steps, spot, pre) {
    const [w1, w2, w3] = r.shuffle(WORDS), x = pre || (w => w);
    const code = w => enc(x(w), f);
    return { kind: 'input', prompt: 'Même code : comment s’écrit « ' + w3 + ' » ?', html: '<div class="codes"><div><b>' + w1 + '</b><span>devient</span><b>' + code(w1) + '</b></div><div><b>' + w2 + '</b><span>devient</span><b>' + code(w2) + '</b></div><div><b>' + w3 + '</b><span>devient</span><b class="qm">?</b></div></div>',
      answer: code(w3), rule, steps: [...steps, w3 + ' donne ' + code(w3) + '.'], spot: spot || 'Compare lettre à lettre, position par position, et note le décalage sous chaque lettre.', inputmode: 'text' };
  }
  const codes = {
    1: [
      r => { const d = r.pick([1,2,3,-1,-2]); return codeQ(r, p => p + d, 'Décalage fixe', ['Chaque lettre est décalée de ' + sg(d) + ' rang(s).']); },
      r => { const d = r.pick([4,5,-3,-4]); return codeQ(r, p => p + d, 'Grand décalage', ['Chaque lettre est décalée de ' + sg(d) + ' rangs.']); }
    ],
    2: [
      r => codeQ(r, p => 27 - p, 'Alphabet miroir', ['Chaque lettre est remplacée par sa symétrique (A↔Z, B↔Y) : rang codé = 27 − rang.']),
      r => { const d = r.int(1,3); return codeQ(r, (p, i) => p + (i % 2 ? -d : d), 'Décalage alterné', ['Positions impaires : +' + d + '. Positions paires : −' + d + '.']); },
      r => codeQ(r, (p, i) => p + i + 1, 'Décalage par position', ['La 1re lettre avance de 1, la 2e de 2, la 3e de 3, etc.'])
    ],
    3: [
      r => { const d = r.pick([1,2,-1]); return codeQ(r, p => p + d, 'Inversion + décalage', ['Le mot est d’abord lu à l’envers.', 'Puis chaque lettre est décalée de ' + sg(d) + '.'], 'Les décalages semblent aléatoires ? Compare la 1re lettre du code à la dernière du mot.', w => w.split('').reverse().join('')); },
      r => codeQ(r, (p, i) => 27 - p + i, 'Miroir progressif', ['Lettre miroir (27 − rang), puis +0, +1, +2… selon la position.']),
      r => { const [w1, w2, w3] = r.shuffle(WORDS), k = r.pick([1,2]); const f = w => w.split('').reduce((s, c) => s + pos(c), 0) * k + w.length;
        return { kind: 'input', prompt: 'Quel est le code de « ' + w3 + ' » ?', html: '<div class="codes"><div><b>' + w1 + '</b><span>vaut</span><b>' + f(w1) + '</b></div><div><b>' + w2 + '</b><span>vaut</span><b>' + f(w2) + '</b></div><div><b>' + w3 + '</b><span>vaut</span><b class="qm">?</b></div></div>', answer: f(w3), rule: 'Mot chiffré', inputmode: 'numeric',
          steps: ['Somme des rangs des lettres' + (k > 1 ? ', multipliée par ' + k : '') + ', plus le nombre de lettres.', w3 + ' : ' + w3.split('').map(pos).join(' + ') + ' = ' + w3.split('').reduce((s, c) => s + pos(c), 0) + ', soit ' + f(w3) + '.'], spot: 'Un mot qui devient un nombre : calcule la somme des rangs et mesure l’écart.' }; }
    ]
  };
  L.register({ id: 'codes', group: 'Suites', name: 'Codes et chiffrement', blurb: 'Déduire la clé, puis l’appliquer.', target: [40, 60, 90], rules: codes, reflex: 'Écris les décalages lettre par lettre. Constants, alternés, croissants, miroir ou mot inversé.' });

  /* ---------- Données chiffrées ---------- */
  const CO = ['Alvéa','Borel','Cintra','Dorsal','Evian Tech','Fauve'];
  function table(head, rows) { return '<div class="scroll"><table class="data"><thead><tr>' + head.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>'; }
  function pnl(r) {
    const names = r.shuffle(['Alvéa','Borel','Cintra','Dorsal','Ferrand','Mistral']).slice(0, 4);
    const d = names.map(n => { const s1 = r.int(20, 90) * 10, s2 = Math.round(s1 * (1 + r.int(-12, 35) / 100)), m1 = r.int(8, 28), m2 = Math.max(5, m1 + r.int(-5, 7)); return { n, s1, s2, e1: Math.round(s1 * m1 / 100), e2: Math.round(s2 * m2 / 100), fte: r.int(8, 60) * 10 }; });
    return { d, html: table(['Société (M€)', 'CA 2024', 'CA 2025', 'EBITDA 2024', 'EBITDA 2025', 'Effectif 2025'], d.map(x => [x.n, x.s1, x.s2, x.e1, x.e2, x.fte])) };
  }
  const dq = (html, prompt, v, unit, steps, rule, spot, dec = 1) => ({ kind: 'input', html, prompt: prompt + ' (en ' + unit + (dec ? ', 1 décimale' : '') + ')', answer: Math.round(v * 10 ** dec) / 10 ** dec, tol: dec ? 0.15 : 0.5, unit, steps: [...steps, 'Résultat : ' + fr(Math.round(v * 10 ** dec) / 10 ** dec) + ' ' + unit + '.'], rule, spot, inputmode: 'text' });
  const data = {
    1: [
      r => { const t = pnl(r), x = r.pick(t.d), v = (x.s2 / x.s1 - 1) * 100; return dq(t.html, 'Croissance du CA de ' + x.n + ' entre 2024 et 2025 ?', v, '%', ['(' + x.s2 + ' / ' + x.s1 + ') − 1.'], 'Taux de variation', 'Variation = arrivée / départ − 1. Le dénominateur est toujours l’année de départ.'); },
      r => { const t = pnl(r), x = r.pick(t.d), v = x.e2 / x.s2 * 100; return dq(t.html, 'Marge d’EBITDA de ' + x.n + ' en 2025 ?', v, '%', [x.e2 + ' / ' + x.s2 + '.'], 'Marge', 'Marge = résultat / chiffre d’affaires de la même année.'); },
      r => { const t = pnl(r), x = r.pick(t.d), T = t.d.reduce((s, y) => s + y.s2, 0); return dq(t.html, 'Part de ' + x.n + ' dans le CA total 2025 des quatre sociétés ?', x.s2 / T * 100, '%', ['CA total 2025 : ' + T + ' M€.', x.s2 + ' / ' + T + '.'], 'Part de marché', 'Calcule le total une fois, puis la division.'); }
    ],
    2: [
      r => { const t = pnl(r), x = r.pick(t.d), a = x.e1 / x.s1 * 100, b = x.e2 / x.s2 * 100; return dq(t.html, 'Évolution de la marge d’EBITDA de ' + x.n + ' entre 2024 et 2025 ? Mets le signe', b - a, 'points', ['Marge 2024 : ' + fr(a) + ' %. Marge 2025 : ' + fr(b) + ' %.', 'Différence en points, pas en pourcentage.'], 'Points de marge', 'Points = différence de deux taux. Pourcentage = rapport. Ne confonds pas.'); },
      r => { const t = pnl(r), x = r.pick(t.d); return dq(t.html, 'CA 2025 par salarié de ' + x.n + ' ?', x.s2 * 1000 / x.fte, 'k€', [x.s2 + ' M€ / ' + x.fte + ' salariés = ' + x.s2 + ' 000 k€ / ' + x.fte + '.'], 'Ratio par tête', 'Convertis les unités avant de diviser.', 0); },
      r => { const t = pnl(r), a = t.d.reduce((s, y) => s + y.e2, 0), b = t.d.reduce((s, y) => s + y.s2, 0); return dq(t.html, 'Marge d’EBITDA agrégée des quatre sociétés en 2025 ?', a / b * 100, '%', ['EBITDA total ' + a + ', CA total ' + b + '.', 'On divise les totaux ; on ne fait pas la moyenne des marges.'], 'Marge pondérée', 'Une moyenne de taux doit être pondérée par la base.'); }
    ],
    3: [
      r => { const a = r.int(20, 90) * 10, g1 = r.int(4, 30), c = Math.round(a * (1 + g1/100) ** 2); const v = (Math.sqrt(c / a) - 1) * 100;
        return dq(table(['Année', '2023', '2025'], [['CA (M€)', a, c]]), 'Taux de croissance annuel moyen (TCAM) 2023-2025 ?', v, '%', ['TCAM = (' + c + ' / ' + a + ')^(1/2) − 1.'], 'TCAM', 'Deux ans d’écart : racine carrée du multiple, puis −1. Ne divise pas la croissance totale par 2.'); },
      r => { const base = r.int(20, 80) * 10, g1 = r.pick([20,25,40,60]), now = base * (1 + g1/100);
        return dq(table(['Indicateur', 'Valeur'], [['CA 2025', now + ' M€'], ['Croissance vs 2024', '+' + g1 + ' %']]), 'Quel était le CA 2024 ?', base, 'M€', [now + ' / ' + (1 + g1/100) + '.'], 'Base avant hausse', 'On divise par (1 + taux). Retirer le même pourcentage donne un résultat faux.', 0); },
      r => { const ebitda = r.int(20, 90), mult = r.int(14, 24) / 2, debt = r.int(10, 120), cash = r.int(5, 40);
        return dq(table(['Indicateur', 'Valeur'], [['EBITDA', ebitda + ' M€'], ['Multiple VE / EBITDA', fr(mult) + 'x'], ['Dette brute', debt + ' M€'], ['Trésorerie', cash + ' M€']]), 'Valeur des capitaux propres ?', ebitda * mult - debt + cash, 'M€', ['VE = ' + ebitda + ' × ' + fr(mult) + ' = ' + fr(ebitda*mult) + '.', 'Equity = VE − dette + trésorerie.'], 'Pont VE → Equity', 'VE moins dette nette. La trésorerie s’ajoute.'); },
      r => { const p = r.int(40, 90), v = r.int(10, 30), F = r.int(12, 60) * 100;
        return dq(table(['Indicateur', 'Valeur'], [['Prix unitaire', p + ' €'], ['Coût variable unitaire', v + ' €'], ['Coûts fixes', F + ' k€']]), 'Point mort en milliers d’unités ?', F / (p - v), 'milliers d’unités', ['Marge unitaire : ' + (p - v) + ' €.', F + ' k€ / ' + (p - v) + ' €.'], 'Point mort', 'Point mort = coûts fixes / marge sur coût variable unitaire.'); }
    ]
  };
  L.register({ id: 'data', group: 'Chiffres', name: 'Raisonnement numérique', blurb: 'Tableaux, marges, croissance. Calculatrice admise.', target: [60, 75, 90], rules: data, reflex: 'Lis la question avant le tableau. Repère unité, année, base. Estime l’ordre de grandeur avant de calculer.' });
})(typeof window !== 'undefined' ? window : globalThis);
