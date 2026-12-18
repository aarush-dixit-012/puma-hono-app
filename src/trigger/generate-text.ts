import { logger, task } from '@trigger.dev/sdk'
import { generateReply } from '../ai/index.js'

export type GenerateTextPayload = {
  message: string
  chatId: number
  messageThreadId?: number
}

export const generateTextTask = task({
  id: 'generate-text',
  run: async (payload: GenerateTextPayload) => {
    let reply: string
    try {
      reply = await generateReply(payload.message)
    } catch (err) {
      logger.error('AI reply failed:', { err })
      reply = 'Sorry, I could not generate a reply right now.'
    }

    const token = process.env.TELEGRAM_BOT_TOKEN
    if (!token) {
      throw new Error('TELEGRAM_BOT_TOKEN is not set')
    }

    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: payload.chatId,
        text: reply,
        ...(payload.messageThreadId
          ? { message_thread_id: payload.messageThreadId }
          : {}),
      }),
    })

    if (!res.ok) {
      const body = await res.text()
      logger.error('Telegram sendMessage failed:', {
        status: res.status,
        body,
      })
      throw new Error(`Telegram sendMessage failed: ${res.status}`)
    }

    return { reply }
  },
})
