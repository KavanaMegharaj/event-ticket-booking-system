export function EventGridSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-56 rounded-3xl border border-pista-200/70 bg-gradient-to-br from-blush-50/70 via-white to-pista-50/70 animate-pulse p-5 space-y-4"
        >
          <div className="flex justify-between">
            <div className="h-5 w-20 rounded-full bg-blush-100" />
            <div className="h-5 w-24 rounded-md bg-pista-100" />
          </div>
          <div className="h-6 w-3/4 rounded-lg bg-pista-100" />
          <div className="space-y-2">
            <div className="h-4 w-2/3 rounded bg-blush-100/80" />
            <div className="h-4 w-1/2 rounded bg-pista-100/80" />
          </div>
        </div>
      ))}
    </div>
  );
}
