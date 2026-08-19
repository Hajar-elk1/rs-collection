'use server'

import { headers } from 'next/headers'
import { revalidateTag } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { orderFormSchema } from '@/lib/validation/order.schema'
import { checkRateLimit, clientKey } from '@/lib/rate-limit'
import { fail, logServerError, ok } from '@/lib/errors'
import { tags } from '@/lib/cache-tags'
import type { ActionResult } from '@/types'

export interface CreatedOrder {
  id: string
  orderNumber: string
}

/**
 * The only public write in the application.
 *
 * Three gates before the database is touched, and the database re-validates
 * everything again inside create_order():
 *   1. honeypot
 *   2. IP rate limit
 *   3. Zod
 */
export async function createOrderAction(raw: unknown): Promise<ActionResult<CreatedOrder>> {
  const parsed = orderFormSchema.safeParse(raw)

  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {}
    for (const issue of parsed.error.issues) {
      const key = issue.path.join('.') || 'form'
      ;(fieldErrors[key] ??= []).push(issue.message)
    }
    return { ok: false, error: 'Check the highlighted fields.', fieldErrors }
  }

  const values = parsed.data

  // Honeypot: a hidden field only an automated submitter fills in.
  // Return success so the bot learns nothing from the response.
  if (values.website) {
    return ok({ id: '00000000-0000-0000-0000-000000000000', orderNumber: 'BR-0000' })
  }

  const requestHeaders = await headers()
  if (!checkRateLimit(clientKey(requestHeaders))) {
    return fail('RATE_LIMITED')
  }

  try {
    const supabase = await createClient()

    const { data, error } = await supabase.rpc('create_order', {
      payload: {
        product_id: values.productId,
        variant_id: values.variantId,
        quantity: values.quantity,
        customer_name: values.fullName,
        customer_phone: values.phone,
        customer_whatsapp: values.whatsapp,
        city: values.city,
        address: values.address,
        note: values.note ?? null,
      },
    })

    if (error) {
      // Log the code only. Never log the payload — it contains an address.
      logServerError('createOrder', error.message)
      return fail(error.message)
    }

    const result = data as { id: string; order_number: string }

    // Stock changed, so any cached product page is now stale.
    revalidateTag(tags.products, 'max')

    return ok({ id: result.id, orderNumber: result.order_number })
  } catch (error) {
    logServerError('createOrder', error)
    return fail(error)
  }
}
