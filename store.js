/* Progression enregistrée dans le navigateur (localStorage). */
(function (L) {
  const KEY = 'case-manquante.v1';
  L.BANK = 2;
  const empty = () => ({ name: '', attempts: [], sessions: [] });
  let data = empty();
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.attempts)) data = Object.assign(empty(), s); } catch (e) {}
  let persisted = true;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { persisted = false; } };
  const valid = d => d && Array.isArray(d.attempts) && Array.isArray(d.sessions) &&
    d.attempts.every(a => typeof a.id === 'string' && typeof a.cat === 'string' && typeof a.t === 'number' && typeof a.date === 'number' && typeof a.target === 'number' && /^[a-z]+:\d+:\d+$/.test(a.id) && typeof a.rule === 'string') &&
    d.sessions.every(s => typeof s.sid === 'string' && ['ok','total','date','dur'].every(k => typeof s[k] === 'number'));
  L.store = {
    get data() { return data; }, get persisted() { return persisted; }, save,
    add(a) { data.attempts.push(a); save(); },
    addSession(s) { data.sessions.push(s); save(); },
    reset() { data = empty(); save(); },
    parse(text) { const d = JSON.parse(text); if (!valid(d)) throw new Error('format'); return Object.assign(empty(), d); },
    merge(d) {
      const seen = new Set(data.attempts.map(a => a.id + '|' + a.date));
      d.attempts.forEach(a => { if (!seen.has(a.id + '|' + a.date)) data.attempts.push(a); });
      const s = new Set(data.sessions.map(x => x.sid));
      d.sessions.forEach(x => { if (!s.has(x.sid)) data.sessions.push(x); });
      data.attempts.sort((a, b) => a.date - b.date); save();
    },
    /* Dernier essai par question, pour la version actuelle de la banque uniquement. */
    last() { const m = {}; data.attempts.forEach(a => { if (a.v === L.BANK) m[a.id] = a; }); return m; }
  };
})(window.LAB);
