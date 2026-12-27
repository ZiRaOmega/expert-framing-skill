const methods = {
  opus: 'Donne la spécification complète d’emblée : périmètre, invariants et critères d’acceptation. Dimensionne les contrôles au risque réel et fixe la longueur de sortie si elle compte.',
  sonnet: 'Utilise des instructions explicites et ordonnées, avec limites et format de sortie. Pose une question seulement si une donnée indispensable manque ; évite toute modification hors périmètre.',
  haiku: 'Garde une consigne courte : une action par étape, format exact et condition d’arrêt. Ajoute au plus un exemple utile et nomme le contrôle observable indispensable.',
  fable: 'Pour les demandes longues, fixe le résultat de bout en bout, les limites d’autorisation, les jalons et la preuve de fin. Ne confonds pas progrès et livraison.',
};

// Only named versions get version-specific advice; provider aliases get the family method.
const variants = {
  'opus-5.6': 'Pour la recherche, borne les sources et précise quand élargir. Pour un travail long, distingue les jalons du rapport final et demande explicitement le détail nécessaire.',
  'opus-5.5': 'Distingue les textes collés des instructions ; si le travail est long, nomme les étapes où signaler un progrès utile.',
  'opus-5': 'Donne le cahier des charges complet dès le départ et fixe la concision du livrable sans compter sur le niveau d’effort.',
  'opus-4.8': 'Formule les actions attendues explicitement et illustre la concision avec un exemple positif uniquement si le format reste ambigu.',
  'sonnet-5.6': 'Définis ce qui doit rester inchangé et à quel moment poser une question. Indique les éléments du rapport final qui ne doivent pas être omis.',
  'sonnet-5.5': 'Sur du code, nomme la commande de vérification ou le résultat vérifiable avant de conclure ; garde les corrections utilisateur reçues en cours de tâche.',
  'sonnet-5': 'Rends explicites les déclencheurs d’utilisation d’outil et la profondeur attendue ; évite de laisser la longueur implicite.',
  'haiku-5.5': 'Pour une donnée susceptible d’avoir changé, indique la date pertinente et quand consulter une source. Sur une tâche d’agent, explicite le contrôle de fin pour éviter un arrêt prématuré.',
  'fable-5.2': 'Pour une tâche longue et autorisée, exige la fin du livrable et des contrôles avant de conclure ; ne multiplie pas les demandes d’approbation pour les opérations déjà autorisées.',
  'fable-5.1': 'Indique quels invariants et détails exacts doivent survivre à une reprise. Limite les modifications et les vérifications à ce que le contrat demande.',
  'fable-5': 'Sur une mission longue, précise le premier résultat concret, les jalons observables et le format du compte rendu ; ne demande jamais de raisonnement interne.',
};

module.exports = function claudeProfile(id) {
  const raw = typeof id === 'string' ? id.trim() : '';
  const slug = raw.slice(raw.lastIndexOf('/') + 1).toLowerCase().replace(/\[1m\]$/, '');
  if (slug === 'opusplan') return 'Profil Claude générique — le mode hybride ne désigne pas le modèle du tour. Sépare la planification de l’exécution selon le mode de l’hôte ; garde tâche, contraintes et preuves explicites.';
  const match = /^(?:(?:[a-z]+\.)?(?:anthropic\.)?claude-)?(opus|sonnet|haiku|fable|mythos|best)(?:[-.]([345])(?:[-.]([0-9]+))?(?:[-.@:][a-z0-9.-]+)*)?$/.exec(slug);
  if (!match) return '';
  const [, name, major, minor] = match;
  const family = name === 'best' ? 'opus' : name;
  const version = major ? `${major}${minor ? `.${minor}` : ''}` : '';
  const method = family === 'mythos' ? 'fable' : family;
  const specific = variants[`${method}-${version}`];
  const label = family[0].toUpperCase() + family.slice(1);
  return `Profil Claude ${label}${specific ? ` ${version}` : ''} — ${methods[method]}${specific ? ` ${specific}` : ''}`;
};
