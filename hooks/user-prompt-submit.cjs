const { readFileSync } = require('node:fs');
const framing = require('./framing.cjs');

let event;
if (!process.stdin.isTTY) {
  try {
    event = JSON.parse(readFileSync(0, 'utf8'));
  } catch (error) {
    if (!(error instanceof SyntaxError) && !error.code) throw error;
  }
}

process.stdout.write(JSON.stringify({
  hookSpecificOutput: {
    hookEventName: 'UserPromptSubmit',
    additionalContext: framing(event?.model, event?.model_id),
  },
}) + '\n');
