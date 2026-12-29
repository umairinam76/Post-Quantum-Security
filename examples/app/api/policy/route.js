import { NextResponse } from 'next/server.js'
import { loadTools, requireLookup } from '../../../policy.mjs'
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export function GET() {
  const headers = { 'Cache-Control': 'no-store' }
  try { requireLookup(loadTools) }
  catch { return NextResponse.json({ allowed: false }, { status: 403, headers }) }
  return NextResponse.json({ allowed: true }, { headers })
}
