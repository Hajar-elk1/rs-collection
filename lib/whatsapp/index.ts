import { clickToChat } from './click-to-chat'
import type { WhatsAppTransport } from './transport'

export * from './messages'
export * from './transport'

/**
 * Swap this single line when the Business API is configured:
 *   export const whatsapp: WhatsAppTransport = businessApi
 */
export const whatsapp: WhatsAppTransport = clickToChat

export function whatsappLink(to: string, body: string): string {
  return whatsapp.prepare({ to, body }) ?? '#'
}
