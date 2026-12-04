interface AuthFormSkeletonProps {
  title?: string;
  fieldCount?: number;
}

export default function AuthFormSkeleton({ title = 'Memuat form...', fieldCount = 2 }: AuthFormSkeletonProps) {
  return (
    <div role="status" aria-label={title} className="animate-pulse space-y-5 p-6 sm:p-8">
      <div className="flex justify-center">
        <div className="h-9 w-36 rounded-md bg-slate-200" />
      </div>
      <div className="space-y-2 text-center">
        <div className="mx-auto h-6 w-3/5 rounded-full bg-slate-200" />
        <div className="mx-auto h-3 w-4/5 rounded-full bg-slate-100" />
      </div>
      <div className="space-y-4">
        {Array.from({ length: fieldCount }, (_, field) => (
          <div key={field} className="space-y-2">
            <div className="h-3 w-20 rounded-full bg-slate-200" />
            <div className="h-11 rounded-xl border border-slate-100 bg-slate-100" />
          </div>
        ))}
        <div className="h-11 rounded-full bg-blue-200" />
      </div>
      <span className="sr-only">{title}</span>
    </div>
  );
}
