import { useEffect, useState, useMemo, useCallback } from "react";
import DOMPurify from "dompurify";
import axios from "./utils/adminAxios";
import { Toaster, toast } from "react-hot-toast";
import {
  FaArrowLeft,
  FaArrowUp,
  FaCheck,
  FaEdit,
  FaEye,
  FaEyeSlash,
  FaImage,
  FaLock,
  FaFileAlt,
  FaPen,
  FaCompass,
  FaSearch,
  FaGlobe,
} from "react-icons/fa";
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
      <Toaster position="top-right" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 my-8 mb-24 font-inter">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <button
              onClick={() => (selectedBlog ? clearSelection() : navigate(adminBasePath))}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-amber-600 dark:text-slate-400 dark:hover:text-amber-400 transition-colors mb-2"
            >
              <FaArrowLeft className="text-[10px]" />
              <span>{selectedBlog ? "Back to all articles" : "Back to Dashboard"}</span>
            </button>
            <div className="flex items-center gap-3">
              <h1 className="font-unbounded text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {selectedBlog ? "Edit Article" : "Blog Studio"}
              </h1>
              {!selectedBlog && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  {blogs.length}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              {selectedBlog
                ? `Editing "${selectedBlog.title}"`
                : "Select an article to update its content, cover, or publication status."}
            </p>
          </div>

          {selectedBlog && (
            <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800/90 rounded-xl border border-slate-200 dark:border-slate-700 w-fit self-start sm:self-auto">
              <button
                type="button"
                onClick={() => handleSwitchTab("edit")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === "edit"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <FaPen className="text-[10px]" />
                <span>Editor</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchTab("preview")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === "preview"
                    ? "bg-amber-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <FaEye className="text-xs" />
                <span>Live Preview</span>
              </button>
            </div>
          )}
        </div>

        {/* Selection View */}
        {!selectedBlog && (
          <div className="space-y-6">
            {/* Search & Filter Toolbar */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white dark:bg-slate-900/70 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="relative flex-1">
                <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles by title or summary..."
                  className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
              <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                {["all", "production", "draft"].map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setStatusFilter(filter)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                      statusFilter === filter
                        ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid / Empty / Loading */}
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-24 bg-white dark:bg-slate-900/40 rounded-2xl border border-slate-200 dark:border-slate-800">
                <span className="loading loading-spinner loading-md text-amber-600"></span>
                <p className="text-xs text-slate-400 mt-3 font-medium">Loading articles...</p>
              </div>
            ) : filteredBlogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900/40 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                <FaFileAlt className="text-3xl text-slate-300 dark:text-slate-700 mb-3" />
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                  No matching articles found.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredBlogs.map((blog) => (
                  <div
                    key={blog._id}
                    onClick={() => selectBlog(blog)}
                    className="group flex flex-col justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 hover:border-amber-500/60 dark:hover:border-amber-500/50 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md"
                  >
                    <div className="flex items-start gap-4">
                      <img
                        src={blog.imglink}
                        alt={blog.title}
                        className="w-20 h-20 rounded-xl object-cover border border-slate-200 dark:border-slate-800 shrink-0 bg-slate-100 dark:bg-slate-800"
                        onError={(e) => {
                          e.target.src = "https://via.placeholder.com/150?text=No+Img";
                        }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide ${
                              blog.status === "draft"
                                ? "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                                : "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                            }`}
                          >
                            {blog.status === "draft" ? "Draft" : "Production"}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity">
                            <FaEdit className="text-[11px]" />
                            Edit
                          </span>
                        </div>
                        <h2 className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-1">
                          {blog.title}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                          {blog.shortdescription || "No short description provided."}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Editor View */}
        {selectedBlog && activeTab === "edit" && (
          <form onSubmit={handleUpdate} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Main Content Column */}
            <div className="lg:col-span-8 space-y-5 bg-white dark:bg-slate-900/80 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Article Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-3 text-sm sm:text-base font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500 transition-colors"
                  placeholder="Enter article title"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Short Summary <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  className="w-full px-4 py-3 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500 transition-colors resize-none"
                  placeholder="Brief excerpt for cards and SEO"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Article Content
                </label>
                <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
                  <RichTextEditor
                    value={description}
                    onChange={setDescription}
                    placeholder="Write full article body..."
                  />
                </div>
              </div>
            </div>

            {/* Sidebar Column */}
            <div className="lg:col-span-4 space-y-5">
              {/* Visibility Card */}
              <div className="bg-white dark:bg-slate-900/80 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  Visibility
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStatus("draft")}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                      status === "draft"
                        ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/50 ring-2 ring-amber-500/20"
                        : "bg-slate-50 dark:bg-slate-950 text-slate-500 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <FaLock className="text-[10px]" />
                    <span>Draft</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus("production")}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                      status === "production"
                        ? "bg-emerald-600 text-white border-emerald-600 shadow-sm ring-2 ring-emerald-500/20"
                        : "bg-slate-50 dark:bg-slate-950 text-slate-500 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <FaGlobe className="text-[10px]" />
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
                    ? "Hidden from public readers until unlocked."
                    : publishedAt && new Date(publishedAt) > new Date()
                    ? `Scheduled to publish on ${new Date(publishedAt).toLocaleString()}.`
                    : "Visible publicly in the main blog feed."}
                </p>
              </div>

              {/* Cover Media Card */}
              <div className="bg-white dark:bg-slate-900/80 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  Cover Image URL
                </label>
                <div className="relative">
                  <FaImage className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                  <input
                    type="text"
                    value={imageLink}
                    onChange={(e) => setImageLink(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500 transition-colors"
                    placeholder="https://example.com/cover.jpg"
                  />
                </div>
                {imageLink && (
                  <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
                    <img
                      src={imageLink}
                      alt="Cover Preview"
                      className="w-full h-32 object-cover"
                      onError={(e) => (e.target.style.display = "none")}
                    />
                  </div>
                )}
              </div>

              {/* Security & Save Card */}
              <div className="bg-white dark:bg-slate-900/80 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                    Admin Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Confirm changes"
                      className="w-full pl-9 pr-10 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500 transition-colors"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showPassword ? <FaEyeSlash className="text-xs" /> : <FaEye className="text-xs" />}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white transition-all shadow-md shadow-amber-500/20 disabled:opacity-50"
                  >
                    {isSaving ? (
                      <span className="loading loading-spinner loading-xs"></span>
                    ) : (
                      <>
                        <FaCheck className="text-xs" />
                        <span>Update Article</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={clearSelection}
                    disabled={isSaving}
                    className="w-full px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* Live Preview View */}
        {selectedBlog && activeTab === "preview" && (
          <div className={`${tocTree.length > 0 ? "max-w-6xl" : "max-w-4xl"} mx-auto space-y-6`}>
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
                <FaCompass className="text-sm" />
                <span>Simulated Full Post Preview</span>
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
                <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-400 mb-8">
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
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-all shadow-md"
              >
                <FaPen className="text-[10px]" />
                <span>Return to Editor</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Floating Mode Switcher Dock */}
      {selectedBlog && (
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
      )}
    </>
  );
}
