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
  FaRegFileAlt,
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

      <div className="max-w-6xl mx-auto px-4 sm:px-6 my-8 mb-24 font-inter">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <button
              type="button"
              onClick={() => navigate(adminBasePath)}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors mb-3"
            >
              <FaArrowLeft className="text-[10px]" />
              <span>Back to Dashboard</span>
            </button>

            <div className="flex items-center gap-2.5 mb-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                <FaRegFileAlt className="text-[10px]" />
                Blog Studio
              </span>
            </div>
            <h1 className="font-unbounded text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Create Blog Post
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Write, preview, and publish articles to your portfolio blog.
            </p>
          </div>

          {/* Segmented Mode Switcher */}
          <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800/90 rounded-xl border border-slate-200 dark:border-slate-700/80 self-start sm:self-end">
            <button
              type="button"
              onClick={() => handleSwitchTab("edit")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "edit"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <FaPen className="text-[10px]" />
              <span>Editor</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchTab("preview")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "preview"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <FaEye className="text-xs" />
              <span>Preview</span>
            </button>
          </div>
        </div>

        {activeTab === "edit" ? (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Main Editor Column */}
            <div className="lg:col-span-8 space-y-5">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 sm:p-6 shadow-sm space-y-5">
                {/* Title */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Article Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 text-sm md:text-base font-medium rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-950/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                    placeholder="Enter a compelling article title..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                {/* Short Description */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Short Summary <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={2}
                    className="w-full px-4 py-2.5 text-xs md:text-sm rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-950/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none"
                    placeholder="Brief excerpt for blog cards and SEO..."
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    required
                  />
                </div>

                {/* Rich Text Content */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Article Content
                  </label>
                  <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-950">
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
            <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-6">
              {/* Visibility Card */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Visibility
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      status === "draft"
                        ? "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                        : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        status === "draft" ? "bg-amber-500" : "bg-emerald-500"
                      }`}
                    />
                    {status === "draft" ? "Draft" : "Production"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStatus("draft")}
                    className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                      status === "draft"
                        ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/40"
                        : "bg-slate-50 dark:bg-slate-950 text-slate-500 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <FaLock className="text-[10px]" />
                    <span>Draft</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus("production")}
                    className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                      status === "production"
                        ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                        : "bg-slate-50 dark:bg-slate-950 text-slate-500 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <FaGlobeAmericas className="text-[11px]" />
                    <span>Production</span>
                  </button>
                </div>

                {status === "production" && (
                  <div className="pt-1 space-y-1.5">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      Schedule Publish Date (optional)
                    </label>
                    <input
                      type="datetime-local"
                      value={publishedAt}
                      onChange={(e) => setPublishedAt(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                    />
                  </div>
                )}

                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {status === "draft"
                    ? "Hidden from public readers on the Blogs page."
                    : publishedAt && new Date(publishedAt) > new Date()
                    ? `Scheduled to publish on ${new Date(publishedAt).toLocaleString()}.`
                    : "Published and immediately visible to all visitors."}
                </p>
              </div>

              {/* Cover Image Card */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 shadow-sm space-y-3">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Cover Image
                </span>
                <div className="relative">
                  <FaImage className="absolute left-3.5 top-3 text-slate-400 text-xs" />
                  <input
                    type="text"
                    className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-950/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                    placeholder="https://example.com/cover.jpg"
                    value={imageLink}
                    onChange={(e) => setImageLink(e.target.value)}
                  />
                </div>

                {imageLink ? (
                  <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                    <img
                      src={imageLink}
                      alt="Cover Preview"
                      className="w-full h-36 object-cover"
                      onError={(e) => (e.target.style.display = "none")}
                    />
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 py-6 text-center text-[11px] text-slate-400">
                    Paste an image URL to preview
                  </div>
                )}
              </div>

              {/* Security & Publish Card */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 shadow-sm space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                    Admin Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <FaLock className="absolute left-3.5 top-3 text-slate-400 text-xs" />
                    <input
                      type={showPassword ? "text" : "password"}
                      className="w-full pl-9 pr-10 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-950/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                      placeholder="Required to save or publish"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showPassword ? <FaEyeSlash className="text-xs" /> : <FaEye className="text-xs" />}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white transition-all shadow-sm disabled:opacity-50 ${
                      status === "draft"
                        ? "bg-amber-600 hover:bg-amber-700"
                        : "bg-emerald-600 hover:bg-emerald-700"
                    }`}
                  >
                    {isSubmitting ? (
                      <span className="loading loading-spinner loading-xs"></span>
                    ) : (
                      <>
                        <FaPlus className="text-xs" />
                        <span>{status === "draft" ? "Save as Draft" : "Publish to Production"}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate(adminBasePath)}
                    disabled={isSubmitting}
                    className="w-full px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          /* Live Preview Mode */
          <div className={`${tocTree.length > 0 ? "max-w-6xl" : "max-w-4xl"} mx-auto space-y-6`}>
            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <FaCompass className="text-emerald-600 dark:text-emerald-400 text-sm" />
                <span>Live Article Preview</span>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  status === "draft"
                    ? "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300"
                    : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
                }`}
              >
                {status === "draft" ? "Draft Mode" : "Production Mode"}
              </span>
            </div>

            <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-10 shadow-sm">
              <h1 className="font-unbounded text-2xl md:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight mb-4">
                {title || <span className="text-slate-400 italic">Untitled Article</span>}
              </h1>

              {shortDescription && (
                <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 leading-relaxed mb-6 font-medium">
                  {shortDescription}
                </p>
              )}

              {imageLink ? (
                <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 mb-8 max-h-96">
                  <CoverImage
                    src={imageLink}
                    alt={title}
                    className="w-full h-full object-cover max-h-96"
                  />
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-400 mb-8">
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
                  <div className="prose prose-slate dark:prose-invert max-w-none text-slate-800 dark:text-slate-200 prose-headings:font-unbounded prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-slate-950 dark:prose-headings:text-white">
                    {description ? (
                      <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(htmlWithIds) }} />
                    ) : (
                      <p className="text-slate-400 italic text-sm">Article content is empty.</p>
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
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-all shadow-sm"
              >
                <FaPen className="text-[10px]" />
                <span>Return to Editor</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Floating Mode Switcher Dock */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-2rem)]">
        <div className="flex items-center gap-1 p-1.5 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/90 dark:border-slate-700/80 shadow-2xl shadow-slate-900/15 dark:shadow-black/50">
          <button
            type="button"
            onClick={() => handleSwitchTab("edit")}
            aria-pressed={activeTab === "edit"}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
              activeTab === "edit"
                ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/80"
            }`}
          >
            <FaPen className="text-[10px]" />
            <span>Editor</span>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchTab("preview")}
            aria-pressed={activeTab === "preview"}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
              activeTab === "preview"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/25"
                : "text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-300 hover:bg-emerald-50/80 dark:hover:bg-emerald-950/50"
            }`}
          >
            <FaEye className="text-xs" />
            <span>Live Preview</span>
            {flatItems.length > 0 && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                  activeTab === "preview"
                    ? "bg-white/20 text-white"
                    : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                }`}
                title={`${flatItems.length} TOC heading${flatItems.length === 1 ? "" : "s"} detected`}
              >
                {flatItems.length}
              </span>
            )}
          </button>

          {showScrollTop && (
            <>
              <div className="w-px h-5 bg-slate-200 dark:bg-slate-700/80 mx-0.5" />
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                aria-label="Scroll to top"
                title="Scroll to top"
                className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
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
