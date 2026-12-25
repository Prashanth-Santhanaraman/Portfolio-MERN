import { useNavigate } from "react-router-dom";
import { useAdminAuth } from "./context/AdminAuthContext";

export default function AdminV2Dashboard() {
  const navigate = useNavigate();
  const { adminUser, logout } = useAdminAuth();

  const handleLogout = () => {
    logout();
    navigate("/admin-v2/login");
  };

  const managementItems = [
    {
      title: "Edit Blog",
      description: "Modify published articles & drafts",
      badge: "Update",
      path: "/admin-v2/editblog",
    },
    {
      title: "Edit Project",
      description: "Update project descriptions & links",
      badge: "Update",
      path: "/admin-v2/editproject",
    },
    {
      title: "Featured Projects",
      description: "Reorder your Top 3 highlighted items",
      badge: "Featured",
      path: "/admin-v2/edittop3projects",
    },
    {
      title: "Blog Visibility",
      description: "Toggle Blog Draft ⇄ Production modes",
      badge: "Visibility",
      path: "/admin-v2/blogsettings",
    },
    {
      title: "Project Visibility",
      description: "Toggle Project Draft ⇄ Production modes",
      badge: "Visibility",
      path: "/admin-v2/projectsettings",
    },
    {
      title: "MongoDB Data",
      description: "Inspect all collections & documents in MongoDB",
      badge: "Database",
      path: "/admin-v2/mongodb-data",
    },
  ];

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20 space-y-16 font-sans">
      <header className="border-b border-border pb-8 sm:pb-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
          <div>
            <p className="inline-flex items-center gap-3 font-mono text-[12px] uppercase tracking-widest text-text mb-5">
              <span className="w-2 h-2 rounded-full bg-accent" />
              Authenticated Session
            </p>
            <h1 className="font-display text-4xl sm:text-6xl font-bold leading-tight tracking-tight text-text">
              Admin Studio
            </h1>
            <p className="font-sans text-sm sm:text-base text-muted mt-3">
              Welcome back, {adminUser?.username || "Admin"}. Manage your
              articles, projects, and visibility settings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 md:justify-end">
            <span className="font-mono text-[12px] uppercase tracking-widest text-text">
              {adminUser?.username || "Admin"}
            </span>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="font-mono text-[12px] uppercase tracking-widest text-text underline underline-offset-4 decoration-border hover:text-accent transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              View Site ↗
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="border border-border rounded px-3 py-2 font-mono text-[12px] uppercase tracking-widest text-text hover:border-accent hover:text-accent transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <section aria-labelledby="create-heading">
        <h2
          id="create-heading"
          className="font-mono text-[12px] uppercase tracking-widest text-muted mb-5"
        >
          01 / Create
        </h2>
        <ul className="border-y border-border divide-y divide-border">
          <li>
            <button
              type="button"
              onClick={() => navigate("/admin-v2/addblog")}
              className="group w-full flex items-center justify-between gap-6 py-6 sm:py-8 text-left focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              <span>
                <span className="block font-display text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-text group-hover:underline underline-offset-4 decoration-border">
                  Add Blog Post
                </span>
                <span className="block font-sans text-sm text-muted mt-2">
                  Draft or publish a new article with live preview
                </span>
              </span>
              <span className="font-mono text-2xl text-accent transition-transform duration-200 group-hover:translate-x-0.5">
                +
              </span>
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => navigate("/admin-v2/addproject")}
              className="group w-full flex items-center justify-between gap-6 py-6 sm:py-8 text-left focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              <span>
                <span className="block font-display text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-text group-hover:underline underline-offset-4 decoration-border">
                  Add New Project
                </span>
                <span className="block font-sans text-sm text-muted mt-2">
                  Draft or publish a new project with live preview
                </span>
              </span>
              <span className="font-mono text-2xl text-accent transition-transform duration-200 group-hover:translate-x-0.5">
                +
              </span>
            </button>
          </li>
        </ul>
      </section>

      <section aria-labelledby="manage-heading">
        <h2
          id="manage-heading"
          className="font-mono text-[12px] uppercase tracking-widest text-muted mb-5"
        >
          02 / Manage
        </h2>
        <ul className="border-y border-border divide-y divide-border">
          {managementItems.map((item, index) => (
            <li key={item.path}>
              <button
                type="button"
                onClick={() => navigate(item.path)}
                className="group w-full grid grid-cols-[2.5rem_1fr_auto] sm:grid-cols-[4rem_1fr_2fr_8rem_2rem] items-center gap-x-3 sm:gap-x-4 gap-y-2 py-5 text-left focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
              >
                <span className="row-span-2 sm:row-span-1 font-mono text-[12px] uppercase tracking-widest text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="font-display sm:col-start-2 font-semibold text-text group-hover:underline underline-offset-4 decoration-border">
                  {item.title}
                </span>
                <span className="col-start-2 sm:col-start-3 font-sans text-sm text-muted">
                  {item.description}
                </span>
                <span className="row-start-1 col-start-3 sm:row-start-auto sm:col-start-4 font-mono text-[12px] uppercase tracking-widest text-muted">
                  {item.badge}
                </span>
                <span className="row-start-2 col-start-3 sm:row-start-auto sm:col-start-5 justify-self-end font-mono text-text transition-transform duration-200 group-hover:translate-x-0.5">
                  →
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="danger-heading">
        <h2
          id="danger-heading"
          className="font-mono text-[12px] uppercase tracking-widest text-text mb-5"
        >
          03 / Danger Zone
        </h2>
        <ul className="border-t-2 border-border divide-y divide-border">
          <li>
            <button
              type="button"
              onClick={() => navigate("/admin-v2/deleteblog")}
              className="group w-full flex items-center justify-between gap-6 py-6 sm:py-7 px-3 text-left hover:bg-text hover:text-bg transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              <span>
                <span className="block font-display text-xl font-semibold text-text group-hover:text-bg">
                  Delete Blog
                </span>
                <span className="block font-sans text-sm text-muted group-hover:text-bg mt-1">
                  Remove published or draft posts permanently
                </span>
              </span>
              <span className="font-mono text-lg text-text group-hover:text-bg transition-transform duration-200 group-hover:translate-x-0.5">
                →
              </span>
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => navigate("/admin-v2/deleteproject")}
              className="group w-full flex items-center justify-between gap-6 py-6 sm:py-7 px-3 text-left hover:bg-text hover:text-bg transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
            >
              <span>
                <span className="block font-display text-xl font-semibold text-text group-hover:text-bg">
                  Delete Project
                </span>
                <span className="block font-sans text-sm text-muted group-hover:text-bg mt-1">
                  Remove portfolio projects permanently
                </span>
              </span>
              <span className="font-mono text-lg text-text group-hover:text-bg transition-transform duration-200 group-hover:translate-x-0.5">
                →
              </span>
            </button>
          </li>
        </ul>
      </section>
    </main>
  );
}
