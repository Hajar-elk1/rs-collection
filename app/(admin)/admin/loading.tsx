import { Skeleton } from '@/components/ui/states'

export default function AdminLoading() {
  return (
    <div className="p-5 lg:px-10 lg:py-8 space-y-6">
      <Skeleton className="h-6 w-40" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <Skeleton className="h-64" />
    </div>
  )
}
