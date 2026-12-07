import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import axios from "axios";
import profileImg from "./images/prashanth_1.jpg";
import CoverImage from "./components/CoverImage";
import getProjectImageUrl from "./utils/projectImage";
import { getPostSlug } from "./utils/slugify";
import {
  FaLinkedin,
  FaGithub,
  FaNodeJs,
  FaPython,
  FaReact,
  FaAward,
  FaTimes,
  FaExternalLinkAlt,
  FaArrowRight,
} from "react-icons/fa";
import {
  SiOpenai,
  SiClaude,
  SiGooglegemini,
  SiGeeksforgeeks,
  SiMongodb,
  SiExpress,
  SiTailwindcss,
  SiJavascript,
  SiHtml5,
  SiCss3,
  SiMysql,
  SiGit,
} from "react-icons/si";
import { LuSparkles, LuFolderGit2 } from "react-icons/lu";

/* ───────────────────────── DATA ───────────────────────── */

const rawCerts = [
  {
    title: "Responsive Web Design",
    issuer: "FreeCodeCamp",
    category: "Frontend",
    date: "2023-11",
    displayDate: "Nov 2023",
    link: "https://www.freecodecamp.org/certification/example/responsive-web-design",
  },
  {
    title: "Backend Development and APIs",
    issuer: "FreeCodeCamp",
    category: "Backend",
    date: "2024-01",
    displayDate: "Jan 2024",
    link: "https://www.freecodecamp.org/certification/example/back-end-development-and-apis",
  },
  {
    title: "Python (Basic)",
    issuer: "HackerRank",
    category: "Programming",
    date: "2023-02",
    displayDate: "Feb 2023",
    link: "https://www.hackerrank.com/certificates/example-python",
  },
  {
    title: "CSS (Basic)",
    issuer: "HackerRank",
    category: "Frontend",
    date: "2022-10",
    displayDate: "Oct 2022",
    link: "https://www.hackerrank.com/certificates/example-css",
  },
  {
    title: "Mastering Figma: Beginner to Expert UI/UX Design",
    issuer: "Guvi",
    category: "Design",
    date: "2023-08",
    displayDate: "Aug 2023",
    link: "https://www.guvi.in/certificate/example-figma",
  },
  {
    title: "Introduction to Internet of Things",
    issuer: "NPTEL",
    category: "Engineering",
    date: "2022-04",
    displayDate: "Apr 2022",
    link: null,
  },
  {
    title: "The Joy of Computing using Python",
    issuer: "NPTEL",
    category: "Programming",
    date: "2021-11",
    displayDate: "Nov 2021",
    link: null,
  },
  {
    title: "Javascript (Basic)",
    issuer: "HackerRank",
    category: "Frontend",
    date: "2023-05",
    displayDate: "May 2023",
    link: "https://www.hackerrank.com/certificates/example-js",
  },
  {
    title: "What is Generative AI?",
    issuer: "LinkedIn",
    category: "AI & ML",
    date: "2024-03",
    displayDate: "Mar 2024",
    link: "https://www.linkedin.com/learning/certificates/example-genai",
  },
];

