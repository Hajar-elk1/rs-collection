'use client'

import { useState, useTransition } from 'react'
import { MessageCircle } from 'lucide-react'
import { updateOrderStatusAction, markWhatsAppSentAction } from '@/actions/orders.admin'
import { whatsappLink } from '@/lib/whatsapp'
import { useToast } from '@/components/ui/toast'
import { Spinner } from '@/components/ui/states'
import { ORDER_STATUSES, type OrderStatus } from '@/types'

export function OrderStatusControl({
  orderId, current,
}: {
  orderId: string
  current: OrderStatus
}) {
  const [status, setStatus] = useState<OrderStatus>(current)
  const [pending, startTransition] = useTransition()
  const toast = useToast()

  function change(next: OrderStatus) {
    const previous = status
    setStatus(next)                                   // optimistic

    startTransition(async () => {
      const result = await updateOrderStatusAction(orderId, next)
      if (!result.ok) {
        setStatus(previous)                           // roll back on failure
        toast(result.error, 'error')
        return
      }
      toast(`Marked ${next}`)
    })
  }

  return (
    <div>
      <p className="type-label text-[color:var(--color-ink-faint)]">Status</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {ORDER_STATUSES.map((option) => (
          <button
            key={option}
            type="button"
            disabled={pending}
            onClick={() => change(option)}
            aria-pressed={status === option}
            className={`type-label px-3 py-2.5 border transition-colors disabled:opacity-50 ${
              status === option
                ? 'bg-[color:var(--color-ink)] text-[color:var(--color-paper)] border-[color:var(--color-ink)]'
                : 'border-[color:var(--color-line)] text-[color:var(--color-ink-muted)] hover:border-[color:var(--color-ink)]'
            }`}
          >
            {option}
          </button>
        ))}
        {pending && <span className="self-center"><Spinner /></span>}
      </div>
    </div>
  )
}

/**
 * Brand → Customer.
 *
 * Opens WhatsApp on your device with the confirmation already written. You
 * press send. Click-to-chat cannot send it for you — the button says
 * "Open WhatsApp" rather than "Send" because that is what actually happens.
 */
export function WhatsAppCustomerButton({
  orderId, customerWhatsapp, message, sentAt,
}: {
  orderId: string
  customerWhatsapp: string
  message: string
  sentAt: string | null
}) {
  const [, startTransition] = useTransition()

  return (
    <div>
      <a
        href={whatsappLink(customerWhatsapp, message)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => startTransition(() => { void markWhatsAppSentAction(orderId) })}
        className="btn-solid type-label w-full py-4"
      >
        <MessageCircle size={14} strokeWidth={1.5} aria-hidden />
        Open WhatsApp
      </a>
      <p className="type-caption mt-2.5 text-[color:var(--color-ink-faint)]">
        {sentAt
          ? 'You already opened this conversation.'
          : 'Opens the chat with the confirmation pre-written. You press send.'}
      </p>
    </div>
  )
}
