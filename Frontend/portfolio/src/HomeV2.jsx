import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import axios from "axios";
import profileImg from "./images/prashanth_1.jpg";
import CoverImage from "./components/CoverImage";
import getProjectImageUrl from "./utils/projectImage";
import { getProjectRouteKey } from "./utils/slugify";
import {
  FaGithub,
  FaNodeJs,
  FaPython,
  FaReact,
  FaAward,
  FaTimes,
} from "react-icons/fa";
import {
  SiOpenai,
  SiClaude,
  SiGooglegemini,
  SiMongodb,
  SiExpress,
  SiTailwindcss,
  SiJavascript,
  SiHtml5,
  SiCss3,
  SiMysql,
  SiGit,
} from "react-icons/si";
import { LuSparkles } from "react-icons/lu";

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

const border = "border-border";
const muted = "text-muted";
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const btnSolid = `inline-flex items-center justify-center gap-2 rounded-[5px] bg-accent px-6 py-3.5 font-mono text-xs uppercase tracking-widest text-on-accent transition-colors duration-200 hover:bg-accent-hover ${focusRing}`;
const btnOutline = `inline-flex items-center justify-center gap-2 rounded-[5px] border border-border px-5 py-3.5 font-mono text-xs uppercase tracking-widest text-text transition-colors duration-200 hover:border-accent hover:text-accent ${focusRing}`;

