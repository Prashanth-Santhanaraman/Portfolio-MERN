import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
  LuSearch,
  LuHouse,
  LuFolderGit2,
  LuBookOpen,
  LuSun,
  LuMoon,
  LuMail,
  LuCheck,
  LuFileText,
  LuCornerDownLeft,
  LuX,
} from "react-icons/lu";
import { getPostSlug } from "../utils/slugify";

const EMAIL = "prashanth.santhanaraman@gmail.com";

export default function CommandPalette({ isOpen, onClose, theme, toggleTheme }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [hasFetchedPosts, setHasFetchedPosts] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Focus input and reset query when opened
  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [isOpen]);

  // Fetch blog posts once when palette is first opened
  useEffect(() => {
    if (!isOpen || hasFetchedPosts) return;
    let cancelled = false;

    const fetchPosts = async () => {
      setLoadingPosts(true);
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_BACKENDLINK}/blogs?page=1&limit=50`
        );
        if (!cancelled) {
          const data = res.data?.blogs || res.data?.posts || res.data || [];
          setPosts(Array.isArray(data) ? data : []);
          setHasFetchedPosts(true);
        }
      } catch {
        // Silently fail; navigation and actions still work
      } finally {
        if (!cancelled) setLoadingPosts(false);
      }
    };

    fetchPosts();
    return () => {
      cancelled = true;
    };
  }, [isOpen, hasFetchedPosts]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopiedEmail(true);
      toast.success("Email copied to clipboard!");
      setTimeout(() => {
        setCopiedEmail(false);
        onClose();
      }, 600);
    } catch {
      toast.error("Failed to copy email");
    }
  };

  const baseItems = useMemo(
    () => [
      {
        id: "nav-home",
        group: "Navigation",
        label: "Go to Home",
        keywords: "home index main /",
        icon: LuHouse,
        shortcut: "/",
        action: () => {
          navigate("/");
          onClose();
        },
      },
      {
        id: "nav-projects",
        group: "Navigation",
        label: "Go to Projects",
        keywords: "projects work portfolio /projects",
        icon: LuFolderGit2,
        shortcut: "/projects",
        action: () => {
          navigate("/projects");
          onClose();
        },
      },
      {
        id: "nav-blogs",
        group: "Navigation",
        label: "Go to Blogs",
        keywords: "blogs posts articles writing /blogs",
        icon: LuBookOpen,
        shortcut: "/blogs",
        action: () => {
          navigate("/blogs");
          onClose();
        },
      },
      {
        id: "action-theme",
        group: "Actions",
        label: `Switch to ${theme === "dark" ? "Light" : "Dark"} Theme`,
        keywords: "theme dark light mode toggle appearance",
        icon: theme === "dark" ? LuSun : LuMoon,
        action: () => {
          toggleTheme();
          onClose();
        },
      },
      {
        id: "action-email",
        group: "Actions",
        label: copiedEmail ? "Email Copied!" : `Copy Email (${EMAIL})`,
        keywords: "email contact mail copy prashanth",
        icon: copiedEmail ? LuCheck : LuMail,
        action: handleCopyEmail,
      },
    ],
    [theme, copiedEmail, navigate, onClose, toggleTheme]
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();

    const matchedBase = q
      ? baseItems.filter(
          (item) =>
            item.label.toLowerCase().includes(q) ||
            item.keywords.toLowerCase().includes(q)
        )
      : baseItems;

    const matchedPosts = posts
      .filter((post) => {
        if (!q) return true;
        const title = (post.title || "").toLowerCase();
        const tags = Array.isArray(post.tags)
          ? post.tags.join(" ").toLowerCase()
          : (post.tags || "").toLowerCase();
        return title.includes(q) || tags.includes(q);
      })
      .slice(0, q ? 8 : 5)
      .map((post) => ({
        id: `post-${post._id || getPostSlug(post)}`,
        group: "Blog Posts",
        label: post.title || "Untitled Post",
        icon: LuFileText,
        action: () => {
          navigate(`/blogs/posts/${getPostSlug(post)}`);
          onClose();
        },
      }));

    return [...matchedBase, ...matchedPosts];
  }, [query, baseItems, posts, navigate, onClose]);

  // Reset activeIndex when filtered list changes
  useEffect(() => {
    setActiveIndex(0);
  }, [query, filteredItems.length]);

  // Scroll active item into view
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector(`[data-index="${activeIndex}"]`);
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, isOpen]);

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }

    if (filteredItems.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filteredItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      filteredItems[activeIndex]?.action();
    }
  };

  if (!isOpen) return null;

  // Group items for display while preserving flat index
  const groups = [];
  let flatIdx = 0;
  for (const item of filteredItems) {
    let groupObj = groups.find((g) => g.name === item.group);
    if (!groupObj) {
      groupObj = { name: item.group, items: [] };
      groups.push(groupObj);
    }
    groupObj.items.push({ ...item, flatIndex: flatIdx++ });
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4 bg-slate-950/50 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <LuSearch className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command"
            className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none"
            aria-label="Search commands and posts"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close command palette"
          >
            <LuX className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div
          ref={listRef}
          className="max-h-[55vh] overflow-y-auto p-2 space-y-3"
          role="listbox"
        >
          {groups.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              {loadingPosts ? "Searching posts..." : `No results found for "${query}"`}
            </div>
          ) : (
            groups.map((group) => (
              <div key={group.name}>
                <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {group.name}
                </div>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.flatIndex === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-index={item.flatIndex}
                        role="option"
                        aria-selected={isActive}
                        onMouseEnter={() => setActiveIndex(item.flatIndex)}
                        onClick={item.action}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition-colors ${
                          isActive
                            ? "bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300"
                            : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive
                                ? "text-blue-600 dark:text-blue-400"
                                : "text-slate-400 dark:text-slate-500"
                            }`}
                          />
                          <span className="truncate font-medium">{item.label}</span>
                        </div>
                        {item.shortcut ? (
                          <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 shrink-0">
                            {item.shortcut}
                          </span>
                        ) : isActive ? (
                          <LuCornerDownLeft className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Hints */}
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 text-[11px] text-slate-400 dark:text-slate-500">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 font-mono">↑↓</kbd>{" "}
              navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 font-mono">↵</kbd>{" "}
              select
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 font-mono">esc</kbd>{" "}
              close
            </span>
          </div>
          {loadingPosts && <span>Loading posts...</span>}
        </div>
      </div>
    </div>
  );
}
