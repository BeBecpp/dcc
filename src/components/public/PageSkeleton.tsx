/** Generic skeleton for public pages while server data loads. */
export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Ачаалж байна…</span>
      <div className="bg-paper-2">
        <div className="container-x py-16 sm:py-20 lg:py-24">
          <div className="skeleton h-3 w-32" />
          <div className="skeleton mt-6 h-12 w-full max-w-2xl sm:h-16" />
          <div className="skeleton mt-4 h-12 w-2/3 max-w-xl sm:h-16" />
          <div className="skeleton mt-8 h-5 w-full max-w-xl" />
          <div className="skeleton mt-3 h-5 w-4/5 max-w-lg" />
        </div>
      </div>
      <div className="container-x py-14">
        <div className="flex gap-2">
          {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-10 w-28 rounded-full" />)}
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="overflow-hidden rounded-[var(--radius-card)] bg-white ring-1 ring-line">
              <div className="skeleton aspect-[16/10] rounded-none" />
              <div className="space-y-3 p-6">
                <div className="skeleton h-5 w-20 rounded-full" />
                <div className="skeleton h-6 w-11/12" />
                <div className="skeleton h-4 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
