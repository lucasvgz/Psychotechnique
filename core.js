/* Outils communs : hasard reproductible, alphabet, rendu SVG, registre des catégories. */
(function (g) {
  const L = g.LAB = g.LAB || {};
  L.hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  L.rng = seed => {
    let a = L.hash(String(seed));
    const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
    r.pick = arr => arr[Math.floor(r() * arr.length)];
    r.shuffle = arr => { const x = arr.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
    return r;
  };
  L.mod = (n, m) => ((n % m) + m) % m;
  L.chr = n => String.fromCharCode(65 + L.mod(n - 1, 26));       // 1 -> A
  L.pos = c => c.charCodeAt(0) - 64;                             // A -> 1
  L.sg = n => (n >= 0 ? '+' + n : '−' + Math.abs(n));
  L.fr = n => Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100).replace('.', ',');

  L.tiles = items => '<div class="tiles">' + items.map(v => v === null ? '<span class="tile q">?</span>' : '<span class="tile">' + v + '</span>').join('') + '</div>';

  L.categories = [];
  L.register = c => L.categories.push(c);
  L.cat = id => L.categories.find(c => c.id === id);
  L.PER_LEVEL = 30;
  L.bankSize = (c, lv) => c.items ? c.items.filter(i => i.level === lv).length : L.PER_LEVEL;

  /* Une question est entièrement définie par (catégorie, niveau, numéro). */
  const cache = {};
  const signature = q => q.prompt + q.html + (q.choices ? q.choices.slice().sort().join() : q.answer);
  /* La banque d'un niveau est construite dans l'ordre, en relançant le tirage en cas de doublon. */
  function bank(c, level) {
    const k = c.id + ':' + level;
    if (cache[k]) return cache[k];
    const seen = new Set();
    return cache[k] = Array.from({ length: L.bankSize(c, level) }, (_, i) => {
      const n = i + 1, id = k + ':' + n;
      let q;
      for (let t = 0; t < 40; t++) {
        const r = L.rng('v2|' + id + '|' + t);
        if (c.items) q = c.make(c.items.filter(x => x.level === level)[i], r);
        else q = c.rules[level][i % c.rules[level].length](r, level);
        if (!seen.has(signature(q))) break;
      }
      seen.add(signature(q));
      return Object.assign({ id, cat: c.id, level, n, target: c.target[level - 1] }, q);
    });
  }
  L.build = (catId, level, n) => bank(L.cat(catId), level)[n - 1];

  /* QCM : la bonne réponse + des distracteurs, dédoublonnés puis mélangés. */
  L.qcm = (r, good, bads) => {
    const seen = new Set([good]), others = [];
    for (const b of bads) { if (b != null && !seen.has(b)) { seen.add(b); others.push(b); } if (others.length === 3) break; }
    const choices = r.shuffle([good, ...others]);
    return { kind: 'qcm', choices, correct: choices.indexOf(good) };
  };

  const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[\s%€]/g, '').replace('−', '-');
  L.toNumber = s => {
    s = norm(s).replace(',', '.').replace(/^\+/, '');
    if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(s)) { const [a, b] = s.split('/').map(Number); return a / b; }
    return /^-?(\d+(\.\d*)?|\.\d+)$/.test(s) ? Number(s) : NaN;
  };
  L.check = (q, given) => {
    if (given == null) return false;
    if (q.kind === 'qcm') return given === q.correct;
    if (q.kind === 'domino') return norm(given[0]) === String(q.answer[0]) && norm(given[1]) === String(q.answer[1]);
    if (typeof q.answer === 'number') { const v = L.toNumber(given); return Math.abs(v - q.answer) <= (q.tol || 1e-9); }
    return norm(given).replace(/[-,;.]/g, '') === norm(q.answer).replace(/[-,;.]/g, '');
  };
})(typeof window !== 'undefined' ? window : globalThis);
