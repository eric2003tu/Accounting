type BrandLoadingScreenProps = {
  /** What is loading, e.g. "Loading dashboard". */
  title?: string;
};

/** A quiet loading state: a small spinner and one short line. */
export default function BrandLoadingScreen({ title = 'Loading' }: BrandLoadingScreenProps) {
  return (
    <div role="status" className="flex min-h-screen flex-col items-center justify-center gap-3 px-4">
      <span
        aria-hidden
        className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-slate-500"
      />
      <p className="text-sm text-slate-500">{title}…</p>
    </div>
  );
}
