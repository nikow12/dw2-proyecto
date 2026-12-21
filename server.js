
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const app = express()
const PORT = Number(process.env.PORT || 3000)
const OLLAMA_URL = (
  process.env.OLLAMA_URL || 'http://127.0.0.1:11434').replace(/\/$/, '')
const __dirname = path.dirname(fileURLToPath(import.meta.url))

app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ ok: true, ollamaUrl: OLLAMA_URL })
})

async function forwardOllama(path, options = {}) {
  const response = await fetch(`${OLLAMA_URL}${path}`, {
    ...options,
    signal: AbortSignal.timeout(120000)
  })
  const text = await response.text()
  let data
  try { data = JSON.parse(text) } catch { data = { error: text || `HTTP ${response.status}` } }
  return { response, data }
}

// Comprobar conexión y modelos disponibles
app.get('/api/tags', async (req, res) => {
  try {
    const { response, data } = await forwardOllama('/api/tags')
    res.status(response.status).json(data)
  } catch (error) {
    res.status(503).json({ error: `Ollama no disponible en ${OLLAMA_URL}`, detail: error.message })
  }
})

// Enviar consultas al modelo
app.post('/api/generate', async (req, res) => {
  try {
    const { response, data } = await forwardOllama('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body)
    })
    res.status(response.status).json(data)
  } catch (error) {
    res.status(503).json({ error: `No se pudo conectar con Ollama en ${OLLAMA_URL}`, detail: error.message })
  }
})

// Servir Vue compilado
app.use(express.static(path.join(__dirname, 'dist')))
app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) return next()
  res.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor disponible en puerto ${PORT}`)
  console.log(`Proxy de Ollama: ${OLLAMA_URL}`)
})
