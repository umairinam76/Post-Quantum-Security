import express from 'express'
import { loadTools, requireLookup } from './policy.mjs'
export function createApp(readTools = loadTools) {
  const app = express()
  app.get('/policy', (_req, res) => {
    res.set('Cache-Control', 'no-store')
    try { requireLookup(readTools) }
    catch { return res.status(403).json({ allowed: false }) }
    res.json({ allowed: true })
  })
  return app
}
