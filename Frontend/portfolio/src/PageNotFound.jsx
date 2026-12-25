import { Link, useNavigate, useLocation } from "react-router-dom";

export default function PageNotFound() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  return (
    <main className="min-h-[85vh] bg-bg px-5 py-16 font-sans text-text sm:px-8 lg:px-10">
      <div className="mx-auto flex min-h-[65vh] max-w-6xl flex-col justify-center">
        <p className="mb-5 font-mono text-xs uppercase tracking-widest text-muted">
          Error 404 / Route unresolved
        </p>
        <div className="grid gap-8 border-y border-border py-8 md:grid-cols-12 md:items-end md:py-12">
          <h1 className="font-display text-8xl font-bold leading-[0.85] tracking-tight text-text sm:text-9xl md:col-span-5">
            404
          </h1>
          <div className="md:col-span-7">
            <h2 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Destination not found
            </h2>
            <p className="mt-4 max-w-xl leading-relaxed text-muted">
              The requested coordinate has drifted off the digital grid. It may have
              been relocated, renamed, or perhaps dissolved into hyperspace.
            </p>
          </div>
        </div>

        <section
          aria-label="Route diagnostics"
          className="my-8 border border-border bg-surface p-4 font-mono text-xs leading-6 text-muted sm:p-5 sm:text-sm"
        >
          <p className="mb-3 border-b border-border pb-2 text-[11px] uppercase tracking-widest">
            diagnostics.log / HTTP 404
          </p>
          <p>
            <span className="text-accent">$</span> fetch --route &quot;{location.pathname}&quot;
          </p>
          <p>&gt; Error: Route target not registered in application graph</p>
          <p>&gt; Status: 404 // Page missing or archived</p>
          <p>&gt; Suggestion: Return home or explore active directories below</p>
        </section>

        <nav
          aria-label="Page not found navigation"
          className="flex flex-wrap items-center gap-x-6 gap-y-4 font-mono text-xs uppercase tracking-widest"
        >
          <Link
            to="/"
            className="rounded-[5px] bg-accent px-5 py-3 text-on-accent transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Return home →
          </Link>
          <Link
            to="/projects"
            className="text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Explore projects ↗
          </Link>
          <Link
            to="/blogs"
            className="text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Read blogs ↗
          </Link>
          <button
            type="button"
            onClick={handleGoBack}
            className="text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            ← Go back
          </button>
        </nav>

        <p className="mt-10 border-t border-border pt-5 font-mono text-[11px] uppercase tracking-widest text-muted">
          Need help finding something? Navigate using the top menu.
        </p>
      </div>
    </main>
  );
}
