export function SkeletonLoader({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-[#1F3529]/60 ${className}`}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-2xl border border-[#1F3529] bg-[#151D19] p-4"
          >
            <SkeletonLoader className="h-4 w-24 mb-3" />
            <SkeletonLoader className="h-8 w-16" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 h-80 rounded-2xl border border-[#1F3529] bg-[#151D19] p-5">
          <SkeletonLoader className="h-full w-full" />
        </div>
        <div className="h-80 rounded-2xl border border-[#1F3529] bg-[#151D19] p-5">
          <SkeletonLoader className="h-full w-full" />
        </div>
      </div>
    </div>
  );
}
