const { additionalContext: base } = require('./user-prompt-submit.json').hookSpecificOutput;
const claudeProfile = require('./claude-profiles.cjs');

// Order matters: Codex aliases must match before the broader GPT pattern.
const profiles = [
  [/^(?:codex|gpt-[0-9.]+-codex)(?:[-.:][a-z0-9._:-]+)?$/, 'Profil Codex — 1. Nomme le comportement qui doit rester intact. 2. Relie le symptôme à une entrée reproductible et au code concerné, s’ils sont connus. 3. Croise le verrou de versions et la doc officielle. 4. Cible le plus petit changement cohérent, appelants compris. 5. Compare avant/après sur la même entrée. 6. Formule : « Obtiens ce comportement dans ce périmètre, préserve cet invariant, vérifie par ce contrôle. »'],
  [/^o[134](?:[-.:][a-z0-9._:-]+)?$/, 'Profil Raisonnement — 1. Isole l’hypothèse décisive. 2. Délimite les faits qui la contraignent. 3. Teste la compatibilité avec la cible la plus ancienne. 4. Fixe les points de contrôle plutôt qu’une recette. 5. Cherche un contre-exemple qui invaliderait le résultat. 6. Énonce directement le but, les bornes et le critère de succès ; évite les exemples superflus et ne demande pas le raisonnement interne.'],
  [/^gpt-[0-9][a-z0-9._:-]*$/, 'Profil GPT — 1. Identifie la contrainte qui pourrait changer la réponse. 2. Sépare les données des instructions par des libellés courts. 3. Relie la recommandation à la cible. 4. Explicite les dépendances, sans imposer de procédure inutile. 5. Vérifie le fond et le format du livrable. 6. Formule à l’impératif : objectif → contexte utile → limites → sortie attendue et vérification.'],
  [/^(?:[a-z]+\.)?(?:anthropic\.)?claude(?:[-.:][a-z0-9._:-]+)?(?:\[1m\])?$/, 'Profil Claude — 1. Explique brièvement pourquoi la limite principale compte. 2. Distingue clairement contexte, sources et instructions. 3. Justifie la compatibilité avec la version cible. 4. Numérote les actions si l’ordre compte. 5. Donne un exemple de sortie acceptable si le format est ambigu. 6. Structure le contrat en contexte, tâche, contraintes et résultat vérifiable ; pour des données imbriquées, délimite ces parties par des balises XML descriptives.'],
  [/^gemini(?:[-.:][a-z0-9._:-]+)?$/, 'Profil Gemini — 1. Signale la confusion possible entre sources. 2. Identifie chaque pièce utile et la zone pertinente. 3. Ancre le choix dans la documentation de la cible. 4. Relie chaque opération à sa source. 5. Vérifie qu’une référence précise étaye chaque conclusion décisive. 6. Pose les contraintes en tête, délimite le contexte long, puis termine par la tâche exacte et le format de réponse vérifiable.'],
  [/^glm(?:[-.:0-9][a-z0-9._:-]*)?$/, 'Profil GLM — 1. Identifie le point où une action prématurée serait risquée. 2. Sépare l’état connu des valeurs à obtenir. 3. Écarte les options non prises en charge. 4. Pour chaque dépendance, précise le résultat nécessaire avant de poursuivre. 5. Distingue succès, échec et résultat indisponible. 6. Formule : état initial → action autorisée → condition d’arrêt → livrable contrôlé.'],
  [/^deepseek(?:[-.:][a-z0-9._:-]+)?$/, 'Profil DeepSeek — 1. Repère le cas limite qui changerait la solution. 2. Donne les entrées exactes et les hypothèses séparément. 3. Vérifie la version minimale requise. 4. Décris la transformation et ses invariants. 5. Compare la sortie attendue sur un cas courant et le cas limite. 6. Rédige un énoncé autonome : données, problème, contraintes, résultat à rendre et moyen de contrôle, sans réclamer de raisonnement interne.'],
  [/^qwen(?:[-.:0-9][a-z0-9._:-]*)?$/, 'Profil Qwen — 1. Repère les exceptions à la règle principale. 2. Donne les entrées sous des noms stables. 3. Nomme la version et la référence. 4. Utilise des consignes courtes, une opération par verbe. 5. Vérifie le résultat sur une paire entrée/sortie représentative si disponible. 6. Formule en blocs tâche, entrées, règles, sortie et contrôles ; conserve à l’identique les noms de champs exigés.'],
];

function modelId(model) {
  const id = typeof model === 'string' ? model : model?.id ?? model?.modelID;
  return typeof id === 'string' ? id.trim() : '';
}

module.exports = function framing(model, alternative, fallback = process.env.EXPERT_FRAMING_MODEL) {
  const id = modelId(model) || modelId(alternative) || modelId(fallback);
  if (!id) return base;
  const slug = id.slice(id.lastIndexOf('/') + 1).toLowerCase();
  const profile = claudeProfile(id) || profiles.find(([pattern]) => pattern.test(slug))?.[1];
  return profile ? `${base}\n\nAdapte seulement la formulation selon le profil ci-dessous, sans annoncer ce profil ni supposer de capacités supplémentaires.\n${profile}` : base;
};
