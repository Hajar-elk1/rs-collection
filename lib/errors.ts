import type { ActionResult } from '@/types'

/** Maps database and RPC error codes to copy a customer can act on. */
const MESSAGES: Record<string, string> = {
  OUT_OF_STOCK: 'That size just sold out. Choose another size or colour.',
  VARIANT_UNAVAILABLE: 'That combination is no longer available.',
  PRODUCT_UNAVAILABLE: 'This piece is no longer available.',
  INVALID_QUANTITY: 'Choose a quantity between 1 and 20.',
  INVALID_CUSTOMER_DATA: 'Some details are missing or too long. Check the form.',
  ORDER_NOT_FOUND: 'That order link has expired.',
  NOT_AUTHORIZED: 'You are not signed in as an administrator.',
  RATE_LIMITED: 'Too many orders from this device. Wait a minute and try again.',
  FORBIDDEN: 'You do not have permission to do that.',
}

export function toUserMessage(error: unknown): string {
  const raw =
    typeof error === 'string'
      ? error
      : error instanceof Error
        ? error.message
        : typeof error === 'object' && error && 'message' in error
          ? String((error as { message: unknown }).message)
          : ''

  for (const [code, message] of Object.entries(MESSAGES)) {
    if (raw.includes(code)) return message
  }
  return 'Something went wrong. Try again in a moment.'
}

export function fail(error: unknown): ActionResult<never> {
  return { ok: false, error: toUserMessage(error) }
}

export function ok<T>(data: T): ActionResult<T> {
  return { ok: true, data }
}

/**
 * Logs without customer data. Never pass an order row into this.
 */
export function logServerError(scope: string, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error)
  console.error(`[${scope}] ${message}`)
}
