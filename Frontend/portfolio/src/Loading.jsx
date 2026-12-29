export default function Loading() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-bg px-6"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Loading content</span>
      <div className="w-full max-w-xs animate-loading-enter motion-reduce:animate-none">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted">
          <span>Loading</span>
          <span aria-hidden="true" className="text-accent">...</span>
        </div>

        <div className="mt-5 h-0.5 overflow-hidden bg-border">
          <div className="h-full w-[30%] animate-loading-progress bg-accent motion-reduce:animate-none" />
        </div>

        <div className="mt-7 space-y-3" aria-hidden="true">
          <div className="h-3 w-full animate-loading-skeleton rounded-sm bg-border motion-reduce:animate-none" />
          <div className="h-3 w-4/5 animate-loading-skeleton rounded-sm bg-border motion-reduce:animate-none" />
          <div className="h-3 w-3/5 animate-loading-skeleton rounded-sm bg-border motion-reduce:animate-none" />
        </div>
      </div>
    </div>
  );
}
