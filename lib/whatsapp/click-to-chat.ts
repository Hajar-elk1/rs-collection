import { normalisePhone } from '@/lib/format'
import type { WhatsAppMessage, WhatsAppTransport } from './transport'

/**
 * WhatsApp click-to-chat.
 *
 * Important and worth being clear about: this CANNOT send a message on your
 * behalf, and it cannot message a customer who has not messaged you. It only
 * opens WhatsApp with the text pre-filled for whoever tapped the link. The
 * official Business API is what sends unprompted messages, and it requires a
 * Meta Business account and template approval. Nothing in this codebase
 * pretends otherwise.
 */
export const clickToChat: WhatsAppTransport = {
  kind: 'click-to-chat',
  canSendAutomatically: false,

  prepare({ to, body }: WhatsAppMessage): string {
    const digits = normalisePhone(to)
    if (!digits) return `https://wa.me/?text=${encodeURIComponent(body)}`
    return `https://wa.me/${digits}?text=${encodeURIComponent(body)}`
  },
}
