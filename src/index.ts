import { serve } from '@hono/node-server'
import app from './app.js'

try {
  process.loadEnvFile(new URL('../.env.local', import.meta.url))
} catch {
  // .env.local is optional; production env vars are provided by the platform.
}

const port = Number(process.env.PORT) || 3000

serve({
  fetch: app.fetch,
  port
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
