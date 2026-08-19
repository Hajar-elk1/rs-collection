import { z } from 'zod'
import { nonEmpty, phoneSchema, uuidSchema } from './shared'

/**
 * Note what is NOT here: price. The customer never submits a price, and
 * create_order() recomputes it from the database. A tampered form cannot
 * change what an order costs.
 */
export const orderFormSchema = z.object({
  productId: uuidSchema,
  variantId: uuidSchema,

  fullName: z
    .string().trim()
    .min(2, 'Enter your full name')
    .max(120, 'That name is too long'),

  phone: phoneSchema,
  whatsapp: phoneSchema,

  city: nonEmpty('your city', 80),

  address: z
    .string().trim()
    .min(5, 'Enter a delivery address we can find')
    .max(400, 'That address is too long'),

  quantity: z.coerce
    .number()
    .int('Quantity must be a whole number')
    .min(1, 'Order at least one')
    .max(20, 'For orders above 20, message us on WhatsApp'),

  note: z.string().trim().max(500, 'Keep the note under 500 characters').optional(),

  /** Honeypot. Bots fill it, humans never see it. */
  website: z.string().max(0).optional(),
})

export type OrderFormValues = z.input<typeof orderFormSchema>
export type OrderFormParsed = z.output<typeof orderFormSchema>

/** Same-number convenience: used by the form's "same as phone" toggle. */
export const orderStatusUpdateSchema = z.object({
  orderId: uuidSchema,
  status: z.enum(['pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled']),
})
