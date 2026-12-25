import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import CoverImage from "./components/CoverImage";
import { getPostSlug } from "./utils/slugify";
import getProjectImageUrl from "./utils/projectImage";
import {
  LuArrowRight,
  LuArrowUpRight,
  LuSearch,
  LuX,
} from "react-icons/lu";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [featured, setFeatured] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // 6 projects per page
  const LIMIT = 6;

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setIsLoading(true);

        // Fetch projects for current pagination page
        const projectsRes = await axios.get(
          `${import.meta.env.VITE_BACKENDLINK}/projects?page=${currentPage}&limit=${LIMIT}`
        );

        const data = projectsRes.data;

        setProjects(data.projects || []);
        setCurrentPage(data.currentPage || 1);
        setTotalPages(data.totalPages || 1);
        setTotal(data.total || 0);

        // Fetch the LAST project for Featured on Page 1
        if (currentPage === 1 && data.total > 0) {
          const lastPage = Math.ceil(data.total / LIMIT);

          const lastProjectRes = await axios.get(
            `${import.meta.env.VITE_BACKENDLINK}/projects?page=${lastPage}&limit=${LIMIT}`
          );

          const lastProjects = lastProjectRes.data.projects || [];

          if (lastProjects.length > 0) {
            const lastProject = lastProjects[lastProjects.length - 1];
            setFeatured(lastProject);
          }
        }

        setIsLoading(false);
      } catch (err) {
        console.error("Error fetching projects:", err);
        setIsLoading(false);
      }
    };

    fetchProjects();
  }, [currentPage]);

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, [currentPage]);

  // Client-side search filtering on current page projects
  const filteredProjects = useMemo(() => {
    if (!searchQuery.trim()) return projects;
    const query = searchQuery.toLowerCase().trim();
    return projects.filter(
      (p) =>
        p.title?.toLowerCase().includes(query) ||
        p.shortdescription?.toLowerCase().includes(query)
    );
  }, [projects, searchQuery]);

  const gridOffset = (currentPage - 1) * LIMIT;

  if (isLoading) {
    return (
      <main className="portfolio-home min-h-screen bg-page font-sans text-ink">
        <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14 lg:px-8">
          <header className="mb-14 space-y-5 border-b border-hairline pb-10 sm:mb-16 sm:pb-12">
            <div className="h-4 w-40 animate-pulse bg-hairline motion-reduce:animate-none" />
            <div className="h-12 w-3/4 max-w-xl animate-pulse bg-hairline motion-reduce:animate-none sm:h-16" />
            <div className="h-4 w-full max-w-2xl animate-pulse bg-hairline motion-reduce:animate-none" />
            <div className="h-11 w-full max-w-sm animate-pulse bg-hairline motion-reduce:animate-none" />
          </header>

          <section
            aria-label="Featured project loading"
            className="mb-16 grid animate-pulse grid-cols-1 gap-8 border-b border-hairline pb-12 motion-reduce:animate-none md:grid-cols-12 md:items-center"
          >
            <div className="h-64 bg-hairline motion-reduce:animate-none sm:h-80 md:col-span-7" />
            <div className="space-y-5 md:col-span-5">
              <div className="h-4 w-36 bg-hairline" />
              <div className="h-9 w-3/4 bg-hairline" />
              <div className="h-4 w-full bg-hairline" />
              <div className="h-4 w-5/6 bg-hairline" />
              <div className="h-11 w-44 bg-hairline" />
            </div>
          </section>

          <div aria-label="Projects loading" className="divide-y divide-hairline border-y border-hairline">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="grid animate-pulse grid-cols-[2.5rem_minmax(0,1fr)] gap-4 py-6 motion-reduce:animate-none sm:grid-cols-[3rem_minmax(0,1fr)_1.5rem]"
              >
                <div className="h-4 w-6 bg-hairline" />
                <div className="space-y-3">
                  <div className="h-5 w-2/3 bg-hairline" />
                  <div className="h-4 w-full max-w-2xl bg-hairline" />
                </div>
                <div className="hidden h-4 w-4 bg-hairline sm:block" />
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="portfolio-home min-h-screen bg-page font-sans text-ink">
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <header className="mb-14 border-b border-hairline pb-10 sm:mb-16 sm:pb-12 motion-safe:animate-fade-in-up">
          <p className="mb-5 font-mono text-xs uppercase tracking-wide text-muted">
            INDEX / {total} PROJECTS
          </p>
          <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
            <div className="max-w-3xl">
              <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-tight text-ink sm:text-6xl lg:text-7xl">
                Selected work
              </h1>
              <p className="mt-5 text-sm leading-6 text-muted sm:text-base">
                A considered selection of digital products, experiments, and engineering work.
              </p>
            </div>

            <div className="relative w-full md:max-w-xs">
              <LuSearch
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-3 my-auto text-sm text-muted"
              />
              <input
                type="text"
                aria-label="Search projects"
                placeholder="Search projects"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-[5px] border border-hairline bg-surface py-3 pl-10 pr-10 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none focus-visible:ring-1 focus-visible:ring-accent motion-reduce:transition-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute inset-y-0 right-3 my-auto text-muted transition-colors duration-200 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                >
                  <LuX aria-hidden="true" className="text-base" />
                </button>
              )}
            </div>
          </div>
        </header>

        {featured && currentPage === 1 && !searchQuery && (
          <section className="mb-16 border-b border-hairline pb-12 motion-safe:animate-fade-in-up">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center md:gap-10">
              <div className="group overflow-hidden border border-hairline bg-surface md:col-span-7">
                <CoverImage
                  src={getProjectImageUrl(featured.imglink)}
                  alt={featured.title}
                  index={total}
                  className="h-64 w-full object-cover grayscale transition-[filter] duration-200 group-hover:grayscale-0 motion-reduce:transition-none sm:h-80 lg:h-[26rem]"
                />
              </div>

              <div className="md:col-span-5">
                <p className="mb-5 font-mono text-xs uppercase tracking-wide text-muted">
                  LATEST RELEASE / {String(total).padStart(2, "0")}
                </p>
                <Link
                  to={`/projects/posts/${getPostSlug(featured)}`}
                  state={{ projectNumber: total }}
                  className="group/title inline-block text-ink transition-colors duration-200 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none"
                >
                  <h2 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                    {featured.title}
                  </h2>
                </Link>
                <p className="mt-5 line-clamp-4 text-sm leading-7 text-muted sm:text-base">
                  {featured.shortdescription}
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                  <Link
                    to={`/projects/posts/${getPostSlug(featured)}`}
                    state={{ projectNumber: total }}
                    className="group inline-flex min-h-11 items-center gap-3 rounded-[5px] bg-accent px-5 py-3 text-sm font-semibold text-on-accent transition-colors duration-200 hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                  >
                    <span>Explore case study</span>
                    <LuArrowRight aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
                  </Link>
                  {featured.websitelink && (
                    <a
                      href={featured.websitelink}
                      target="_blank"
                      rel="noreferrer"
                      className="group/link inline-flex items-center gap-2 border-b border-hairline pb-1 text-sm font-medium text-ink transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none"
                    >
                      Live preview
                      <LuArrowUpRight aria-hidden="true" className="transition-transform duration-200 group-hover/link:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover/link:translate-x-0" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="mb-12">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {searchQuery
                ? `Matching projects (${filteredProjects.length})`
                : "All projects"}
            </h2>
            <p className="font-mono text-xs uppercase tracking-wide text-muted">
              PAGE {String(currentPage).padStart(2, "0")} / {String(totalPages).padStart(2, "0")}
            </p>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="border border-dashed border-hairline px-5 py-12 text-center sm:px-8">
              <p className="font-mono text-xs uppercase tracking-wide text-muted">
                {searchQuery ? "NO MATCHES" : "NO PROJECTS YET"}
              </p>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">
                {searchQuery
                  ? `No projects match “${searchQuery}”. Try another search.`
                  : "There are no published projects to show yet."}
              </p>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="mt-5 border-b border-current pb-1 text-sm font-medium text-ink transition-colors duration-200 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none"
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-hairline border-y border-hairline">
              {filteredProjects.map((project, idx) => {
                const projectNumber = gridOffset + idx + 1;
                const formattedNumber = String(projectNumber).padStart(2, "0");
                const stackValue = Array.isArray(project.techstack)
                  ? project.techstack.join(" · ")
                  : typeof project.techstack === "string" || typeof project.techstack === "number"
                    ? project.techstack
                    : undefined;
                const hasStack = stackValue !== undefined && stackValue !== "";
                const createdYear = project.createdAt
                  ? new Date(project.createdAt).getFullYear()
                  : undefined;
                const projectYear =
                  project.year ??
                  (createdYear !== undefined && !Number.isNaN(createdYear)
                    ? createdYear
                    : undefined);
                const hasYear =
                  projectYear !== undefined && projectYear !== null && projectYear !== "";
                const columnLayout =
                  hasStack && hasYear
                    ? "md:grid-cols-[3rem_minmax(0,1fr)_minmax(8rem,0.55fr)_4rem_1.5rem]"
                    : hasStack
                      ? "md:grid-cols-[3rem_minmax(0,1fr)_minmax(8rem,0.55fr)_1.5rem]"
                      : hasYear
                        ? "md:grid-cols-[3rem_minmax(0,1fr)_4rem_1.5rem]"
                        : "md:grid-cols-[3rem_minmax(0,1fr)_1.5rem]";

                return (
                  <article
                    key={project._id || project.slug || project.title || idx}
                    className={`group grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 gap-y-3 py-6 transition-colors duration-200 hover:bg-surface/60 motion-reduce:transition-none sm:grid-cols-[3rem_minmax(0,1fr)_1.5rem] md:items-start md:gap-x-6 ${columnLayout}`}
                  >
                    <span className="pt-1 font-mono text-xs tracking-wide text-muted">
                      {formattedNumber}
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <Link
                          to={`/projects/posts/${getPostSlug(project)}`}
                          state={{ projectNumber }}
                          className="text-base font-semibold leading-snug text-ink transition-colors duration-200 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none sm:text-lg"
                        >
                          {project.title}
                        </Link>
                        {project.websitelink && (
                          <a
                            href={project.websitelink}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Live preview of ${project.title}`}
                            className="inline-flex shrink-0 items-center gap-1 border-b border-transparent pb-0.5 font-mono text-[11px] uppercase tracking-wide text-muted transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                          >
                            Live preview
                            <LuArrowUpRight aria-hidden="true" />
                          </a>
                        )}
                      </div>
                      <p className="mt-2 line-clamp-1 text-sm leading-6 text-muted">
                        {project.shortdescription}
                      </p>
                    </div>

                    {hasStack && (
                      <span className="col-start-2 font-mono text-xs leading-5 text-muted md:col-auto md:pt-1">
                        {stackValue}
                      </span>
                    )}
                    {hasYear && (
                      <span className="col-start-2 font-mono text-xs leading-5 text-muted md:col-auto md:pt-1">
                        {projectYear}
                      </span>
                    )}

                    <Link
                      to={`/projects/posts/${getPostSlug(project)}`}
                      state={{ projectNumber }}
                      aria-label={`Read case study: ${project.title}`}
                      className="col-start-2 justify-self-end text-ink transition-colors duration-200 group-hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none sm:col-start-3 sm:row-start-1 md:col-auto md:row-auto md:pt-1"
                    >
                      <LuArrowRight
                        aria-hidden="true"
                        className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                      />
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {totalPages > 1 && !searchQuery && (
          <nav
            aria-label="Project pages"
            className="mt-12 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 border-t border-hairline pt-6 font-mono text-xs uppercase tracking-wide"
          >
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              aria-label="Previous page"
              className="text-ink transition-colors duration-200 hover:text-accent disabled:cursor-not-allowed disabled:text-muted disabled:hover:text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none"
            >
              ← PREV
            </button>

            <div className="flex items-center gap-4">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => {
                const isActive = pg === currentPage;
                return (
                  <button
                    key={pg}
                    type="button"
                    onClick={() => setCurrentPage(pg)}
                    className={`border-b-2 px-1 py-1 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none ${
                      isActive
                        ? "border-accent text-accent"
                        : "border-transparent text-muted hover:border-hairline hover:text-ink"
                    }`}
                    aria-label={`Page ${pg}`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {String(pg).padStart(2, "0")}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              aria-label="Next page"
              className="text-ink transition-colors duration-200 hover:text-accent disabled:cursor-not-allowed disabled:text-muted disabled:hover:text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none"
            >
              NEXT →
            </button>
          </nav>
        )}
      </div>
    </main>
  );
}
