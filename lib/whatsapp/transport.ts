/**
 * The seam.
 *
 * Today there is one implementation: click-to-chat, which builds a wa.me URL
 * that a human then taps. When you get WhatsApp Business API access, add a
 * second implementation of this interface and change one import. No caller
 * of this module changes.
 */
export interface WhatsAppMessage {
  /** Destination in full international format, digits only. */
  to: string
  body: string
}

export interface WhatsAppTransport {
  readonly kind: 'click-to-chat' | 'business-api'

  /** True when the transport can deliver without a human tapping send. */
  readonly canSendAutomatically: boolean

  /**
   * Returns a URL to open, or null if the transport sends server-side.
   * Click-to-chat returns a URL. A future Business API transport would
   * return null from here and expose a separate async send().
   */
  prepare(message: WhatsAppMessage): string | null
}
