import type { VercelRequest, VercelResponse } from '@vercel/node'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { challenge, userAnswer, validationPrompt } = req.body

  if (!challenge || !userAnswer || !validationPrompt) {
    return res.status(400).json({ error: 'Missing required fields' })
  }

  const apiKey = process.env.GEMINI_API_KEY // server-side only, never exposed
  
  const systemInstruction = `You are a strict technical evaluator for a programming education platform. ${validationPrompt} You MUST respond with only a raw JSON object, no markdown, no explanation: {"pass": boolean, "feedback": string}`

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ parts: [{ text: `Challenge: ${challenge}\n\nStudent answer: ${userAnswer}` }] }]
      })
    }
  )

  const data = await response.json()
  
  try {
    const text = data.candidates[0].content.parts[0].text
    const clean = text.replace(/```json|```/g, '').trim()
    const result = JSON.parse(clean)
    return res.status(200).json(result)
  } catch {
    return res.status(500).json({ pass: false, feedback: 'Evaluation service error. Please try again.' })
  }
}
