import { NextResponse } from 'next/server'
import { buildTrainingAlertMessage, getSmsConfig, normalizePhoneNumber, sendTrainingSms, SmsProviderError } from '@/lib/africas-talking'

export async function GET() {
  const config = getSmsConfig()

  return NextResponse.json({
    ok: true,
    provider: 'africastalking',
    configured: Boolean(config.apiKey),
    username: config.username,
    senderIdConfigured: Boolean(config.senderId),
    enqueue: config.enqueue,
    sandboxNote: config.username === 'sandbox' ? 'Sandbox messages are delivered to the Africa’s Talking simulator, not a real phone.' : undefined,
  })
}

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
    const status = error instanceof SmsProviderError ? error.statusCode : message.includes('credentials') ? 503 : message.includes('phone') ? 400 : 500

    if (status === 500) {
      console.error('[comodo] SMS alert failed:', error)
    }

    return NextResponse.json({
      error: message,
      provider: error instanceof SmsProviderError ? 'africastalking' : undefined,
      providerMessage: error instanceof SmsProviderError ? error.providerMessage : undefined,
    }, { status })
  }
}

export const runtime = 'nodejs'
