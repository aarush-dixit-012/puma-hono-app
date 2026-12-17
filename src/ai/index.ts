import { neon } from '@neon/ai-sdk-provider'
import { generateText } from 'ai'

const DEFAULT_MODEL = process.env.AI_MODEL || 'claude-haiku-4-5'

const INSTRUCTIONS =
  'You are Puma, a helpful assistant chatting over Telegram. ' +
  'Keep replies concise and friendly, using plain text.'

export async function generateReply(message: string): Promise<string> {
  const { text } = await generateText({
    model: neon(DEFAULT_MODEL),
    instructions: INSTRUCTIONS,
    prompt: message,
  })

  return text.trim()
}
