import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const payload = new URL('../hooks/user-prompt-submit.json', import.meta.url);
const readPayload = () => JSON.parse(readFileSync(payload, 'utf8'));

test('Claude Code et Codex reçoivent uniquement la consigne de cadrage', () => {
  const output = readPayload();
  const context = output.hookSpecificOutput.additionalContext;
  assert.deepEqual(output, { hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: context } });
  assert.match(context, /mode permanent/);
  assert.match(context, /Pratiques actuelles/);
  assert.match(context, /cadrage inchangé/);
  assert.match(context, /ne l’exécute pas/);
});

test('OMP conserve le contexte existant et injecte le cadrage sur chaque soumission', async () => {
  const { default: register } = await import('../hooks/omp.js');
  let beforePrompt;
  register({ on(event, handler) { if (event === 'before_agent_start') beforePrompt = handler; } });
  const { additionalContext } = readPayload().hookSpecificOutput;
  for (const prompt of ['premier prompt', 'prompt suivant']) {
    assert.deepEqual(await beforePrompt({ systemPrompt: 'règles existantes', prompt }), {
      systemPrompt: `règles existantes\n\n${additionalContext}`,
    });
  }
});
