/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";

/**
 * Subtle floating scroll-spy indicator for Home page sections.
 * Displays a vertical rail on desktop (lg+) and a compact bottom pill on smaller screens.
 */
export default function ScrollSpyNav({ sections }) {
  const [activeId, setActiveId] = useState(sections[0]?.id || "");
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    if (!sections.length) return;

    let frameId = null;

    const updateActiveSection = () => {
      frameId = null;
      const scrollY = window.scrollY;
      setHasScrolled(scrollY > 120);

      // If near the very top, always highlight the first section
      if (scrollY < 60) {
        setActiveId(sections[0].id);
        return;
      }

      // If scrolled to the bottom of the page, highlight the last anchored section
      const nearBottom =
        window.innerHeight + scrollY >= document.documentElement.scrollHeight - 48;
      if (nearBottom) {
        setActiveId(sections[sections.length - 1].id);
        return;
      }

      // Trigger line ~32% down the viewport (comfortably below sticky navbar)
      const triggerY = window.innerHeight * 0.32;
      let currentId = sections[0].id;

      for (const section of sections) {
        const el = document.getElementById(section.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          currentId = section.id;
        }
      }

      setActiveId(currentId);
    };

    const onScrollOrResize = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(updateActiveSection);
      }
    };

    updateActiveSection();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [sections]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveId(id);
    if (window.history?.replaceState) {
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  if (!sections.length) return null;

  const activeIndex = Math.max(
    0,
    sections.findIndex((s) => s.id === activeId)
  );
  const activeSection = sections[activeIndex];

  return (
    <>
      {/* Desktop: Subtle right-side floating indicator rail */}
      <nav
        aria-label="Page sections"
        className="fixed right-4 xl:right-7 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col items-end gap-2 pointer-events-auto"
      >
        <div className="group/rail flex flex-col items-end gap-1.5 p-2 rounded-2xl bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 shadow-lg shadow-slate-900/5 dark:shadow-black/25 transition-all duration-300">
          {sections.map((section) => {
            const isActive = section.id === activeId;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => scrollToSection(section.id)}
                aria-label={`Jump to ${section.label}`}
                aria-current={isActive ? "location" : undefined}
                className="group/item relative flex items-center gap-2.5 px-2 py-1.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
              >
                {/* Section label: always subtly visible on active or on rail hover */}
                <span
                  className={`text-[11px] font-semibold tracking-wide transition-all duration-200 whitespace-nowrap ${
                    isActive
                      ? "text-blue-600 dark:text-blue-400 opacity-100 translate-x-0"
                      : "text-slate-500 dark:text-slate-400 opacity-0 max-w-0 overflow-hidden group-hover/rail:opacity-100 group-hover/rail:max-w-[110px] group-hover/item:text-slate-900 dark:group-hover/item:text-white"
                  }`}
                >
                  {section.label}
                </span>

                {/* Indicator dot / active pill */}
                <span
                  className={`block rounded-full transition-all duration-300 shrink-0 ${
                    isActive
                      ? "w-2.5 h-5 bg-gradient-to-b from-blue-600 to-cyan-500 dark:from-blue-400 dark:to-cyan-400 shadow-sm shadow-blue-500/40"
                      : "w-2 h-2 bg-slate-300 dark:bg-slate-600 group-hover/item:bg-slate-500 dark:group-hover/item:bg-slate-400 group-hover/item:scale-125"
                  }`}
                />
              </button>
            );
          })}

          {/* Subtle step counter */}
          <div className="w-full pt-1 mt-0.5 border-t border-slate-200/70 dark:border-slate-800/70 text-center">
            <span className="font-mono text-[10px] font-semibold text-slate-400 dark:text-slate-500">
              0{activeIndex + 1}/0{sections.length}
            </span>
          </div>
        </div>
      </nav>

      {/* Mobile & Tablet: Subtle floating bottom pill */}
      <nav
        aria-label="Page sections"
        className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-40 lg:hidden transition-all duration-300 ${
          hasScrolled
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        <div className="flex items-center gap-1 px-2 py-1.5 rounded-full bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 shadow-xl shadow-slate-900/10 dark:shadow-black/40">
          {sections.map((section) => {
            const isActive = section.id === activeId;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => scrollToSection(section.id)}
                aria-label={`Jump to ${section.label}`}
                aria-current={isActive ? "location" : undefined}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all duration-200 whitespace-nowrap ${
                  isActive
                    ? "bg-slate-950 text-white dark:bg-blue-600 dark:text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                }`}
              >
                {section.shortLabel || section.label}
              </button>
            );
          })}
        </div>
        {activeSection && (
          <span className="sr-only">Current section: {activeSection.label}</span>
        )}
      </nav>
    </>
  );
}
