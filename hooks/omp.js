import framing from './framing.cjs';

export default function expertFraming(pi) {
  pi.on('before_agent_start', ({ systemPrompt, model }, ctx) => {
    const context = framing(ctx?.model, model);
    return {
      systemPrompt: Array.isArray(systemPrompt)
        ? [...systemPrompt, context]
        : systemPrompt ? `${systemPrompt}\n\n${context}` : context,
    };
  });
}
