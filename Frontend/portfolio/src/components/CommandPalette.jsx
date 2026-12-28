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
      className="fixed inset-0 z-[100] flex items-start justify-center bg-overlay px-4 pt-4 sm:pt-[10vh] motion-safe:animate-overlay-in motion-reduce:animate-none"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        className="mx-auto w-full max-w-xl overflow-hidden rounded-[4px] border border-border bg-surface text-text motion-safe:animate-panel-in motion-reduce:animate-none"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-border px-4 py-3.5 focus-within:border-accent">
          <LuSearch className="h-5 w-5 shrink-0 text-muted" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command"
            className="w-full bg-transparent font-sans text-base text-text placeholder:text-muted focus:outline-none sm:text-sm"
            aria-label="Search commands and posts"
            aria-activedescendant={
              filteredItems.length > 0
                ? `command-option-${activeIndex}`
                : undefined
            }
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-[4px] p-1 text-muted transition-colors hover:bg-bg hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            aria-label="Close command palette"
          >
            <LuX className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div
          ref={listRef}
          className="max-h-[60dvh] space-y-3 overflow-y-auto p-2"
          role="listbox"
        >
          {groups.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted">
              {loadingPosts ? (
                <div className="space-y-2 px-1" aria-label="Loading posts">
                  {[0, 1, 2].map((row) => (
                    <div
                      key={row}
                      className="flex h-10 items-center gap-3 rounded-[4px] px-3 motion-safe:animate-pulse"
                      aria-hidden="true"
                    >
                      <span className="h-4 w-4 shrink-0 rounded-[4px] bg-border" />
                      <span className="h-3 w-2/3 rounded-[4px] bg-border" />
                    </div>
                  ))}
                </div>
              ) : (
                `No results found for "${query}"`
              )}
            </div>
          ) : (
            groups.map((group) => (
              <div
                key={group.name}
                role="group"
                aria-labelledby={`command-group-${group.name
                  .toLowerCase()
                  .replace(/\s+/g, "-")}`}
              >
                <div
                  id={`command-group-${group.name
                    .toLowerCase()
                    .replace(/\s+/g, "-")}`}
                  className="px-3 py-1 font-mono text-xs uppercase tracking-[0.08em] text-muted"
                >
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
                        id={`command-option-${item.flatIndex}`}
                        role="option"
                        aria-selected={isActive}
                        onMouseEnter={() => setActiveIndex(item.flatIndex)}
                        onClick={item.action}
                        className={`flex w-full items-center justify-between gap-3 rounded-[4px] border-l-2 px-3 py-2.5 text-left text-sm text-text transition-colors hover:bg-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                          isActive
                            ? "border-accent bg-bg"
                            : "border-transparent"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              isActive ? "text-accent" : "text-muted"
                            }`}
                          />
                          <span className="truncate font-medium">{item.label}</span>
                        </div>
                        {item.shortcut ? (
                          <span className="shrink-0 truncate font-mono text-xs uppercase tracking-[0.08em] text-muted">
                            {item.shortcut}
                          </span>
                        ) : isActive ? (
                          <span
                            className="shrink-0 font-mono text-xs text-accent"
                            aria-hidden="true"
                          >
                            ↵
                          </span>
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
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-border bg-bg px-4 py-2.5 font-mono text-xs uppercase tracking-[0.08em] text-muted">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <span>
              <kbd className="rounded-[4px] border border-border bg-surface px-1.5 py-0.5">↑↓</kbd>{" "}
              navigate
            </span>
            <span>
              <kbd className="rounded-[4px] border border-border bg-surface px-1.5 py-0.5">↵</kbd>{" "}
              select
            </span>
            <span>
              <kbd className="rounded-[4px] border border-border bg-surface px-1.5 py-0.5">esc</kbd>{" "}
              close
            </span>
          </div>
          {loadingPosts && (
            <span className="shrink-0 truncate">Loading posts...</span>
          )}
        </div>
      </div>
    </div>
  );
}
