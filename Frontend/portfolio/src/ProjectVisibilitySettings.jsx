import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "./utils/adminAxios";
import { Toaster, toast } from "react-hot-toast";
import {
  FaArrowLeft,
  FaExchangeAlt,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaFolderOpen,
  FaSearch,
  FaGlobe,
  FaRegClock,
} from "react-icons/fa";
import getProjectImageUrl from "./utils/projectImage";

export default function ProjectVisibilitySettings() {
  const navigate = useNavigate();
  const location = useLocation();
  const adminBasePath = location.pathname.startsWith("/admin-v2") ? "/admin-v2" : "/admin";

  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Status toggle modal
  const [targetProject, setTargetProject] = useState(null);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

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

  const handleToggleStatus = (e) => {
    e.preventDefault();
    if (!targetProject) return;

    if (!confirmPassword) {
      toast.error("Please enter the admin password.");
      return;
    }

    const nextStatus = targetProject.status === "draft" ? "production" : "draft";
    setIsUpdating(true);

    axios
      .patch(`${import.meta.env.VITE_BACKENDLINK}/toggleProjectStatus/${targetProject._id}`, {
        status: nextStatus,
        password: confirmPassword,
      })
      .then((res) => {
        toast.success(res.data.message || `Project status set to ${nextStatus}!`);
        setTargetProject(null);
        setConfirmPassword("");
        fetchProjects();
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || "Failed to update project status.");
      })
      .finally(() => {
        setIsUpdating(false);
      });
  };

  const draftProjects = projects.filter((p) => p.status === "draft");
  const productionProjects = projects.filter((p) => p.status !== "draft");

  const filteredProjects = projects.filter((project) => {
    const isDraft = project.status === "draft";
    if (filter === "draft" && !isDraft) return false;
    if (filter === "production" && isDraft) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        project.title?.toLowerCase().includes(q) ||
        project.shortdescription?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <>
      <Toaster position="top-right" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 my-10 mb-24 font-inter">
        {/* Back Button */}
        <button
          type="button"
          onClick={() => navigate(adminBasePath)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 px-3.5 py-1.5 rounded-full mb-5 transition-colors shadow-sm"
        >
          <FaArrowLeft className="text-[10px]" />
          <span>Back to Dashboard</span>
        </button>

        {/* Header Card */}
        <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 backdrop-blur-xl p-6 sm:p-7 mb-6 shadow-sm">
          <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200/70 dark:border-cyan-800/60 px-2.5 py-1 rounded-full">
                Showcase Control
              </span>
              <h1 className="font-unbounded text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-3 tracking-tight">
                Project Visibility
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Switch projects between Draft and Production modes with password verification.
              </p>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-3 self-start md:self-auto">
              <div className="px-4 py-2.5 rounded-2xl border border-amber-200/80 dark:border-amber-800/50 bg-amber-50/70 dark:bg-amber-950/30">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                  <FaRegClock className="text-[10px]" />
                  <span>Drafts</span>
                </div>
                <p className="font-unbounded text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {draftProjects.length}
                </p>
              </div>
              <div className="px-4 py-2.5 rounded-2xl border border-emerald-200/80 dark:border-emerald-800/50 bg-emerald-50/70 dark:bg-emerald-950/30">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  <FaGlobe className="text-[10px]" />
                  <span>Live</span>
                </div>
                <p className="font-unbounded text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {productionProjects.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 self-start">
            {[
              { key: "all", label: `All (${projects.length})` },
              { key: "production", label: `Production (${productionProjects.length})` },
              { key: "draft", label: `Drafts (${draftProjects.length})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  filter === tab.key
                    ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects..."
              className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>
        </div>

        {/* Project Items List */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40">
            <span className="loading loading-spinner loading-md text-cyan-600"></span>
            <p className="text-xs text-slate-400 mt-2.5">Loading project statuses...</p>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40">
            <FaFolderOpen className="text-3xl text-slate-300 dark:text-slate-700 mb-2" />
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              {projects.length === 0 ? "No projects found." : "No matching projects."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredProjects.map((project) => {
              const isDraft = project.status === "draft";
              return (
                <div
                  key={project._id}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 backdrop-blur-md gap-4 hover:border-cyan-400/60 dark:hover:border-cyan-700/60 transition-all shadow-sm"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src={getProjectImageUrl(project)}
                      alt={project.title}
                      className="w-16 h-14 sm:w-20 sm:h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-800 shrink-0"
                      onError={(e) => {
                        e.target.src = "https://via.placeholder.com/150?text=No+Img";
                      }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                          {project.title}
                        </h2>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase shrink-0 ${
                            isDraft
                              ? "bg-amber-100/90 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300/80 dark:border-amber-700/70"
                              : "bg-emerald-100/90 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300/80 dark:border-emerald-700/70"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isDraft ? "bg-amber-500" : "bg-emerald-500"
                            }`}
                          />
                          {isDraft ? "Draft" : "Production"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-1">
                        {project.shortdescription || "No short description provided."}
                      </p>
                    </div>
                  </div>

                  {/* Action */}
                  <div className="flex items-center shrink-0 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => setTargetProject(project)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all shadow-sm ${
                        isDraft
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                          : "bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-300/80 dark:border-amber-700/60"
                      }`}
                    >
                      <FaExchangeAlt className="text-[10px]" />
                      <span>{isDraft ? "Publish to Production" : "Move to Draft"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal for Status Change Confirmation */}
        {targetProject && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl animate-fade-in-up">
              <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 font-unbounded font-bold text-sm text-slate-900 dark:text-white">
                  <FaExchangeAlt className="text-cyan-600 dark:text-cyan-400" />
                  <span>Change Project Visibility</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTargetProject(null);
                    setConfirmPassword("");
                  }}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="p-3.5 mb-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                <p className="font-bold text-xs text-slate-900 dark:text-white truncate">
                  {targetProject.title}
                </p>
                <div className="mt-2.5 flex items-center gap-2 text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400">Status:</span>
                  <span
                    className={`px-2 py-0.5 rounded-md font-bold uppercase ${
                      targetProject.status === "draft"
                        ? "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300"
                        : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300"
                    }`}
                  >
                    {targetProject.status || "production"}
                  </span>
                  <span className="text-slate-400">➔</span>
                  <span
                    className={`px-2 py-0.5 rounded-md font-bold uppercase ${
                      targetProject.status === "draft"
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300"
                    }`}
                  >
                    {targetProject.status === "draft" ? "production" : "draft"}
                  </span>
                </div>
              </div>

              <form onSubmit={handleToggleStatus} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Admin Password Confirmation <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter admin password..."
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      autoFocus
                      required
                      className="w-full pl-9 pr-10 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500 transition-colors"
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

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTargetProject(null);
                      setConfirmPassword("");
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdating}
                    className={`inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm disabled:opacity-50 transition-colors ${
                      targetProject.status === "draft"
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : "bg-amber-600 hover:bg-amber-700"
                    }`}
                  >
                    {isUpdating ? (
                      <span className="loading loading-spinner loading-xs"></span>
                    ) : (
                      <>
                        <FaExchangeAlt className="text-xs" />
                        <span>Confirm Change</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
