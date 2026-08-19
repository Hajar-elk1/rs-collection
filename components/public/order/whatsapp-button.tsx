'use client'

import { MessageCircle } from 'lucide-react'
import { whatsappLink } from '@/lib/whatsapp'

/**
 * Customer → Brand.
 *
 * Click-to-chat cannot send a message on your behalf. What this does is open
 * WhatsApp with the order summary pre-filled so the customer taps send —
 * which opens the conversation thread on your side. That thread is the
 * commercially useful outcome.
 */
export function WhatsAppButton({
  brandNumber, message, label = 'Confirm on WhatsApp', variant = 'solid',
}: {
  brandNumber: string
  message: string
  label?: string
  variant?: 'solid' | 'outline'
}) {
  if (!brandNumber) return null

  return (
    <a
      href={whatsappLink(brandNumber, message)}
      target="_blank"
      rel="noopener noreferrer"
      className={`${variant === 'solid' ? 'btn-solid' : 'btn-outline'} type-label w-full py-5`}
    >
      <MessageCircle size={15} strokeWidth={1.5} aria-hidden />
      {label}
    </a>
  )
}
