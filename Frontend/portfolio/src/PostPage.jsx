import { useEffect, useState, useMemo, useCallback } from "react";
import DOMPurify from "dompurify";
import { useParams, Link, useLocation } from "react-router-dom";
import axios from "axios";
import CoverImage from "./components/CoverImage";
import TableOfContents from "./components/TableOfContents";
import { extractTableOfContents } from "./utils/toc";
import useDocumentTitle, { formatPageTitle } from "./hooks/useDocumentTitle";
import {
  LuArrowLeft,
  LuArrowUp,
  LuShare2,
  LuCheck,
  LuCopy,
  LuListTree,
  LuX,
} from "react-icons/lu";

export default function PostPage() {
  const [postInfo, setPostInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [readProgress, setReadProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [activeHeadingId, setActiveHeadingId] = useState("");
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const { id } = useParams();
  const location = useLocation();

  // If navigated from Blogs grid, location.state?.blogNumber might be passed immediately
  const passedIndex = location.state?.blogNumber;
  // Use passed index (from grid nav), or backend's blogNumber once loaded, or null while loading
  const blogIndex = passedIndex ?? postInfo?.blogNumber ?? null;

  useEffect(() => {
    window.scrollTo(0, 0);
    setIsLoading(true);
    setPostInfo(null);

    axios
      .get(`${import.meta.env.VITE_BACKENDLINK}/blog/post/${id}`)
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
      ? formatPageTitle("Blog")
      : postInfo?.title
      ? formatPageTitle(postInfo.title)
      : formatPageTitle("Blog Post Not Found")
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

  // Extract hierarchical Table of Contents and inject heading IDs
  const { htmlWithIds, tocTree, flatItems } = useMemo(
    () => extractTableOfContents(postInfo?.description || ""),
    [postInfo?.description]
  );

  // Scroll-spy for active TOC heading
  useEffect(() => {
    if (isLoading || flatItems.length === 0) {
      setActiveHeadingId("");
      return;
    }

    const updateActiveHeading = () => {
      const offset = 135;
      let currentId = flatItems[0].id;

      for (const item of flatItems) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= offset) {
          currentId = item.id;
        } else {
          break;
        }
      }

      setActiveHeadingId(currentId);
    };

    updateActiveHeading();
    window.addEventListener("scroll", updateActiveHeading, { passive: true });
    return () => window.removeEventListener("scroll", updateActiveHeading);
  }, [isLoading, flatItems]);

  // Scroll to URL hash target if present after content loads
  useEffect(() => {
    if (isLoading || !postInfo) return;
    const hash = window.location.hash?.slice(1);
    if (!hash) return;

    const decodedId = decodeURIComponent(hash);
    const timer = setTimeout(() => {
      const el = document.getElementById(decodedId);
      if (el) {
        const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth";
        el.scrollIntoView({ behavior, block: "start" });
        setActiveHeadingId(decodedId);
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [isLoading, postInfo]);

  const handleTocNavigate = useCallback((headingId) => {
    const el = document.getElementById(headingId);
    if (el) {
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth";
      el.scrollIntoView({ behavior, block: "start" });
      setActiveHeadingId(headingId);
      window.history.replaceState(null, "", `#${encodeURIComponent(headingId)}`);
    }
    setMobileTocOpen(false);
  }, []);

  // Calculate estimated reading time from HTML content
  const readingTime = useMemo(() => {
    if (!postInfo?.description && !postInfo?.shortdescription) return 2;
    const text = `${postInfo.shortdescription || ""} ${postInfo.description || ""}`;
    const cleanText = text.replace(/<[^>]*>/g, " ");
    const words = cleanText.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 180));
  }, [postInfo?.description, postInfo?.shortdescription]);

  // Handle sharing / copying URL
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleShare = async () => {
    if (navigator.share && postInfo?.title) {
      try {
        await navigator.share({
          title: postInfo.title,
          text: postInfo.shortdescription || postInfo.title,
          url: window.location.href,
        });
      } catch {
        // Fallback to copy link if share was cancelled or failed
        handleCopyLink();
      }
    } else {
      handleCopyLink();
    }
  };

  const scrollToTop = () => {
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";
    window.scrollTo({ top: 0, behavior });
  };

  if (isLoading) {
    return (
      <main className="portfolio-home min-h-dvh w-full overflow-x-clip bg-bg px-4 pt-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] font-sans text-ink sm:px-6 lg:px-8 motion-safe:animate-fade-in-up motion-reduce:animate-none">
        <div className="mx-auto w-full max-w-6xl animate-pulse motion-reduce:animate-none">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-line pb-4">
            <div className="h-4 w-28 max-w-full rounded bg-line" />
            <div className="h-8 w-32 max-w-full rounded bg-line" />
          </div>
          <div className="mb-8 grid gap-6 border-b border-line pb-8 lg:grid-cols-[10rem_minmax(0,1fr)] lg:gap-12">
            <div className="hidden min-w-0 space-y-3 border-b border-line pb-4 lg:block lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6">
              <div className="h-4 w-20 rounded bg-line" />
              <div className="h-4 w-28 rounded bg-line" />
              <div className="h-4 w-24 rounded bg-line" />
            </div>
            <div className="min-w-0 space-y-4">
              <div className="h-12 w-4/5 rounded bg-line sm:h-16" />
              <div className="h-4 w-36 rounded bg-line" />
            </div>
          </div>
          <div className="mb-8 h-52 w-full max-w-full rounded border border-line bg-line sm:h-72 md:h-96" />
          <div className="mb-10 space-y-3 border-y border-line py-6">
            <div className="h-5 w-full rounded bg-line" />
            <div className="h-5 w-11/12 rounded bg-line" />
            <div className="h-5 w-4/5 rounded bg-line" />
          </div>
          <div className="min-w-0 max-w-full space-y-3 pt-4">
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

  if (!postInfo) {
    return (
      <main className="portfolio-home min-h-dvh w-full overflow-x-clip bg-bg px-4 py-24 font-sans text-ink sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-4xl py-12 sm:py-16">
          <p className="mb-4 font-mono text-xs uppercase tracking-wider text-muted">404</p>
          <h1 className="mb-3 break-words font-display text-3xl font-bold leading-[1.1] tracking-tight text-ink [overflow-wrap:anywhere] text-balance sm:text-4xl">
            Blog Post Not Found
          </h1>
          <p className="mb-8 max-w-lg break-words text-pretty text-base text-muted [overflow-wrap:anywhere]">
            The article you are looking for may have been moved, removed, or is currently unpublished.
          </p>
          <Link
            to="/blogs"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded bg-accent px-5 py-3 font-mono text-xs uppercase tracking-wider text-on-accent transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none sm:w-auto"
          >
            <LuArrowLeft aria-hidden="true" />
            <span>Return to Blogs</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <>
      <div
        className="fixed left-0 top-0 z-50 h-[2px] bg-accent transition-[width] duration-150 motion-reduce:transition-none"
        style={{ width: `${readProgress}%` }}
      />

      <main className="portfolio-home min-h-dvh w-full overflow-x-clip bg-bg pb-[max(1.5rem,env(safe-area-inset-bottom))] font-sans text-ink">
        <article
          className={`mx-auto w-full px-4 pt-6 pb-28 sm:px-6 lg:px-8 ${
            tocTree.length > 0 ? "max-w-6xl" : "max-w-4xl"
          }`}
        >
          <nav
            aria-label="Breadcrumb and quick actions"
            className="mb-8 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-line pb-4"
          >
            <Link
              to="/blogs"
              className="group inline-flex min-h-11 min-w-0 shrink-0 items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none"
            >
              <LuArrowLeft className="transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transition-none" />
              <span className="sm:hidden">Back</span>
              <span className="hidden sm:inline">Back to Blogs</span>
            </Link>

            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                aria-label="Copy link to blog post"
                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded border border-line px-3 py-2 font-mono text-xs uppercase tracking-wider text-muted transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none"
                title="Copy link to blog post"
              >
                {copied ? (
                  <>
                    <LuCheck className="text-accent" />
                    <span className="hidden text-accent sm:inline">Copied!</span>
                  </>
                ) : (
                  <>
                    <LuCopy aria-hidden="true" />
                    <span className="hidden sm:inline">Copy Link</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleShare}
                aria-label="Share this article"
                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded bg-accent px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-on-accent transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none"
                title="Share this article"
              >
                <LuShare2 aria-hidden="true" />
                <span className="hidden sm:inline">Share</span>
              </button>
            </div>
          </nav>

          <header className="mb-8">
            <div className="grid min-w-0 gap-6 border-b border-line pb-7 lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-12">
              <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs uppercase tracking-wide text-muted sm:border-y sm:border-line sm:divide-x sm:divide-line lg:flex-col lg:items-stretch lg:self-start lg:gap-0 lg:divide-x-0 lg:divide-y">
                <span className="min-w-0 break-words py-2 text-ink [overflow-wrap:anywhere] sm:pr-4 lg:pr-0">
                  {blogIndex !== null
                    ? `BLOG ${String(blogIndex).padStart(2, "0")}`
                    : "BLOG"}
                </span>
                {postInfo.publishedAt && (
                  <span className="min-w-0 break-words py-2 [overflow-wrap:anywhere] sm:px-4 lg:px-0">
                    {new Date(postInfo.publishedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                )}
                <span className="min-w-0 break-words py-2 [overflow-wrap:anywhere] sm:px-4 lg:px-0">{readingTime} MIN READ</span>
                <span className="min-w-0 break-words py-2 [overflow-wrap:anywhere] sm:px-4 lg:px-0">TECH DEEP DIVE</span>
              </div>

              <h1 className="min-w-0 break-words font-display text-3xl font-bold leading-[1.1] tracking-tight text-ink [overflow-wrap:anywhere] text-balance sm:text-5xl lg:text-6xl">
                {postInfo.title}
              </h1>
            </div>

            <div className="flex flex-col items-start gap-3 border-b border-line py-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 min-w-0 items-center justify-center rounded border border-line font-display text-sm font-bold text-ink">
                  P
                </div>
                <div className="min-w-0">
                  <p className="break-words text-sm font-medium text-ink [overflow-wrap:anywhere]">Prashanth Santhanaraman</p>
                  <p className="mt-1 font-mono text-xs uppercase tracking-wider text-muted">
                    Full Stack MERN Developer
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs uppercase tracking-wider">
                <a
                  href="https://www.linkedin.com/in/prashanth-santhanaraman/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 min-w-0 items-center text-muted underline-offset-4 transition-colors hover:text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none"
                  title="Connect on LinkedIn"
                >
                  LINKEDIN ↗
                </a>
                <a
                  href="https://github.com/prashanth-santhanaraman"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 min-w-0 items-center text-muted underline-offset-4 transition-colors hover:text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none"
                  title="GitHub Profile"
                >
                  GITHUB ↗
                </a>
              </div>
            </div>
          </header>

          <div className="mb-10 w-full max-w-full overflow-hidden rounded border border-line bg-surface">
            <CoverImage
              src={postInfo.imglink}
              alt={postInfo.title}
              index={blogIndex}
              className="h-52 w-full max-w-full sm:h-72 md:h-96"
            />
          </div>

          {postInfo.shortdescription && (
            <p className="mb-10 break-words border-y border-line py-5 text-base leading-relaxed text-ink [overflow-wrap:anywhere] text-pretty sm:py-8 sm:text-lg lg:text-xl">
              {postInfo.shortdescription}
            </p>
          )}

          {tocTree.length > 0 && (
            <div className="lg:hidden">
              <TableOfContents
                tocTree={tocTree}
                totalCount={flatItems.length}
                activeId={activeHeadingId}
                onNavigate={handleTocNavigate}
                variant="inline"
                defaultExpanded={true}
              />
            </div>
          )}

          <div
            className={
              tocTree.length > 0
                ? "min-w-0 items-start lg:grid lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-10"
                : ""
            }
          >
            <div className="min-w-0">
              <div className="mb-8 border-t border-line pt-3">
                <span className="font-mono text-xs uppercase tracking-wider text-muted">
                  Article Content
                </span>
              </div>

              <div
                className="prose mx-auto mb-10 w-full min-w-0 max-w-[68ch] break-words [overflow-wrap:anywhere] prose-headings:font-display prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-ink prose-headings:text-balance prose-h1:mt-6 prose-h1:text-2xl prose-h2:mt-6 prose-h2:text-xl prose-h3:mt-6 prose-h3:text-lg prose-ul:pl-5 prose-ol:pl-5 prose-pre:max-w-full prose-pre:overflow-x-auto prose-pre:whitespace-pre prose-pre:rounded-md prose-pre:p-3 prose-pre:text-[13px] prose-code:break-words prose-code:[overflow-wrap:anywhere] sm:prose-lg sm:prose-h1:mt-8 sm:prose-h1:text-3xl sm:prose-h2:mt-8 sm:prose-h2:text-2xl sm:prose-h3:mt-8 sm:prose-h3:text-xl"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(htmlWithIds) }}
              />
            </div>

            {tocTree.length > 0 && (
              <aside className="sticky top-24 hidden min-w-0 lg:block">
                <TableOfContents
                  tocTree={tocTree}
                  totalCount={flatItems.length}
                  activeId={activeHeadingId}
                  onNavigate={handleTocNavigate}
                  variant="sidebar"
                />
              </aside>
            )}
          </div>

          <section className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-line py-6 sm:flex-row sm:items-center">
            <h2 className="font-display text-balance text-lg font-bold text-ink sm:text-xl">
              Found this article helpful?
            </h2>
            <div className="flex w-full min-w-0 flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded bg-accent px-4 py-3 font-mono text-xs uppercase tracking-wider text-on-accent transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none sm:w-auto"
              >
                <LuShare2 aria-hidden="true" />
                <span>Share Article</span>
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex min-h-11 w-full items-center justify-center font-mono text-xs uppercase tracking-wider text-muted underline underline-offset-4 transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none sm:w-auto"
              >
                {copied ? "Link Copied!" : "Copy link"}
              </button>
            </div>
          </section>

          <footer className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-line pt-6 sm:flex-row sm:items-center">
            <div className="min-w-0 space-y-1">
              <span className="block font-mono text-xs uppercase tracking-wider text-ink">
                &lt;PRASHANTH. /&gt;
              </span>
              <span className="block text-sm text-muted">Tech Blog & Engineering Notes</span>
            </div>

            <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs uppercase tracking-wider">
              <Link
                to="/blogs"
                className="inline-flex min-h-11 min-w-0 items-center text-ink underline underline-offset-4 transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none"
              >
                Explore All Blogs
              </Link>
              <Link
                to="/projects"
                className="inline-flex min-h-11 min-w-0 items-center text-muted underline-offset-4 transition-colors hover:text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none"
              >
                View Projects
              </Link>
            </div>
          </footer>
        </article>

        {showScrollTop && tocTree.length > 0 && (
          <button
            onClick={() => setMobileTocOpen(true)}
            aria-label="Open table of contents"
            className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-40 inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded border border-line bg-surface px-3 text-xs font-mono uppercase tracking-wider text-muted transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none sm:left-6 lg:hidden"
            title="Open table of contents"
          >
            <LuListTree aria-hidden="true" />
            <span className="hidden sm:inline">Contents</span>
          </button>
        )}

        {mobileTocOpen && tocTree.length > 0 && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center lg:hidden"
            onClick={() => setMobileTocOpen(false)}
          >
            <div
              className="flex max-h-[80dvh] w-full max-w-md flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setMobileTocOpen(false)}
                  aria-label="Close table of contents"
                  className="min-h-11 min-w-11 rounded border border-line bg-surface p-2 text-muted transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none"
                >
                  <LuX className="h-4 w-4" />
                </button>
              </div>
              <TableOfContents
                tocTree={tocTree}
                totalCount={flatItems.length}
                activeId={activeHeadingId}
                onNavigate={handleTocNavigate}
                variant="sidebar"
              />
            </div>
          </div>
        )}

        {showScrollTop && (
          <button
            onClick={scrollToTop}
            aria-label="Scroll back to top"
            className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 min-h-11 min-w-11 rounded border border-line bg-surface p-3 text-muted transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none sm:right-6"
          >
            <LuArrowUp className="text-lg" />
          </button>
        )}
      </main>
    </>
  );
}
