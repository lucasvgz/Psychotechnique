/* node tests/verify.js : construit toute la banque et contrôle la cohérence. */
const path = require('path');
['core','gen-sequences','gen-visual','bank-text','levels'].forEach(f => require(path.join(__dirname, '..', 'js', f + '.js')));
const L = globalThis.LAB;
let total = 0, errors = [];
for (const c of L.categories) {
  const seen = new Set(); let n0 = 0;
  for (const lv of [1,2,3]) for (let n = 1; n <= L.bankSize(c, lv); n++) {
    const id = c.id + ':' + lv + ':' + n;
    try {
      const q = L.build(c.id, lv, n); total++; n0++;
      const text = JSON.stringify([q.prompt, q.html, q.choices, q.steps]);
      if (/undefined|NaN|\[object|Infinity/.test(text)) errors.push(id + ' texte invalide');
      if (q.kind === 'qcm') {
        const want = c.id === 'verbal' ? 3 : 4;
        if (q.choices.length !== want) errors.push(id + ' ' + q.choices.length + ' choix (' + q.rule + ')');
        if (new Set(q.choices).size !== q.choices.length) errors.push(id + ' choix en double');
        if (!(q.correct >= 0)) errors.push(id + ' pas de bonne réponse');
        if (!L.check(q, q.correct)) errors.push(id + ' check qcm');
      } else if (q.kind === 'domino') {
        if (!L.check(q, q.answer.map(String))) errors.push(id + ' check domino');
      } else {
        const given = q.display || String(q.answer);
        if (!L.check(q, given)) errors.push(id + ' check libre ' + given + ' vs ' + q.answer);
        if (typeof q.answer === 'number' && !Number.isFinite(q.answer)) errors.push(id + ' réponse non finie');
        if (typeof q.answer === 'number' && Math.abs(q.answer) > 1e7) errors.push(id + ' réponse trop grande ' + q.answer);
      }
      if (!q.steps.length) errors.push(id + ' sans explication');
      if (q.cat === 'switch' && !q.steps[2].endsWith(q.choices[q.correct] + '.')) errors.push(id + ' explication switch');
      seen.add(q.html + q.prompt + JSON.stringify(q.choices && q.choices.slice().sort()));
    } catch (e) { errors.push(id + ' ' + e.message); }
  }
  console.log(c.id.padEnd(10), String(n0).padStart(3), 'questions,', seen.size, 'distinctes');
}
console.log('TOTAL', total);
console.log(errors.length ? errors.slice(0, 40).join('\n') + '\n' + errors.length + ' erreurs' : 'OK : aucune erreur');
process.exit(errors.length ? 1 : 0);
