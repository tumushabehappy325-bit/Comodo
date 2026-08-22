import africastalking from 'africastalking'

const e164Pattern = /^\+[1-9]\d{7,14}$/

export type AlertType = 'hazard' | 'improvement' | 'alert'

export interface TrainingAlertInput {
  type?: string
  scenario?: string
  traineeName?: string
  score?: number | string
  detail?: string
  message?: string
}

export interface SmsConfig {
  apiKey?: string
  username: string
  senderId?: string
  enqueue: boolean
}

export class SmsProviderError extends Error {
  statusCode: number
  providerMessage?: string

  constructor(message: string, statusCode = 502, providerMessage?: string) {
    super(message)
    this.name = 'SmsProviderError'
    this.statusCode = statusCode
    this.providerMessage = providerMessage
  }
}

export function getSmsConfig(env: NodeJS.ProcessEnv = process.env): SmsConfig {
  return {
    apiKey: env.AT_API_KEY,
    username: env.AT_USERNAME || 'sandbox',
    senderId: env.AT_SENDER_ID || undefined,
    enqueue: env.AT_SMS_ENQUEUE === 'true',
  }
}

export function normalizePhoneNumber(phoneNumber: unknown): string {
  if (typeof phoneNumber !== 'string') {
    throw new Error('Instructor phone number is required.')
  }

  const normalized = phoneNumber.replace(/\s/g, '')

  if (!e164Pattern.test(normalized)) {
    throw new Error('Use international phone format, for example +256700000000.')
  }

  return normalized
}

export function buildTrainingAlertMessage(input: TrainingAlertInput): string {
  const alertType = normalizeAlertType(input.type)
  const prefix = alertType === 'hazard' ? 'Comodo HAZARD' : alertType === 'improvement' ? 'Comodo IMPROVEMENT' : 'Comodo ALERT'
  const trainee = cleanText(input.traineeName, 'Trainee')
  const scenario = cleanText(input.scenario, 'training environment')
  const detail = cleanText(input.detail || input.message, 'Safety event recorded.')
  const score = input.score ?? 'n/a'

  return `${prefix} | ${trainee} | ${scenario} | ${detail} | Score: ${score}/100`.slice(0, 459)
}

export async function sendTrainingSms(to: string, message: string, config: SmsConfig = getSmsConfig()) {
  if (!config.apiKey) {
    throw new Error('SMS credentials are not configured. Add AT_API_KEY to .env.local.')
  }

  try {
    const client = africastalking({
      username: config.username,
      apiKey: config.apiKey,
    })

    return client.SMS.send({
      to: [to],
      message,
      ...(config.senderId ? { senderId: config.senderId } : {}),
      ...(config.enqueue ? { enqueue: true } : {}),
    })
  } catch (error) {
    const providerMessage = getProviderErrorMessage(error)
    throw new SmsProviderError(`Africa's Talking rejected the SMS request: ${providerMessage}`, 502, providerMessage)
  }
}

function normalizeAlertType(type: unknown): AlertType {
  return type === 'hazard' || type === 'improvement' ? type : 'alert'
}

function cleanText(value: unknown, fallback: string): string {
  if (typeof value !== 'string') {
    return fallback
  }

  const cleaned = value.replace(/\s+/g, ' ').trim()
  return cleaned || fallback
}

function getProviderErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message
  }

  if (isRecord(error)) {
    const responseData = isRecord(error.response) ? error.response.data : undefined
    const responseMessage = getMessageFromRecord(responseData)

    if (responseMessage) {
      return responseMessage
    }

    const directMessage = getMessageFromRecord(error)
    if (directMessage) {
      return directMessage
    }
  }

  return 'Check the API key, username, recipient, sandbox simulator, and sender ID.'
}

function getMessageFromRecord(value: unknown): string | undefined {
  if (!isRecord(value)) return undefined

  for (const key of ['message', 'Message', 'error', 'Error']) {
    const message = value[key]
    if (typeof message === 'string' && message.trim()) return message.trim()
  }

  const smsMessageData = value.SMSMessageData
  if (isRecord(smsMessageData)) {
    const message = smsMessageData.Message
    if (typeof message === 'string' && message.trim()) return message.trim()
  }

  return undefined
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
