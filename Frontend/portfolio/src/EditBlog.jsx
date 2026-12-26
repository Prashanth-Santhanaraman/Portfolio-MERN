import { useEffect, useState, useMemo, useCallback } from "react";
import DOMPurify from "dompurify";
import axios from "./utils/adminAxios";
import { Toaster, toast } from "react-hot-toast";
import { FaArrowLeft, FaArrowUp } from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";
import RichTextEditor from "./components/RichTextEditor";
import CoverImage from "./components/CoverImage";
import TableOfContents from "./components/TableOfContents";
import { extractTableOfContents } from "./utils/toc";

function toLocalDateTimeInput(dateVal) {
  if (!dateVal) return "";
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function EditBlog() {
  const navigate = useNavigate();
  const location = useLocation();
  const adminBasePath = location.pathname.startsWith("/admin-v2") ? "/admin-v2" : "/admin";

  const [blogs, setBlogs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState(null);

  // filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // 'all' | 'production' | 'draft'

  // form state
  const [title, setTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [imageLink, setImageLink] = useState("");
  const [status, setStatus] = useState("production");
  const [publishedAt, setPublishedAt] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("edit"); // 'edit' | 'preview'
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

      if (!selectedBlog || activeTab !== "preview" || flatItems.length === 0) return;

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
  }, [selectedBlog, activeTab, flatItems]);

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

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = () => {
    setIsLoading(true);
    axios
      .get(`${import.meta.env.VITE_BACKENDLINK}/blogs?limit=100&includeDrafts=true`)
      .then((res) => {
        setBlogs(res.data.blogs || []);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
        toast.error("Failed to load blogs.");
      });
  };

  const filteredBlogs = useMemo(() => {
    return blogs.filter((blog) => {
      const matchesStatus =
        statusFilter === "all" || (blog.status || "production") === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        blog.title?.toLowerCase().includes(q) ||
        blog.shortdescription?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [blogs, searchQuery, statusFilter]);

  const selectBlog = (blog) => {
    setSelectedBlog(blog);
    setTitle(blog.title);
    setShortDescription(blog.shortdescription || "");
    setDescription(blog.description || "");
    setImageLink(blog.imglink || "");
    setStatus(blog.status || "production");
    setPublishedAt(toLocalDateTimeInput(blog.publishedAt));
    setPassword("");
    setActiveTab("edit");
  };

  const clearSelection = () => {
    setSelectedBlog(null);
    setTitle("");
    setShortDescription("");
    setDescription("");
    setImageLink("");
    setStatus("production");
    setPublishedAt("");
    setPassword("");
    setActiveTab("edit");
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    if (!password) {
      toast.error("Please enter the admin password.");
      return;
    }
    setIsSaving(true);
    axios
      .put(`${import.meta.env.VITE_BACKENDLINK}/editBlog/${selectedBlog._id}`, {
        title,
        shortdescription: shortDescription,
        description,
        imglink: imageLink,
        status,
        publishedAt: status === "production" ? (publishedAt ? new Date(publishedAt).toISOString() : null) : null,
        password,
      })
      .then((res) => {
        toast.success(res.data.message || "Blog updated successfully!");
        setBlogs(res.data.updatedBlogs || []);
        clearSelection();
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || err.message);
      })
      .finally(() => setIsSaving(false));
  };

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "rgb(var(--portfolio-surface))",
            color: "rgb(var(--portfolio-text))",
            border: "1px solid rgb(var(--portfolio-border))",
            borderRadius: "5px",
            boxShadow: "none",
            fontFamily: '"Inter Tight", sans-serif',
          },
          iconTheme: {
            primary: "rgb(var(--portfolio-accent))",
            secondary: "rgb(var(--portfolio-surface))",
          },
        }}
      />

      <main className="mx-auto max-w-6xl px-4 pb-32 pt-10 font-sans text-text sm:px-6 sm:pt-14">
        {/* Top Bar */}
        <header className="mb-8 border-b border-border pb-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <button
                type="button"
                onClick={() => (selectedBlog ? clearSelection() : navigate(adminBasePath))}
                className="group mb-4 inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-wide text-muted transition-colors duration-200 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
              >
                <FaArrowLeft className="text-[10px] transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transition-none" />
                <span>{selectedBlog ? "Back to all articles" : "Back to Dashboard"}</span>
              </button>
              <div className="flex items-baseline gap-3">
                <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-text sm:text-5xl">
                  {selectedBlog ? "Edit Article" : "Blog Studio"}
                </h1>
                {!selectedBlog && (
                  <span className="font-mono text-xs uppercase tracking-wide text-muted">
                    ({blogs.length})
                  </span>
                )}
              </div>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
                {selectedBlog
                  ? `Editing "${selectedBlog.title}"`
                  : "Select an article to update its content, cover, or publication status."}
              </p>
            </div>

            {selectedBlog && (
              <div
                role="tablist"
                aria-label="Article editing mode"
                className="flex w-fit min-h-11 items-center rounded-[5px] border border-border bg-bg p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "edit"}
                  onClick={() => handleSwitchTab("edit")}
                  className={`min-h-9 rounded-[4px] px-4 font-mono text-xs uppercase tracking-wide transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    activeTab === "edit"
                      ? "bg-text text-bg"
                      : "text-muted hover:text-text"
                  }`}
                >
                  Editor
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "preview"}
                  onClick={() => handleSwitchTab("preview")}
                  className={`min-h-9 rounded-[4px] px-4 font-mono text-xs uppercase tracking-wide transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    activeTab === "preview"
                      ? "bg-text text-bg"
                      : "text-muted hover:text-text"
                  }`}
                >
                  Live Preview
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Selection View */}
        {!selectedBlog && (
          <section className="space-y-6 motion-safe:animate-view-enter">
            <div className="flex flex-col gap-3 border-y border-border py-3 sm:flex-row sm:items-center sm:justify-between">
              <label htmlFor="article-search" className="sr-only">Search articles</label>
              <input
                id="article-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles by title or summary"
                className="min-h-11 w-full rounded-[5px] border border-border bg-surface px-3.5 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:max-w-md"
              />
              <div className="flex min-h-11 items-center gap-5" aria-label="Filter articles">
                {["all", "production", "draft"].map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    aria-pressed={statusFilter === filter}
                    onClick={() => setStatusFilter(filter)}
                    className={`min-h-11 border-b px-0.5 font-mono text-xs uppercase tracking-wide transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      statusFilter === filter
                        ? "border-text text-text"
                        : "border-transparent text-muted hover:text-text"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            {isLoading ? (
              <div aria-label="Loading articles" className="border-y border-border">
                {[0, 1, 2, 3, 4].map((row) => (
                  <div
                    key={row}
                    className="grid min-h-24 grid-cols-[36px_64px_1fr] items-center gap-4 border-b border-border opacity-50 motion-safe:animate-pulse motion-reduce:animate-none"
                  >
                    <div className="h-3 w-6 bg-border" />
                    <div className="h-14 w-14 rounded-[5px] bg-border" />
                    <div className="space-y-2">
                      <div className="h-4 w-2/3 bg-border" />
                      <div className="h-3 w-4/5 bg-border" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredBlogs.length === 0 ? (
              <div className="border-y border-border py-12">
                <p className="font-mono text-xs uppercase tracking-wide text-text">
                  No matching articles
                </p>
                <p className="mt-2 text-sm text-muted">
                  Try another search or status filter.
                </p>
              </div>
            ) : (
              <div className="border-t border-border">
                {filteredBlogs.map((blog, index) => {
                  const isDraft = (blog.status || "production") === "draft";
                  return (
                    <button
                      type="button"
                      key={blog._id}
                      onClick={() => selectBlog(blog)}
                      className="group grid min-h-[112px] w-full grid-cols-[32px_64px_1fr] items-center gap-3 border-b border-border text-left transition-colors duration-200 hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent sm:grid-cols-[44px_72px_1fr_auto_auto] sm:gap-5"
                    >
                      <span className="font-mono text-xs text-muted">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="relative h-16 w-16 overflow-hidden rounded-[5px] border border-border bg-surface">
                        <img
                          src={blog.imglink}
                          alt=""
                          className="h-full w-full object-cover grayscale transition-[filter,opacity] duration-200 group-hover:grayscale-0"
                          onError={(e) => {
                            e.currentTarget.classList.add("hidden");
                          }}
                        />
                        <span className="absolute inset-0 flex items-center justify-center font-mono text-[10px] uppercase tracking-wide text-muted">
                          NO IMG
                        </span>
                      </span>
                      <span className="min-w-0">
                        <span className="block font-display text-lg font-bold leading-tight tracking-tight text-text transition-colors duration-200 group-hover:text-accent">
                          {blog.title}
                        </span>
                        <span className="mt-1 block truncate text-sm text-muted">
                          {blog.shortdescription || "No short description provided."}
                        </span>
                        <span className="mt-2 flex items-center gap-2 font-mono text-xs uppercase tracking-wide text-muted sm:hidden">
                          <span
                            aria-hidden="true"
                            className={`h-2 w-2 rounded-[2px] ${
                              isDraft
                                ? "border border-muted bg-transparent"
                                : "bg-accent"
                            }`}
                          />
                          {isDraft ? "Draft" : "Production"}
                        </span>
                      </span>
                      <span className="hidden items-center gap-2 font-mono text-xs uppercase tracking-wide text-muted sm:flex">
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-[2px] ${
                            isDraft
                              ? "border border-muted bg-transparent"
                              : "bg-accent"
                          }`}
                        />
                        {isDraft ? "Draft" : "Production"}
                      </span>
                      <span className="hidden min-w-12 text-right font-mono text-xs uppercase tracking-wide text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-accent sm:block">
                        Edit
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Editor View */}
        {selectedBlog && activeTab === "edit" && (
          <form
            onSubmit={handleUpdate}
            aria-busy={isSaving}
            className="grid grid-cols-1 items-start gap-8 motion-safe:animate-view-enter lg:grid-cols-12"
          >
            <div className="lg:col-span-8">
              <div className="border-b border-border pb-6">
                <label
                  htmlFor="article-title"
                  className="mb-2 flex items-center justify-between gap-3 font-mono text-xs uppercase tracking-wide text-text"
                >
                  <span>Article Title</span>
                  <span className="text-muted">Required</span>
                </label>
                <input
                  id="article-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="min-h-11 w-full rounded-[5px] border border-border bg-surface px-3.5 text-base font-semibold text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  placeholder="Enter article title"
                  required
                />
              </div>

              <div className="border-b border-border py-6">
                <label
                  htmlFor="article-summary"
                  className="mb-2 flex items-center justify-between gap-3 font-mono text-xs uppercase tracking-wide text-text"
                >
                  <span>Short Summary</span>
                  <span className="text-muted">Required</span>
                </label>
                <textarea
                  id="article-summary"
                  rows={3}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  className="w-full resize-none rounded-[5px] border border-border bg-surface px-3.5 py-3 text-sm leading-6 text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  placeholder="Brief excerpt for cards and SEO"
                  required
                />
              </div>

              <div className="pt-6">
                <h2 className="mb-2 font-mono text-xs uppercase tracking-wide text-text">
                  Article Content
                </h2>
                <div
                  id="article-content"
                  className="overflow-hidden rounded-[5px] border border-border bg-surface"
                >
                  <RichTextEditor
                    value={description}
                    onChange={setDescription}
                    placeholder="Write full article body..."
                  />
                </div>
              </div>
            </div>

            <aside className="lg:col-span-4 lg:sticky lg:top-6">
              <section className="border-b border-border pb-6">
                <h2 className="mb-4 font-mono text-xs uppercase tracking-wide text-muted">
                  Visibility
                </h2>
                <div
                  role="group"
                  aria-label="Publication status"
                  className="grid grid-cols-2 rounded-[5px] border border-border bg-bg p-1"
                >
                  <button
                    type="button"
                    aria-pressed={status === "draft"}
                    onClick={() => setStatus("draft")}
                    className={`min-h-11 rounded-[4px] font-mono text-xs uppercase tracking-wide transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      status === "draft"
                        ? "bg-text text-bg"
                        : "text-muted hover:text-text"
                    }`}
                  >
                    Draft
                  </button>
                  <button
                    type="button"
                    aria-pressed={status === "production"}
                    onClick={() => setStatus("production")}
                    className={`min-h-11 rounded-[4px] font-mono text-xs uppercase tracking-wide transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      status === "production"
                        ? "bg-text text-bg"
                        : "text-muted hover:text-text"
                    }`}
                  >
                    Production
                  </button>
                </div>
                {status === "production" && (
                  <div className="mt-5">
                    <label
                      htmlFor="publish-date"
                      className="mb-2 block font-mono text-xs uppercase tracking-wide text-text"
                    >
                      Schedule Publish Date
                    </label>
                    <input
                      id="publish-date"
                      type="datetime-local"
                      value={publishedAt}
                      onChange={(e) => setPublishedAt(e.target.value)}
                      className="min-h-11 w-full rounded-[5px] border border-border bg-surface px-3 text-xs text-text focus:border-accent focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    />
                  </div>
                )}
                <p className="mt-3 text-xs leading-5 text-muted">
                  {status === "draft"
                    ? "Hidden from public readers until unlocked."
                    : publishedAt && new Date(publishedAt) > new Date()
                    ? `Scheduled to publish on ${new Date(publishedAt).toLocaleString()}.`
                    : "Visible publicly in the main blog feed."}
                </p>
              </section>

              <section className="border-b border-border py-6">
                <label
                  htmlFor="cover-image-url"
                  className="mb-2 block font-mono text-xs uppercase tracking-wide text-text"
                >
                  Cover Image URL
                </label>
                <input
                  id="cover-image-url"
                  type="text"
                  value={imageLink}
                  onChange={(e) => setImageLink(e.target.value)}
                  className="min-h-11 w-full rounded-[5px] border border-border bg-surface px-3.5 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  placeholder="https://example.com/cover.jpg"
                />
                {imageLink && (
                  <div className="mt-3 overflow-hidden rounded-[5px] border border-border bg-surface">
                    <img
                      src={imageLink}
                      alt="Cover preview"
                      className="h-32 w-full object-cover"
                      onError={(e) => (e.currentTarget.style.display = "none")}
                    />
                  </div>
                )}
              </section>

              <section className="py-6">
                <h2 className="mb-4 font-mono text-xs uppercase tracking-wide text-muted">
                  Security &amp; Save
                </h2>
                <label
                  htmlFor="admin-password"
                  className="mb-2 flex items-center justify-between gap-3 font-mono text-xs uppercase tracking-wide text-text"
                >
                  <span>Admin Password</span>
                  <span className="text-muted">Required</span>
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Confirm changes"
                    className="min-h-11 w-full rounded-[5px] border border-border bg-surface py-2.5 pl-3.5 pr-16 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-pressed={showPassword}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-1 top-1/2 min-h-11 -translate-y-1/2 px-2 font-mono text-xs uppercase tracking-wide text-muted transition-colors duration-200 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                <div className="mt-5 space-y-2">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-[5px] bg-accent px-5 py-3 font-mono text-xs uppercase tracking-wide text-on-accent transition-colors duration-200 hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
                  >
                    {isSaving ? "Saving…" : "Update Article"}
                  </button>
                  <button
                    type="button"
                    onClick={clearSelection}
                    disabled={isSaving}
                    className="min-h-11 w-full font-mono text-xs uppercase tracking-wide text-muted underline decoration-border underline-offset-4 transition-colors duration-200 hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </section>
            </aside>
          </form>
        )}

        {/* Live Preview View */}
        {selectedBlog && activeTab === "preview" && (
          <div
            className={`${tocTree.length > 0 ? "max-w-6xl" : "max-w-4xl"} mx-auto space-y-6 motion-safe:animate-view-enter`}
          >
            <div className="flex items-center justify-between border-y border-border py-3 font-mono text-xs uppercase tracking-wide text-muted">
              <span>Simulated Post Preview</span>
              <span className="flex items-center gap-2 text-text">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-[2px] ${
                    status === "draft"
                      ? "border border-muted bg-transparent"
                      : "bg-accent"
                  }`}
                />
                {status === "draft" ? "Draft" : "Production"}
              </span>
            </div>

            <article className="px-0 py-6 sm:py-8 md:px-2">
              <h1 className="mb-5 font-display text-4xl font-bold leading-[1.05] tracking-tight text-text md:text-6xl">
                {title || <span className="text-muted">Untitled Article</span>}
              </h1>

              {shortDescription && (
                <p className="mb-8 max-w-2xl text-base leading-7 text-muted md:text-lg">
                  {shortDescription}
                </p>
              )}

              {imageLink ? (
                <div className="mb-8 max-h-[480px] overflow-hidden rounded-[5px] border border-border bg-surface">
                  <CoverImage
                    src={imageLink}
                    alt={title}
                    className="h-full max-h-[480px] w-full object-cover"
                  />
                </div>
              ) : (
                <div className="mb-8 rounded-[5px] border border-border px-4 py-10 text-center font-mono text-xs uppercase tracking-wide text-muted">
                  NO COVER IMAGE
                </div>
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
                    ? "items-start lg:grid lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-10"
                    : ""
                }
              >
                <div className="min-w-0">
                  <div className="prose max-w-none">
                    {description ? (
                      <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(htmlWithIds) }} />
                    ) : (
                      <p className="text-sm text-muted">Article content is empty.</p>
                    )}
                  </div>
                </div>

                {tocTree.length > 0 && (
                  <aside className="hidden lg:sticky lg:top-24 lg:block">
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

            <button
              type="button"
              onClick={() => handleSwitchTab("edit")}
              className="inline-flex min-h-11 items-center justify-center rounded-[5px] bg-text px-5 py-3 font-mono text-xs uppercase tracking-wide text-bg transition-opacity duration-200 hover:opacity-85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Return to Editor
            </button>
          </div>
        )}
      </main>

      {/* Floating Mode Switcher Dock */}
      {selectedBlog && (
        <div className="fixed bottom-0 left-1/2 z-40 w-full -translate-x-1/2 px-2 pb-[env(safe-area-inset-bottom)] sm:bottom-5 sm:w-auto sm:px-0">
          <nav
            aria-label="Article mode switcher"
            className="flex min-h-14 items-center justify-center rounded-t-[5px] border border-border bg-surface p-1.5 sm:rounded-[5px]"
          >
            <button
              type="button"
              onClick={() => handleSwitchTab("edit")}
              aria-pressed={activeTab === "edit"}
              className={`min-h-11 rounded-[4px] px-3 font-mono text-xs uppercase tracking-wide transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-4 ${
                activeTab === "edit"
                  ? "bg-text text-bg"
                  : "text-muted hover:text-text"
              }`}
            >
              Editor
            </button>

            <button
              type="button"
              onClick={() => handleSwitchTab("preview")}
              aria-pressed={activeTab === "preview"}
              className={`min-h-11 rounded-[4px] px-3 font-mono text-xs uppercase tracking-wide transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-4 ${
                activeTab === "preview"
                  ? "bg-text text-bg"
                  : "text-muted hover:text-text"
              }`}
            >
              <span>Live Preview</span>
              {flatItems.length > 0 && (
                <span className="ml-1">({flatItems.length})</span>
              )}
            </button>

            {showScrollTop && (
              <>
                <div className="mx-1 h-6 w-px bg-border" />
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  aria-label="Scroll to top"
                  title="Scroll to top"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[4px] text-muted transition-colors duration-200 hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <FaArrowUp className="text-xs" />
                </button>
              </>
            )}
          </nav>
        </div>
      )}
    </>
  );
}
