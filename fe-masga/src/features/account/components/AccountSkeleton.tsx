export default function AccountSkeleton() {
  return (
    <div
      aria-label="Memuat pengaturan akun"
      aria-busy="true"
      className="mx-auto w-full max-w-6xl animate-pulse px-4 py-8 sm:px-6 lg:py-12"
    >
      <div className="mb-8 h-8 w-56 rounded-lg bg-slate-200" />
      <div className="mb-6 h-5 w-80 max-w-full rounded bg-slate-200" />
      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className="h-52 rounded-2xl bg-slate-200" />
        <div className="space-y-5 rounded-2xl bg-white p-6 shadow-sm">
          <div className="h-6 w-40 rounded bg-slate-200" />
          <div className="h-12 rounded-xl bg-slate-100" />
          <div className="h-12 rounded-xl bg-slate-100" />
          <div className="h-12 rounded-xl bg-slate-100" />
          <div className="ml-auto h-11 w-40 rounded-full bg-slate-200" />
        </div>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="h-48 rounded-2xl bg-slate-200" />
        <div className="h-48 rounded-2xl bg-slate-200" />
      </div>
    </div>
  );
}
