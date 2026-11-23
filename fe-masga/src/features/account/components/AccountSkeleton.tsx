export default function AccountSkeleton() {
  return (
    <div
      aria-label="Memuat pengaturan akun"
      aria-busy="true"
      className="mx-auto w-full max-w-6xl animate-pulse px-3 py-4 sm:px-6 sm:py-8 lg:py-12"
    >
      <div className="mb-5 h-6 w-44 rounded-lg bg-slate-200 sm:mb-8 sm:h-8 sm:w-56" />
      <div className="mb-4 h-4 w-64 max-w-full rounded bg-slate-200 sm:mb-6 sm:h-5 sm:w-80" />
      <div className="grid gap-3 sm:gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className="h-36 rounded-xl bg-slate-200 sm:h-52 sm:rounded-2xl" />
        <div className="space-y-4 rounded-2xl bg-white p-4 shadow-sm sm:space-y-5 sm:p-6">
          <div className="h-6 w-40 rounded bg-slate-200" />
          <div className="h-10 rounded-xl bg-slate-100 sm:h-12" />
          <div className="h-10 rounded-xl bg-slate-100 sm:h-12" />
          <div className="h-10 rounded-xl bg-slate-100 sm:h-12" />
          <div className="ml-auto h-9 w-32 rounded-full bg-slate-200 sm:h-11 sm:w-40" />
        </div>
      </div>
      <div className="mt-5 grid gap-3 sm:mt-8 sm:gap-4 md:grid-cols-2">
        <div className="h-48 rounded-2xl bg-slate-200" />
        <div className="h-48 rounded-2xl bg-slate-200" />
      </div>
    </div>
  );
}
