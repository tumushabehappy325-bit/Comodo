declare module 'africastalking' {
  interface AfricaTalkingConfig {
    username: string
    apiKey: string
  }

  interface SmsSendOptions {
    to: string | string[]
    message: string
    senderId?: string
    enqueue?: boolean
  }

  interface AfricaTalkingClient {
    SMS: {
      send(options: SmsSendOptions): Promise<unknown>
    }
  }

  export default function africastalking(config: AfricaTalkingConfig): AfricaTalkingClient
}
