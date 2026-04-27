export function SkeletonCard() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm p-4">
      <div className="absolute inset-0 shimmer" />
      <div className="bg-muted mx-auto mb-3 h-24 w-24 rounded-lg" />
      <div className="bg-muted mx-auto mb-2 h-4 w-20 rounded" />
      <div className="bg-muted mx-auto mb-3 h-3 w-12 rounded" />
      <div className="flex justify-center gap-1">
        <div className="bg-muted h-5 w-12 rounded-full" />
        <div className="bg-muted h-5 w-12 rounded-full" />
      </div>
    </div>
  )
}
