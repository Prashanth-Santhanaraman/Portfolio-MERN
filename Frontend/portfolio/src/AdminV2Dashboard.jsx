import { useNavigate } from "react-router-dom";
import {
  FaPlus,
  FaEdit,
  FaTrashAlt,
  FaBlog,
  FaProjectDiagram,
  FaStar,
  FaShieldAlt,
  FaSignOutAlt,
  FaUserCircle,
  FaArrowRight,
  FaExternalLinkAlt,
  FaExclamationTriangle,
  FaDatabase,
} from "react-icons/fa";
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
      icon: FaEdit,
      path: "/admin-v2/editblog",
      accent: "amber",
    },
    {
      title: "Edit Project",
      description: "Update project descriptions & links",
      badge: "Update",
      icon: FaEdit,
      path: "/admin-v2/editproject",
      accent: "orange",
    },
    {
      title: "Featured Projects",
      description: "Reorder your Top 3 highlighted items",
      badge: "Featured",
      icon: FaStar,
      path: "/admin-v2/edittop3projects",
      accent: "indigo",
    },
    {
      title: "Blog Visibility",
      description: "Toggle Blog Draft ⇄ Production modes",
      badge: "Visibility",
      icon: FaShieldAlt,
      path: "/admin-v2/blogsettings",
      accent: "teal",
    },
    {
      title: "Project Visibility",
      description: "Toggle Project Draft ⇄ Production modes",
      badge: "Visibility",
      icon: FaProjectDiagram,
      path: "/admin-v2/projectsettings",
      accent: "cyan",
    },
    {
      title: "MongoDB Data",
      description: "Inspect all collections & documents in MongoDB",
      badge: "Database",
      icon: FaDatabase,
      path: "/admin-v2/mongodb-data",
      accent: "emerald",
    },
  ];

  const accentStyles = {
    amber: {
      iconBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
      badge: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
      hoverBorder: "hover:border-amber-400/60 dark:hover:border-amber-500/50",
    },
    orange: {
      iconBg: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
      badge: "bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/20",
      hoverBorder: "hover:border-orange-400/60 dark:hover:border-orange-500/50",
    },
    indigo: {
      iconBg: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
      badge: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20",
      hoverBorder: "hover:border-indigo-400/60 dark:hover:border-indigo-500/50",
    },
    teal: {
      iconBg: "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20",
      badge: "bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/20",
      hoverBorder: "hover:border-teal-400/60 dark:hover:border-teal-500/50",
    },
    cyan: {
      iconBg: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20",
      badge: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/20",
      hoverBorder: "hover:border-cyan-400/60 dark:hover:border-cyan-500/50",
    },
    emerald: {
      iconBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
      badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
      hoverBorder: "hover:border-emerald-400/60 dark:hover:border-emerald-500/50",
    },
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 my-8 mb-24 font-inter">
      {/* Top Command Header */}
      <header className="relative rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-6 sm:p-8 mb-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold tracking-wide mb-3 border border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Authenticated Session Active</span>
            </div>

            <h1 className="font-unbounded text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Admin Studio
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5">
              Welcome back,{" "}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {adminUser?.username || "Admin"}
              </span>
              . Manage your articles, projects, and visibility settings from one place.
            </p>
          </div>

          {/* Right Actions */}
          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <FaUserCircle className="text-sm text-blue-500" />
              <span>{adminUser?.username || "Admin"}</span>
            </div>

            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-all"
            >
              <span>View Site</span>
              <FaExternalLinkAlt className="text-[10px] opacity-70" />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-600 text-rose-600 hover:text-white dark:text-rose-400 dark:hover:text-white border border-rose-500/20 hover:border-rose-600 text-xs font-semibold transition-all"
            >
              <FaSignOutAlt className="text-xs" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="space-y-10">
        {/* Section 1: Quick Create (Bento Hero Cards) */}
        <section>
          <div className="flex items-center justify-between mb-4 px-1">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Create Content
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Add Blog Post */}
            <button
              type="button"
              onClick={() => navigate("/admin-v2/addblog")}
              className="group text-left relative flex items-center justify-between p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-emerald-50/80 via-white to-white dark:from-emerald-950/30 dark:via-slate-900 dark:to-slate-900 hover:border-emerald-400/70 dark:hover:border-emerald-500/50 shadow-sm hover:shadow-lg hover:shadow-emerald-500/5 hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/20 shrink-0">
                  <FaBlog className="text-xl" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    Add Blog Post
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Draft or publish a new article with live preview
                  </p>
                </div>
              </div>
              <span className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white flex items-center justify-center transition-all shrink-0">
                <FaPlus className="text-xs" />
              </span>
            </button>

            {/* Add New Project */}
            <button
              type="button"
              onClick={() => navigate("/admin-v2/addproject")}
              className="group text-left relative flex items-center justify-between p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-blue-50/80 via-white to-white dark:from-blue-950/30 dark:via-slate-900 dark:to-slate-900 hover:border-blue-400/70 dark:hover:border-blue-500/50 shadow-sm hover:shadow-lg hover:shadow-blue-500/5 hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20 shrink-0">
                  <FaProjectDiagram className="text-xl" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    Add New Project
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Draft or publish a new project with live preview
                  </p>
                </div>
              </div>
              <span className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center transition-all shrink-0">
                <FaPlus className="text-xs" />
              </span>
            </button>
          </div>
        </section>

        {/* Section 2: Manage & Configure */}
        <section>
          <div className="flex items-center justify-between mb-4 px-1">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Manage &amp; Configure
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {managementItems.map((item) => {
              const Icon = item.icon;
              const style = accentStyles[item.accent];
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={`group text-left flex flex-col justify-between p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 ${style.hoverBorder}`}
                >
                  <div className="flex items-start justify-between w-full mb-4">
                    <div className={`p-3 rounded-xl border ${style.iconBg}`}>
                      <Icon className="text-lg" />
                    </div>
                    <span
                      className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full border ${style.badge}`}
                    >
                      {item.badge}
                    </span>
                  </div>

                  <div className="flex items-end justify-between w-full gap-2">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {item.description}
                      </p>
                    </div>
                    <FaArrowRight className="text-xs text-slate-300 dark:text-slate-600 group-hover:text-slate-600 dark:group-hover:text-slate-300 group-hover:translate-x-0.5 transition-all shrink-0 mb-0.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 3: Danger Zone */}
        <section>
          <div className="flex items-center gap-2 mb-4 px-1">
            <FaExclamationTriangle className="text-xs text-rose-500" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-rose-500">
              Danger Zone
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Delete Blog */}
            <button
              type="button"
              onClick={() => navigate("/admin-v2/deleteblog")}
              className="group text-left flex items-center justify-between p-5 rounded-2xl border border-rose-200/80 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 hover:bg-rose-600 hover:border-rose-600 transition-all duration-200"
            >
              <div className="flex items-center gap-3.5">
                <div className="p-3 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 group-hover:bg-white/20 group-hover:text-white transition-colors">
                  <FaTrashAlt className="text-base" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-rose-100 group-hover:text-white transition-colors">
                    Delete Blog
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-rose-300/70 group-hover:text-rose-100 transition-colors">
                    Remove published or draft posts permanently
                  </p>
                </div>
              </div>
              <FaArrowRight className="text-xs text-rose-300 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>

            {/* Delete Project */}
            <button
              type="button"
              onClick={() => navigate("/admin-v2/deleteproject")}
              className="group text-left flex items-center justify-between p-5 rounded-2xl border border-red-200/80 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/20 hover:bg-red-600 hover:border-red-600 transition-all duration-200"
            >
              <div className="flex items-center gap-3.5">
                <div className="p-3 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 group-hover:bg-white/20 group-hover:text-white transition-colors">
                  <FaTrashAlt className="text-base" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-red-100 group-hover:text-white transition-colors">
                    Delete Project
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-red-300/70 group-hover:text-red-100 transition-colors">
                    Remove portfolio projects permanently
                  </p>
                </div>
              </div>
              <FaArrowRight className="text-xs text-red-300 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
