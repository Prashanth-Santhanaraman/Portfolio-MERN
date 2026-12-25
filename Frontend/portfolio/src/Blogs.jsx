import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import CoverImage from "./components/CoverImage";
import { getPostSlug } from "./utils/slugify";
import { LuArrowRight, LuSearch, LuX } from "react-icons/lu";

export default function Blogs() {
  const [blogs, setBlogs] = useState([]);
  const [featured, setFeatured] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // 6 blogs per page
  const LIMIT = 6;

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setIsLoading(true);

        const blogsRes = await axios.get(
          `${import.meta.env.VITE_BACKENDLINK}/blogs?page=${currentPage}&limit=${LIMIT}`
        );

        const data = blogsRes.data;

        setBlogs(data.blogs || []);
        setCurrentPage(data.currentPage || 1);
        setTotalPages(data.totalPages || 1);
        setTotal(data.total || 0);

        // Fetch the LAST blog for Featured on Page 1
        if (currentPage === 1 && data.total > 0) {
          const lastPage = Math.ceil(data.total / LIMIT);

          const lastBlogRes = await axios.get(
            `${import.meta.env.VITE_BACKENDLINK}/blogs?page=${lastPage}&limit=${LIMIT}`
          );

          const lastBlogs = lastBlogRes.data.blogs || [];

          if (lastBlogs.length > 0) {
            const lastBlog = lastBlogs[lastBlogs.length - 1];
            setFeatured(lastBlog);
          }
        }

        setIsLoading(false);
      } catch (err) {
        console.error("Error fetching blogs:", err);
        setIsLoading(false);
      }
    };

    fetchBlogs();
  }, [currentPage]);

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, [currentPage]);

  // Client-side search filtering
  const filteredBlogs = useMemo(() => {
    if (!searchQuery.trim()) return blogs;
    const query = searchQuery.toLowerCase().trim();
    return blogs.filter(
      (b) =>
        b.title?.toLowerCase().includes(query) ||
        b.shortdescription?.toLowerCase().includes(query)
    );
  }, [blogs, searchQuery]);

  // Calculate estimated reading time
  const getReadTime = (blog) => {
    if (!blog) return "3 min read";
    const text = `${blog.shortdescription || ""} ${blog.description || ""}`;
    const words = text.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(1, Math.ceil(words / 180));
    return `${minutes} min read`;
  };

  // Format date helper if available
  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return null;
      return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return null;
    }
  };

  const gridOffset = (currentPage - 1) * LIMIT;

  // -----------------------------------------
  // Skeleton Loading State
  // -----------------------------------------
  if (isLoading && blogs.length === 0) {
    return (
      <main className="portfolio-home min-h-screen bg-page font-sans text-ink">
        <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14 lg:px-8">
          <header className="mb-14 space-y-5 border-b border-hairline pb-10 sm:mb-16 sm:pb-12">
            <div className="h-4 w-44 animate-pulse bg-hairline motion-reduce:animate-none" />
            <div className="h-12 w-3/4 max-w-xl animate-pulse bg-hairline motion-reduce:animate-none sm:h-16" />
            <div className="h-4 w-full max-w-2xl animate-pulse bg-hairline motion-reduce:animate-none" />
            <div className="h-11 w-full max-w-sm animate-pulse bg-hairline motion-reduce:animate-none" />
          </header>

          <section
            aria-label="Featured article loading"
            className="mb-16 grid animate-pulse grid-cols-1 gap-8 border-b border-hairline pb-12 motion-reduce:animate-none md:grid-cols-12 md:items-center"
          >
            <div className="space-y-5 md:col-span-5">
              <div className="h-4 w-28 bg-hairline" />
              <div className="h-4 w-36 bg-hairline" />
              <div className="h-9 w-3/4 bg-hairline" />
              <div className="h-4 w-full bg-hairline" />
              <div className="h-4 w-5/6 bg-hairline" />
              <div className="h-11 w-40 bg-hairline" />
            </div>
            <div className="h-64 bg-hairline motion-reduce:animate-none sm:h-80 md:col-span-7" />
          </section>

          <div
            aria-label="Articles loading"
            className="divide-y divide-hairline border-y border-hairline"
          >
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="grid animate-pulse grid-cols-[minmax(0,1fr)_1.5rem] gap-4 py-6 motion-reduce:animate-none md:grid-cols-[3rem_minmax(0,1fr)_8rem_7rem_1.5rem]"
              >
                <div className="h-4 w-20 bg-hairline md:hidden" />
                <div className="hidden h-4 w-6 bg-hairline md:block" />
                <div className="space-y-3 md:col-start-2">
                  <div className="h-5 w-2/3 bg-hairline" />
                  <div className="h-4 w-full max-w-2xl bg-hairline" />
                </div>
                <div className="hidden h-4 w-20 bg-hairline md:block" />
                <div className="hidden h-4 w-16 bg-hairline md:block" />
                <div className="col-start-2 row-start-1 h-4 w-4 bg-hairline md:col-start-auto md:row-start-auto" />
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  // -----------------------------------------
  // Zero Articles Empty State
  // -----------------------------------------
  if (blogs.length === 0 && !featured) {
    return (
      <main className="portfolio-home min-h-screen bg-page font-sans text-ink">
        <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14 lg:px-8">
          <header className="mb-14 border-b border-hairline pb-10 sm:mb-16 sm:pb-12">
            <p className="mb-5 font-mono text-xs uppercase tracking-wide text-muted">
              JOURNAL / {total} ARTICLES
            </p>
            <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-tight text-ink sm:text-6xl lg:text-7xl">
              Writing
            </h1>
            <p className="mt-5 text-sm leading-6 text-muted sm:text-base">
              Notes on web development, systems, AI, and the craft of building software.
            </p>
          </header>
          <div className="border border-dashed border-hairline px-5 py-12 text-center sm:px-8">
            <p className="font-mono text-xs uppercase tracking-wide text-muted">
              NO ARTICLES YET
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">
              New writing will appear here as it is published.
            </p>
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
            JOURNAL / {total} ARTICLES
          </p>
          <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
            <div className="max-w-3xl">
              <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-tight text-ink sm:text-6xl lg:text-7xl">
                Writing
              </h1>
              <p className="mt-5 text-sm leading-6 text-muted sm:text-base">
                Notes on web development, systems, AI, and the craft of building software.
              </p>
            </div>

            <div className="relative w-full md:max-w-xs">
              <LuSearch
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-3 my-auto text-sm text-muted"
              />
              <input
                type="text"
                aria-label="Search articles"
                placeholder="Search articles"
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
              <div className="order-2 md:order-1 md:col-span-5">
                <p className="mb-5 font-mono text-xs uppercase tracking-wide text-muted">
                  LATEST POST
                </p>
                <div className="mb-5 flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs uppercase tracking-wide text-muted">
                  {formatDate(featured.publishedAt) && (
                    <span>{formatDate(featured.publishedAt)}</span>
                  )}
                  <span>{getReadTime(featured)}</span>
                </div>
                <Link
                  to={`/blogs/posts/${getPostSlug(featured)}`}
                  state={{ blogNumber: total }}
                  className="group/title inline-block text-ink transition-colors duration-200 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none"
                >
                  <h2 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                    {featured.title}
                  </h2>
                </Link>
                <p className="mt-5 line-clamp-4 text-sm leading-7 text-muted sm:text-base">
                  {featured.shortdescription}
                </p>
                <div className="mt-8">
                  <Link
                    to={`/blogs/posts/${getPostSlug(featured)}`}
                    state={{ blogNumber: total }}
                    className="group inline-flex min-h-11 items-center gap-3 rounded-[5px] bg-accent px-5 py-3 text-sm font-semibold text-on-accent transition-colors duration-200 hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                  >
                    <span>Read article</span>
                    <LuArrowRight
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                    />
                  </Link>
                </div>
              </div>

              <div className="group order-1 overflow-hidden border border-hairline bg-surface md:order-2 md:col-span-7">
                <CoverImage
                  src={featured.imglink}
                  alt={featured.title}
                  index={total}
                  className="h-64 w-full object-cover grayscale transition-[filter] duration-200 group-hover:grayscale-0 motion-reduce:transition-none sm:h-80 lg:h-[26rem]"
                />
              </div>
            </div>
          </section>
        )}

        <section className="mb-12">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {searchQuery
                ? `Matching articles (${filteredBlogs.length})`
                : "All articles"}
            </h2>
            <p className="font-mono text-xs uppercase tracking-wide text-muted">
              PAGE {String(currentPage).padStart(2, "0")} / {String(totalPages).padStart(2, "0")}
            </p>
          </div>

          {filteredBlogs.length === 0 ? (
            <div className="border border-dashed border-hairline px-5 py-12 text-center sm:px-8">
              <p className="font-mono text-xs uppercase tracking-wide text-muted">
                NO MATCHES
              </p>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">
                No articles match &ldquo;{searchQuery}&rdquo;. Try a different search.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-4 border-b border-hairline pb-1 text-sm font-medium text-ink transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="divide-y divide-hairline border-y border-hairline">
              {filteredBlogs.map((blog, idx) => {
                const blogNumber = gridOffset + idx + 1;
                const formattedNumber = String(blogNumber).padStart(2, "0");
                const readTime = getReadTime(blog);
                const formattedDate = formatDate(blog.publishedAt);

                return (
                  <article
                    key={blog._id || blog.slug || blog.title || idx}
                    className="group grid grid-cols-[minmax(0,1fr)_1.5rem] gap-x-4 gap-y-3 py-6 motion-safe:animate-fade-in-up md:grid-cols-[3rem_minmax(0,1fr)_8rem_7rem_1.5rem] md:items-center md:gap-5"
                  >
                    <div className="col-span-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-wide text-muted md:hidden">
                      <span>{formattedNumber}</span>
                      {formattedDate && <time>{formattedDate}</time>}
                      <span>{readTime}</span>
                    </div>

                    <span className="hidden font-mono text-xs uppercase tracking-wide text-muted md:block">
                      {formattedNumber}
                    </span>

                    <div className="col-span-2 min-w-0 md:col-span-1">
                      <Link
                        to={`/blogs/posts/${getPostSlug(blog)}`}
                        state={{ blogNumber }}
                        className="inline-block text-ink transition-colors duration-200 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none"
                      >
                        <h3 className="font-display text-lg font-bold leading-snug sm:text-xl">
                          {blog.title}
                        </h3>
                      </Link>
                      <p className="mt-2 line-clamp-1 text-sm leading-6 text-muted">
                        {blog.shortdescription}
                      </p>
                    </div>

                    {formattedDate ? (
                      <time className="hidden font-mono text-xs uppercase tracking-wide text-muted md:block">
                        {formattedDate}
                      </time>
                    ) : (
                      <span className="hidden md:block" aria-hidden="true" />
                    )}

                    <span className="hidden font-mono text-xs uppercase tracking-wide text-muted md:block">
                      {readTime}
                    </span>

                    <LuArrowRight
                      aria-hidden="true"
                      className="col-start-2 row-start-1 mt-1 text-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-accent motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 md:col-start-auto md:row-start-auto md:mt-0"
                    />
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {totalPages > 1 && !searchQuery && (
          <nav
            aria-label="Article pagination"
            className="mt-14 flex flex-wrap items-center justify-center gap-x-4 gap-y-3 font-mono text-xs uppercase tracking-wide"
          >
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="text-muted transition-colors duration-200 hover:text-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none"
              aria-label="Previous Page"
            >
              ← PREV
            </button>

            <div className="flex items-center gap-4">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => {
                const isActive = pg === currentPage;
                return (
                  <button
                    type="button"
                    key={pg}
                    onClick={() => setCurrentPage(pg)}
                    className={`border-b pb-1 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none ${
                      isActive
                        ? "border-accent text-accent"
                        : "border-transparent text-muted hover:border-accent hover:text-accent"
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
              className="text-muted transition-colors duration-200 hover:text-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none"
              aria-label="Next Page"
            >
              NEXT →
            </button>
          </nav>
        )}
      </div>
    </main>
  );
}
