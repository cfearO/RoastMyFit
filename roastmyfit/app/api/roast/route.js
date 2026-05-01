import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(request) {
  try {
    const { imageBase64, imageType, mode, persona } = await request.json()

    if (!imageBase64 || !mode || !persona) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const systemPrompt = mode === 'roast'
      ? `You are ${persona}. You are looking at a photo of someone's outfit. Your job is to roast it — be sharp, witty, and cutting, but never cruel or body-shaming. Focus only on the clothing choices, colours, styling, and fashion sense. Keep it to 2-3 punchy sentences. At the very end, on a new line, give scores as plain numbers like: DRIP:32 CHAOS:78`
      : `You are ${persona}. You are looking at a photo of someone's outfit. Your job is to hype them up — be enthusiastic, effusive, and genuinely complimentary about their style choices, colours, and overall look. Keep it to 2-3 sentences. At the very end, on a new line, give scores as plain numbers like: DRIP:85 BOLDNESS:72`

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: imageType || 'image/jpeg',
                data: imageBase64,
              },
            },
            {
              type: 'text',
              text: mode === 'roast'
                ? 'Roast my outfit. Be ruthless about the fashion choices.'
                : 'Hype up my outfit! Tell me how amazing my style is.',
            },
          ],
        },
      ],
    })

    const fullText = message.content.map((b) => b.text || '').join('')
    return Response.json({ result: fullText })
  } catch (err) {
    console.error('Anthropic error:', err)
    return Response.json({ error: err.message || 'Unknown error' }, { status: 500 })
  }
}
