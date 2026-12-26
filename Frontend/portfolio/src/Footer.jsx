import { Link } from "react-router-dom";

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const currentYear = new Date().getFullYear();
  const linkStyle =
    "inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-wider text-muted underline-offset-4 transition-colors duration-200 hover:text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none motion-reduce:transform-none";

  return (
    <footer className="mt-20 border-t border-border bg-bg font-sans text-text">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
        <div className="motion-safe:animate-fade-in-up">
          <div className="pb-12">
            <h2 className="max-w-5xl font-display text-4xl font-bold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
              Have a project in mind<span className="text-accent">?</span>
              <br />
              Let&apos;s talk<span className="text-accent">.</span>
            </h2>

            <div className="mt-6 flex flex-col items-start gap-5 md:flex-row md:items-end md:justify-between">
              <div className="w-full min-w-0 md:w-auto">
                <a
                  href="mailto:prashanth.santhanaraman@gmail.com"
                  className="block min-h-11 max-w-full break-words font-display text-xl font-medium leading-relaxed text-accent underline decoration-1 underline-offset-4 transition-colors duration-200 hover:text-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none motion-reduce:transform-none sm:text-2xl"
                >
                  prashanth.santhanaraman@gmail.com
                </a>

                <div className="mt-4 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-[4px] bg-accent"
                  />
                  <span>Available for work</span>
                </div>
              </div>

              <a
                href="https://www.linkedin.com/in/prashanth-santhanaraman/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-[5px] bg-accent px-5 py-3 font-mono text-xs uppercase tracking-wider text-on-accent transition-colors duration-200 hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none motion-reduce:transform-none"
              >
                Connect on LinkedIn
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 border-t border-border py-10 md:grid-cols-2 md:gap-8">
            <p className="w-full max-w-xl text-sm leading-relaxed text-muted">
              Full Stack MERN Developer crafting elegant, scalable web
              applications with clean architecture, thoughtful user experience,
              and modern technology.
            </p>

            <nav aria-label="Footer" className="grid grid-cols-2 gap-8">
              <div>
                <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-text">
                  Navigation
                </h3>
                <ul className="flex flex-col">
                  <li>
                    <Link to="/" className={linkStyle}>
                      Home
                    </Link>
                  </li>
                  <li>
                    <Link to="/projects" className={linkStyle}>
                      Projects
                    </Link>
                  </li>
                  <li>
                    <Link to="/blogs" className={linkStyle}>
                      Blogs &amp; Articles
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-text">
                  Connect
                </h3>
                <ul className="flex flex-col">
                  <li>
                    <a
                      href="https://www.linkedin.com/in/prashanth-santhanaraman/"
                      target="_blank"
                      rel="noreferrer"
                      className={linkStyle}
                    >
                      LinkedIn
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://github.com/prashanth-santhanaraman"
                      target="_blank"
                      rel="noreferrer"
                      className={linkStyle}
                    >
                      GitHub
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.geeksforgeeks.org/user/prashanth_santhanaraman/"
                      target="_blank"
                      rel="noreferrer"
                      className={linkStyle}
                    >
                      GeeksforGeeks
                    </a>
                  </li>
                </ul>
              </div>
            </nav>
          </div>

          <div className="flex flex-col gap-4 border-t border-border pt-6 font-mono text-xs uppercase tracking-wider text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>© {currentYear} Prashanth Santhanaraman</p>
            <p>Built with MERN &amp; Tailwind</p>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex min-h-11 w-fit items-center rounded-[5px] border border-border px-3 transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none motion-reduce:transform-none"
            >
              Back to top ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
