export const GEMINI_MODEL = 'gemini-3.6-flash'

function buildContextBlock({
  pageContext,
  destination,
  totalTime,
  costLabel,
  delayStatus,
  delayMessage,
  steps,
  vehicleLabel,
  nextStep,
  statusMessage,
}) {
  if (pageContext === 'tracking') {
    return `The rider is mid-journey right now.
Vehicle: ${vehicleLabel}
Status: ${statusMessage}
Next step: ${nextStep}`
  }

  if (pageContext === 'journey' && steps) {
    const stepLines = steps.map((s) => `- ${s.mode}: ${s.label} (${s.duration} min) — ${s.detail}`).join('\n')
    return `Destination: ${destination}
Total time: ${totalTime} minutes
Cost: ${costLabel}
Status: ${delayStatus} — ${delayMessage}
Steps:
${stepLines}`
  }

  if (destination) {
    return `The rider is looking at a possible trip to "${destination}" but hasn't started it yet.`
  }

  return `The rider just opened the app and hasn't searched for anywhere yet.`
}

export function buildPrompt(payload) {
  const { lang, question, history } = payload
  const languageInstruction =
    lang === 'si' ? 'Respond only in Sinhala (සිංහල script).' : 'Respond only in English.'

  const intro = `You are Nomi, a calm, reassuring AI journey assistant inside a Sri Lankan multi-modal
transit app (bus, Sky-Pod, Air-Pod, Smart Road). ${languageInstruction} No jargon. Do not invent
facts beyond the trip context given below.`

  const contextBlock = buildContextBlock(payload)

  if (!question) {
    const firstTurnInstruction =
      payload.pageContext === 'tracking'
        ? 'Reassure the rider and clearly restate what happens next, in 2-3 short sentences.'
        : payload.pageContext === 'journey'
          ? 'Write a brief, encouraging summary a nervous or first-time rider would find reassuring: mention the total time, call out the delay status honestly, and give one practical tip. 2-3 short sentences.'
          : 'Give a short, warm, encouraging message (2-3 short sentences).'

    return `${intro}
${firstTurnInstruction}

Trip context:
${contextBlock}`
  }

  const historyBlock = (history ?? [])
    .map((turn) => `${turn.role === 'user' ? 'Rider' : 'Nomi'}: ${turn.text}`)
    .join('\n')

  return `${intro}
Continue this conversation naturally, in 1-3 short sentences, staying grounded in the trip context
below. Don't repeat information already said unless asked again.

Trip context:
${contextBlock}

Conversation so far:
${historyBlock}

Rider's new question: ${question}
Nomi:`
}

