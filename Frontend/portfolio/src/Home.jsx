import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import axios from "axios";
import profileImg from "./images/prashanth_1.jpg";
import getProjectImageUrl from "./utils/projectImage";
import { getProjectRouteKey } from "./utils/slugify";
import { FaAward, FaTimes } from "react-icons/fa";
import { LuArrowDown, LuArrowUpRight } from "react-icons/lu";

const certs = [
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
].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

const skillGroups = [
  {
    category: "01 / FRONTEND",
    items: ["React", "JavaScript", "HTML5", "CSS3", "Tailwind CSS", "EJS"],
  },
  {
    category: "02 / BACKEND & DATA",
    items: ["Node.js", "Express.js", "MongoDB", "MySQL", "Python"],
  },
  {
    category: "03 / TOOLS & AI",
    items: ["Git", "GitHub", "ChatGPT", "Claude", "Gemini", "LLMs / Agents"],
  },
];

const certificateFilters = [
  "All",
  "Frontend",
  "Backend",
  "Programming",
  "AI & ML",
];

const getStack = (p) => {
  const s = p.techstack || p.stack || p.technologies;
  if (!s) return "";
  return Array.isArray(s) ? s.slice(0, 4).join(" / ") : s;
};

const getYear = (p) => {
  const d = p.year || p.createdAt;
  if (!d) return "";
  return String(d).length === 4 ? d : new Date(d).getFullYear();
};

