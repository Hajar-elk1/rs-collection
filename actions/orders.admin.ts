'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { assertAdmin } from '@/lib/auth/require-admin'
import { orderStatusUpdateSchema } from '@/lib/validation/order.schema'
import { fail, logServerError, ok } from '@/lib/errors'
import type { ActionResult, OrderStatus } from '@/types'

/**
 * Every admin action re-verifies. Server Actions are directly-invokable HTTP
 * endpoints; the layout check does not cover them.
 */
export async function updateOrderStatusAction(
  orderId: string,
  status: OrderStatus,
): Promise<ActionResult<null>> {
  try {
    await assertAdmin()

    const parsed = orderStatusUpdateSchema.safeParse({ orderId, status })
    if (!parsed.success) return fail('Invalid status change')

    const supabase = await createClient()
    const { error } = await supabase
      .from('orders')
      .update({ status: parsed.data.status })
      .eq('id', parsed.data.orderId)

    if (error) return fail(error.message)

    revalidatePath('/admin/orders')
    revalidatePath(`/admin/orders/${orderId}`)
    revalidatePath('/admin')
    return ok(null)
  } catch (error) {
    logServerError('updateOrderStatus', error)
    return fail(error)
  }
}

/** Records that you opened WhatsApp for this order, so you don't double-message. */
export async function markWhatsAppSentAction(orderId: string): Promise<ActionResult<null>> {
  try {
    await assertAdmin()
    const supabase = await createClient()
    const { error } = await supabase
      .from('orders')
      .update({ whatsapp_sent_at: new Date().toISOString() })
      .eq('id', orderId)
    if (error) return fail(error.message)

    revalidatePath(`/admin/orders/${orderId}`)
    revalidatePath('/admin/orders')
    return ok(null)
  } catch (error) {
    logServerError('markWhatsAppSent', error)
    return fail(error)
  }
}

export async function deleteOrderAction(orderId: string): Promise<ActionResult<null>> {
  try {
    await assertAdmin()
    const supabase = await createClient()
    const { error } = await supabase.from('orders').delete().eq('id', orderId)
    if (error) return fail(error.message)
    revalidatePath('/admin/orders')
    return ok(null)
  } catch (error) {
    logServerError('deleteOrder', error)
    return fail(error)
  }
}
