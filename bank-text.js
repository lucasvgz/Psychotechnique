/* Déduction, compréhension verbale et énigmes chiffrées. */
(function (g) {
  const L = g.LAB, { qcm } = L;

  /* ---------- Déduction : classements générés + syllogismes ---------- */
  const NAMES = ['Alice','Bruno','Chloé','David','Emma','Farid','Gina','Hugo','Inès','Jules'];
  const rank = (n, jumble) => r => {
    const who = r.shuffle(NAMES).slice(0, n); // ordre réel : du plus rapide au plus lent
    let st = who.slice(0, -1).map((w, i) => r() < .5 ? w + ' a terminé avant ' + who[i+1] + '.' : who[i+1] + ' a terminé après ' + w + '.');
    if (jumble) st = r.shuffle(st);
    const k = r.int(1, n-2), lab = (k+1) + 'e';
    return Object.assign({ prompt: 'Qui est arrivé en ' + lab + ' position ?', html: '<ul class="facts">' + st.map(s => '<li>' + s + '</li>').join('') + '</ul>', rule: 'Classement par relations',
      steps: ['On chaîne les relations deux à deux.', 'Ordre complet : ' + who.join(' > ') + '.', 'La ' + lab + ' place revient à ' + who[k] + '.'], spot: 'Écris la chaîne au brouillon. Commence par la personne qui n’est précédée par personne.' }, qcm(r, who[k], r.shuffle(who.filter(w => w !== who[k]))));
  };
  const S = (level, text, q, good, bads, why, rule) => ({ level, text, q, good, bads, why, rule });
  const NONE = 'Aucune conclusion certaine';
  const syl = [
    S(1,['Tous les analystes sont rigoureux.','Léa est analyste.'],'Que peut-on conclure ?','Léa est rigoureuse',['Toutes les personnes rigoureuses sont analystes','Léa n’est pas rigoureuse',NONE],'Léa appartient à l’ensemble des analystes, inclus dans celui des personnes rigoureuses.','Inclusion'),
    S(1,['Aucun reptile n’a de plumes.','Le gecko est un reptile.'],'Que peut-on conclure ?','Le gecko n’a pas de plumes',['Tout animal sans plumes est un reptile','Le gecko a des plumes',NONE],'Les deux ensembles sont disjoints.','Exclusion'),
    S(1,['S’il pleut, le match est annulé.','Le match n’est pas annulé.'],'Que peut-on conclure ?','Il ne pleut pas',['Il pleut','Le match est reporté',NONE],'Contraposée : si A alors B équivaut à si non B alors non A.','Contraposée'),
    S(1,['S’il pleut, le match est annulé.','Le match est annulé.'],'Que peut-on conclure ?',NONE,['Il pleut','Il ne pleut pas','Le match aura lieu demain'],'Le match peut être annulé pour une autre raison. Affirmer le conséquent est une erreur.','Réciproque abusive'),
    S(1,['Tous les Blips sont des Zorgs.','Tous les Zorgs sont verts.'],'Qu’est-ce qui est forcément vrai ?','Tous les Blips sont verts',['Tout ce qui est vert est un Blip','Tous les Zorgs sont des Blips','Aucun Blip n’est vert'],'Transitivité des inclusions.','Transitivité'),
    S(2,['Certains cadres parlent japonais.','Toutes les personnes qui parlent japonais ont vécu à Osaka.'],'Qu’est-ce qui est forcément vrai ?','Certains cadres ont vécu à Osaka',['Tous les cadres ont vécu à Osaka','Toutes les personnes ayant vécu à Osaka sont cadres','Aucun cadre n’a vécu à Osaka'],'Les cadres japonophones existent et ont tous vécu à Osaka.','Quantificateur « certains »'),
    S(2,['Tous les fonds A investissent en santé.','Certains investisseurs en santé sont français.'],'Que peut-on conclure sur les fonds A ?',NONE,['Certains fonds A sont français','Tous les fonds A sont français','Aucun fonds A n’est français'],'Les Français du secteur santé ne sont pas forcément des fonds A.','Terme moyen non distribué'),
    S(2,['Aucun stagiaire ne signe les contrats.','Certains juristes signent les contrats.'],'Qu’est-ce qui est forcément vrai ?','Certains juristes ne sont pas stagiaires',['Aucun juriste n’est stagiaire','Certains stagiaires sont juristes','Tous les signataires sont juristes'],'Les juristes signataires ne peuvent pas être stagiaires.','Exclusion partielle'),
    S(2,['Une cible n’est retenue que si sa marge dépasse 20 %.','La société K a une marge de 25 %.'],'Que peut-on conclure ?',NONE,['K est retenue','K est rejetée','Toutes les cibles à 25 % sont retenues'],'« Que si » pose une condition nécessaire, pas suffisante.','Condition nécessaire'),
    S(2,['Si le deal signe, la prime est versée.','Si la prime est versée, Marc part en voyage.','Marc ne part pas en voyage.'],'Qu’est-ce qui est forcément vrai ?','Le deal n’a pas signé',['La prime a été versée','Le deal a signé','Marc a refusé la prime'],'Double contraposée : pas de voyage, donc pas de prime, donc pas de signature.','Chaîne de contraposées'),
    S(3,['Exactement une des trois affirmations est vraie.','Coffre 1 : « l’or est ici ». Coffre 2 : « l’or n’est pas ici ». Coffre 3 : « l’or n’est pas dans le coffre 1 ».'],'Où est l’or ?','Dans le coffre 2',['Dans le coffre 1','Dans le coffre 3','Impossible à savoir'],'Les phrases 1 et 3 sont contradictoires : l’une est vraie. La phrase 2 est donc fausse : l’or est dans le coffre 2.','Vérité unique'),
    S(3,['Quatre cartes montrent : A, K, 4, 7. Chaque carte a une lettre d’un côté et un chiffre de l’autre.','Règle : si une carte a une voyelle, son autre face est un chiffre pair.'],'Quelles cartes faut-il retourner pour tester la règle ?','A et 7',['A et 4','A seulement','A, 4 et 7'],'A peut cacher un impair ; 7 peut cacher une voyelle. La face de 4 ne peut pas violer la règle.','Tâche de sélection'),
    S(3,['Anne dit : « Bob ment. » Bob dit : « Carl ment. » Carl dit : « Anne et Bob mentent. »'],'Qui dit la vérité ?','Bob seulement',['Anne seulement','Carl seulement','Anne et Carl'],'Si Carl dit vrai, Anne et Bob mentent, mais alors « Bob ment » d’Anne serait vrai : contradiction. Carl ment, donc Bob dit vrai et Anne ment.','Menteurs'),
    S(3,['Dans une équipe, tous ceux qui font de la valorisation font aussi de la modélisation.','Certains qui font de la modélisation font de la due diligence.','Aucun de ceux qui font de la due diligence ne fait de la valorisation.'],'Qu’est-ce qui est forcément vrai ?','Certains modélisateurs ne font pas de valorisation',['Certains valorisateurs font de la due diligence','Tous les modélisateurs font de la valorisation','Aucun modélisateur ne fait de valorisation'],'Les modélisateurs en due diligence ne font pas de valorisation.','Syllogisme triple')
  ];
  const sylQ = items => r => { const it = r.pick(items); return Object.assign({ prompt: it.q, html: '<ul class="facts">' + it.text.map(t => '<li>' + t + '</li>').join('') + '</ul>', rule: it.rule, steps: [it.why], spot: 'Dessine les ensembles. Ne garde que ce qui est vrai dans tous les schémas possibles.' }, qcm(r, it.good, it.bads)); };
  L.register({ id: 'deduction', group: 'Déduction', name: 'Logique déductive', blurb: 'Classements, syllogismes, conditions.', target: [35, 55, 80],
    items: [1,2,3].flatMap(lv => { const own = syl.filter(s => s.level === lv); return [...own.map(s => ({ level: lv, syl: s })), ...Array.from({ length: 12 }, () => ({ level: lv, gen: rank(lv === 1 ? 4 : lv === 2 ? 5 : 6, lv > 1) }))]; }),
    make: (it, r) => it.syl ? sylQ([it.syl])(r) : it.gen(r),
    reflex: 'Condition → contraposée. « Certains » ne permet pas de généraliser. En cas de doute, cherche un contre-exemple.' });

  /* ---------- Verbal : vrai / faux / impossible à dire ---------- */
  const V = (level, text, claim, a, why) => ({ level, text, claim, a, why });
  const T1 = 'En 2025, le chiffre d’affaires de la société Orlane a progressé de 8 %, porté par l’Asie. L’Europe, premier marché du groupe, est restée stable. La direction prévoit d’ouvrir un site logistique en 2027.';
  const T2 = 'Un fonds d’investissement détient 60 % d’une PME industrielle depuis quatre ans. Les fondateurs conservent le solde. Une cession est envisagée, mais aucun mandat n’a encore été confié à une banque conseil.';
  const T3 = 'Le télétravail s’est généralisé dans de nombreux cabinets. Certaines études internes signalent un gain de temps de trajet, tandis que des managers rapportent des difficultés à former les nouveaux arrivants.';
  const T4 = 'Le marché des aimants permanents dépend fortement d’un petit nombre de pays producteurs. Le recyclage pourrait couvrir une partie de la demande, à condition que la collecte des produits en fin de vie progresse.';
  const T5 = 'Toute acquisition supérieure à 50 millions d’euros doit être approuvée par le conseil. En mars, le conseil a rejeté un projet d’acquisition. Deux autres projets, chacun inférieur à ce seuil, ont été conclus par la direction.';
  const T6 = 'La marge brute d’un distributeur est passée de 31 % à 34 % en un an. Sur la même période, ses charges fixes ont augmenté et son résultat net a reculé.';
  const verb = [
    V(1,T1,'L’Europe est le premier marché d’Orlane.',0,'Écrit explicitement : « L’Europe, premier marché du groupe ».'),
    V(1,T1,'Le chiffre d’affaires d’Orlane a reculé en 2025.',1,'Le texte indique une progression de 8 %.'),
    V(1,T1,'Le futur site logistique sera situé en Asie.',2,'Aucun lieu n’est donné.'),
    V(1,T2,'Les fondateurs détiennent 40 % de la PME.',0,'« Le solde » après 60 % vaut 40 %.'),
    V(1,T2,'Une banque conseil a été mandatée.',1,'Aucun mandat n’a été confié.'),
    V(1,T2,'La cession dégagera une plus-value.',2,'Aucune donnée sur le prix.'),
    V(2,T3,'Le télétravail réduit la productivité des cabinets.',2,'Des difficultés de formation sont citées, la productivité n’est pas mesurée.'),
    V(2,T3,'Certains managers jugent la formation des nouveaux plus difficile.',0,'Reformulation directe.'),
    V(2,T3,'Aucun cabinet n’a observé de bénéfice au télétravail.',1,'Un gain de temps de trajet est signalé.'),
    V(2,T4,'Le recyclage suffira à couvrir toute la demande d’aimants.',1,'Il ne couvrirait qu’« une partie » de la demande.'),
    V(2,T4,'Une meilleure collecte est nécessaire pour que le recyclage joue ce rôle.',0,'« À condition que la collecte progresse ».'),
    V(2,T4,'Le prix des aimants va augmenter.',2,'Le prix n’est pas évoqué.'),
    V(3,T5,'Le projet rejeté en mars dépassait 50 millions d’euros.',2,'Le conseil peut avoir examiné un projet sous le seuil. L’obligation ne va que dans un sens.'),
    V(3,T5,'La direction a pu conclure des acquisitions sans que le texte exige l’accord du conseil.',0,'Les deux projets étaient sous le seuil d’approbation obligatoire.'),
    V(3,T5,'Une acquisition de 80 millions peut être conclue sans accord du conseil.',1,'Au-delà de 50 millions, l’approbation est obligatoire.'),
    V(3,T6,'La hausse de la marge brute n’a pas empêché la baisse du résultat net.',0,'Les deux faits sont rapportés sur la même période.'),
    V(3,T6,'Le chiffre d’affaires du distributeur a augmenté.',2,'Une marge en pourcentage ne dit rien du volume des ventes.'),
    V(3,T6,'La marge brute a progressé de 3 %.',1,'Elle a progressé de 3 points, soit environ 9,7 % en relatif.')
  ];
  const VF = ['Vrai', 'Faux', 'Impossible à dire'];
  L.register({ id: 'verbal', group: 'Verbal', name: 'Vrai, faux, on ne sait pas', blurb: 'Compréhension critique de texte (format SHL).', target: [45, 55, 65], items: verb,
    make: it => ({ kind: 'qcm', prompt: it.claim, html: '<p class="passage">' + it.text + '</p>', choices: VF, correct: it.a, rule: 'Réponse : ' + VF[it.a], steps: [it.why], spot: 'Juge uniquement à partir du texte. Tes connaissances et le « probablement » ne comptent pas.' }),
    reflex: 'Vrai = prouvé par le texte. Faux = contredit. Sinon : impossible à dire.' });

  /* ---------- Énigmes chiffrées ---------- */
  const E = (level, text, answer, why, rule) => ({ level, text, answer, why, rule });
  const eni = [
    E(1,'Un stylo et un cahier coûtent 1,10 € au total. Le cahier coûte 1 € de plus que le stylo. Combien coûte le stylo, en centimes ?',5,'s + (s + 100) = 110, donc s = 5.','Piège intuitif'),
    E(1,'5 machines fabriquent 5 pièces en 5 minutes. Combien de minutes faut-il à 100 machines pour 100 pièces ?',5,'Chaque machine produit 1 pièce en 5 minutes.','Proportionnalité'),
    E(1,'Des nénuphars doublent de surface chaque jour et couvrent l’étang en 48 jours. En combien de jours couvrent-ils la moitié ?',47,'La veille du dernier jour, la surface était deux fois plus petite.','Croissance exponentielle'),
    E(1,'Dans une course, tu doubles le deuxième. Quelle est ta position ?',2,'Tu prends sa place : deuxième.','Lecture attentive'),
    E(1,'Un article à 80 € augmente de 25 % puis baisse de 20 %. Prix final en euros ?',80,'80 × 1,25 × 0,8 = 80.','Pourcentages successifs'),
    E(1,'3 consultants traitent 12 dossiers en 4 jours. Combien de dossiers 6 consultants traitent-ils en 8 jours ?',48,'Productivité : 1 dossier par consultant et par jour. 6 × 8 = 48.','Règle de trois'),
    E(1,'10 personnes se serrent toutes la main une fois. Combien de poignées de main ?',45,'10 × 9 / 2.','Combinaisons'),
    E(1,'Un escargot monte 3 m le jour et glisse de 2 m la nuit. Au bout de combien de jours sort-il d’un puits de 10 m ?',8,'Après 7 jours et nuits il est à 7 m ; le 8e jour il atteint 10 m.','Effet de bord'),
    E(2,'Un trajet aller se fait à 60 km/h, le retour à 40 km/h. Vitesse moyenne sur l’aller-retour, en km/h ?',48,'Moyenne harmonique : 2 × 60 × 40 / 100.','Vitesse moyenne'),
    E(2,'A repeint une salle en 6 h, B en 3 h. Combien d’heures à deux ?',2,'1/6 + 1/3 = 1/2 salle par heure.','Débits'),
    E(2,'Quel est le plus petit angle, en degrés, entre les aiguilles à 3 h 15 ?',7.5,'L’aiguille des heures a avancé de 7,5° au-delà du 3.','Horloge'),
    E(2,'La moyenne de 5 notes est 12. On retire une note et la moyenne passe à 11. Quelle note a été retirée ?',16,'60 − 44 = 16.','Moyennes'),
    E(2,'Combien de fois le chiffre 7 apparaît-il en écrivant les nombres de 1 à 100 ?',20,'10 fois en unités, 10 fois en dizaines.','Dénombrement'),
    E(2,'Un père a 4 fois l’âge de son fils. Dans 20 ans il en aura le double. Âge actuel du fils ?',10,'4x + 20 = 2(x + 20).','Mise en équation'),
    E(2,'Une valeur perd 50 %. De combien de pour cent doit-elle remonter pour revenir au départ ?',100,'De 50 à 100 : doublement.','Asymétrie des variations'),
    E(2,'Un tournoi à élimination directe réunit 128 joueurs. Combien de matchs au total ?',127,'Chaque match élimine un joueur ; il faut en éliminer 127.','Raisonnement inverse'),
    E(3,'Un train de 200 m roulant à 72 km/h traverse un tunnel de 600 m. Durée en secondes entre l’entrée de la tête et la sortie de la queue ?',40,'800 m à 20 m/s.','Distance totale'),
    E(3,'On lance deux dés. Probabilité d’obtenir une somme de 7 (réponds en fraction) ?',1/6,'6 cas favorables sur 36.','Probabilités'),
    E(3,'Un test détecte 99 % des malades avec 1 % de faux positifs. 1 % de la population est malade. Probabilité en % d’être malade si le test est positif ?',50,'Sur 10 000 : 99 vrais positifs et 99 faux positifs.','Bayes'),
    E(3,'Avec 8 billes dont une plus lourde et une balance à plateaux, combien de pesées minimum garantissent de la trouver ?',2,'On pèse 3 contre 3, puis 1 contre 1.','Division en trois'),
    E(3,'Un capital placé à 7 % par an double en environ combien d’années (entier le plus proche) ?',10,'Règle de 72 : 72 / 7 ≈ 10.','Règle de 72'),
    E(3,'Une corde fait le tour de la Terre. On l’allonge de 10 m. À quelle hauteur uniforme flotte-t-elle, en mètres (2 décimales) ?',1.59,'Δrayon = 10 / (2π) ≈ 1,59 m, indépendamment du rayon.','Géométrie contre-intuitive'),
    E(3,'Combien de zéros terminent le nombre 100! (factorielle) ?',24,'Facteurs 5 : 20 + 4 = 24.','Arithmétique'),
    E(3,'Trois pièces équilibrées sont lancées. Probabilité d’au moins deux faces (en fraction) ?',1/2,'3 cas à deux faces + 1 cas à trois, sur 8.','Probabilités')
  ];
  L.register({ id: 'enigmes', group: 'Chiffres', name: 'Énigmes chiffrées', blurb: 'Pièges de calcul et brainteasers courts.', target: [40, 60, 90], items: eni,
    make: it => ({ kind: 'input', prompt: 'Ta réponse (un nombre ou une fraction)', html: '<p class="passage">' + it.text + '</p>', answer: it.answer, tol: Math.abs(it.answer - 1.59) < 1e-9 ? 0.011 : 0.002, rule: it.rule, steps: [it.why], display: it.answer === 1/6 ? '1/6' : L.fr(it.answer), spot: 'Méfie-toi de la première réponse qui vient. Vérifie-la en la réinjectant dans l’énoncé.', inputmode: 'text' }),
    reflex: 'Pose l’équation ou teste la réponse intuitive dans l’énoncé.' });
})(typeof window !== 'undefined' ? window : globalThis);