/* eslint-disable react/prop-types */
function ProjectImage({ project, index }) {
  const [hasError, setHasError] = useState(false);
  const imageUrl = getProjectImageUrl(project.imglink);

  if (!imageUrl || hasError) {
    return (
      <div
        className="flex h-full min-h-48 items-end justify-between border border-hairline bg-surface p-5 sm:min-h-64"
        aria-label={`${project.title} image unavailable`}
      >
        <span className="font-mono text-xs uppercase tracking-[0.16em] text-muted">
          Selected work
        </span>
        <span className="home-heading text-5xl font-bold leading-none text-muted/40">
          {String(index).padStart(2, "0")}
        </span>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={`${project.title} project preview`}
      className="h-full min-h-48 w-full border border-hairline object-cover grayscale transition-[filter] duration-200 group-hover:grayscale-0 sm:min-h-64"
      onError={() => setHasError(true)}
    />
  );
}
/* eslint-enable react/prop-types */

export default function Home() {
  const [topProjects, setTopProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [popupCert, setPopupCert] = useState(null);
  const [activeCertFilter, setActiveCertFilter] = useState("All");

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_BACKENDLINK}/getTop3Projects?includeIds=true`)
      .then((res) => setTopProjects(res.data.projects || []))
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    const hash = window.location.hash?.slice(1);
    if (!hash) return undefined;

    const timeout = window.setTimeout(() => {
      document
        .getElementById(hash)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);

    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!popupCert) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setPopupCert(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [popupCert]);

  const filteredCerts =
    activeCertFilter === "All"
      ? certs
      : certs.filter((cert) => cert.category === activeCertFilter);
  const featuredProject = topProjects[0];
  const otherProjects = topProjects.slice(1);

  return (
    <>
      <main className="portfolio-home min-h-screen overflow-x-hidden bg-page text-ink">
        <div className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-8 sm:pt-16 lg:px-10 lg:pb-28">
          <section
            id="about"
            className="grid scroll-mt-28 grid-cols-1 items-center gap-10 border-b border-hairline pb-16 motion-safe:animate-fade-in-up md:grid-cols-[1.2fr_0.8fr] md:gap-14 md:pb-24"
          >
            <div className="order-2 md:order-1">
              <p className="mb-5 font-mono text-xs uppercase tracking-[0.16em] text-muted">
                Full-stack developer <span className="px-1 text-accent">/</span>{" "}
                India
              </p>
              <h1 className="home-heading max-w-3xl text-[clamp(2.75rem,6.5vw,5rem)] font-bold leading-[0.92] tracking-[-0.055em]">
                Prashanth
                <br />
                Santhanaraman<span className="text-accent">.</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
                I build thoughtful full-stack products and explore practical AI
                systems—from the first interface to the underlying data.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Link
                  to="/projects"
                  className="inline-flex min-h-12 items-center gap-3 rounded-[5px] bg-accent px-5 py-3 text-sm font-semibold text-on-accent transition-colors duration-200 hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  Explore selected work
                  <LuArrowUpRight aria-hidden="true" />
                </Link>
                <a
                  href="#contact"
                  className="group inline-flex items-center gap-2 border-b border-current pb-1 text-sm font-medium text-ink transition-colors duration-200 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  Get in touch
                  <LuArrowDown
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-y-0.5"
                  />
                </a>
              </div>
              <div className="mt-9 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-muted">
                <span className="h-2 w-2 rounded-full bg-accent" />
                Available for work
              </div>
            </div>

            <div className="order-1 md:order-2 md:justify-self-end">
              <div className="group relative mx-auto w-full max-w-[14rem] border border-hairline bg-surface p-2 md:mx-0 md:max-w-[26rem]">
                <img
                  src={profileImg}
                  alt="Prashanth Santhanaraman"
                  className="aspect-[4/5] w-full object-cover object-[center_20%]"
                />
                <p className="flex justify-between gap-4 px-1 pb-1 pt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                  <span>Developer / Builder</span>
                  <span>Chennai, IN</span>
                </p>
              </div>
            </div>
          </section>

          <section
            id="projects"
            className="scroll-mt-28 border-b border-hairline py-16 md:py-24"
          >
            {/* Header: asymmetric, label left, link right */}
            <div className="mb-12 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
              <div>
                <p className="mb-4 font-mono text-xs uppercase tracking-[0.16em] text-muted">
                  01 / Selected work
                </p>
                <h2 className="home-heading max-w-2xl text-4xl font-bold leading-[0.95] tracking-[-0.045em] sm:text-6xl lg:text-5xl">
                  Made with intent<span className="text-accent">.</span>
                </h2>
              </div>
              <Link
                to="/projects"
                className="group inline-flex w-fit items-center gap-2 border-b border-hairline pb-1 text-sm font-medium transition-colors duration-200 hover:border-accent hover:text-accent"
              >
                All projects
                <LuArrowUpRight
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </div>

            {isLoading ? (
              <div
                className="border-t border-hairline"
                aria-label="Loading projects"
                aria-busy="true"
              >
                {[0, 1, 2].map((item) => (
                  <div
                    key={item}
                    className="grid animate-pulse grid-cols-[2.5rem_1fr] gap-4 border-b border-hairline py-6 sm:grid-cols-[4rem_1.4fr_1fr_4rem]"
                  >
                    <div className="h-3 w-6 rounded-[4px] bg-hairline" />
                    <div className="space-y-3">
                      <div className="h-6 w-2/5 rounded-[4px] bg-hairline" />
                      <div className="h-4 w-4/5 rounded-[4px] bg-hairline" />
                    </div>
                    <div className="hidden h-3 w-3/4 rounded-[4px] bg-hairline sm:block" />
                    <div className="hidden h-3 w-10 rounded-[4px] bg-hairline sm:block" />
                  </div>
                ))}
              </div>
            ) : topProjects.length === 0 ? (
              <div className="border-y border-hairline py-10 font-mono text-xs uppercase tracking-[0.12em] text-muted">
                No featured projects available right now.
              </div>
            ) : (
              <>
                {/* Featured project: image bleeds wider, text sits low and offset */}
                {featuredProject && (
                  <article className="group relative grid gap-6 border-t border-hairline pt-8 pb-12 md:grid-cols-12 md:gap-10 md:pb-16">
                    <Link
                      to={`/projects/posts/${getProjectRouteKey(featuredProject)}`}
                      aria-label={`Read the ${featuredProject.title} project`}
                      className="block overflow-hidden rounded-[4px] border border-hairline bg-surface md:col-span-7 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      <div className="grayscale transition-[filter] duration-300 ease-out group-hover:grayscale-0 motion-reduce:transition-none">
                        <ProjectImage project={featuredProject} index={1} />
                      </div>
                    </Link>

                    <div className="flex flex-col justify-between gap-10 md:col-span-5 md:pt-1">
                      <div>
                        <div className="mb-6 flex items-center justify-between font-mono text-xs uppercase tracking-[0.14em] text-muted">
                          <span>01 / Featured</span>
                          {getYear(featuredProject) && (
                            <span>{getYear(featuredProject)}</span>
                          )}
                        </div>
                        <h3 className="home-heading text-4xl font-bold leading-[1] tracking-[-0.04em] sm:text-5xl">
                          {featuredProject.title}
                        </h3>
                        <p className="mt-5 max-w-md leading-relaxed text-muted">
                          {featuredProject.shortdescription}
                        </p>
                        {getStack(featuredProject) && (
                          <p className="mt-6 font-mono text-xs uppercase leading-relaxed tracking-[0.1em] text-muted">
                            {getStack(featuredProject)}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                        <Link
                          to={`/projects/posts/${getProjectRouteKey(featuredProject)}`}
                          className="group/link inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-accent px-5 font-mono text-xs uppercase tracking-[0.12em] text-on-accent transition-colors duration-200 ease-out hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                        >
                          Project details
                          <LuArrowUpRight
                            aria-hidden="true"
                            className="transition-transform duration-200 ease-out group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 motion-reduce:transform-none"
                          />
                        </Link>
                        {featuredProject.websitelink && (
                          <a
                            href={featuredProject.websitelink}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-[44px] items-center gap-2 border-b border-ink font-mono text-xs uppercase tracking-[0.12em] text-ink transition-colors duration-200 ease-out hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none"
                          >
                            Live site <LuArrowUpRight aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                )}

                {/* Numbered index rows */}
                <div className="border-t border-ink">
                  {otherProjects.map((project, index) => (
                    <article
                      key={
                        project._id || project.slug || project.title || index
                      }
                      className="group relative grid grid-cols-[2.5rem_1fr_1.5rem] items-start gap-x-3 gap-y-2 border-b border-hairline py-6 transition-colors duration-200 ease-out hover:bg-surface sm:grid-cols-[4rem_minmax(0,1.4fr)_minmax(0,1fr)_4rem_1.5rem] sm:items-baseline sm:gap-x-5 motion-reduce:transition-none"
                    >
                      <span className="font-mono text-xs tracking-[0.12em] text-muted">
                        {String(index + 2).padStart(2, "0")}
                      </span>

                      <div className="min-w-0">
                        <h3 className="home-heading text-xl font-semibold leading-tight tracking-[-0.025em] sm:text-2xl">
                          {/* Stretched link makes the whole row clickable */}
                          <Link
                            to={`/projects/posts/${getProjectRouteKey(project)}`}
                            className="transition-colors duration-200 ease-out after:absolute after:inset-0 group-hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                          >
                            {project.title}
                          </Link>
                        </h3>
                        <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
                          {project.shortdescription}
                        </p>
                        {/* Mobile: stack + year under the description */}
                        <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.1em] text-muted sm:hidden">
                          {[getStack(project), getYear(project)]
                            .filter(Boolean)
                            .join("  ·  ")}
                        </p>
                      </div>

                      <p className="hidden font-mono text-xs uppercase leading-relaxed tracking-[0.1em] text-muted sm:block">
                        {getStack(project)}
                      </p>

                      <span className="hidden text-right font-mono text-xs tracking-[0.1em] text-muted sm:block">
                        {getYear(project)}
                      </span>

                      <LuArrowUpRight
                        aria-hidden="true"
                        className="justify-self-end text-lg opacity-0 transition-all duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transform-none motion-reduce:transition-none max-sm:opacity-100"
                      />
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>
          <section
            id="skills"
            className="scroll-mt-28 border-b border-hairline py-16 md:py-24"
          >
            <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
              <div>
                <p className="mb-3 font-mono text-xs uppercase tracking-[0.16em] text-muted">
                  02 / Toolkit
                </p>
                <h2 className="home-heading text-4xl font-bold leading-tight tracking-[-0.04em] sm:text-5xl">
                  Tools I work with<span className="text-accent">.</span>
                </h2>
              </div>
              <div className="divide-y divide-hairline border-y border-hairline">
                {skillGroups.map((group) => (
                  <div
                    key={group.category}
                    className="grid gap-3 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6"
                  >
                    <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
                      {group.category}
                    </h3>
                    <p className="leading-7 text-ink">
                      {group.items.join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section
            id="certifications"
            className="scroll-mt-28 border-b border-hairline py-16 md:py-24"
          >
            <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-3 font-mono text-xs uppercase tracking-[0.16em] text-muted">
                  03 / Learning record
                </p>
                <h2 className="home-heading text-4xl font-bold leading-tight tracking-[-0.04em] sm:text-5xl">
                  Certifications<span className="text-accent">.</span>
                </h2>
              </div>
              <div
                className="flex flex-wrap gap-x-4 gap-y-2"
                aria-label="Filter certifications"
              >
                {certificateFilters.map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveCertFilter(filter)}
                    aria-pressed={activeCertFilter === filter}
                    className={`border-b py-1 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      activeCertFilter === filter
                        ? "border-accent text-accent"
                        : "border-transparent text-muted hover:border-hairline hover:text-ink"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-hairline border-y border-hairline">
              {filteredCerts.map((cert) => (
                <div
                  key={`${cert.issuer}-${cert.title}`}
                  className="grid gap-2 py-5 sm:grid-cols-[8rem_1fr_auto] sm:items-center sm:gap-6"
                >
                  <span className="font-mono text-xs uppercase tracking-[0.1em] text-muted">
                    {cert.displayDate}
                  </span>
                  <div>
                    {cert.link ? (
                      <button
                        type="button"
                        onClick={() => setPopupCert(cert)}
                        className="text-left font-medium text-ink transition-colors duration-200 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        {cert.title}
                      </button>
                    ) : (
                      <span className="font-medium text-ink">{cert.title}</span>
                    )}
                    <p className="mt-1 text-sm text-muted">{cert.issuer}</p>
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
                    {cert.category}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section id="contact" className="scroll-mt-28 pt-16 md:pt-24">
            <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="mb-3 font-mono text-xs uppercase tracking-[0.16em] text-muted">
                  04 / Contact
                </p>
                <h2 className="home-heading max-w-3xl text-5xl font-bold leading-[0.98] tracking-[-0.05em] sm:text-6xl md:text-7xl">
                  Have something
                  <br />
                  worth building<span className="text-accent">?</span>
                </h2>
                <a
                  href="mailto:prashanth.santhanaraman@gmail.com"
                  className="mt-6 inline-block border-b border-current pb-1 text-lg transition-colors duration-200 hover:text-accent sm:text-xl"
                >
                  prashanth.santhanaraman@gmail.com
                </a>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-3 font-mono text-xs uppercase tracking-[0.12em]">
                <a
                  href="https://www.linkedin.com/in/prashanth-santhanaraman/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-muted transition-colors duration-200 hover:text-accent"
                >
                  LinkedIn <LuArrowUpRight aria-hidden="true" />
                </a>
                <a
                  href="https://github.com/prashanth-santhanaraman"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-muted transition-colors duration-200 hover:text-accent"
                >
                  GitHub <LuArrowUpRight aria-hidden="true" />
                </a>
                <a
                  href="https://www.geeksforgeeks.org/user/prashanth_santhanaraman/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-muted transition-colors duration-200 hover:text-accent"
                >
                  GeeksforGeeks <LuArrowUpRight aria-hidden="true" />
                </a>
              </div>
            </div>
            <div className="mt-16 flex items-center justify-between border-t border-hairline pt-4 font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
              <span>Prashanth Santhanaraman</span>
              <span>© {new Date().getFullYear()}</span>
            </div>
          </section>
        </div>
      </main>

      {popupCert &&
        createPortal(
          <div
            className="portfolio-home fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 motion-safe:animate-fade-in-up"
            onClick={() => setPopupCert(null)}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="certificate-dialog-title"
              className="w-full max-w-lg rounded-[5px] border border-hairline bg-surface p-6 text-ink sm:p-8"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
                    {popupCert.issuer} / {popupCert.displayDate}
                  </p>
                  <h2
                    id="certificate-dialog-title"
                    className="home-heading mt-3 text-2xl font-bold leading-tight"
                  >
                    {popupCert.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPopupCert(null)}
                  aria-label="Close certificate details"
                  className="rounded-[5px] border border-hairline p-2 text-muted transition-colors duration-200 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <FaTimes aria-hidden="true" />
                </button>
              </div>
              <div className="mt-7 flex items-center gap-3 border-y border-hairline py-5 text-sm text-muted">
                <FaAward aria-hidden="true" className="text-accent" />
                <span>Certification record</span>
              </div>
              <a
                href={popupCert.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent underline underline-offset-4 transition-colors duration-200 hover:text-accent-hover"
              >
                View certificate <LuArrowUpRight aria-hidden="true" />
              </a>
            </section>
          </div>,
          document.body,
        )}
    </>
  );
}
