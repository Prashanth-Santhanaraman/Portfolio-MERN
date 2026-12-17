import { useEffect, useState } from "react";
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
  FaStar,
  FaFolderOpen 
} from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";
import RichTextEditor from "./components/RichTextEditor";
import getProjectImageUrl from "./utils/projectImage";

export default function EditTop3Projects() {
  const navigate = useNavigate();
  const location = useLocation();
  const adminBasePath = location.pathname.startsWith("/admin-v2") ? "/admin-v2" : "/admin";
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  // Mode toggle: "select" (new flow) vs "legacy" (old flow)
  const [mode, setMode] = useState("select");
  const [allProjects, setAllProjects] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isLoadingAll, setIsLoadingAll] = useState(false);
  const [selectionPassword, setSelectionPassword] = useState("");
  const [showSelectionPassword, setShowSelectionPassword] = useState(false);
  const [isSavingSelection, setIsSavingSelection] = useState(false);

  // form state
  const [title, setTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [websiteLink, setWebsiteLink] = useState("");
  const [imageLink, setImageLink] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchProjects();
    fetchAllProjectsAndSelection();
  }, []);

  const fetchAllProjectsAndSelection = () => {
    setIsLoadingAll(true);
    Promise.all([
      axios.get(`${import.meta.env.VITE_BACKENDLINK}/getAllProjects`),
      axios.get(`${import.meta.env.VITE_BACKENDLINK}/getTop3Projects?includeIds=true`),
    ])
      .then(([allRes, top3Res]) => {
        const loadedAll = allRes.data.projects || [];
        setAllProjects(loadedAll);
        const existingIds = (top3Res.data.selectedIds || []).map((id) => id.toString());
        // Keep only IDs that still exist in allProjects (handles deleted projects gracefully)
        const validIds = existingIds.filter((id) =>
          loadedAll.some((p) => p._id.toString() === id)
        );
        setSelectedIds(validIds);
        setIsLoadingAll(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoadingAll(false);
        toast.error("Failed to load projects for selection.");
      });
  };

  const toggleProjectSelection = (projectId) => {
    const idStr = projectId.toString();
    setSelectedIds((prev) => {
      if (prev.includes(idStr)) {
        return prev.filter((id) => id !== idStr);
      }
      if (prev.length >= 3) {
        toast.error("You can select up to 3 projects.");
        return prev;
      }
      return [...prev, idStr];
    });
  };

  const handleSaveSelection = (e) => {
    e.preventDefault();
    if (!selectionPassword) {
      toast.error("Please enter the admin password.");
      return;
    }
    setIsSavingSelection(true);
    axios
      .put(`${import.meta.env.VITE_BACKENDLINK}/updateTop3Selection`, {
        projectIds: selectedIds,
        password: selectionPassword,
      })
      .then((res) => {
        toast.success(res.data.message || "Top 3 projects selection updated!");
        setSelectionPassword("");
        fetchProjects();
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || err.message);
      })
      .finally(() => setIsSavingSelection(false));
  };

  const fetchProjects = () => {
    setIsLoading(true);
    axios
      .get(`${import.meta.env.VITE_BACKENDLINK}/getTop3Projects?includeIds=true`)
      .then((res) => {
        setProjects(res.data.projects || []);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
        toast.error("Failed to load Top 3 projects.");
      });
  };

  const selectProject = (project) => {
    setSelectedProject(project);
    setTitle(project.title);
    setShortDescription(project.shortdescription || "");
    setDescription(project.description || "");
    setWebsiteLink(project.websitelink || "");
    setImageLink(project.imglink || "");
    setPassword("");
  };

  const clearSelection = () => {
    setSelectedProject(null);
    setTitle("");
    setShortDescription("");
    setDescription("");
    setWebsiteLink("");
    setImageLink("");
    setPassword("");
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    if (!password) {
      toast.error("Please enter the admin password.");
      return;
    }
    setIsSaving(true);
    axios
      .put(`${import.meta.env.VITE_BACKENDLINK}/editTop3Project/${selectedProject._id}`, {
        title,
        shortdescription: shortDescription,
        description,
        websitelink: websiteLink,
        imglink: imageLink,
        password,
      })
      .then((res) => {
        toast.success(res.data.message || "Top 3 project updated successfully!");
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

      <div className="max-w-3xl mx-auto px-4 my-10 mb-24">
        {/* Navigation & Header */}
        <button
          onClick={() => (selectedProject ? clearSelection() : navigate(adminBasePath))}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors mb-4 px-1"
        >
          <FaArrowLeft className="text-[10px]" />
          <span>{selectedProject ? "Back to featured selection" : "Back to Dashboard"}</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="font-unbounded text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white mt-1 flex items-center gap-2">
              <span className="text-indigo-600 dark:text-indigo-400">&lt;</span>
              {mode === "select" ? "Select Top 3 Projects" : "Edit Top 3 Project"}
              <span className="text-indigo-600 dark:text-indigo-400">/&gt;</span>
            </h1>
          </div>

          {!selectedProject && (
            <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setMode("select")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  mode === "select"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Select from Projects
              </button>
              <button
                type="button"
                onClick={() => setMode("legacy")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  mode === "legacy"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Legacy Editor
              </button>
            </div>
          )}
        </div>

        {/* NEW FLOW: Select up to 3 projects from existing projects */}
        {mode === "select" && !selectedProject && (
          <form onSubmit={handleSaveSelection} className="space-y-6">
            <div className="flex items-center justify-between px-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Click up to 3 projects to feature on Home ({selectedIds.length}/3 selected)
              </p>
              {selectedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="text-xs font-semibold text-rose-500 hover:text-rose-600 transition-colors"
                >
                  Clear selection
                </button>
              )}
            </div>

            {isLoadingAll ? (
              <div className="flex flex-col items-center justify-center py-20 bg-indigo-50/20 dark:bg-indigo-950/10 rounded-2xl border border-indigo-200/40 dark:border-indigo-900/20">
                <span className="loading loading-spinner loading-md text-indigo-600"></span>
                <p className="text-xs text-slate-400 mt-2">Loading projects...</p>
              </div>
            ) : allProjects.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 bg-indigo-50/20 dark:bg-indigo-950/10 rounded-2xl border border-indigo-200/40 dark:border-indigo-900/20">
                <FaFolderOpen className="text-3xl text-slate-300 dark:text-slate-700 mb-2" />
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                  No published projects found.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {allProjects.map((project) => {
                  const selIdx = selectedIds.indexOf(project._id.toString());
                  const isSelected = selIdx !== -1;
                  return (
                    <div
                      key={project._id}
                      onClick={() => toggleProjectSelection(project._id)}
                      className={`group flex items-center justify-between p-3.5 md:p-4 rounded-2xl border transition-all duration-200 cursor-pointer shadow-sm ${
                        isSelected
                          ? "border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 shadow-md"
                          : "border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 hover:border-indigo-400/60"
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="relative shrink-0">
                          <img
                            src={getProjectImageUrl(project.imglink)}
                            alt={project.title}
                            className="w-16 h-16 md:w-20 md:h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-800"
                            onError={(e) => {
                              e.target.src = "https://via.placeholder.com/150?text=No+Img";
                            }}
                          />
                          {isSelected && (
                            <span className="absolute -top-1.5 -left-1.5 w-6 h-6 rounded-full bg-indigo-600 text-white font-bold text-[11px] flex items-center justify-center shadow-md">
                              #{selIdx + 1}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <h2 className="font-bold text-sm md:text-base text-slate-800 dark:text-slate-200 truncate">
                            {project.title}
                          </h2>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                            {project.shortdescription || "No short description provided."}
                          </p>
                        </div>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center border shrink-0 ml-3 transition-colors ${
                          isSelected
                            ? "bg-indigo-600 border-indigo-600 text-white"
                            : "border-slate-300 dark:border-slate-700 text-transparent"
                        }`}
                      >
                        <FaCheck className="text-[10px]" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Admin Password & Save */}
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Admin Password
                </label>
                <div className="relative">
                  <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                  <input
                    type={showSelectionPassword ? "text" : "password"}
                    value={selectionPassword}
                    onChange={(e) => setSelectionPassword(e.target.value)}
                    placeholder="Enter admin password to save selection"
                    className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSelectionPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showSelectionPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSavingSelection}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                {isSavingSelection ? (
                  <>
                    <span className="loading loading-spinner loading-xs"></span>
                    <span>Saving Selection...</span>
                  </>
                ) : (
                  <>
                    <FaStar />
                    <span>Save Top 3 Selection</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* LEGACY FLOW: Project Selector List */}
        {mode === "legacy" && !selectedProject && (
          <div>
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 bg-indigo-50/20 dark:bg-indigo-950/10 rounded-2xl border border-indigo-200/40 dark:border-indigo-900/20">
                <span className="loading loading-spinner loading-md text-indigo-600"></span>
                <p className="text-xs text-slate-400 mt-2">Loading featured projects...</p>
              </div>
            ) : projects.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 bg-indigo-50/20 dark:bg-indigo-950/10 rounded-2xl border border-indigo-200/40 dark:border-indigo-900/20">
                <FaFolderOpen className="text-3xl text-slate-300 dark:text-slate-700 mb-2" />
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">No Top 3 projects found.</p>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-1">
                  Select a featured project to modify
                </p>
                {projects.map((project, idx) => (
                  <div
                    key={project._id}
                    onClick={() => selectProject(project)}
                    className="group flex items-center justify-between p-3.5 md:p-4 rounded-2xl border border-indigo-200/70 dark:border-indigo-900/40 bg-indigo-50/30 dark:bg-indigo-950/10 hover:border-indigo-500/50 dark:hover:border-indigo-500/50 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="relative shrink-0">
                        <img
                          src={getProjectImageUrl(project.imglink)}
                          alt={project.title}
                          className="w-16 h-16 md:w-20 md:h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-800"
                          onError={(e) => {
                            e.target.src = "https://via.placeholder.com/150?text=No+Img";
                          }}
                        />
                        <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-indigo-600 text-white font-bold text-[10px] flex items-center justify-center shadow-md">
                          #{idx + 1}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h2 className="font-bold text-sm md:text-base text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                          {project.title}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                          {project.shortdescription || "No short description provided."}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pl-3">
                      <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 group-hover:bg-indigo-600 group-hover:text-white transition-all text-xs font-semibold shrink-0">
                        <FaEdit className="text-xs" />
                        <span>Edit</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Clean Edit Card View */}
        {selectedProject && (
          <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-900/40 bg-indigo-50/30 dark:bg-indigo-950/10 p-5 md:p-8 backdrop-blur-md shadow-sm">
            <div className="mb-6 pb-4 border-b border-indigo-200/60 dark:border-indigo-900/40">
              <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                Modifying Featured Project
              </span>
              <h2 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                {selectedProject.title}
              </h2>
            </div>

            <form onSubmit={handleUpdate} className="space-y-5">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Project Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs md:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
                  placeholder="Enter project title"
                  required
                />
              </div>

              {/* Short Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Short Summary
                </label>
                <textarea
                  rows={2}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs md:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                  placeholder="Brief excerpt for portfolio cards"
                />
              </div>

              {/* Detailed Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Project Details
                </label>
                <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                  <RichTextEditor
                    value={description}
                    onChange={setDescription}
                    placeholder="Write detailed technical information..."
                  />
                </div>
              </div>

              {/* Links Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Website Link */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Live Demo URL <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <FaGlobe className="absolute left-3.5 top-3 text-slate-400 text-xs" />
                    <input
                      type="text"
                      value={websiteLink}
                      onChange={(e) => setWebsiteLink(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2.5 text-xs md:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
                      placeholder="https://example.com"
                      required
                    />
                  </div>
                </div>

                {/* Cover Image URL */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Thumbnail Image URL <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <FaImage className="absolute left-3.5 top-3 text-slate-400 text-xs" />
                    <input
                      type="text"
                      value={imageLink}
                      onChange={(e) => setImageLink(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2.5 text-xs md:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
                      placeholder="https://example.com/cover.jpg"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Live Image Preview */}
              {imageLink && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <img
                    src={imageLink}
                    alt="Cover Preview"
                    className="w-16 h-10 object-cover rounded-lg border border-slate-200 dark:border-slate-800"
                    onError={(e) => (e.target.style.display = "none")}
                  />
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Image URL verified
                  </span>
                </div>
              )}

              {/* Admin Password Security */}
              <div className="pt-2 border-t border-indigo-200/60 dark:border-indigo-900/40">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Admin Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <FaLock className="absolute left-3.5 top-3 text-slate-400 text-xs" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Required to confirm changes"
                    className="w-full pl-9 pr-10 py-2.5 text-xs md:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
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

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-indigo-200/60 dark:border-indigo-900/40">
                <button
                  type="button"
                  onClick={clearSelection}
                  disabled={isSaving}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-indigo-100/50 dark:hover:bg-indigo-950/40 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-md shadow-indigo-500/20 disabled:opacity-50"
                >
                  {isSaving ? (
                    <span className="loading loading-spinner loading-xs"></span>
                  ) : (
                    <>
                      <FaCheck className="text-xs" />
                      <span>Update Featured Project</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </>
  );
}