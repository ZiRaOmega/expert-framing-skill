import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const payload = new URL('../hooks/user-prompt-submit.json', import.meta.url);
const readPayload = () => JSON.parse(readFileSync(payload, 'utf8'));
const launcher = fileURLToPath(new URL('../hooks/user-prompt-submit.cjs', import.meta.url));

function runHook(input, fallback = '', args = []) {
  const result = spawnSync(process.execPath, [launcher, ...args], {
    input, encoding: 'utf8', env: { ...process.env, EXPERT_FRAMING_MODEL: fallback },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  return result.stdout;
}

function submit(input, fallback = '', args = []) {
  return JSON.parse(runHook(input, fallback, args)).hookSpecificOutput.additionalContext;
}

test('Claude Code et Codex reçoivent uniquement la consigne de cadrage', () => {
  const output = readPayload();
  const context = output.hookSpecificOutput.additionalContext;
  assert.deepEqual(output, { hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: context } });
  assert.match(context, /mode permanent/);
  assert.match(context, /Pratiques actuelles/);
  assert.match(context, /cadrage inchangé/);
  assert.match(context, /ne l’exécute pas/);
});

test('le hook sélectionne la famille par métadonnées, sans relayer le prompt', () => {
  const event = { model: 'openai/gpt-6.2-codex', prompt: 'Canari confidentiel : claude-opus-5' };
  const context = submit(JSON.stringify(event), 'qwen3');
  assert.match(context, /Profil Codex/);
  assert.doesNotMatch(context, /Canari|claude-opus|Profil Qwen|living-docs|anti-regression/);
  assert.match(submit(JSON.stringify({ model: { modelID: 'anthropic/claude-opus-5' } })), /Profil Claude/);
  assert.match(submit(JSON.stringify({ model_id: 'google/gemini-3' })), /Profil Gemini/);
});

test('repli explicite si le modèle manque, mode neutre si le modèle transmis est inconnu', () => {
  const base = readPayload().hookSpecificOutput.additionalContext;
  assert.equal(submit(JSON.stringify({ model: 'unknown-1', prompt: 'utilise claude' }), 'qwen3'), base);
  assert.equal(submit(JSON.stringify({ prompt: 'gpt-6.2-codex' })), base);
  assert.equal(submit('JSON invalide'), base);
  assert.equal(submit(''), base);
  assert.match(submit(JSON.stringify({ model: '  ' }), 'qwen3'), /Profil Qwen/);
});

test('Claude Code adapte le cadrage au démarrage et après un changement confirmé', () => {
  const lifecycle = (event, fallback) => runHook(JSON.stringify(event), fallback, ['--claude-code']);
  for (const [model, profile] of [
    ['claude-opus-5-6', 'Opus 5.6'], ['global.anthropic.claude-sonnet-5-6', 'Sonnet 5.6'],
    ['claude-haiku-5-5', 'Haiku 5.5'], ['claude-haiku-4-5-20251001', 'Haiku'],
    ['claude-fable-5-2', 'Fable 5.2'], ['claude-mythos-5-1', 'Mythos 5.1'],
    ['claude-sonnet-4-6[1m]', 'Sonnet'], ['best', 'Opus'], ['opusplan', 'générique'],
  ]) {
    assert.ok(lifecycle({ hook_event_name: 'SessionStart', model }).includes(`Claude ${profile}`), model);
  }
  const changed = lifecycle({ hook_event_name: 'PostModelSwitch', to_model: 'sonnet', requested_model: 'opus', from_model: 'haiku' }, 'fable');
  assert.match(changed, /Claude Sonnet/);
  assert.doesNotMatch(changed, /Opus|Haiku|Fable/);
  assert.match(lifecycle({ hook_event_name: 'PostModelSwitch', to_model: 'alias-inconnu' }, 'opus'), /cadrage neutre/);
  assert.match(lifecycle({ hook_event_name: 'SessionStart' }, 'opus'), /Claude Opus/);
  assert.doesNotMatch(submit('{}', 'opus', ['--claude-code']), /Profil Claude/);
});

test('OMP conserve le contexte existant et injecte le cadrage sur chaque soumission', async () => {
  const { default: register } = await import('../hooks/omp.js');
  let beforePrompt;
  register({ on(event, handler) { if (event === 'before_agent_start') beforePrompt = handler; } });
  const { additionalContext } = readPayload().hookSpecificOutput;
  for (const prompt of ['premier prompt', 'prompt suivant']) {
    assert.deepEqual(await beforePrompt({ systemPrompt: 'règles existantes', prompt }, { model: { id: 'unknown-1' } }), {
      systemPrompt: `règles existantes\n\n${additionalContext}`,
    });
  }

  const blocks = ['règles existantes', '<project-context>à conserver</project-context>'];
  const event = { systemPrompt: blocks, model: { id: 'gpt-6.2' } };
  const first = await beforePrompt(event, { model: { id: 'gpt-6.2-codex' } });
  const second = await beforePrompt(event, { model: { id: 'glm-5.4' } });
  assert.deepEqual(blocks, ['règles existantes', '<project-context>à conserver</project-context>']);
  assert.deepEqual(first.systemPrompt.slice(0, -1), blocks);
  assert.deepEqual(second.systemPrompt.slice(0, -1), blocks);
  assert.match(first.systemPrompt.at(-1), /Profil Codex/);
  assert.match(second.systemPrompt.at(-1), /Profil GLM/);
  assert.doesNotMatch(second.systemPrompt.at(-1), /Profil Codex/);
});
