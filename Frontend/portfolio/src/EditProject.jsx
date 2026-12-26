import { useEffect, useMemo, useState } from "react";
import DOMPurify from "dompurify";
import axios from "./utils/adminAxios";
import { Toaster, toast } from "react-hot-toast";
import { FaArrowLeft } from "react-icons/fa";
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
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [title, setTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [websiteLink, setWebsiteLink] = useState("");
  const [imageLink, setImageLink] = useState("");
  const [status, setStatus] = useState("production");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("edit");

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

  const handleSwitchTab = (tab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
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
        <header className="mb-8 border-b border-border pb-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <button
                type="button"
                onClick={() => (selectedProject ? clearSelection() : navigate(adminBasePath))}
                className="group mb-4 inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-wide text-muted transition-colors duration-200 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <FaArrowLeft className="text-[10px] transition-transform duration-200 group-hover:-translate-x-0.5" />
                <span>{selectedProject ? "Back to all projects" : "Back to Dashboard"}</span>
              </button>
              <div className="flex items-baseline gap-3">
                <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-text sm:text-5xl">
                  {selectedProject ? "Edit Project" : "Project Studio"}
                </h1>
                {!selectedProject && (
                  <span className="font-mono text-xs uppercase tracking-wide text-muted">
                    ({projects.length})
                  </span>
                )}
              </div>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
                {selectedProject
                  ? `Editing "${selectedProject.title}"`
                  : "Select a project to update its details, links, or visibility."}
              </p>
            </div>

            {selectedProject && (
              <div role="tablist" aria-label="Project editing mode" className="flex w-fit min-h-11 items-center rounded-[5px] border border-border bg-bg p-1">
                {["edit", "preview"].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab}
                    onClick={() => handleSwitchTab(tab)}
                    className={`min-h-9 rounded-[4px] px-4 font-mono text-xs uppercase tracking-wide transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      activeTab === tab ? "bg-text text-bg" : "text-muted hover:text-text"
                    }`}
                  >
                    {tab === "edit" ? "Editor" : "Live Preview"}
                  </button>
                ))}
              </div>
            )}
          </div>
        </header>

        {!selectedProject && (
          <section className="space-y-6 motion-safe:animate-view-enter">
            <div className="flex flex-col gap-3 border-y border-border py-3 sm:flex-row sm:items-center sm:justify-between">
              <label htmlFor="project-search" className="sr-only">Search projects</label>
              <input
                id="project-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects by title or summary"
                className="min-h-11 w-full rounded-[5px] border border-border bg-surface px-3.5 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:max-w-md"
              />
              <div className="flex min-h-11 items-center gap-5" aria-label="Filter projects">
                {["all", "production", "draft"].map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    aria-pressed={statusFilter === filter}
                    onClick={() => setStatusFilter(filter)}
                    className={`min-h-11 border-b px-0.5 font-mono text-xs uppercase tracking-wide transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      statusFilter === filter ? "border-text text-text" : "border-transparent text-muted hover:text-text"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            {isLoading ? (
              <div aria-label="Loading projects" className="border-y border-border">
                {[0, 1, 2, 3, 4].map((row) => (
                  <div key={row} className="grid min-h-24 grid-cols-[36px_64px_1fr] items-center gap-4 border-b border-border opacity-50 motion-safe:animate-pulse">
                    <div className="h-3 w-6 bg-border" />
                    <div className="h-14 w-14 rounded-[5px] bg-border" />
                    <div className="space-y-2"><div className="h-4 w-2/3 bg-border" /><div className="h-3 w-4/5 bg-border" /></div>
                  </div>
                ))}
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="border-y border-border py-12">
                <p className="font-mono text-xs uppercase tracking-wide text-text">No matching projects</p>
                <p className="mt-2 text-sm text-muted">Try another search or status filter.</p>
              </div>
            ) : (
              <div className="border-t border-border">
                {filteredProjects.map((project, index) => {
                  const isDraft = (project.status || "production") === "draft";
                  return (
                    <button
                      type="button"
                      key={project._id}
                      onClick={() => selectProject(project)}
                      className="group grid min-h-[112px] w-full grid-cols-[32px_64px_1fr] items-center gap-3 border-b border-border text-left transition-colors duration-200 hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent sm:grid-cols-[44px_72px_1fr_auto_auto] sm:gap-5"
                    >
                      <span className="font-mono text-xs text-muted">{String(index + 1).padStart(2, "0")}</span>
                      <span className="relative h-16 w-16 overflow-hidden rounded-[5px] border border-border bg-surface">
                        <img src={getProjectImageUrl(project)} alt="" className="h-full w-full object-cover grayscale transition-[filter,opacity] duration-200 group-hover:grayscale-0" onError={(e) => e.currentTarget.classList.add("hidden")} />
                        <span className="absolute inset-0 flex items-center justify-center font-mono text-[10px] uppercase tracking-wide text-muted">NO IMG</span>
                      </span>
                      <span className="min-w-0">
                        <span className="block font-display text-lg font-bold leading-tight tracking-tight text-text transition-colors duration-200 group-hover:text-accent">{project.title}</span>
                        <span className="mt-1 block truncate text-sm text-muted">{project.shortdescription || "No short description provided."}</span>
                        <span className="mt-2 flex items-center gap-2 font-mono text-xs uppercase tracking-wide text-muted sm:hidden">
                          <span aria-hidden="true" className={`h-2 w-2 rounded-[2px] ${isDraft ? "border border-muted bg-transparent" : "bg-accent"}`} />
                          {isDraft ? "Draft" : "Production"}
                        </span>
                      </span>
                      <span className="hidden items-center gap-2 font-mono text-xs uppercase tracking-wide text-muted sm:flex">
                        <span aria-hidden="true" className={`h-2 w-2 rounded-[2px] ${isDraft ? "border border-muted bg-transparent" : "bg-accent"}`} />
                        {isDraft ? "Draft" : "Production"}
                      </span>
                      <span className="hidden min-w-12 text-right font-mono text-xs uppercase tracking-wide text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-accent sm:block">Edit</span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {selectedProject && activeTab === "edit" && (
          <form onSubmit={handleUpdate} aria-busy={isSaving} className="grid grid-cols-1 items-start gap-8 motion-safe:animate-view-enter lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="border-b border-border pb-6">
                <label htmlFor="project-title" className="mb-2 flex items-center justify-between gap-3 font-mono text-xs uppercase tracking-wide text-text">
                  <span>Project Title</span><span className="text-muted">Required</span>
                </label>
                <input id="project-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className="min-h-11 w-full rounded-[5px] border border-border bg-surface px-3.5 text-base font-semibold text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" placeholder="Enter project title" />
              </div>
              <div className="border-b border-border py-6">
                <label htmlFor="project-summary" className="mb-2 flex items-center justify-between gap-3 font-mono text-xs uppercase tracking-wide text-text">
                  <span>Short Summary</span><span className="text-muted">Required</span>
                </label>
                <textarea id="project-summary" rows={3} value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} required className="w-full resize-none rounded-[5px] border border-border bg-surface px-3.5 py-3 text-sm leading-6 text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" placeholder="Brief summary for cards and SEO" />
              </div>
              <div className="pt-6">
                <h2 className="mb-2 font-mono text-xs uppercase tracking-wide text-text">Project Content</h2>
                <div className="overflow-hidden rounded-[5px] border border-border bg-surface">
                  <RichTextEditor value={description} onChange={setDescription} placeholder="Write project description..." />
                </div>
              </div>
            </div>

            <aside className="lg:col-span-4 lg:sticky lg:top-6">
              <section className="border-b border-border pb-6">
                <h2 className="mb-4 font-mono text-xs uppercase tracking-wide text-muted">Visibility</h2>
                <div role="group" aria-label="Publication status" className="grid grid-cols-2 rounded-[5px] border border-border bg-bg p-1">
                  {["draft", "production"].map((value) => (
                    <button key={value} type="button" aria-pressed={status === value} onClick={() => setStatus(value)} className={`min-h-11 rounded-[4px] font-mono text-xs uppercase tracking-wide transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${status === value ? "bg-text text-bg" : "text-muted hover:text-text"}`}>
                      {value}
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-xs leading-5 text-muted">{status === "draft" ? "Hidden from public readers until unlocked." : "Visible publicly in the projects page."}</p>
              </section>

              <section className="border-b border-border py-6 space-y-5">
                <div>
                  <label htmlFor="project-url" className="mb-2 block font-mono text-xs uppercase tracking-wide text-text">Live Demo URL</label>
                  <input id="project-url" type="text" value={websiteLink} onChange={(e) => setWebsiteLink(e.target.value)} required className="min-h-11 w-full rounded-[5px] border border-border bg-surface px-3.5 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" placeholder="https://example.com" />
                </div>
                <div>
                  <label htmlFor="project-image" className="mb-2 block font-mono text-xs uppercase tracking-wide text-text">Thumbnail Image URL</label>
                  <input id="project-image" type="text" value={imageLink} onChange={(e) => setImageLink(e.target.value)} className="min-h-11 w-full rounded-[5px] border border-border bg-surface px-3.5 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" placeholder="https://example.com/cover.jpg" />
                  {imageLink && (
                    <div className="mt-3 overflow-hidden rounded-[5px] border border-border bg-surface">
                      <img src={getProjectImageUrl(imageLink)} alt="Project thumbnail preview" className="h-32 w-full object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />
                    </div>
                  )}
                </div>
              </section>

              <section className="py-6">
                <h2 className="mb-4 font-mono text-xs uppercase tracking-wide text-muted">Security &amp; Save</h2>
                <label htmlFor="admin-password" className="mb-2 flex items-center justify-between gap-3 font-mono text-xs uppercase tracking-wide text-text">
                  <span>Admin Password</span><span className="text-muted">Required</span>
                </label>
                <div className="relative">
                  <input id="admin-password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Confirm changes" className="min-h-11 w-full rounded-[5px] border border-border bg-surface py-2.5 pl-3.5 pr-16 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} aria-pressed={showPassword} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-1 top-1/2 min-h-11 -translate-y-1/2 px-2 font-mono text-xs uppercase tracking-wide text-muted transition-colors duration-200 hover:text-accent">{showPassword ? "Hide" : "Show"}</button>
                </div>
                <div className="mt-5 space-y-2">
                  <button type="submit" disabled={isSaving} className="inline-flex min-h-11 w-full items-center justify-center rounded-[5px] bg-accent px-5 py-3 font-mono text-xs uppercase tracking-wide text-on-accent transition-colors duration-200 hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50">
                    {isSaving ? "Saving…" : "Update Project"}
                  </button>
                  <button type="button" onClick={clearSelection} disabled={isSaving} className="min-h-11 w-full font-mono text-xs uppercase tracking-wide text-muted underline decoration-border underline-offset-4 transition-colors duration-200 hover:text-text disabled:cursor-not-allowed disabled:opacity-50">Cancel</button>
                </div>
              </section>
            </aside>
          </form>
        )}

        {selectedProject && activeTab === "preview" && (
          <div className="mx-auto max-w-4xl space-y-6 motion-safe:animate-view-enter">
            <div className="flex items-center justify-between border-y border-border py-3 font-mono text-xs uppercase tracking-wide text-muted">
              <span>Simulated Project Preview</span>
              <span className="flex items-center gap-2 text-text">
                <span aria-hidden="true" className={`h-2 w-2 rounded-[2px] ${status === "draft" ? "border border-muted bg-transparent" : "bg-accent"}`} />
                {status === "draft" ? "Draft" : "Production"}
              </span>
            </div>
            <article className="py-6 sm:py-8">
              <h1 className="mb-5 font-display text-4xl font-bold leading-[1.05] tracking-tight text-text md:text-6xl">{title || <span className="text-muted">Untitled Project</span>}</h1>
              {shortDescription && <p className="mb-6 text-lg leading-7 text-muted">{shortDescription}</p>}
              {websiteLink && <a href={websiteLink} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-[5px] bg-accent px-5 font-mono text-xs uppercase tracking-wide text-on-accent transition-colors duration-200 hover:bg-accent-hover">Visit Live Website</a>}
              {imageLink ? (
                <div className="mt-8 overflow-hidden rounded-[5px] border border-border">
                  <CoverImage src={getProjectImageUrl(imageLink)} alt={title} className="max-h-[520px] w-full object-cover" />
                </div>
              ) : (
                <div className="mt-8 border-y border-border py-12 text-center font-mono text-xs uppercase tracking-wide text-muted">No preview image provided</div>
              )}
              <div className="prose dark:prose-invert mt-8 max-w-none text-text">
                {description ? <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(description) }} /> : <p className="text-muted">Project details are empty.</p>}
              </div>
            </article>
            <div className="flex justify-end">
              <button type="button" onClick={() => setActiveTab("edit")} className="min-h-11 font-mono text-xs uppercase tracking-wide text-muted underline decoration-border underline-offset-4 transition-colors duration-200 hover:text-text">Return to Editor</button>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
