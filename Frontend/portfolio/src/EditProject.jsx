import { useEffect, useState, useMemo } from "react";
import DOMPurify from "dompurify";
import axios from "./utils/adminAxios";
import { Toaster, toast } from "react-hot-toast";
import {
  FaArrowLeft,
  FaCheck,
  FaEdit,
  FaEye,
  FaEyeSlash,
  FaGlobe,
  FaImage,
  FaLock,
  FaFolderOpen,
  FaPen,
  FaCompass,
  FaSearch,
} from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";
import RichTextEditor from "./components/RichTextEditor";
import CoverImage from "./components/CoverImage";
import getProjectImageUrl from "./utils/projectImage";

export default function EditProject() {
  const navigate = useNavigate();
  const location = useLocation();
  const adminBasePath = location.pathname.startsWith("/admin-v2") ? "/admin-v2" : "/admin";

  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  // filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // 'all' | 'production' | 'draft'

  // form state
  const [title, setTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [websiteLink, setWebsiteLink] = useState("");
  const [imageLink, setImageLink] = useState("");
  const [status, setStatus] = useState("production");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("edit"); // 'edit' | 'preview'

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = () => {
    setIsLoading(true);
    axios
      .get(`${import.meta.env.VITE_BACKENDLINK}/getAllProjects`)
      .then((res) => {
        setProjects(res.data.projects || []);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
        toast.error("Failed to load projects.");
      });
  };

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesStatus =
        statusFilter === "all" || (project.status || "production") === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        project.title?.toLowerCase().includes(q) ||
        project.shortdescription?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [projects, searchQuery, statusFilter]);

  const selectProject = (project) => {
    setSelectedProject(project);
    setTitle(project.title);
    setShortDescription(project.shortdescription || "");
    setDescription(project.description || "");
    setWebsiteLink(project.websitelink || "");
    setImageLink(project.imglink || "");
    setStatus(project.status || "production");
    setPassword("");
    setActiveTab("edit");
  };

  const clearSelection = () => {
    setSelectedProject(null);
    setTitle("");
    setShortDescription("");
    setDescription("");
    setWebsiteLink("");
    setImageLink("");
    setStatus("production");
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
      .put(`${import.meta.env.VITE_BACKENDLINK}/editProject/${selectedProject._id}`, {
        title,
        shortdescription: shortDescription,
        description,
        websitelink: websiteLink,
        imglink: imageLink,
        status,
        password,
      })
      .then((res) => {
        toast.success(res.data.message || "Project updated successfully!");
        setProjects(res.data.updatedProjects || []);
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
              onClick={() => (selectedProject ? clearSelection() : navigate(adminBasePath))}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-orange-600 dark:text-slate-400 dark:hover:text-orange-400 transition-colors mb-2"
            >
              <FaArrowLeft className="text-[10px]" />
              <span>{selectedProject ? "Back to all projects" : "Back to Dashboard"}</span>
            </button>
            <div className="flex items-center gap-3">
              <h1 className="font-unbounded text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {selectedProject ? "Edit Project" : "Project Studio"}
              </h1>
              {!selectedProject && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300 border border-orange-200 dark:border-orange-800">
                  {projects.length}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              {selectedProject
                ? `Editing "${selectedProject.title}"`
                : "Select a project to update its details, links, or visibility."}
            </p>
          </div>

          {selectedProject && (
            <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800/90 rounded-xl border border-slate-200 dark:border-slate-700 w-fit self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setActiveTab("edit")}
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
                onClick={() => setActiveTab("preview")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === "preview"
                    ? "bg-orange-600 text-white shadow-sm"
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
        {!selectedProject && (
          <div className="space-y-6">
            {/* Search & Filter Toolbar */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white dark:bg-slate-900/70 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="relative flex-1">
                <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects by title or summary..."
                  className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500 transition-colors"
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
                <span className="loading loading-spinner loading-md text-orange-600"></span>
                <p className="text-xs text-slate-400 mt-3 font-medium">Loading projects...</p>
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900/40 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                <FaFolderOpen className="text-3xl text-slate-300 dark:text-slate-700 mb-3" />
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                  No matching projects found.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredProjects.map((project) => (
                  <div
                    key={project._id}
                    onClick={() => selectProject(project)}
                    className="group flex flex-col justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 hover:border-orange-500/60 dark:hover:border-orange-500/50 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md"
                  >
                    <div className="flex items-start gap-4">
                      <img
                        src={getProjectImageUrl(project)}
                        alt={project.title}
                        className="w-20 h-20 rounded-xl object-cover border border-slate-200 dark:border-slate-800 shrink-0 bg-slate-100 dark:bg-slate-800"
                        onError={(e) => {
                          e.target.src = "https://via.placeholder.com/150?text=No+Img";
                        }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide ${
                              project.status === "draft"
                                ? "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                                : "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                            }`}
                          >
                            {project.status === "draft" ? "Draft" : "Production"}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 dark:text-orange-400 opacity-0 group-hover:opacity-100 transition-opacity">
                            <FaEdit className="text-[11px]" />
                            Edit
                          </span>
                        </div>
                        <h2 className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors line-clamp-1">
                          {project.title}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                          {project.shortdescription || "No short description provided."}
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
        {selectedProject && activeTab === "edit" && (
          <form onSubmit={handleUpdate} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Main Content Column */}
            <div className="lg:col-span-8 space-y-5 bg-white dark:bg-slate-900/80 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Project Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-3 text-sm sm:text-base font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500 transition-colors"
                  placeholder="Enter project title"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Short Summary
                </label>
                <textarea
                  rows={2}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  className="w-full px-4 py-3 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500 transition-colors resize-none"
                  placeholder="Brief summary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Project Deep-Dive Content <span className="text-rose-500">*</span>
                </label>
                <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
                  <RichTextEditor
                    value={description}
                    onChange={setDescription}
                    placeholder="Write project description..."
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
                        ? "bg-orange-600 text-white border-orange-600 shadow-sm ring-2 ring-orange-500/20"
                        : "bg-slate-50 dark:bg-slate-950 text-slate-500 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <FaGlobe className="text-[10px]" />
                    <span>Production</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {status === "draft"
                    ? "Hidden from public readers on the Projects page."
                    : "Published and immediately visible."}
                </p>
              </div>

              {/* Links & Media Card */}
              <div className="bg-white dark:bg-slate-900/80 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                    Live Demo URL <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <FaGlobe className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                    <input
                      type="text"
                      value={websiteLink}
                      onChange={(e) => setWebsiteLink(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500 transition-colors"
                      placeholder="https://example.com"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                    Thumbnail Image URL
                  </label>
                  <div className="relative">
                    <FaImage className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                    <input
                      type="text"
                      value={imageLink}
                      onChange={(e) => setImageLink(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500 transition-colors"
                      placeholder="https://example.com/cover.jpg"
                    />
                  </div>
                </div>

                {imageLink && (
                  <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
                    <img
                      src={getProjectImageUrl(imageLink)}
                      alt="Thumbnail Preview"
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
                      className="w-full pl-9 pr-10 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500 transition-colors"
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
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-orange-600 hover:bg-orange-700 text-white transition-all shadow-md shadow-orange-500/20 disabled:opacity-50"
                  >
                    {isSaving ? (
                      <span className="loading loading-spinner loading-xs"></span>
                    ) : (
                      <>
                        <FaCheck className="text-xs" />
                        <span>Update Project</span>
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
        {selectedProject && activeTab === "preview" && (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900/50 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-orange-800 dark:text-orange-300">
                <FaCompass className="text-sm" />
                <span>Simulated Project Page Preview</span>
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
                {title || <span className="text-slate-400 italic">Untitled Project</span>}
              </h1>

              {shortDescription && (
                <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 leading-relaxed mb-6 font-medium">
                  {shortDescription}
                </p>
              )}

              {websiteLink && (
                <div className="mb-6">
                  <a
                    href={websiteLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-orange-600 hover:bg-orange-700 text-white transition-colors"
                  >
                    <FaGlobe className="text-xs" />
                    <span>Visit Live Website</span>
                  </a>
                </div>
              )}

              {imageLink ? (
                <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 mb-8 max-h-96">
                  <CoverImage
                    src={getProjectImageUrl(imageLink)}
                    alt={title}
                    className="w-full h-full object-cover max-h-96"
                  />
                </div>
              ) : (
                <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-400 mb-8">
                  No preview image provided.
                </div>
              )}

              <div className="prose dark:prose-invert max-w-none text-slate-800 dark:text-slate-200">
                {description ? (
                  <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(description) }} />
                ) : (
                  <p className="text-slate-400 italic text-sm">Project details are empty.</p>
                )}
              </div>
            </article>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setActiveTab("edit")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-all shadow-md"
              >
                <FaPen className="text-[10px]" />
                <span>Return to Editor</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
