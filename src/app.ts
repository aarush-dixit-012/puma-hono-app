import { Hono } from 'hono'
import { tasks } from '@trigger.dev/sdk'
import type { generateTextTask } from './trigger/generate-text.js'

type TelegramUpdate = {
  update_id: number
  message?: {
    message_id: number
    message_thread_id?: number
    text?: string
    chat: { id: number }
  }
}

const app = new Hono()

app.get('/', (c) => {
  return c.text('Welcome to Puma!')
})

app.post('/telegram/webhook', async (c) => {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET
  if (!secret || c.req.header('X-Telegram-Bot-Api-Secret-Token') !== secret) {
    return c.text('Unauthorized', 401)
  }

  let update: TelegramUpdate
  try {
    update = await c.req.json<TelegramUpdate>()
  } catch {
    return c.text('Bad Request', 400)
  }

  const message = update.message
  const text = message?.text
  if (message && text) {
    try {
      await tasks.trigger<typeof generateTextTask>('generate-text', {
        message: text,
        chatId: message.chat.id,
        ...(message.message_thread_id
          ? { messageThreadId: message.message_thread_id }
          : {}),
      })
    } catch (err) {
      console.error('Failed to trigger generate-text task:', err)
    }
  }

  return c.json({ ok: true })
})

export default app
