export function EventGridSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-2" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-52 rounded-3xl border border-pista-200/70 bg-white animate-pulse flex overflow-hidden"
        >
          <div className="w-24 sm:w-28 bg-stub-blend/60 border-r border-dashed border-pista-200" />
          <div className="flex-1 p-6 space-y-4">
            <div className="flex justify-between">
              <div className="h-5 w-20 rounded-full bg-blush-100" />
              <div className="h-4 w-20 rounded bg-pista-100" />
            </div>
            <div className="h-6 w-3/4 rounded-lg bg-pista-100" />
            <div className="space-y-2">
              <div className="h-4 w-1/2 rounded bg-blush-100/80" />
              <div className="h-4 w-1/3 rounded bg-pista-100/80" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
