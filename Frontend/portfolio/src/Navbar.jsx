import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LuDownload,
  LuSun,
  LuMoon,
  LuMenu,
  LuX,
  LuSearch,
} from "react-icons/lu";
import CommandPalette from "./components/CommandPalette";

export default function Navbar() {
  const location = useLocation();
  const currentPath = location.pathname;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [theme, setTheme] = useState(() => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("portfolio-theme");
      if (savedTheme) return savedTheme;
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return "light";
  });

  // Apply theme to html root
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
      root.setAttribute("data-theme", "dark");
    } else {
      root.classList.remove("dark");
      root.setAttribute("data-theme", "light");
    }
    localStorage.setItem("portfolio-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Scroll detection for dynamic header styling
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentPath]);

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const navLinks = [
    { name: "Home", path: "/", exact: true },
    { name: "Projects", path: "/projects" },
    { name: "Blogs", path: "/blogs" },
  ];

  const isLinkActive = (link) => {
    if (link.exact) return currentPath === link.path;
    return currentPath.startsWith(link.path);
  };

  return (
    <header className="portfolio-home sticky top-0 z-50 border-b border-hairline bg-page/95 text-ink backdrop-blur-md transition-colors duration-300">
      <nav
        className={`mx-auto max-w-6xl px-5 transition-all duration-300 sm:px-8 lg:px-10 ${
          isScrolled ? "py-2.5" : "py-3.5"
        }`}
        aria-label="Main Navigation"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center">
            <Link
              to="/"
              className="group flex items-baseline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              aria-label="Prashanth Portfolio Home"
            >
              <span className="home-heading text-lg font-bold tracking-[-0.04em] text-ink transition-colors group-hover:text-accent sm:text-xl">
                Prashanth<span className="text-accent">.</span>
              </span>
            </Link>
          </div>

          <div className="hidden md:flex items-center">
            <ul className="flex items-center gap-5 lg:gap-8">
              {navLinks.map((link) => {
                const active = isLinkActive(link);
                return (
                  <li key={link.name}>
                    <Link
                      to={link.path}
                      className={`inline-flex min-h-10 items-center border-b text-[11px] font-medium uppercase tracking-[0.12em] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                        active
                          ? "border-accent text-accent"
                          : "border-transparent text-muted hover:border-hairline hover:text-ink"
                      }`}
                    >
                      <span>{link.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setCommandPaletteOpen(true)}
              type="button"
              className="inline-flex min-h-10 items-center gap-2 rounded-[5px] border border-hairline px-2.5 text-muted transition-colors duration-200 hover:bg-surface hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-3"
              aria-label="Open command palette (Ctrl+K)"
              title="Command Palette (Ctrl+K / ⌘K)"
            >
              <LuSearch className="h-3.5 w-3.5" />
              <kbd className="hidden rounded-[3px] border border-hairline bg-page px-1.5 py-0.5 font-mono text-[10px] text-muted sm:inline-block">
                Ctrl K
              </kbd>
            </button>

            <button
              onClick={toggleTheme}
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[5px] border border-hairline text-muted transition-colors duration-200 hover:bg-surface hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? (
                <LuSun className="h-4 w-4 text-accent transition-transform duration-300 hover:rotate-45" />
              ) : (
                <LuMoon className="h-4 w-4 transition-transform duration-300 hover:-rotate-12" />
              )}
            </button>

            <a
              href="/Profile.pdf"
              target="_blank"
              rel="noreferrer"
              className="hidden min-h-10 items-center gap-2 rounded-[5px] bg-accent px-4 text-xs font-semibold text-on-accent transition-colors duration-200 hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:inline-flex"
            >
              <LuDownload className="text-sm" />
              <span>Resume</span>
            </a>

            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[5px] border border-hairline text-muted transition-colors hover:bg-surface hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:hidden"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <LuX className="h-5 w-5" /> : <LuMenu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="mt-3 space-y-2 border-t border-hairline pb-2 pt-3 md:hidden">
            <ul className="divide-y divide-hairline">
              {navLinks.map((link) => {
                const active = isLinkActive(link);
                return (
                  <li key={link.name}>
                    <Link
                      to={link.path}
                      className={`flex min-h-12 items-center justify-between py-3 text-sm transition-colors ${
                        active
                          ? "font-semibold text-accent"
                          : "text-muted hover:text-ink"
                      }`}
                    >
                      <span>{link.name}</span>
                      {active && (
                        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="pt-2">
              <a
                href="/Profile.pdf"
                target="_blank"
                rel="noreferrer"
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-[5px] bg-accent px-4 text-xs font-semibold text-on-accent transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <LuDownload className="text-sm" />
                <span>Download Resume</span>
              </a>
            </div>
          </div>
        )}
      </nav>

      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        theme={theme}
        toggleTheme={toggleTheme}
      />
    </header>
  );
}
