import { NextResponse } from 'next/server'
import { buildTrainingAlertMessage, normalizePhoneNumber, sendTrainingSms } from '@/lib/africas-talking'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const phoneNumber = normalizePhoneNumber(body?.phoneNumber)
    const message = buildTrainingAlertMessage(body)
    const result = await sendTrainingSms(phoneNumber, message)

    return NextResponse.json({
      ok: true,
      provider: 'africastalking',
      to: phoneNumber,
      message,
      result,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to send SMS alert.'
    const status = message.includes('credentials') ? 503 : message.includes('phone') ? 400 : 500

    if (status === 500) {
      console.error('[comodo] SMS alert failed:', error)
    }

    return NextResponse.json({ error: message }, { status })
  }
}

export const runtime = 'nodejs'