// Latest first
const certs = [...rawCerts].sort(
  (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
);

const certFilters = ["All", ...Array.from(new Set(certs.map((c) => c.category)))];

const skillGroups = [
  {
    title: "Frontend",
    note: "Interfaces that feel fast and clear",
    items: [
      { name: "React", icon: FaReact },
      { name: "JavaScript", icon: SiJavascript },
      { name: "HTML5", icon: SiHtml5 },
      { name: "CSS3", icon: SiCss3 },
      { name: "Tailwind CSS", icon: SiTailwindcss },
      { name: "EJS", text: "</>" },
    ],
  },
  {
    title: "Backend & Database",
    note: "APIs and data that hold up",
    items: [
      { name: "Node.js", icon: FaNodeJs },
      { name: "Express.js", icon: SiExpress },
      { name: "MongoDB", icon: SiMongodb },
      { name: "MySQL", icon: SiMysql },
      { name: "Python", icon: FaPython },
    ],
  },
  {
    title: "AI & Tools",
    note: "Agents, LLMs and daily workflow",
    items: [
      { name: "Git", icon: SiGit },
      { name: "GitHub", icon: FaGithub },
      { name: "ChatGPT", icon: SiOpenai },
      { name: "Claude", icon: SiClaude },
      { name: "Gemini", icon: SiGooglegemini },
      { name: "LLM / Agents", icon: LuSparkles },
    ],
  },
];

/* ─────────────────── SHARED CLASS TOKENS ─────────────────── */

const border = "border-neutral-200 dark:border-neutral-800";
const muted = "text-neutral-500 dark:text-neutral-400";
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-black";

const btnSolid = `inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-black text-white dark:bg-white dark:text-black font-semibold text-sm transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 ${focusRing}`;
const btnOutline = `inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full border border-black dark:border-white text-black dark:text-white font-semibold text-sm transition-colors duration-200 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black ${focusRing}`;

function SectionHeader({ title, subtitle, children }) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b-2 border-black dark:border-white`}
    >
      <div>
        <h2 className="font-unbounded text-3xl sm:text-4xl font-black tracking-tight text-black dark:text-white">
          {title}
        </h2>
        {subtitle && <p className={`mt-2 text-sm ${muted}`}>{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

/* ───────────────────────── PAGE ───────────────────────── */

export default function Home() {
  const [topProjects, setTopProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [popupCert, setPopupCert] = useState(null);
  const [activeCertFilter, setActiveCertFilter] = useState("All");

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_BACKENDLINK}/getTop3Projects`)
      .then((res) => {
        setTopProjects(res.data.projects || []);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
      });
  }, []);

  // Close certificate modal with Escape
  useEffect(() => {
    if (!popupCert) return;
    const onKey = (e) => e.key === "Escape" && setPopupCert(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [popupCert]);

  const filteredCerts = useMemo(
    () =>
      activeCertFilter === "All"
        ? certs
        : certs.filter(
            (c) => c.category === activeCertFilter || c.issuer === activeCertFilter
          ),
    [activeCertFilter]
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-14 space-y-20 md:space-y-28 font-inter text-black dark:text-white overflow-x-hidden animate-fade-in-up">
      {/* ═══════════════ HERO ═══════════════ */}
      <section className="pt-2 md:pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Text */}
          <div className="order-2 lg:order-1 lg:col-span-7 flex flex-col items-start gap-7">
            <h1 className="font-unbounded text-5xl sm:text-6xl lg:text-7xl font-black tracking-tighter leading-[1.02]">
              Hi, I'm Prashanth
              <span className="waving-hand ml-3 text-3xl sm:text-4xl lg:text-5xl grayscale">
                👋
              </span>
            </h1>

            <p className="text-base sm:text-lg leading-relaxed max-w-xl text-neutral-700 dark:text-neutral-300">
              I build fast full-stack web apps with the{" "}
              <strong className="font-semibold text-black dark:text-white underline decoration-2 underline-offset-4">
                MERN stack
              </strong>{" "}
              and engineer intelligent systems powered by LLMs, AI agents and RAG.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link to="/projects" className={btnSolid}>
                <span>Explore projects</span>
                <FaArrowRight className="text-xs" />
              </Link>

              <a
                href="https://www.linkedin.com/in/prashanth-santhanaraman/"
                target="_blank"
                rel="noreferrer"
                className={btnOutline}
                aria-label="LinkedIn"
                title="Connect on LinkedIn"
              >
                <FaLinkedin className="text-base" />
                <span className="hidden sm:inline">LinkedIn</span>
              </a>

              <a
                href="https://github.com/prashanth-santhanaraman"
                target="_blank"
                rel="noreferrer"
                className={btnOutline}
                aria-label="GitHub"
                title="View GitHub"
              >
                <FaGithub className="text-base" />
                <span className="hidden sm:inline">GitHub</span>
              </a>

              <a
                href="https://www.geeksforgeeks.org/user/prashanth_santhanaraman/"
                target="_blank"
                rel="noreferrer"
                className={btnOutline}
                aria-label="GeeksforGeeks"
                title="GeeksforGeeks profile"
              >
                <SiGeeksforgeeks className="text-base" />
                <span className="hidden sm:inline">GFG</span>
              </a>
            </div>
          </div>

          {/* Photo */}
          <div className="order-1 lg:order-2 lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-56 sm:w-80 md:w-96">
              {/* offset block behind photo */}
              <div className="absolute inset-0 translate-x-3 translate-y-3 sm:translate-x-5 sm:translate-y-5 rounded-[2rem] bg-black dark:bg-white" />
              <div className="relative aspect-[4/5] rounded-[2rem] overflow-hidden border-2 border-black dark:border-white bg-neutral-100 dark:bg-neutral-900">
                <img
                  src={profileImg}
                  alt="Prashanth Santhanaraman"
                  className="w-full h-full object-cover object-[center_20%] grayscale contrast-110 hover:grayscale-0 transition-[filter] duration-500"
                />
              </div>

              <div className="absolute -bottom-4 -left-3 sm:-left-6 px-4 py-2.5 rounded-2xl bg-white dark:bg-black border-2 border-black dark:border-white">
                <p className={`text-[11px] ${muted}`}>Focus</p>
                <p className="font-unbounded text-xs sm:text-sm font-bold">AI & Agents</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ PROJECTS ═══════════════ */}
      <section className="space-y-8">
        <SectionHeader title="Featured projects" subtitle="A few things I've built recently.">
          <Link
            to="/projects"
            className={`group inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4 decoration-2 ${focusRing}`}
          >
            <span>View all projects</span>
            <FaArrowRight className="text-xs transition-transform group-hover:translate-x-1" />
          </Link>
        </SectionHeader>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`animate-pulse rounded-3xl border ${border} p-3 space-y-4`}
              >
                <div className="h-48 bg-neutral-200 dark:bg-neutral-800 rounded-2xl" />
                <div className="space-y-2 px-2">
                  <div className="h-5 bg-neutral-200 dark:bg-neutral-800 rounded w-3/4" />
                  <div className="h-3 bg-neutral-200 dark:bg-neutral-800 rounded w-full" />
                  <div className="h-3 bg-neutral-200 dark:bg-neutral-800 rounded w-2/3" />
                </div>
                <div className="h-10 bg-neutral-200 dark:bg-neutral-800 rounded-full" />
              </div>
            ))}
          </div>
        ) : topProjects.length === 0 ? (
          <div
            className={`flex flex-col items-center justify-center p-12 rounded-3xl border-2 border-dashed ${border} text-center`}
          >
            <LuFolderGit2 className="text-4xl mb-3 text-neutral-400" />
            <p className={`font-medium text-sm ${muted}`}>
              No featured projects yet. Check back soon.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {topProjects.map((project, idx) => (
              <article
                key={project._id || project.slug || project.title || idx}
                className="group flex flex-col rounded-3xl bg-white dark:bg-black border-2 border-black dark:border-white overflow-hidden transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="relative h-48 sm:h-52 overflow-hidden border-b-2 border-black dark:border-white bg-neutral-100 dark:bg-neutral-900">
                  <CoverImage
                    src={getProjectImageUrl(project.imglink)}
                    alt={project.title}
                    index={idx + 1}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                  />

                  {project.websitelink && (
                    <a
                      href={project.websitelink}
                      target="_blank"
                      rel="noreferrer"
                      className={`absolute top-3 right-3 p-2.5 rounded-full bg-white text-black border border-black opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:bg-black hover:text-white ${focusRing}`}
                      title="Open live preview"
                      aria-label={`Open ${project.title} live preview`}
                    >
                      <FaExternalLinkAlt className="text-xs" />
                    </a>
                  )}
                </div>

                <div className="p-5 flex flex-col flex-1 justify-between gap-5">
                  <div>
                    <h3 className="font-unbounded font-bold text-base mb-2 line-clamp-1">
                      {project.title}
                    </h3>
                    <p className={`text-sm leading-relaxed line-clamp-2 ${muted}`}>
                      {project.shortdescription}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={project.websitelink}
                      target="_blank"
                      rel="noreferrer"
                      className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-black text-white dark:bg-white dark:text-black font-semibold text-sm transition-opacity hover:opacity-80 ${focusRing}`}
                    >
                      <span>Live demo</span>
                      <FaExternalLinkAlt className="text-[10px]" />
                    </a>
                    {(project.slug || project.title || project._id) && (
                      <Link
                        to={`/projects/posts/${getPostSlug(project)}`}
                        className={`py-2.5 px-4 rounded-full border border-black dark:border-white text-sm font-semibold transition-colors hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black ${focusRing}`}
                        title="Read case study"
                      >
                        Details
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ═══════════════ SKILLS ═══════════════ */}
      <section className="space-y-8">
        <SectionHeader title="Skills & tools" subtitle="What I use to ship." />

        <div className={`rounded-3xl border-2 border-black dark:border-white divide-y-2 divide-black dark:divide-white overflow-hidden`}>
          {skillGroups.map((group) => (
            <div
              key={group.title}
              className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 p-6 sm:p-8 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-950"
            >
              <div className="md:col-span-4">
                <h3 className="font-unbounded font-bold text-lg">{group.title}</h3>
                <p className={`mt-1 text-sm ${muted}`}>{group.note}</p>
              </div>

              <ul className="md:col-span-8 flex flex-wrap gap-2.5 content-start">
                {group.items.map(({ name, icon: Icon, text }) => (
                  <li
                    key={name}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-neutral-300 dark:border-neutral-700 text-sm font-medium transition-colors hover:bg-black hover:text-white hover:border-black dark:hover:bg-white dark:hover:text-black dark:hover:border-white"
                  >
                    {Icon ? (
                      <Icon className="text-base" aria-hidden="true" />
                    ) : (
                      <span className="font-mono text-[11px] font-bold" aria-hidden="true">
                        {text}
                      </span>
                    )}
                    <span>{name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════ CERTIFICATIONS ═══════════════ */}
      <section className="space-y-8">
        <SectionHeader
          title="Certifications"
          subtitle="Courses and credentials, newest first."
        >
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
            role="tablist"
            aria-label="Filter certifications"
          >
            {certFilters.map((filter) => {
              const active = activeCertFilter === filter;
              return (
                <button
                  key={filter}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCertFilter(filter)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${focusRing} ${
                    active
                      ? "bg-black text-white border-black dark:bg-white dark:text-black dark:border-white"
                      : "border-neutral-300 dark:border-neutral-700 hover:border-black dark:hover:border-white"
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </SectionHeader>

        <ul className={`divide-y ${border} border-y ${border}`}>
          {filteredCerts.map((cert) => {
            const clickable = Boolean(cert.link);
            const Row = clickable ? "button" : "div";
            return (
              <li key={`${cert.title}-${cert.issuer}`}>
                <Row
                  {...(clickable
                    ? { type: "button", onClick: () => setPopupCert(cert) }
                    : {})}
                  className={`group w-full text-left flex items-center justify-between gap-4 py-5 px-2 sm:px-4 transition-colors ${
                    clickable
                      ? `cursor-pointer hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black ${focusRing}`
                      : ""
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <FaAward className="text-xl shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <h3 className="font-unbounded font-bold text-sm leading-snug">
                        {cert.title}
                      </h3>
                      <p
                        className={`mt-1 text-xs ${
                          clickable
                            ? "text-neutral-500 group-hover:text-neutral-300 dark:group-hover:text-neutral-600"
                            : muted
                        }`}
                      >
                        {cert.issuer} • {cert.category}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-xs font-medium tabular-nums">{cert.displayDate}</span>
                    {clickable && <FaExternalLinkAlt className="text-xs" aria-hidden="true" />}
                  </div>
                </Row>
              </li>
            );
          })}
        </ul>

        {/* Certificate modal */}
        {popupCert &&
          createPortal(
            <div
              className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
              onClick={() => setPopupCert(null)}
              role="dialog"
              aria-modal="true"
              aria-label={popupCert.title}
            >
              <div
                className="relative w-full max-w-md bg-white text-black dark:bg-black dark:text-white border-2 border-black dark:border-white rounded-3xl p-6 sm:p-8"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => setPopupCert(null)}
                  className={`absolute top-4 right-4 p-2 rounded-full border border-black dark:border-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors ${focusRing}`}
                  aria-label="Close"
                >
                  <FaTimes className="text-sm" />
                </button>

                <div className="w-14 h-14 rounded-full bg-black text-white dark:bg-white dark:text-black flex items-center justify-center mb-5">
                  <FaAward className="text-2xl" />
                </div>

                <p className={`text-xs font-semibold ${muted}`}>{popupCert.issuer}</p>
                <h3 className="font-unbounded font-bold text-xl leading-snug mt-1 pr-8">
                  {popupCert.title}
                </h3>
                <p className={`mt-2 text-sm ${muted}`}>Issued {popupCert.displayDate}</p>

                <div className="flex flex-col sm:flex-row gap-3 mt-7">
                  <a
                    href={popupCert.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex-1 ${btnSolid}`}
                  >
                    <span>View certificate</span>
                    <FaExternalLinkAlt className="text-xs" />
                  </a>
                  <button onClick={() => setPopupCert(null)} className={btnOutline}>
                    Close
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )}
      </section>

      {/* ═══════════════ CONTACT ═══════════════ */}
      <section className="rounded-3xl px-6 py-14 sm:px-12 sm:py-20 bg-black text-white dark:bg-white dark:text-black border-2 border-black dark:border-white">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <h2 className="font-unbounded text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter leading-[1.05]">
            Let's build something together
          </h2>

          <p className="text-sm sm:text-base leading-relaxed max-w-xl mx-auto text-neutral-300 dark:text-neutral-600">
            Full-stack projects, AI agent workflows or an open role: send me a message
            and I'll get back to you.
          </p>

          <div className="flex flex-wrap justify-center items-center gap-3 pt-2">
            <a
              href="https://www.linkedin.com/in/prashanth-santhanaraman/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-black dark:bg-black dark:text-white font-semibold text-sm transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white dark:focus-visible:ring-black focus-visible:ring-offset-2 focus-visible:ring-offset-black dark:focus-visible:ring-offset-white"
            >
              <FaLinkedin className="text-base" />
              <span>Connect on LinkedIn</span>
            </a>

            <a
              href="https://github.com/prashanth-santhanaraman"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white dark:border-black font-semibold text-sm transition-colors hover:bg-white hover:text-black dark:hover:bg-black dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white dark:focus-visible:ring-black focus-visible:ring-offset-2 focus-visible:ring-offset-black dark:focus-visible:ring-offset-white"
            >
              <FaGithub className="text-base" />
              <span>View GitHub</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}