'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createOrderAction } from '@/actions/orders.public'
import { orderFormSchema, type OrderFormValues } from '@/lib/validation/order.schema'
import { Field, Input, Textarea } from '@/components/ui/field'
import { Spinner } from '@/components/ui/states'

interface OrderFormProps {
  productId: string
  variantId: string
  quantity: number
  size: string
  color: string
}

/**
 * Note: no <form> action to an API route, no fetch to a public endpoint.
 * Submission goes straight to a Server Action, which re-validates with the
 * same Zod schema the browser used, then calls create_order() where the
 * database validates a third time and recomputes the price.
 */
export function OrderForm({ productId, variantId, quantity, size, color }: OrderFormProps) {
  const router = useRouter()
  const [formError, setFormError] = useState<string | null>(null)
  const [sameAsPhone, setSameAsPhone] = useState(true)

  const {
    register, handleSubmit, formState: { errors, isSubmitting }, setError, watch, setValue,
  } = useForm<OrderFormValues>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      productId, variantId, quantity,
      fullName: '', phone: '', whatsapp: '', city: '', address: '', note: '', website: '',
    },
  })

  const phone = watch('phone')

  // The WhatsApp field is hidden while this is checked, so react-hook-form
  // never sees it edited — without this it sits at its empty default,
  // fails validation on submit, and that error has nowhere to render since
  // the field itself isn't on screen. Keep it mirrored live instead of only
  // copying it at the moment the checkbox is toggled.
  useEffect(() => {
    if (sameAsPhone) setValue('whatsapp', phone, { shouldValidate: false })
  }, [sameAsPhone, phone, setValue])

  async function onSubmit(values: OrderFormValues) {
    setFormError(null)

    const payload = sameAsPhone ? { ...values, whatsapp: values.phone } : values
    const result = await createOrderAction(payload)

    if (!result.ok) {
      if (result.fieldErrors) {
        for (const [field, messages] of Object.entries(result.fieldErrors)) {
          setError(field as keyof OrderFormValues, { message: messages[0] })
        }
      }
      setFormError(result.error)
      return
    }

    router.push(`/order-success/${result.data.id}`)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
      <input type="hidden" {...register('productId')} />
      <input type="hidden" {...register('variantId')} />
      <input type="hidden" {...register('quantity')} />

      {/* Honeypot. Off-screen rather than display:none, which some bots skip. */}
      <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Leave this empty</label>
        <input id="website" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        <Field label="Full name" required error={errors.fullName?.message}>
          {(props) => (
            <Input {...props} {...register('fullName')} autoComplete="name" placeholder="Sarah El Amrani" />
          )}
        </Field>

        <Field label="City" required error={errors.city?.message}>
          {(props) => (
            <Input {...props} {...register('city')} autoComplete="address-level2" placeholder="Tangier" />
          )}
        </Field>
      </div>

      <Field
        label="Phone number"
        required
        error={errors.phone?.message}
        hint="06 12 34 56 78 or +212 6 12 34 56 78"
      >
        {(props) => (
          <Input {...props} {...register('phone')} type="tel" inputMode="tel" autoComplete="tel" placeholder="0612345678" />
        )}
      </Field>

      <div>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={sameAsPhone}
            onChange={(e) => {
              setSameAsPhone(e.target.checked)
              if (e.target.checked) setValue('whatsapp', phone)
            }}
            className="h-4 w-4 accent-[color:var(--color-ink)]"
          />
          <span className="type-caption">My WhatsApp number is the same</span>
        </label>

        {!sameAsPhone && (
          <div className="mt-5">
            <Field label="WhatsApp number" required error={errors.whatsapp?.message}>
              {(props) => (
                <Input {...props} {...register('whatsapp')} type="tel" inputMode="tel" placeholder="0612345678" />
              )}
            </Field>
          </div>
        )}
      </div>

      <Field
        label="Delivery address"
        required
        error={errors.address?.message}
        hint="Street, building, floor, and a landmark if it helps the courier find you."
      >
        {(props) => <Textarea {...props} {...register('address')} rows={3} autoComplete="street-address" />}
      </Field>

      <Field label="Note (optional)" error={errors.note?.message}>
        {(props) => (
          <Textarea {...props} {...register('note')} rows={2} placeholder="Anything we should know about this order" />
        )}
      </Field>

      <div className="pt-2">
        <p className="type-caption text-[color:var(--color-ink-muted)]">
          Ordering {color} · {size} · ×{quantity}
        </p>

        <button type="submit" disabled={isSubmitting} className="btn-solid type-label w-full py-5 mt-4">
          {isSubmitting ? <><Spinner /> Placing order</> : 'Place order'}
        </button>

        {formError && (
          <p role="alert" className="type-caption mt-4 text-[color:var(--color-accent)]">
            {formError}
          </p>
        )}

        <p className="type-caption mt-5 text-[color:var(--color-ink-faint)]">
          We use your details only to deliver this order. No account is created.
        </p>
      </div>
    </form>
  )
}
