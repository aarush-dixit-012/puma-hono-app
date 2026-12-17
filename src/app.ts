import { Hono } from 'hono'
import { generateReply } from './ai/index.js'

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

  const token = process.env.TELEGRAM_BOT_TOKEN
  if (!token) {
    console.error('TELEGRAM_BOT_TOKEN is not set')
    return c.text('Bot token is not configured', 500)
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
    let reply: string
    try {
      reply = await generateReply(text)
    } catch (err) {
      console.error('AI reply failed:', err)
      reply = 'Sorry, I could not generate a reply right now.'
    }

    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: message.chat.id,
        text: reply,
        ...(message.message_thread_id
          ? { message_thread_id: message.message_thread_id }
          : {}),
      }),
    })

    if (!res.ok) {
      console.error('Telegram sendMessage failed:', res.status, await res.text())
    }
  }

  return c.json({ ok: true })
})

export default app
