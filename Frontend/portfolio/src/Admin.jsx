import { useNavigate } from "react-router-dom";
import {
  FaPlus,
  FaEdit,
  FaTrashAlt,
  FaBlog,
  FaProjectDiagram,
  FaStar,
  FaShieldAlt,
  FaArrowRight,
  FaLayerGroup,
} from "react-icons/fa";

export default function Admin() {
  const navigate = useNavigate();

  const createActions = [
    {
      title: "Add Blog Post",
      description: "Draft or publish a new article with live markdown preview.",
      path: "/admin/addblog",
      icon: FaBlog,
      accent: "emerald",
      badge: "Article",
    },
    {
      title: "Add New Project",
      description: "Showcase a new build with tech stack, links, and media.",
      path: "/admin/addproject",
      icon: FaProjectDiagram,
      accent: "blue",
      badge: "Project",
    },
  ];

  const manageActions = [
    {
      title: "Edit Blog",
      description: "Modify published articles & saved drafts",
      path: "/admin/editblog",
      icon: FaEdit,
      tag: "Content",
      color: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
    },
    {
      title: "Edit Project",
      description: "Update project details, tags & live links",
      path: "/admin/editproject",
      icon: FaEdit,
      tag: "Content",
      color: "text-orange-600 dark:text-orange-400 bg-orange-500/10 border-orange-500/20",
    },
    {
      title: "Featured Projects",
      description: "Reorder your Top 3 highlighted items",
      path: "/admin/edittop3projects",
      icon: FaStar,
      tag: "Showcase",
      color: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
    },
    {
      title: "Blog Visibility",
      description: "Toggle Blog Draft & Production modes",
      path: "/admin/blogsettings",
      icon: FaShieldAlt,
      tag: "Visibility",
      color: "text-teal-600 dark:text-teal-400 bg-teal-500/10 border-teal-500/20",
    },
    {
      title: "Project Visibility",
      description: "Toggle Project Draft & Production modes",
      path: "/admin/projectsettings",
      icon: FaLayerGroup,
      tag: "Visibility",
      color: "text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    },
  ];

  const dangerActions = [
    {
      title: "Delete Blog",
      description: "Permanently remove articles from your portfolio",
      path: "/admin/deleteblog",
    },
    {
      title: "Delete Project",
      description: "Permanently remove projects from your portfolio",
      path: "/admin/deleteproject",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 my-10 mb-24 font-inter">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 backdrop-blur-xl p-6 sm:p-8 mb-8 shadow-sm">
        <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border border-blue-200/70 dark:border-blue-800/60 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              Portfolio CMS
            </span>
            <h1 className="font-unbounded text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-3 tracking-tight">
              Admin Studio
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
              Create, curate, and control visibility for your blogs and projects from one place.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-9">
        {/* Section 1: Create Content */}
        <section>
          <div className="flex items-center justify-between mb-3.5 px-1">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Create Content
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {createActions.map((item) => {
              const Icon = item.icon;
              const isEmerald = item.accent === "emerald";
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={`group text-left relative overflow-hidden flex items-center justify-between p-5 sm:p-6 rounded-2xl border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${
                    isEmerald
                      ? "border-emerald-200/80 dark:border-emerald-800/50 bg-gradient-to-br from-emerald-50/90 via-white to-white dark:from-emerald-950/40 dark:via-slate-900/80 dark:to-slate-900/80 hover:border-emerald-400 dark:hover:border-emerald-600"
                      : "border-blue-200/80 dark:border-blue-800/50 bg-gradient-to-br from-blue-50/90 via-white to-white dark:from-blue-950/40 dark:via-slate-900/80 dark:to-slate-900/80 hover:border-blue-400 dark:hover:border-blue-600"
                  }`}
                >
                  <div className="flex items-start gap-4 pr-3">
                    <div
                      className={`p-3.5 rounded-2xl border shrink-0 transition-transform duration-300 group-hover:scale-105 ${
                        isEmerald
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                          : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                      }`}
                    >
                      <Icon className="text-xl" />
                    </div>
                    <div>
                      <span
                        className={`inline-block text-[10px] font-bold uppercase tracking-wider mb-1 ${
                          isEmerald
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-blue-600 dark:text-blue-400"
                        }`}
                      >
                        New {item.badge}
                      </span>
                      <h3 className="font-unbounded font-bold text-base text-slate-900 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`p-2.5 rounded-xl shrink-0 transition-all duration-300 ${
                      isEmerald
                        ? "bg-emerald-100/80 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 group-hover:bg-emerald-600 group-hover:text-white"
                        : "bg-blue-100/80 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 group-hover:bg-blue-600 group-hover:text-white"
                    }`}
                  >
                    <FaPlus className="text-xs" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 2: Manage & Visibility */}
        <section>
          <div className="flex items-center justify-between mb-3.5 px-1">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Manage &amp; Visibility
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {manageActions.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className="group text-left flex flex-col justify-between p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md"
                >
                  <div className="flex items-center justify-between w-full mb-4">
                    <div className={`p-2.5 rounded-xl border ${item.color}`}>
                      <Icon className="text-base" />
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {item.tag}
                    </span>
                  </div>

                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {item.description}
                      </p>
                    </div>
                    <FaArrowRight className="text-xs text-slate-300 dark:text-slate-600 group-hover:text-slate-600 dark:group-hover:text-slate-300 group-hover:translate-x-0.5 transition-all shrink-0 mb-1" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 3: Danger Zone */}
        <section className="rounded-2xl border border-rose-200/80 dark:border-rose-900/50 bg-rose-50/40 dark:bg-rose-950/15 p-5">
          <div className="flex items-center justify-between mb-3.5">
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-widest text-rose-600 dark:text-rose-400">
                Danger Zone
              </h2>
              <p className="text-xs text-rose-700/70 dark:text-rose-300/60 mt-0.5">
                Irreversible actions that permanently delete content.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {dangerActions.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className="group text-left flex items-center justify-between p-4 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-white/80 dark:bg-slate-900/70 hover:bg-rose-600 dark:hover:bg-rose-600 hover:border-rose-600 transition-all duration-200"
              >
                <div className="flex items-center gap-3.5">
                  <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 group-hover:bg-rose-700 group-hover:text-white transition-colors">
                    <FaTrashAlt className="text-sm" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-white transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 group-hover:text-rose-100 transition-colors">
                      {item.description}
                    </p>
                  </div>
                </div>
                <FaArrowRight className="text-xs text-rose-300 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
