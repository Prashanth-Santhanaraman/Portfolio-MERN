import { Link } from "react-router-dom";

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-border bg-bg text-text">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16 lg:px-10">
        <div className="grid gap-12 border-b border-border pb-12 md:grid-cols-12 md:gap-8">
          <section className="md:col-span-7">
            <p className="mb-5 font-mono text-xs uppercase tracking-widest text-muted">
              Contact
            </p>
            <h2 className="font-display text-4xl font-bold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
              Have a project in mind?
              <br />
              Let&apos;s talk.
            </h2>
            <a
              href="mailto:prashanth.santhanaraman@gmail.com"
              className="group mt-8 inline-block break-words border-b border-border pb-2 font-display text-xl font-medium leading-relaxed text-text transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:text-2xl"
            >
              prashanth.santhanaraman@gmail.com
            </a>
          </section>

          <div className="grid grid-cols-2 gap-8 md:col-span-5 md:pt-1">
            <nav aria-label="Footer navigation">
              <h3 className="mb-5 font-mono text-xs uppercase tracking-widest text-muted">
                Navigate
              </h3>
              <ul className="space-y-3 font-mono text-xs uppercase tracking-widest">
                <li>
                  <Link
                    to="/"
                    className="text-muted transition-colors duration-200 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    Home →
                  </Link>
                </li>
                <li>
                  <Link
                    to="/projects"
                    className="text-muted transition-colors duration-200 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    Projects →
                  </Link>
                </li>
                <li>
                  <Link
                    to="/blogs"
                    className="text-muted transition-colors duration-200 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    Writing →
                  </Link>
                </li>
              </ul>
            </nav>

            <nav aria-label="Social profiles">
              <h3 className="mb-5 font-mono text-xs uppercase tracking-widest text-muted">
                Elsewhere
              </h3>
              <ul className="space-y-3 font-mono text-xs uppercase tracking-widest">
                <li>
                  <a
                    href="https://www.linkedin.com/in/prashanth-santhanaraman/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-muted transition-colors duration-200 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    LinkedIn ↗
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/prashanth-santhanaraman"
                    target="_blank"
                    rel="noreferrer"
                    className="text-muted transition-colors duration-200 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    GitHub ↗
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.geeksforgeeks.org/user/prashanth_santhanaraman/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-muted transition-colors duration-200 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    GeeksforGeeks ↗
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-5 font-mono text-[11px] uppercase tracking-widest text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {currentYear} Prashanth Santhanaraman</p>
          <button
            type="button"
            onClick={scrollToTop}
            className="w-fit transition-colors duration-200 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
