import { cn } from '@/lib/cn'

export function Table({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className="overflow-x-auto border border-[color:var(--color-line)] bg-[color:var(--color-paper)] [&_thead]:bg-[color:var(--color-paper-alt)]/60">
      <table className={cn('w-full text-sm min-w-[640px]', className)}>{children}</table>
    </div>
  )
}

export function Th({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <th
      scope="col"
      className={cn(
        'type-label text-left text-[color:var(--color-ink-muted)] px-4 py-3.5 border-b border-[color:var(--color-line)] whitespace-nowrap',
        className,
      )}
    >
      {children}
    </th>
  )
}

export function Td({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <td className={cn('px-4 py-3.5 align-middle', className)}>{children}</td>
}

export function Tr({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <tr className={cn('border-b border-[color:var(--color-line)] last:border-0 hover:bg-[color:var(--color-paper-alt)] transition-colors', className)}>
      {children}
    </tr>
  )
}

export function TableEmpty({
  colSpan, title, description,
}: {
  colSpan: number
  title: string
  description?: string
}) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-16 text-center">
        <p className="text-sm">{title}</p>
        {description && (
          <p className="type-caption mt-2 text-[color:var(--color-ink-faint)]">{description}</p>
        )}
      </td>
    </tr>
  )
}
