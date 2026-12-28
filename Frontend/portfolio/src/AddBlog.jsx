import { useState, useEffect, useMemo, useCallback } from "react";
import DOMPurify from "dompurify";
import axios from "./utils/adminAxios";
import { Toaster, toast } from "react-hot-toast";
import {
  FaImage,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaPlus,
  FaArrowLeft,
  FaArrowUp,
  FaPen,
  FaCompass,
  FaGlobeAmericas,
} from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";
import RichTextEditor from "./components/RichTextEditor";
import CoverImage from "./components/CoverImage";
import TableOfContents from "./components/TableOfContents";
import { extractTableOfContents } from "./utils/toc";

export default function AddBlog() {
  const navigate = useNavigate();
  const location = useLocation();
  const adminBasePath = location.pathname.startsWith("/admin-v2") ? "/admin-v2" : "/admin";

  const [showPassword, setShowPassword] = useState(false);
  const [title, setTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [imageLink, setImageLink] = useState("");
  const [status, setStatus] = useState("draft"); // 'draft' or 'production'
  const [publishedAt, setPublishedAt] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("edit"); // 'edit' or 'preview'
  const [activeHeadingId, setActiveHeadingId] = useState("");
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Extract hierarchical Table of Contents and inject heading IDs for live preview
  const { htmlWithIds, tocTree, flatItems } = useMemo(
    () => extractTableOfContents(description || ""),
    [description]
  );

  // Track scroll position for quick scroll-to-top button and preview TOC scroll-spy
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 260);

      if (activeTab !== "preview" || flatItems.length === 0) return;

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

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [activeTab, flatItems]);

  const handleTocNavigate = useCallback((headingId) => {
    const el = document.getElementById(headingId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveHeadingId(headingId);
    }
  }, []);

  const handleSwitchTab = useCallback((tab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!password) {
      toast.error("Please enter the admin password.");
      return;
    }

    setIsSubmitting(true);
    axios
      .post(`${import.meta.env.VITE_BACKENDLINK}/newBlog`, {
        title,
        shortdescription: shortDescription,
        description,
        imglink: imageLink,
        status,
        publishedAt: status === "production" && publishedAt ? new Date(publishedAt).toISOString() : undefined,
        password,
      })
      .then(() => {
        toast.success(
          status === "draft"
            ? "Blog saved as Draft successfully!"
            : "Blog published to Production successfully!"
        );
        setTitle("");
        setShortDescription("");
        setDescription("");
        setImageLink("");
        setStatus("draft");
        setPublishedAt("");
        setPassword("");
        setActiveTab("edit");
      })
      .catch((err) => {
        console.error(err);
        toast.error(err.response?.data?.message || err.message);
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  return (
    <>
      <Toaster position="top-right" />

      <div className="mx-auto my-8 max-w-6xl bg-bg px-4 pb-28 font-sans sm:px-6 sm:pb-24">
        {/* Top Bar */}
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
          <div>
            <button
              type="button"
              onClick={() => navigate(adminBasePath)}
              className="group mb-3 inline-flex min-h-10 items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] text-muted transition-colors duration-200 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <FaArrowLeft className="text-[10px] transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transition-none" />
              <span>Back to Dashboard</span>
            </button>

            <div className="mb-1">
              <span className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
                01 / Blog Studio
              </span>
            </div>
            <h1 className="font-display text-2xl font-bold leading-[1.05] tracking-tight text-text md:text-3xl">
              Create Blog Post
            </h1>
            <p className="mt-1 font-sans text-sm text-muted">
              Write, preview, and publish articles to your portfolio blog.
            </p>
          </div>

          {/* Editor / Preview tabs */}
          <div className="inline-flex items-center self-start border-l border-border sm:self-end">
            <button
              type="button"
              onClick={() => handleSwitchTab("edit")}
              aria-pressed={activeTab === "edit"}
              className={`inline-flex min-h-11 items-center gap-2 border-b-2 px-4 font-mono text-xs uppercase tracking-[0.08em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                activeTab === "edit"
                  ? "border-accent text-text"
                  : "border-transparent text-muted hover:text-text"
              }`}
            >
              <FaPen className="text-[10px]" />
              <span>Editor</span>
            </button>
            <span aria-hidden="true" className="h-5 w-px bg-border" />
            <button
              type="button"
              onClick={() => handleSwitchTab("preview")}
              aria-pressed={activeTab === "preview"}
              className={`inline-flex min-h-11 items-center gap-2 border-b-2 px-4 font-mono text-xs uppercase tracking-[0.08em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                activeTab === "preview"
                  ? "border-accent text-text"
                  : "border-transparent text-muted hover:text-text"
              }`}
            >
              <FaEye className="text-xs" />
              <span>Preview</span>
            </button>
          </div>
        </div>

        {activeTab === "edit" ? (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 items-start gap-6 motion-safe:animate-tab-enter lg:grid-cols-12">
            {/* Main Editor Column */}
            <div className="min-w-0 space-y-5 lg:col-span-8">
              <div className="space-y-5 rounded-[4px] border border-border bg-surface p-5 sm:p-6">
                {/* Title */}
                <div>
                  <label htmlFor="blog-title" className="mb-1.5 block font-mono text-xs uppercase tracking-[0.08em] text-muted">
                    Article Title <span className="text-text">*</span>
                  </label>
                  <input
                    id="blog-title"
                    type="text"
                    className="w-full rounded-[4px] border border-border bg-bg px-3 py-2.5 font-sans text-base text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:ring-1 focus-visible:ring-accent sm:text-sm"
                    placeholder="Enter a compelling article title..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                {/* Short Description */}
                <div>
                  <label htmlFor="blog-summary" className="mb-1.5 block font-mono text-xs uppercase tracking-[0.08em] text-muted">
                    Short Summary <span className="text-text">*</span>
                  </label>
                  <textarea
                    id="blog-summary"
                    rows={2}
                    className="w-full resize-none rounded-[4px] border border-border bg-bg px-3 py-2.5 font-sans text-base text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:ring-1 focus-visible:ring-accent sm:text-sm"
                    placeholder="Brief excerpt for blog cards and SEO..."
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    required
                  />
                </div>

                {/* Rich Text Content */}
                <div>
                  <label id="blog-content-label" className="mb-1.5 block font-mono text-xs uppercase tracking-[0.08em] text-muted">
                    Article Content
                  </label>
                  <div aria-labelledby="blog-content-label" className="overflow-hidden rounded-[4px] border border-border bg-bg">
                    <RichTextEditor
                      value={description}
                      onChange={setDescription}
                      placeholder="Write your full article body..."
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar Settings Column */}
            <div className="space-y-5 lg:sticky lg:top-6 lg:col-span-4">
              {/* Visibility Card */}
              <div className="space-y-3 rounded-[4px] border border-border bg-surface p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
                    Visibility
                  </span>
                  <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] text-muted">
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${
                        status === "draft" ? "border border-muted" : "bg-accent"
                      }`}
                    />
                    {status === "draft" ? "DRAFT" : "PRODUCTION"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStatus("draft")}
                    aria-pressed={status === "draft"}
                    className={`flex min-h-11 items-center justify-center gap-1.5 rounded-[4px] border px-3 py-2 font-mono text-xs uppercase tracking-[0.08em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      status === "draft"
                        ? "border-text bg-text text-bg"
                        : "border-border bg-bg text-muted hover:text-text"
                    }`}
                  >
                    <FaLock className="text-[10px]" />
                    <span>Draft</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus("production")}
                    aria-pressed={status === "production"}
                    className={`flex min-h-11 items-center justify-center gap-1.5 rounded-[4px] border px-3 py-2 font-mono text-xs uppercase tracking-[0.08em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      status === "production"
                        ? "border-text bg-text text-bg"
                        : "border-border bg-bg text-muted hover:text-text"
                    }`}
                  >
                    <FaGlobeAmericas className="text-[11px]" />
                    <span>Production</span>
                  </button>
                </div>

                {status === "production" && (
                  <div className="pt-1 space-y-1.5">
                    <label htmlFor="blog-publish-date" className="block font-mono text-xs uppercase tracking-[0.08em] text-muted">
                      Schedule Publish Date (optional)
                    </label>
                    <input
                      id="blog-publish-date"
                      type="datetime-local"
                      value={publishedAt}
                      onChange={(e) => setPublishedAt(e.target.value)}
                      className="w-full rounded-[4px] border border-border bg-bg px-3 py-2.5 font-sans text-base text-text focus:border-accent focus:outline-none focus-visible:ring-1 focus-visible:ring-accent sm:text-sm"
                    />
                  </div>
                )}

                <p className="font-sans text-sm leading-relaxed text-muted">
                  {status === "draft"
                    ? "Hidden from public readers on the Blogs page."
                    : publishedAt && new Date(publishedAt) > new Date()
                    ? `Scheduled to publish on ${new Date(publishedAt).toLocaleString()}.`
                    : "Published and immediately visible to all visitors."}
                </p>
              </div>

              {/* Cover Image Card */}
              <div className="space-y-3 rounded-[4px] border border-border bg-surface p-5 sm:p-6">
                <label htmlFor="blog-cover-image" className="block font-mono text-xs uppercase tracking-[0.08em] text-muted">
                  Cover Image
                </label>
                <div className="relative">
                  <FaImage aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-muted" />
                  <input
                    id="blog-cover-image"
                    type="text"
                    className="w-full rounded-[4px] border border-border bg-bg py-2.5 pl-9 pr-3 font-sans text-base text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:ring-1 focus-visible:ring-accent sm:text-sm"
                    placeholder="https://example.com/cover.jpg"
                    value={imageLink}
                    onChange={(e) => setImageLink(e.target.value)}
                  />
                </div>

                {imageLink ? (
                  <div className="h-36 overflow-hidden rounded-[4px] border border-border bg-border motion-safe:animate-pulse">
                    <img
                      src={imageLink}
                      alt="Cover Preview"
                      className="relative z-10 h-36 w-full bg-surface object-cover"
                      onError={(e) => (e.target.style.display = "none")}
                    />
                  </div>
                ) : (
                  <div className="rounded-[4px] border border-dashed border-border py-6 text-center font-mono text-xs uppercase tracking-[0.08em] text-muted">
                    Paste an image URL to preview
                  </div>
                )}
              </div>

              {/* Security & Publish Card */}
              <div className="space-y-4 rounded-[4px] border border-border bg-surface p-5 sm:p-6">
                <div>
                  <label htmlFor="blog-admin-password" className="mb-2 block font-mono text-xs uppercase tracking-[0.08em] text-muted">
                    Admin Password <span className="text-text">*</span>
                  </label>
                  <div className="relative">
                    <FaLock aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-muted" />
                    <input
                      id="blog-admin-password"
                      type={showPassword ? "text" : "password"}
                      className="w-full rounded-[4px] border border-border bg-bg py-2.5 pl-9 pr-12 font-sans text-base text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:ring-1 focus-visible:ring-accent sm:text-sm"
                      placeholder="Required to save or publish"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-1 top-1/2 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-[4px] text-muted transition-colors duration-200 hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      {showPassword ? <FaEyeSlash className="text-xs" /> : <FaEye className="text-xs" />}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2 border-t border-border pt-3">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[4px] bg-accent px-5 py-2.5 font-mono text-xs uppercase tracking-[0.08em] text-on-accent transition-colors duration-200 hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <span aria-hidden="true" className="h-3.5 w-3.5 rounded-[4px] border-2 border-on-accent border-t-transparent motion-safe:animate-spin" />
                        <span>Saving</span>
                      </>
                    ) : (
                      <>
                        <FaPlus className="text-xs" />
                        <span>{status === "draft" ? "Save as draft" : "Publish"}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate(adminBasePath)}
                    disabled={isSubmitting}
                    className="min-h-10 w-full px-4 py-2 font-mono text-xs uppercase tracking-[0.08em] text-muted underline underline-offset-4 transition-colors duration-200 hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          /* Live Preview Mode */
          <div className={`${tocTree.length > 0 ? "max-w-6xl" : "max-w-4xl"} mx-auto space-y-6 motion-safe:animate-tab-enter`}>
            <div className="flex items-center justify-between gap-3 rounded-[4px] border border-border bg-surface p-4">
              <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.08em] text-muted">
                <FaCompass aria-hidden="true" className="text-sm" />
                <span>Live Preview</span>
              </div>
              <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] text-muted">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    status === "draft" ? "border border-muted" : "bg-accent"
                  }`}
                />
                {status === "draft" ? "DRAFT" : "PRODUCTION"}
              </span>
            </div>

            <article className="rounded-[4px] border border-border bg-surface p-5 sm:p-6">
              <h1 className="mb-4 font-display text-2xl font-bold leading-[1.05] tracking-tight text-text md:text-4xl">
                {title || <span className="italic text-muted">Untitled Article</span>}
              </h1>

              {shortDescription && (
                <p className="mb-6 font-sans text-sm leading-relaxed text-muted sm:text-base">
                  {shortDescription}
                </p>
              )}

              {imageLink ? (
                <div className="mb-8 max-h-96 overflow-hidden rounded-[4px] border border-border">
                  <CoverImage
                    src={imageLink}
                    alt={title}
                    className="w-full h-full object-cover max-h-96"
                  />
                </div>
              ) : (
                <div className="mb-8 rounded-[4px] border border-dashed border-border p-8 text-center font-mono text-xs uppercase tracking-[0.08em] text-muted">
                  No cover image provided.
                </div>
              )}

              {/* Mobile / Tablet Inline Table of Contents */}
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

              {/* Article Body + Desktop Sticky TOC Sidebar */}
              <div
                className={
                  tocTree.length > 0
                    ? "lg:grid lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-8 items-start"
                    : ""
                }
              >
                <div className="min-w-0">
                  <div className="prose prose-concrete max-w-none">
                    {description ? (
                      <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(htmlWithIds) }} />
                    ) : (
                      <p className="font-sans text-sm italic text-muted">Article content is empty.</p>
                    )}
                  </div>
                </div>

                {tocTree.length > 0 && (
                  <aside className="hidden lg:block lg:sticky lg:top-24">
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
            </article>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => handleSwitchTab("edit")}
                className="inline-flex min-h-11 items-center gap-2 rounded-[4px] border border-border bg-bg px-5 py-2.5 font-mono text-xs uppercase tracking-[0.08em] text-text transition-colors duration-200 hover:border-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <FaPen className="text-[10px]" />
                <span>Return to Editor</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Floating Mode Switcher Dock */}
      <div className="fixed bottom-4 left-1/2 z-40 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2">
        <div className="flex items-center gap-1 rounded-[4px] border border-border bg-surface p-1">
          <button
            type="button"
            onClick={() => handleSwitchTab("edit")}
            aria-pressed={activeTab === "edit"}
            className={`relative inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-[4px] border-b-2 px-3 font-mono text-xs uppercase tracking-[0.08em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-4 ${
              activeTab === "edit"
                ? "border-accent text-text"
                : "border-transparent text-muted hover:text-text"
            }`}
          >
            <FaPen className="text-[10px]" />
            <span>Editor</span>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchTab("preview")}
            aria-pressed={activeTab === "preview"}
            className={`relative inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-[4px] border-b-2 px-3 font-mono text-xs uppercase tracking-[0.08em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-4 ${
              activeTab === "preview"
                ? "border-accent text-text"
                : "border-transparent text-muted hover:text-text"
            }`}
          >
            <FaEye className="text-xs" />
            <span>Live Preview</span>
            {flatItems.length > 0 && (
              <span
                className="font-mono text-xs tracking-[0.08em] text-muted"
                title={`${flatItems.length} TOC heading${flatItems.length === 1 ? "" : "s"} detected`}
              >
                [{flatItems.length}]
              </span>
            )}
          </button>

          {showScrollTop && (
            <>
              <div aria-hidden="true" className="mx-0.5 h-5 w-px bg-border" />
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                aria-label="Scroll to top"
                title="Scroll to top"
                className="flex min-h-11 min-w-11 items-center justify-center rounded-[4px] text-muted transition-colors duration-200 hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <FaArrowUp className="text-xs" />
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
