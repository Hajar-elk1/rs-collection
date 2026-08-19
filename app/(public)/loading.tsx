import { Skeleton } from '@/components/ui/states'

export default function Loading() {
  return (
    <div className="shell section-y">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-14 w-3/4 max-w-xl mt-6" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-16">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i}>
            <Skeleton className="aspect-[4/5]" />
            <Skeleton className="h-3 w-2/3 mt-4" />
          </div>
        ))}
      </div>
    </div>
  )
}
