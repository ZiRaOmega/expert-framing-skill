import { readFileSync } from 'node:fs';

const payload = new URL('./user-prompt-submit.json', import.meta.url);
const { additionalContext } = JSON.parse(readFileSync(payload, 'utf8')).hookSpecificOutput;

export default function expertFraming(pi) {
  pi.on('before_agent_start', ({ systemPrompt }) => ({
    systemPrompt: `${systemPrompt}\n\n${additionalContext}`,
  }));
}
