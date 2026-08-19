import Link from 'next/link'
import { cn } from '@/lib/cn'

type Variant = 'solid' | 'outline' | 'ghost'
type Size = 'sm' | 'md'

const base = 'type-label inline-flex items-center justify-center gap-2.5 disabled:opacity-40 disabled:cursor-not-allowed'
const sizes: Record<Size, string> = {
  sm: 'px-4 py-2.5',
  md: 'px-8 py-4',
}
const variants: Record<Variant, string> = {
  solid: 'btn-solid',
  outline: 'btn-outline',
  ghost: 'text-[color:var(--color-ink-muted)] hover:text-[color:var(--color-ink)] transition-colors',
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

export function Button({ variant = 'solid', size = 'md', className, ...props }: ButtonProps) {
  return (
    <button
      className={cn(base, variants[variant], variant !== 'ghost' && sizes[size], className)}
      {...props}
    />
  )
}

interface ButtonLinkProps extends React.ComponentProps<typeof Link> {
  variant?: Variant
  size?: Size
}

export function ButtonLink({ variant = 'solid', size = 'md', className, ...props }: ButtonLinkProps) {
  return (
    <Link
      className={cn(base, variants[variant], variant !== 'ghost' && sizes[size], className)}
      {...props}
    />
  )
}
