interface SkeletonBlockProps {
  className: string;
}

function SkeletonBlock({ className }: SkeletonBlockProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse motion-reduce:animate-none rounded-lg bg-[#F1F5F9] ${className}`}
    />
  );
}

export default function ProductDetailSkeleton() {
  return (
    <div
      role="status"
      aria-label="Memuat detail produk"
      aria-busy="true"
      className="mx-auto max-w-6xl space-y-5 px-3 pb-32 pt-4 sm:space-y-8 sm:px-6 sm:py-8 lg:px-8 lg:pb-8"
    >
      <span className="sr-only">Memuat detail produk...</span>

      <div className="flex items-center gap-2.5">
        <SkeletonBlock className="h-8 w-20 rounded-xl sm:w-36" />
        <SkeletonBlock className="h-3 w-28 sm:w-52" />
      </div>

      <div className="grid grid-cols-1 items-start gap-4 sm:gap-6 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-2.5 sm:space-y-4 lg:col-span-5 lg:sticky lg:top-24">
          <SkeletonBlock className="aspect-square w-full rounded-2xl sm:rounded-3xl" />
          <div className="flex gap-2">
            {[1, 2, 3].map((item) => (
              <SkeletonBlock key={item} className="h-12 w-12 shrink-0 rounded-lg sm:h-16 sm:w-16 sm:rounded-xl" />
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-3.5 shadow-sm sm:space-y-6 sm:rounded-3xl sm:p-8 lg:col-span-7">
          <div className="space-y-3 border-b border-[#E2E8F0] pb-4 sm:pb-5">
            <div className="flex items-center justify-between gap-3">
              <SkeletonBlock className="h-6 w-28 rounded-full" />
              <SkeletonBlock className="h-4 w-16" />
            </div>
            <SkeletonBlock className="h-5 w-32" />
            <SkeletonBlock className="h-6 w-4/5 sm:h-7" />
            <SkeletonBlock className="h-4 w-28" />
          </div>

          <div className="space-y-3">
            <SkeletonBlock className="h-4 w-40" />
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div key={item} className="space-y-3 rounded-xl border border-[#E2E8F0] p-3 sm:rounded-2xl sm:p-3.5">
                  <SkeletonBlock className="h-4 w-3/4" />
                  <SkeletonBlock className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-[#E2E8F0] pt-4 sm:pt-6">
            <SkeletonBlock className="h-4 w-36" />
            <div className="flex gap-2">
              <SkeletonBlock className="h-9 flex-1 rounded-xl" />
              <SkeletonBlock className="h-9 flex-1 rounded-xl" />
            </div>
          </div>

          <div className="space-y-4 border-t border-[#E2E8F0] pt-4 sm:pt-6">
            <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 sm:rounded-2xl sm:p-4">
              <div className="space-y-2">
                <SkeletonBlock className="h-4 w-16" />
                <SkeletonBlock className="h-3 w-28" />
              </div>
              <SkeletonBlock className="h-9 w-28 rounded-xl" />
            </div>
            <div className="space-y-2">
              <SkeletonBlock className="h-4 w-48" />
              <SkeletonBlock className="h-16 w-full rounded-xl sm:rounded-2xl" />
            </div>
            <div className="hidden items-center justify-end gap-4 border-t border-[#E2E8F0] pt-4 lg:flex">
              <SkeletonBlock className="h-10 w-32" />
              <SkeletonBlock className="h-12 w-48 rounded-full" />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-3 sm:rounded-3xl sm:p-4">
        {[1, 2, 3].map((item) => (
          <div key={item} className="flex items-center justify-between rounded-xl border border-[#E2E8F0] px-3 py-3 sm:px-4">
            <SkeletonBlock className="h-4 w-40 sm:w-56" />
            <SkeletonBlock className="h-4 w-4 rounded-full" />
          </div>
        ))}
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white p-3 shadow-lg lg:hidden sm:p-4">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3">
          <div className="space-y-2">
            <SkeletonBlock className="h-3 w-20" />
            <SkeletonBlock className="h-4 w-28" />
          </div>
          <SkeletonBlock className="h-10 max-w-[200px] flex-1 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
