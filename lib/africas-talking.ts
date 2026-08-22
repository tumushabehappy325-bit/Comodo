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
