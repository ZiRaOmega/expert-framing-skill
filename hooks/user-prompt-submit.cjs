const { readFileSync } = require('node:fs');
const framing = require('./framing.cjs');
const claudeProfile = require('./claude-profiles.cjs');

let event;
if (!process.stdin.isTTY) {
  try {
    event = JSON.parse(readFileSync(0, 'utf8'));
  } catch (error) {
    if (!(error instanceof SyntaxError) && !error.code) throw error;
  }
}

const claudeCode = process.argv[2] === '--claude-code';
const eventName = event?.hook_event_name;
if (claudeCode && (eventName === 'SessionStart' || eventName === 'PostModelSwitch')) {
  const id = eventName === 'PostModelSwitch'
    ? event.to_model
    : (typeof event.model === 'string' && event.model.trim()) || process.env.EXPERT_FRAMING_MODEL;
  const profile = claudeProfile(id);
  process.stdout.write(`[Expert Framing — mise à jour du profil] Pour le cadrage uniquement, cette mise à jour remplace tout profil de session précédent. ${profile || 'Aucun profil reconnu : utilise le cadrage neutre.'}\n`);
} else {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'UserPromptSubmit',
      additionalContext: framing(event?.model, event?.model_id, claudeCode ? '' : undefined),
    },
  }) + '\n');
}
