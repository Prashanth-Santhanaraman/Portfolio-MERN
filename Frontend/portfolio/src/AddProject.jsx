import { useEffect, useState, useCallback } from "react";
import DOMPurify from "dompurify";
import axios from "./utils/adminAxios";
import { Toaster, toast } from "react-hot-toast";
import { useNavigate, useLocation } from "react-router-dom";
import RichTextEditor from "./components/RichTextEditor";
import CoverImage from "./components/CoverImage";

export default function AddProject() {
  const navigate = useNavigate();
  const location = useLocation();
  const adminBasePath = location.pathname.startsWith("/admin-v2") ? "/admin-v2" : "/admin";

  const [showPassword, setShowPassword] = useState(false);
  const [title, setTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [websiteLink, setWebsiteLink] = useState("");
  const [imageLink, setImageLink] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [status, setStatus] = useState("draft");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("edit");
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview("");
      return undefined;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile]);

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 260);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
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

    const projectData = new FormData();
    projectData.append("title", title);
    projectData.append("shortdescription", shortDescription);
    projectData.append("description", description);
    projectData.append("websitelink", websiteLink);
    projectData.append("imglink", imageLink);
    projectData.append("status", status);
    projectData.append("password", password);
    if (imageFile) projectData.append("image", imageFile);

    setIsSubmitting(true);
    axios
      .post(`${import.meta.env.VITE_BACKENDLINK}/newProject`, projectData)
      .then(() => {
        toast.success(
          status === "draft"
            ? "Project saved as Draft successfully!"
            : "Project published to Production successfully!"
        );
        setTitle("");
        setShortDescription("");
        setDescription("");
        setWebsiteLink("");
        setImageLink("");
        setImageFile(null);
        setStatus("draft");
        setPassword("");
        setActiveTab("edit");
      })
      .catch((err) => {
        console.error(err);
        toast.error(err.response?.data?.message || err.message);
      })
      .finally(() => setIsSubmitting(false));
  };

  return (
    <>
      <Toaster position="top-right" />

      <div className="mx-auto my-8 max-w-6xl bg-bg px-4 pb-28 font-sans sm:px-6 sm:pb-24">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
          <div>
            <button
              type="button"
              onClick={() => navigate(adminBasePath)}
              className="group mb-3 inline-flex min-h-10 items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] text-muted transition-colors duration-200 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span>Back to Dashboard</span>
            </button>

            <div className="mb-1">
              <span className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
                02 / Project Studio
              </span>
            </div>
            <h1 className="font-display text-2xl font-bold leading-[1.05] tracking-tight text-text md:text-3xl">
              Create Project
            </h1>
            <p className="mt-1 font-sans text-sm text-muted">
              Build, preview, and publish a project to your portfolio.
            </p>
          </div>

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
              <span>Preview</span>
            </button>
          </div>
        </div>

        {activeTab === "edit" ? (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 items-start gap-6 motion-safe:animate-tab-enter lg:grid-cols-12">
            <div className="min-w-0 space-y-5 lg:col-span-8">
              <div className="space-y-5 rounded-[4px] border border-border bg-surface p-5 sm:p-6">
                <div>
                  <label htmlFor="project-title" className="mb-1.5 block font-mono text-xs uppercase tracking-[0.08em] text-muted">
                    Project Title <span className="text-text">*</span>
                  </label>
                  <input
                    id="project-title"
                    type="text"
                    className="w-full rounded-[4px] border border-border bg-bg px-3 py-2.5 font-sans text-base text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:ring-1 focus-visible:ring-accent sm:text-sm"
                    placeholder="Enter a compelling project title..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="project-summary" className="mb-1.5 block font-mono text-xs uppercase tracking-[0.08em] text-muted">
                    Short Summary
                  </label>
                  <textarea
                    id="project-summary"
                    rows={2}
                    className="w-full resize-none rounded-[4px] border border-border bg-bg px-3 py-2.5 font-sans text-base text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:ring-1 focus-visible:ring-accent sm:text-sm"
                    placeholder="A concise summary of features, tech stack, and impact..."
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="project-url" className="mb-1.5 block font-mono text-xs uppercase tracking-[0.08em] text-muted">
                    Live Demo URL <span className="text-text">*</span>
                  </label>
                  <input
                    id="project-url"
                    type="url"
                    className="w-full rounded-[4px] border border-border bg-bg px-3 py-2.5 font-sans text-base text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:ring-1 focus-visible:ring-accent sm:text-sm"
                    placeholder="https://example.com"
                    value={websiteLink}
                    onChange={(e) => setWebsiteLink(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label id="project-content-label" className="mb-1.5 block font-mono text-xs uppercase tracking-[0.08em] text-muted">
                    Project Content <span className="text-text">*</span>
                  </label>
                  <div aria-labelledby="project-content-label" className="overflow-hidden rounded-[4px] border border-border bg-bg">
                    <RichTextEditor
                      value={description}
                      onChange={setDescription}
                      placeholder="Write a comprehensive project case study..."
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-5 lg:sticky lg:top-6 lg:col-span-4">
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
                    <span>Production</span>
                  </button>
                </div>

                <p className="font-sans text-sm leading-relaxed text-muted">
                  {status === "draft"
                    ? "Hidden from public visitors on the Projects page."
                    : "Published and immediately visible on the Projects page."}
                </p>
              </div>

              <div className="space-y-3 rounded-[4px] border border-border bg-surface p-5 sm:p-6">
                <label htmlFor="project-image-upload" className="block font-mono text-xs uppercase tracking-[0.08em] text-muted">
                  Project Thumbnail
                </label>

                <label
                  htmlFor="project-image-upload"
                  className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-[4px] border border-dashed border-border bg-bg px-4 py-4 text-center transition-colors duration-200 hover:border-accent"
                >
                  <span className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
                    {imageFile ? imageFile.name : "Upload image (max 5 MB)"}
                  </span>
                  <input
                    id="project-image-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      if (file && file.size > 5 * 1024 * 1024) {
                        toast.error("Image must be 5 MB or smaller.");
                        e.target.value = "";
                        return;
                      }
                      setImageFile(file);
                    }}
                  />
                </label>

                <div>
                  <label htmlFor="project-image-url" className="sr-only">Project image URL</label>
                  <input
                    id="project-image-url"
                    type="url"
                    className="w-full rounded-[4px] border border-border bg-bg px-3 py-2.5 font-sans text-base text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:ring-1 focus-visible:ring-accent sm:text-sm"
                    placeholder="Or paste an image URL..."
                    value={imageLink}
                    onChange={(e) => setImageLink(e.target.value)}
                  />
                </div>

                {imagePreview || imageLink ? (
                  <div className="h-36 overflow-hidden rounded-[4px] border border-border bg-border">
                    <img
                      src={imagePreview || imageLink}
                      alt="Thumbnail Preview"
                      className="h-36 w-full object-cover"
                      onError={(e) => (e.target.style.display = "none")}
                    />
                  </div>
                ) : (
                  <div className="rounded-[4px] border border-dashed border-border py-6 text-center font-mono text-xs uppercase tracking-[0.08em] text-muted">
                    No thumbnail selected
                  </div>
                )}
              </div>

              <div className="space-y-4 rounded-[4px] border border-border bg-surface p-5 sm:p-6">
                <div>
                  <label htmlFor="project-admin-password" className="mb-2 block font-mono text-xs uppercase tracking-[0.08em] text-muted">
                    Admin Password <span className="text-text">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="project-admin-password"
                      type={showPassword ? "text" : "password"}
                      className="w-full rounded-[4px] border border-border bg-bg py-2.5 pl-3 pr-12 font-sans text-base text-text placeholder:text-muted focus:border-accent focus:outline-none focus-visible:ring-1 focus-visible:ring-accent sm:text-sm"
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
                      <span className="font-mono text-xs uppercase tracking-[0.08em]">
                        {showPassword ? "Hide" : "Show"}
                      </span>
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
                      <span>{status === "draft" ? "Save as draft" : "Publish"}</span>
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
          <div className="mx-auto max-w-4xl space-y-6 motion-safe:animate-tab-enter">
            <div className="flex items-center justify-between gap-3 rounded-[4px] border border-border bg-surface p-4">
              <div className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
                Live Project Preview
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
                {title || <span className="italic text-muted">Untitled Project</span>}
              </h1>

              {shortDescription && (
                <p className="mb-6 font-sans text-sm leading-relaxed text-muted sm:text-base">
                  {shortDescription}
                </p>
              )}

              {websiteLink && (
                <div className="mb-6">
                  <a
                    href={websiteLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center rounded-[4px] border border-accent bg-accent px-4 py-2 font-mono text-xs uppercase tracking-[0.08em] text-on-accent transition-colors duration-200 hover:bg-accent-hover"
                  >
                    Visit Live Website
                  </a>
                </div>
              )}

              {imagePreview || imageLink ? (
                <div className="mb-8 max-h-96 overflow-hidden rounded-[4px] border border-border">
                  <CoverImage
                    src={imagePreview || imageLink}
                    alt={title}
                    className="h-full max-h-96 w-full object-cover"
                  />
                </div>
              ) : (
                <div className="mb-8 rounded-[4px] border border-dashed border-border p-8 text-center font-mono text-xs uppercase tracking-[0.08em] text-muted">
                  No thumbnail provided.
                </div>
              )}

              <div className="prose prose-concrete max-w-none">
                {description ? (
                  <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(description) }} />
                ) : (
                  <p className="font-sans text-sm italic text-muted">Project content is empty.</p>
                )}
              </div>
            </article>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => handleSwitchTab("edit")}
                className="inline-flex min-h-11 items-center gap-2 rounded-[4px] border border-border bg-bg px-5 py-2.5 font-mono text-xs uppercase tracking-[0.08em] text-text transition-colors duration-200 hover:border-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span>Return to Editor</span>
              </button>
            </div>
          </div>
        )}
      </div>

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
            <span>Live Preview</span>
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
                <span className="font-mono text-xs uppercase tracking-[0.08em]">Top</span>
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
