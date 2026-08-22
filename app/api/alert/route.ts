import { NextResponse } from 'next/server'
import africastalking from 'africastalking'

// Get sandbox credentials from africastalking.com dashboard → sandbox app.
const username = process.env.AT_USERNAME || 'sandbox'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { type, scenario, status, phoneNumber, message, traineeName, score, detail } = body
    if (!phoneNumber || (!message && !detail)) return NextResponse.json({ error: 'phoneNumber and message are required' }, { status: 400 })
    if (typeof phoneNumber !== 'string' || !/^\+[1-9]\d{7,14}$/.test(phoneNumber.replace(/\s/g, ''))) return NextResponse.json({ error: 'Use an international phone number.' }, { status: 400 })
    const prefix = type === 'hazard' ? 'BuildMe HAZARD' : type === 'improvement' ? 'BuildMe IMPROVEMENT' : 'BuildMe ALERT'
    const finalMessage = `${prefix} | ${traineeName || 'Trainee'} | ${scenario || 'environment'} | ${detail || message} | Score: ${score ?? 'n/a'}/100`

    if (!process.env.AT_API_KEY) {
      return NextResponse.json({ error: 'SMS credentials are not configured. Add AT_API_KEY to .env.local.' }, { status: 503 })
    }

    const client = africastalking({ username, apiKey: process.env.AT_API_KEY })
    const result = await client.SMS.send({ to: phoneNumber.replace(/\s/g, ''), message: finalMessage })

    return NextResponse.json({ ok: true, scenario, status, result })
  } catch (error) {
    console.error('[v0] SMS alert failed:', error)
    return NextResponse.json({ error: 'Unable to send SMS alert. Check the phone number and sandbox credentials.' }, { status: 500 })
  }
}

export const runtime = 'nodejs'
