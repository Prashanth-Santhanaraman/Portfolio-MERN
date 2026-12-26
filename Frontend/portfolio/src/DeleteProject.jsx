import { useEffect, useMemo, useState } from "react";
import axios from "./utils/adminAxios";
import { Toaster, toast } from "react-hot-toast";
import { FaArrowLeft, FaTrashAlt } from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";
import getProjectImageUrl from "./utils/projectImage";

export default function DeleteProject() {
  const navigate = useNavigate();
  const location = useLocation();
  const adminBasePath = location.pathname.startsWith("/admin-v2") ? "/admin-v2" : "/admin";

  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [confirmModal, setConfirmModal] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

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
      const matchesStatus = statusFilter === "all" || (project.status || "production") === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch = !q || project.title?.toLowerCase().includes(q) || project.shortdescription?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [projects, searchQuery, statusFilter]);

  const openConfirm = (project) => {
    setConfirmModal(project);
    setPassword("");
  };

  const closeConfirm = () => {
    setConfirmModal(null);
    setPassword("");
  };

  const handleDelete = () => {
    if (!password) {
      toast.error("Please enter the admin password.");
      return;
    }
    setDeletingId(confirmModal._id);
    axios
      .delete(`${import.meta.env.VITE_BACKENDLINK}/deleteProject/${confirmModal._id}`, { data: { password } })
      .then((res) => {
        toast.success(res.data.message || "Project deleted successfully!");
        setProjects(res.data.updatedProjects || []);
        closeConfirm();
      })
      .catch((err) => toast.error(err.response?.data?.message || err.message))
      .finally(() => setDeletingId(null));
  };

  return (
    <>
      <Toaster position="top-right" />
      <main className="mx-auto max-w-6xl px-4 pb-32 pt-10 font-sans text-text sm:px-6 sm:pt-14">
        <header className="mb-8 border-b border-border pb-6">
          <button type="button" onClick={() => navigate(adminBasePath)} className="group mb-4 inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-wide text-muted transition-colors duration-200 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
            <FaArrowLeft className="text-[10px] transition-transform duration-200 group-hover:-translate-x-0.5" />
            <span>Back to Dashboard</span>
          </button>
          <div className="flex items-baseline gap-3">
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-text sm:text-5xl">Delete Projects</h1>
            <span className="font-mono text-xs uppercase tracking-wide text-muted">({projects.length})</span>
          </div>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted">Permanently remove projects from your portfolio.</p>
        </header>

        <section className="space-y-6">
          <div className="flex flex-col gap-3 border-y border-border py-3 sm:flex-row sm:items-center sm:justify-between">
            <label htmlFor="delete-project-search" className="sr-only">Search projects</label>
            <input id="delete-project-search" type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search projects by title or summary" className="min-h-11 w-full rounded-[5px] border border-border bg-surface px-3.5 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:max-w-md" />
            <div className="flex min-h-11 items-center gap-5" aria-label="Filter projects">
              {["all", "production", "draft"].map((filter) => (
                <button key={filter} type="button" aria-pressed={statusFilter === filter} onClick={() => setStatusFilter(filter)} className={`min-h-11 border-b px-0.5 font-mono text-xs uppercase tracking-wide transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${statusFilter === filter ? "border-text text-text" : "border-transparent text-muted hover:text-text"}`}>{filter}</button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div aria-label="Loading projects" className="border-y border-border">
              {[0, 1, 2, 3, 4].map((row) => (
                <div key={row} className="grid min-h-24 grid-cols-[36px_64px_1fr] items-center gap-4 border-b border-border opacity-50 motion-safe:animate-pulse">
                  <div className="h-3 w-6 bg-border" /><div className="h-14 w-14 rounded-[5px] bg-border" /><div className="space-y-2"><div className="h-4 w-2/3 bg-border" /><div className="h-3 w-4/5 bg-border" /></div>
                </div>
              ))}
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="border-y border-border py-12"><p className="font-mono text-xs uppercase tracking-wide text-text">No matching projects</p><p className="mt-2 text-sm text-muted">Try another search or status filter.</p></div>
          ) : (
            <div className="border-t border-border">
              {filteredProjects.map((project, index) => (
                <div key={project._id} className="group grid min-h-[112px] grid-cols-[32px_64px_1fr_auto] items-center gap-3 border-b border-border text-left transition-colors duration-200 hover:bg-surface sm:grid-cols-[44px_72px_1fr_auto] sm:gap-5">
                  <span className="pl-1 font-mono text-xs text-muted">{String(index + 1).padStart(2, "0")}</span>
                  <span className="relative h-16 w-16 overflow-hidden rounded-[5px] border border-border bg-surface">
                    <img src={getProjectImageUrl(project)} alt="" className="h-full w-full object-cover grayscale" onError={(e) => e.currentTarget.classList.add("hidden")} />
                    <span className="absolute inset-0 flex items-center justify-center font-mono text-[10px] uppercase tracking-wide text-muted">NO IMG</span>
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-display text-lg font-bold leading-tight tracking-tight text-text">{project.title}</span>
                    <span className="mt-1 block truncate text-sm text-muted">{project.shortdescription || "No short description provided."}</span>
                  </span>
                  <button type="button" onClick={() => openConfirm(project)} disabled={deletingId === project._id} aria-label={`Delete ${project.title}`} className="mr-1 inline-flex min-h-11 items-center gap-2 border-l border-border px-3 font-mono text-xs uppercase tracking-wide text-muted transition-colors duration-200 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50">
                    {deletingId === project._id ? "Deleting…" : <><FaTrashAlt className="text-[10px]" /><span className="hidden sm:inline">Delete</span></>}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {confirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="delete-project-title" onMouseDown={(e) => e.target === e.currentTarget && closeConfirm()}>
          <div className="w-full max-w-md rounded-[5px] border border-border bg-surface p-6 text-text shadow-2xl">
            <div className="border-b border-border pb-5">
              <p className="font-mono text-xs uppercase tracking-wide text-accent">Confirm deletion</p>
              <h2 id="delete-project-title" className="mt-2 font-display text-2xl font-bold">Delete Project</h2>
              <p className="mt-2 truncate text-sm text-muted">{confirmModal.title}</p>
              <p className="mt-2 text-xs text-muted">This action is permanent and cannot be undone.</p>
            </div>
            <div className="py-5">
              <label htmlFor="delete-project-password" className="mb-2 flex items-center justify-between gap-3 font-mono text-xs uppercase tracking-wide text-text"><span>Admin Password</span><span className="text-muted">Required</span></label>
              <div className="relative">
                <input id="delete-project-password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleDelete()} placeholder="Enter password to confirm" autoFocus className="min-h-11 w-full rounded-[5px] border border-border bg-bg py-2.5 pl-3.5 pr-16 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-1 top-1/2 min-h-11 -translate-y-1/2 px-2 font-mono text-xs uppercase tracking-wide text-muted hover:text-accent">{showPassword ? "Hide" : "Show"}</button>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-border pt-5">
              <button type="button" onClick={closeConfirm} disabled={deletingId !== null} className="min-h-11 px-4 font-mono text-xs uppercase tracking-wide text-muted underline decoration-border underline-offset-4 hover:text-text disabled:opacity-50">Cancel</button>
              <button type="button" onClick={handleDelete} disabled={deletingId !== null} className="inline-flex min-h-11 items-center gap-2 rounded-[5px] bg-accent px-5 font-mono text-xs uppercase tracking-wide text-on-accent transition-colors duration-200 hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50">
                {deletingId !== null ? "Deleting…" : <><FaTrashAlt className="text-[10px]" /><span>Delete Project</span></>}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