function SectionHeader({ title, subtitle, children }) {
  return (
    <div
      className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end"
    >
      <div>
        <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-text sm:text-4xl">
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
      .get(`${import.meta.env.VITE_BACKENDLINK}/getTop3Projects?includeIds=true`)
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
    <main className="portfolio-home min-h-screen overflow-x-hidden bg-bg text-text">
      <div className="mx-auto max-w-6xl space-y-16 px-5 py-10 sm:px-8 sm:py-16 md:space-y-24 lg:px-10">
        <section className="grid scroll-mt-28 grid-cols-1 items-center gap-10 border-b border-border pb-16 motion-safe:animate-fade-in-up md:grid-cols-12 md:gap-12 md:pb-24">
          <div className="order-2 md:order-1 md:col-span-7">
            <p className="mb-5 font-mono text-xs uppercase tracking-widest text-muted">
              Full-stack developer / India
            </p>
            <h1 className="font-display text-[clamp(2.75rem,6.5vw,5rem)] font-bold leading-[0.92] tracking-tight">
              Prashanth
              <br />
              Santhanaraman<span className="text-accent">.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
              I build fast full-stack web apps with the MERN stack and engineer
              intelligent systems powered by LLMs, AI agents and RAG.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-4">
              <Link to="/projects" className={btnSolid}>
                Explore projects →
              </Link>
              <a
                href="mailto:prashanth.santhanaraman@gmail.com"
                className={`border-b border-border pb-1 font-mono text-xs uppercase tracking-widest text-text transition-colors hover:border-accent hover:text-accent ${focusRing}`}
              >
                Get in touch ↗
              </a>
            </div>
            <p className="mt-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted">
              <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
              Available for work
            </p>
          </div>

          <div className="order-1 md:order-2 md:col-span-5 md:justify-self-end">
            <div className="w-full max-w-[26rem] border border-border bg-surface p-2">
              <img
                src={profileImg}
                alt="Prashanth Santhanaraman"
                className="aspect-[4/5] w-full object-cover object-[center_20%] grayscale transition-[filter] duration-200 hover:grayscale-0 motion-reduce:transition-none"
              />
              <p className="flex justify-between gap-4 px-2 pb-1 pt-3 font-mono text-[11px] uppercase tracking-widest text-muted">
                <span>Developer / Builder</span>
                <span>Chennai, IN</span>
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-8">
          <SectionHeader title="Featured projects" subtitle="A few things I've built recently.">
            <Link
              to="/projects"
              className={`w-fit border-b border-border pb-1 font-mono text-xs uppercase tracking-widest transition-colors hover:border-accent hover:text-accent ${focusRing}`}
            >
              View all projects ↗
            </Link>
          </SectionHeader>

          {isLoading ? (
            <div className="divide-y divide-border border-y border-border" aria-label="Loading projects" aria-busy="true">
              {[1, 2, 3].map((i) => (
                <div key={i} className="grid grid-cols-[3rem_1fr] gap-4 py-6 motion-safe:animate-pulse motion-reduce:animate-none sm:grid-cols-[4rem_1fr_8rem]">
                  <div className="h-4 w-7 bg-surface" />
                  <div className="space-y-3">
                    <div className="h-6 w-2/5 bg-surface" />
                    <div className="h-4 w-4/5 bg-surface" />
                  </div>
                  <div className="hidden h-4 w-20 bg-surface sm:block" />
                </div>
              ))}
            </div>
          ) : topProjects.length === 0 ? (
            <p className="border-y border-border py-10 text-sm text-muted">
              No featured projects yet. Check back soon.
            </p>
          ) : (
            <div className="divide-y divide-border border-y border-border">
              {topProjects.map((project, idx) => (
                <article
                  key={project._id || project.slug || project.title || idx}
                  className={`grid gap-6 py-6 md:grid-cols-12 md:items-center md:gap-10 ${idx === 0 ? "md:py-8" : ""}`}
                >
                  {idx === 0 && (
                    <Link
                      to={`/projects/posts/${getProjectRouteKey(project)}`}
                      className="group block overflow-hidden border border-border bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:col-span-7"
                      aria-label={`Read the ${project.title} project`}
                    >
                      <CoverImage
                        src={getProjectImageUrl(project.imglink)}
                        alt={project.title}
                        index={idx + 1}
                        className="h-64 w-full object-cover grayscale transition-[filter] duration-200 group-hover:grayscale-0 motion-reduce:transition-none sm:h-80"
                      />
                    </Link>
                  )}
                  <div className={idx === 0 ? "md:col-span-5" : "md:col-span-12"}>
                    <p className="mb-3 font-mono text-xs uppercase tracking-widest text-muted">
                      {String(idx + 1).padStart(2, "0")} / {idx === 0 ? "Featured project" : "Project"}
                    </p>
                    <Link
                      to={`/projects/posts/${getProjectRouteKey(project)}`}
                      className={`font-display font-bold leading-tight tracking-tight text-text transition-colors hover:text-accent ${idx === 0 ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl"} ${focusRing}`}
                    >
                      {project.title}
                    </Link>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
                      {project.shortdescription}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 font-mono text-xs uppercase tracking-widest">
                      <Link
                        to={`/projects/posts/${getProjectRouteKey(project)}`}
                        className={`text-text transition-colors hover:text-accent ${focusRing}`}
                      >
                        Project details →
                      </Link>
                      {project.websitelink && (
                        <a
                          href={project.websitelink}
                          target="_blank"
                          rel="noreferrer"
                          className={`text-muted transition-colors hover:text-accent ${focusRing}`}
                        >
                          Live site ↗
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="grid gap-8 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-4">
            <SectionHeader title="Skills & tools" subtitle="What I use to ship." />
          </div>
          <div className="divide-y divide-border border-y border-border md:col-span-8">
            {skillGroups.map((group) => (
              <div key={group.title} className="grid gap-3 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <h3 className="font-mono text-xs uppercase tracking-widest text-muted">
                  {group.title}
                </h3>
                <p className="leading-7 text-text">
                  {group.items.map(({ name }) => name).join(" · ")}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-8">
          <SectionHeader
            title="Certifications"
            subtitle="Courses and credentials, newest first."
          >
            <div className="flex flex-wrap gap-x-4 gap-y-2" aria-label="Filter certifications">
              {certFilters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveCertFilter(filter)}
                  aria-pressed={activeCertFilter === filter}
                  className={`border-b py-1 font-mono text-[11px] uppercase tracking-widest transition-colors ${focusRing} ${
                    activeCertFilter === filter
                      ? "border-accent text-accent"
                      : "border-transparent text-muted hover:border-border hover:text-text"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </SectionHeader>

          <div className="divide-y divide-border border-y border-border">
            {filteredCerts.map((cert) => (
              <div
                key={`${cert.title}-${cert.issuer}`}
                className="grid gap-2 py-5 sm:grid-cols-[8rem_1fr_auto] sm:items-center sm:gap-6"
              >
                <span className="font-mono text-xs uppercase tracking-widest text-muted">
                  {cert.displayDate}
                </span>
                <div>
                  {cert.link ? (
                    <button
                      type="button"
                      onClick={() => setPopupCert(cert)}
                      className={`text-left font-medium text-text transition-colors hover:text-accent ${focusRing}`}
                    >
                      {cert.title}
                    </button>
                  ) : (
                    <span className="font-medium text-text">{cert.title}</span>
                  )}
                  <p className="mt-1 text-sm text-muted">{cert.issuer}</p>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-widest text-muted">
                  {cert.category}
                </span>
              </div>
            ))}
          </div>

          {popupCert &&
            createPortal(
              <div
                className="fixed inset-0 z-[9999] flex items-center justify-center bg-text/50 p-4 motion-safe:animate-fade-in-up motion-reduce:animate-none"
                onClick={() => setPopupCert(null)}
                role="dialog"
                aria-modal="true"
                aria-label={popupCert.title}
              >
                <div
                  className="relative w-full max-w-md rounded-[5px] border border-border bg-surface p-6 text-text sm:p-8"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => setPopupCert(null)}
                    className={`absolute right-4 top-4 rounded-[4px] border border-border p-2 text-muted transition-colors hover:text-accent ${focusRing}`}
                    aria-label="Close"
                  >
                    <FaTimes className="text-sm" />
                  </button>
                  <p className="font-mono text-xs uppercase tracking-widest text-muted">
                    {popupCert.issuer}
                  </p>
                  <h3 className="mt-2 pr-8 font-display text-xl font-bold leading-snug">
                    {popupCert.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted">Issued {popupCert.displayDate}</p>
                  <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                    <a
                      href={popupCert.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={btnSolid}
                    >
                      View certificate ↗
                    </a>
                    <button
                      type="button"
                      onClick={() => setPopupCert(null)}
                      className={btnOutline}
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>,
              document.body
            )}
        </section>

        <section className="grid gap-10 border-t border-border pt-16 md:grid-cols-12 md:pt-24">
          <div className="md:col-span-7">
            <p className="mb-4 font-mono text-xs uppercase tracking-widest text-muted">
              Contact
            </p>
            <h2 className="font-display text-4xl font-bold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
              Have a project in mind?
              <br />
              Let&apos;s talk.
            </h2>
            <a
              href="mailto:prashanth.santhanaraman@gmail.com"
              className={`mt-7 inline-block break-words border-b border-border pb-1 font-display text-xl text-text transition-colors hover:border-accent hover:text-accent sm:text-2xl ${focusRing}`}
            >
              prashanth.santhanaraman@gmail.com
            </a>
          </div>
          <nav className="flex flex-col gap-4 font-mono text-xs uppercase tracking-widest md:col-span-5 md:items-end md:pt-7" aria-label="Social profiles">
            <a
              href="https://www.linkedin.com/in/prashanth-santhanaraman/"
              target="_blank"
              rel="noreferrer"
              className={`text-muted transition-colors hover:text-accent ${focusRing}`}
            >
              LinkedIn ↗
            </a>
            <a
              href="https://github.com/prashanth-santhanaraman"
              target="_blank"
              rel="noreferrer"
              className={`text-muted transition-colors hover:text-accent ${focusRing}`}
            >
              GitHub ↗
            </a>
            <a
              href="https://www.geeksforgeeks.org/user/prashanth_santhanaraman/"
              target="_blank"
              rel="noreferrer"
              className={`text-muted transition-colors hover:text-accent ${focusRing}`}
            >
              GeeksforGeeks ↗
            </a>
          </nav>
        </section>
      </div>
    </main>
  );
}