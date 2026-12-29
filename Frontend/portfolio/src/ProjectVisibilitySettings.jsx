import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "./utils/adminAxios";
import { Toaster, toast } from "react-hot-toast";
import { FaLock, FaEye, FaEyeSlash, FaSearch } from "react-icons/fa";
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

      <main className="mx-auto my-10 mb-24 max-w-5xl px-4 font-sans text-text sm:px-6">
        <button
          type="button"
          onClick={() => navigate(adminBasePath)}
          className="group mb-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wide text-muted transition-colors hover:text-accent motion-reduce:transition-none"
        >
          <span className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">←</span>
          <span>Back to Dashboard</span>
        </button>

        <header className="mb-7 flex flex-col justify-between gap-5 border-b border-border pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 font-mono text-xs uppercase tracking-wide text-muted">
              Admin / Project Visibility
            </p>
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Project Visibility
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
              Switch projects between Draft and Production modes with password verification.
            </p>
          </div>
          <p className="shrink-0 font-mono text-xs uppercase tracking-wide text-muted">
            DRAFTS {String(draftProjects.length).padStart(2, "0")} · LIVE{" "}
            {String(productionProjects.length).padStart(2, "0")}
          </p>
        </header>

        <div className="mb-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div role="tablist" aria-label="Filter projects" className="flex self-start border-b border-border">
            {[
              { key: "all", label: `All (${projects.length})` },
              { key: "production", label: `Production (${productionProjects.length})` },
              { key: "draft", label: `Drafts (${draftProjects.length})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={filter === tab.key}
                onClick={() => setFilter(tab.key)}
                className={`border-b-2 px-3 py-2 font-mono text-xs uppercase tracking-wide transition-colors motion-reduce:transition-none ${
                  filter === tab.key
                    ? "border-text text-text"
                    : "border-transparent text-muted hover:text-text"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects..."
              className="w-full rounded-[4px] border border-border bg-surface py-2 pl-9 pr-3 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            />
          </div>
        </div>

        {isLoading ? (
          <div aria-label="Loading project statuses" className="border-y border-border">
            {[0, 1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="grid grid-cols-[32px_56px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 border-b border-border py-5 last:border-b-0 sm:grid-cols-[36px_72px_minmax(0,1fr)_auto_auto]"
              >
                <div className="h-3 w-5 animate-pulse bg-border motion-reduce:animate-none" />
                <div className="h-12 w-14 animate-pulse bg-border motion-reduce:animate-none sm:h-14 sm:w-[72px]" />
                <div className="space-y-2">
                  <div className="h-4 w-2/3 animate-pulse bg-border motion-reduce:animate-none" />
                  <div className="h-3 w-full max-w-xs animate-pulse bg-border motion-reduce:animate-none" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="border-y border-border py-12">
            <p className="font-mono text-xs uppercase tracking-wide text-muted">
              {projects.length === 0 ? "No projects found." : "No matching projects."}
            </p>
          </div>
        ) : (
          <div className="border-t border-border">
            {filteredProjects.map((project, index) => {
              const isDraft = project.status === "draft";
              return (
                <div
                  key={project._id}
                  className="group grid grid-cols-[32px_56px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 border-b border-border py-5 sm:grid-cols-[36px_72px_minmax(0,1fr)_auto_auto]"
                >
                  <span className="font-mono text-xs text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <img
                    src={getProjectImageUrl(project)}
                    alt={project.title}
                    className="h-12 w-14 rounded-[4px] border border-border object-cover grayscale transition-[filter] group-hover:grayscale-0 sm:h-14 sm:w-[72px]"
                    onError={(e) => {
                      e.target.src = "https://via.placeholder.com/150?text=No+Img";
                    }}
                  />
                  <div className="group min-w-0">
                    <h2 className="truncate font-display text-sm font-bold leading-tight sm:text-base">
                      {project.title}
                    </h2>
                    <p className="mt-1 line-clamp-1 text-sm text-muted">
                      {project.shortdescription || "No short description provided."}
                    </p>
                  </div>
                  <span className="col-start-2 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wide text-muted sm:col-auto">
                    <span
                      className={`h-2 w-2 rounded-[50%] border ${
                        isDraft ? "border-muted" : "border-accent bg-accent"
                      }`}
                    />
                    {isDraft ? "Draft" : "Live"}
                  </span>
                  <div className="col-start-3 flex items-center sm:col-auto">
                    <button
                      type="button"
                      onClick={() => setTargetProject(project)}
                      className="group/action inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wide text-text underline underline-offset-4 transition-colors hover:text-accent motion-reduce:transition-none"
                    >
                      <span>{isDraft ? "Publish" : "Move to Draft"}</span>
                      <span className="transition-transform group-hover/action:translate-x-0.5 motion-reduce:transition-none">→</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {targetProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-text/60 p-4">
            <div className="w-full max-w-md rounded-[6px] border border-border bg-surface p-6 text-text">
              <div className="mb-5 flex items-center justify-between border-b border-border pb-4">
                <div className="font-display text-base font-bold">
                  <span>Change Project Visibility</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTargetProject(null);
                    setConfirmPassword("");
                  }}
                  aria-label="Close dialog"
                  className="font-mono text-sm text-muted transition-colors hover:text-accent motion-reduce:transition-none"
                >
                  ✕
                </button>
              </div>

              <div className="mb-5 border-b border-border pb-4">
                <p className="truncate font-display text-sm font-bold">
                  {targetProject.title}
                </p>
                <p className="mt-2 font-mono text-xs uppercase tracking-wide text-muted">
                  {targetProject.status === "draft"
                    ? "Draft → Production"
                    : "Production → Draft"}
                </p>
              </div>

              <form onSubmit={handleToggleStatus} className="space-y-4">
                <div>
                  <label className="mb-2 flex items-center justify-between font-mono text-xs uppercase tracking-wide text-text">
                    <span>Admin Password Confirmation</span>
                    <span className="text-muted">(required)</span>
                  </label>
                  <div className="relative">
                    <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted" />
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter admin password..."
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      autoFocus
                      required
                      className="w-full rounded-[4px] border border-border bg-surface py-2.5 pl-9 pr-10 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-accent motion-reduce:transition-none"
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
                    className="px-3 py-2 font-mono text-xs uppercase tracking-wide text-muted underline underline-offset-4 transition-colors hover:text-accent motion-reduce:transition-none"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="inline-flex items-center gap-2 rounded-[4px] bg-accent px-4 py-2 font-mono text-xs uppercase tracking-wide text-on-accent transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
                  >
                    {isUpdating ? (
                      <span className="loading loading-spinner loading-xs text-on-accent"></span>
                    ) : (
                      <span>Confirm Change</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
