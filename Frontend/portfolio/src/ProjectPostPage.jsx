import { useEffect, useState, useMemo } from "react";
import DOMPurify from "dompurify";
import { useParams, Link, useLocation } from "react-router-dom";
import axios from "axios";
import CoverImage from "./components/CoverImage";
import getProjectImageUrl from "./utils/projectImage";
import useDocumentTitle, { formatPageTitle } from "./hooks/useDocumentTitle";
import {
  LuArrowLeft,
  LuArrowRight,
  LuArrowUp,
  LuExternalLink,
  LuGithub,
  LuGlobe,
  LuShare2,
  LuCheck,
} from "react-icons/lu";

export default function ProjectPostPage() {
  const [postInfo, setPostInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [readProgress, setReadProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const { id } = useParams();
  const location = useLocation();

  // If navigated from Projects grid, location.state?.projectNumber might be passed immediately
  const passedIndex = location.state?.projectNumber;
  // Use passed index (from grid nav), or backend's projectNumber once loaded, or null while loading
  const projectIndex = passedIndex ?? postInfo?.projectNumber ?? null;

  useEffect(() => {
    window.scrollTo(0, 0);
    setIsLoading(true);
    setPostInfo(null);

    axios
      .get(`${import.meta.env.VITE_BACKENDLINK}/project/post/${id}`)
      .then((res) => {
        setPostInfo(res.data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setPostInfo(null);
        setIsLoading(false);
      });
  }, [id]);

  useDocumentTitle(
    isLoading
      ? formatPageTitle("Project")
      : postInfo?.title
      ? formatPageTitle(postInfo.title)
      : formatPageTitle("Project Not Found")
  );

  // Reading progress bar & scroll-to-top visibility
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setReadProgress(progress);
      setShowScrollTop(scrollTop > 400);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Calculate estimated reading time from HTML content
  const readingTime = useMemo(() => {
    if (!postInfo?.description) return 1;
    const cleanText = postInfo.description.replace(/<[^>]*>/g, "");
    const words = cleanText.trim().split(/\s+/).length;
    return Math.max(1, Math.ceil(words / 180));
  }, [postInfo?.description]);

  // Detect link type (GitHub or Live Website)
  const linkDetails = useMemo(() => {
    if (!postInfo?.websitelink) return null;
    const url = postInfo.websitelink.trim();
    const isGithub = url.toLowerCase().includes("github.com");
    return {
      url,
      isGithub,
      label: isGithub ? "GitHub Repository" : "Live Application",
      shortLabel: isGithub ? "Source Code" : "Live Demo",
      icon: isGithub ? LuGithub : LuGlobe,
    };
  }, [postInfo?.websitelink]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  const scrollToTop = () => {
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";
    window.scrollTo({ top: 0, behavior });
  };

  // -------------------------------------------------------------
  // SKELETON LOADER
  // -------------------------------------------------------------
  if (isLoading) {
    return (
      <main className="portfolio-home min-h-dvh w-full overflow-x-clip bg-bg px-4 pt-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] font-sans text-ink sm:px-6 lg:px-8 motion-safe:animate-fade-in-up motion-reduce:animate-none">
        <div className="mx-auto w-full max-w-4xl space-y-8 animate-pulse motion-reduce:animate-none">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-line pb-4">
            <div className="h-5 w-32 max-w-full rounded bg-line" />
            <div className="h-8 w-24 max-w-full rounded bg-line" />
          </div>

          <div className="grid gap-6 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-10">
            <div className="hidden min-w-0 space-y-3 lg:block lg:border-r lg:border-line lg:pr-6">
              <div className="h-4 w-28 rounded bg-line" />
              <div className="h-4 w-36 rounded bg-line" />
              <div className="h-4 w-24 rounded bg-line" />
            </div>
            <div className="min-w-0 space-y-3">
              <div className="h-10 w-4/5 rounded bg-line sm:h-12" />
              <div className="h-10 w-3/5 rounded bg-line sm:h-12" />
            </div>
          </div>

          <div className="h-52 w-full max-w-full rounded border border-line bg-line sm:h-72 md:h-96" />

          <div className="space-y-3 border-y border-line py-5">
            <div className="h-3 w-24 rounded bg-line" />
            <div className="h-5 w-full rounded bg-line sm:h-6" />
            <div className="h-5 w-4/5 rounded bg-line sm:h-6" />
          </div>

          <div className="space-y-3 pt-4">
            <div className="h-4 w-full rounded bg-line" />
            <div className="h-4 w-11/12 rounded bg-line" />
            <div className="h-4 w-4/5 rounded bg-line" />
            <div className="h-4 w-full rounded bg-line" />
            <div className="h-4 w-3/4 rounded bg-line" />
          </div>
        </div>
      </main>
    );
  }

  // -------------------------------------------------------------
  // NOT FOUND STATE
  // -------------------------------------------------------------
  if (!postInfo) {
    return (
      <main className="portfolio-home min-h-dvh w-full overflow-x-clip bg-bg px-4 py-24 font-sans text-ink sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-4xl">
          <p className="mb-4 font-mono text-xs uppercase tracking-wider text-muted">404</p>
          <h1 className="mb-3 break-words font-display text-3xl font-bold leading-[1.1] tracking-tight text-ink [overflow-wrap:anywhere] text-balance sm:text-4xl">
            Project Not Found
          </h1>
          <p className="mb-8 max-w-lg break-words text-pretty text-sm leading-relaxed text-muted [overflow-wrap:anywhere]">
            The project case study you are looking for may have been removed, archived, or is currently unpublished.
          </p>
          <Link
            to="/projects"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded bg-accent px-5 py-3 font-mono text-xs uppercase tracking-wider text-on-accent transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none sm:w-auto"
          >
            <span>Return to Projects</span>
            <LuArrowRight aria-hidden="true" className="text-sm" />
          </Link>
        </div>
      </main>
    );
  }

  // -------------------------------------------------------------
  // MAIN REDESIGNED ARTICLE
  // -------------------------------------------------------------
  return (
    <>
      <div
        className="fixed left-0 top-0 z-50 h-[2px] bg-accent transition-all duration-150 motion-reduce:transition-none"
        style={{ width: `${readProgress}%` }}
      />

      <main className="portfolio-home min-h-dvh w-full overflow-x-clip bg-bg pb-[max(1.5rem,env(safe-area-inset-bottom))] font-sans text-ink motion-safe:animate-fade-in-up motion-reduce:animate-none">
        <article className="mx-auto w-full max-w-5xl px-4 pt-6 pb-[max(7rem,env(safe-area-inset-bottom))] sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb and quick actions"
            className="mb-8 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-line pb-4"
          >
            <Link
              to="/projects"
              className="group inline-flex min-h-11 min-w-0 shrink-0 items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none"
            >
              <LuArrowLeft aria-hidden="true" className="text-sm transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transition-none" />
              <span className="sm:hidden">Back</span>
              <span className="hidden sm:inline">Back to Projects</span>
            </Link>

            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                aria-label="Copy link to project"
                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded border border-line px-3 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none"
                title="Copy link to project"
              >
                {copied ? (
                  <>
                    <LuCheck aria-hidden="true" className="text-sm text-accent" />
                    <span className="hidden font-semibold text-accent sm:inline">Copied!</span>
                  </>
                ) : (
                  <>
                    <LuShare2 aria-hidden="true" className="text-sm" />
                    <span className="hidden sm:inline">Share</span>
                  </>
                )}
              </button>

              {linkDetails && (
                <a
                  href={linkDetails.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={linkDetails.isGithub ? "Open GitHub Repository" : "Open Live Application"}
                  title={linkDetails.isGithub ? "Open GitHub Repository" : "Open Live Application"}
                  className="group inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded bg-accent px-3.5 text-xs font-semibold text-on-accent transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none"
                >
                  <linkDetails.icon aria-hidden="true" className="text-xs" />
                  <span className="hidden sm:inline">{linkDetails.shortLabel}</span>
                  <LuExternalLink aria-hidden="true" className="text-[10px]" />
                </a>
              )}
            </div>
          </nav>

          <header className="mb-8 grid min-w-0 gap-5 sm:gap-6 lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-10">
            <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs uppercase tracking-wide text-muted sm:border-y sm:border-line sm:divide-x sm:divide-line lg:flex-col lg:items-stretch lg:self-start lg:gap-0 lg:divide-x-0 lg:divide-y lg:border-r lg:border-y-0 lg:pr-6">
              <p className="min-w-0 break-words py-2 text-ink [overflow-wrap:anywhere] sm:pr-4 lg:pr-0">
                {projectIndex !== null
                  ? `PROJECT ${String(projectIndex).padStart(2, "0")}`
                  : "CASE STUDY"}
              </p>
              {/* {postInfo.status && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      postInfo.status.toLowerCase() === "production" ||
                      postInfo.status.toLowerCase() === "live"
                        ? "bg-emerald-500"
                        : "bg-amber-500"
                    }`}
                  />
                  {postInfo.status}
                </span>
              )} */}
              {postInfo.createdAt && (
                <p className="min-w-0 break-words py-2 [overflow-wrap:anywhere] sm:px-4 lg:px-0">
                  {new Date(postInfo.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                  })}
                </p>
              )}
              <p className="min-w-0 break-words py-2 [overflow-wrap:anywhere] sm:px-4 lg:px-0">{readingTime} MIN READ</p>
            </div>

            <h1 className="min-w-0 break-words font-display text-3xl font-bold leading-[1.1] tracking-tight text-ink [overflow-wrap:anywhere] text-balance sm:text-5xl lg:text-6xl">
              {postInfo.title}
            </h1>
          </header>

          <figure className="mb-10 min-w-0">
            <div className="w-full max-w-full overflow-hidden rounded border border-line bg-surface">
              <CoverImage
                src={getProjectImageUrl(postInfo.imglink)}
                alt={postInfo.title}
                index={projectIndex ?? postInfo.title}
                className="h-52 w-full max-w-full sm:h-72 md:h-96"
              />
            </div>
            <figcaption className="mt-2 break-words font-mono text-xs uppercase tracking-wider text-muted [overflow-wrap:anywhere]">
              FIG. 01 — {postInfo.title}
            </figcaption>
          </figure>

          {postInfo.shortdescription && (
            <section className="mb-10 border-y border-line py-5 sm:py-6">
              <p className="mb-3 font-mono text-xs uppercase tracking-wider text-muted">
                Overview
              </p>
              <p className="break-words font-sans text-base leading-relaxed text-ink [overflow-wrap:anywhere] text-pretty sm:text-lg lg:text-xl">
                {postInfo.shortdescription}
              </p>
            </section>
          )}

          <div className="mb-6 border-t border-line pt-3">
            <p className="font-mono text-xs uppercase tracking-wider text-muted">
              Deep Dive &amp; Architecture
            </p>
          </div>

          <div
            className="prose mx-auto mb-10 w-full min-w-0 max-w-[68ch] break-words font-sans [overflow-wrap:anywhere]
              prose-a:font-medium prose-a:text-accent prose-a:underline prose-a:underline-offset-4 prose-a:focus-visible:outline prose-a:focus-visible:outline-2 prose-a:focus-visible:outline-accent prose-a:focus-visible:outline-offset-2
              prose-headings:font-display prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-ink prose-headings:text-balance prose-h1:mt-6 prose-h1:text-2xl prose-h2:mt-6 prose-h2:text-xl prose-h3:mt-6 prose-h3:text-lg sm:prose-h1:mt-8 sm:prose-h1:text-3xl sm:prose-h2:mt-8 sm:prose-h2:text-2xl sm:prose-h3:mt-8 sm:prose-h3:text-xl
              prose-blockquote:border-l-2 prose-blockquote:border-ink prose-blockquote:bg-transparent prose-blockquote:py-1 prose-blockquote:pl-4 prose-blockquote:pr-0 prose-blockquote:not-italic
              prose-code:break-words prose-code:rounded prose-code:border prose-code:border-line prose-code:bg-surface prose-code:px-1.5 prose-code:py-0.5 prose-code:text-ink prose-code:[overflow-wrap:anywhere]
              prose-pre:max-w-full prose-pre:overflow-x-auto prose-pre:whitespace-pre prose-pre:rounded-md prose-pre:border prose-pre:bg-surface prose-pre:p-3 prose-pre:text-[13px] prose-pre:text-ink
              prose-img:rounded prose-img:border prose-img:border-line prose-ul:pl-5 prose-ol:pl-5 sm:prose-lg"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(postInfo.description) }}
          />

          {linkDetails && (
            <section className="mt-14 border-t border-line py-6 sm:py-8">
              <div className="flex min-w-0 flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="min-w-0 space-y-1.5">
                  <h2 className="break-words font-display text-lg font-bold text-ink [overflow-wrap:anywhere] text-balance sm:text-xl">
                    {linkDetails.isGithub ? "Open Source Codebase" : "Experience Live Project"}
                  </h2>
                  <p className="max-w-md break-words text-pretty text-sm leading-relaxed text-muted [overflow-wrap:anywhere]">
                    {linkDetails.isGithub
                      ? "Inspect architecture, review commits, and explore the implementation details on GitHub."
                      : "Interact with the deployed build in production environment."}
                  </p>
                </div>

                <a
                  href={linkDetails.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded bg-accent px-4 py-3 font-mono text-xs uppercase tracking-wider text-on-accent transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none sm:w-auto"
                >
                  <span>{linkDetails.label}</span>
                  <LuExternalLink aria-hidden="true" className="text-xs" />
                </a>
              </div>
            </section>
          )}

          <footer className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-line pt-6 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-wider">
              <span className="min-w-0 font-bold tracking-tight text-ink">
                PRASHANTH.
              </span>
              <span className="min-w-0 text-muted">Crafted with MERN &amp; Tailwind</span>
            </div>

            <Link
              to="/projects"
              className="group inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-wider text-ink underline underline-offset-4 transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none"
            >
              <span>Explore All Projects</span>
              <LuArrowRight aria-hidden="true" className="text-sm transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
            </Link>
          </footer>
        </article>

        {showScrollTop && (
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll back to top"
            className="group fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 min-h-11 min-w-11 rounded border border-line bg-surface p-3 text-ink transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none sm:right-6"
          >
            <LuArrowUp aria-hidden="true" className="text-lg transition-transform duration-200 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
          </button>
        )}
      </main>
    </>
  );
}