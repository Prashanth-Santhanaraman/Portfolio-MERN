import { useState, useMemo } from "react";
import {
  LuListTree,
  LuChevronRight,
  LuChevronDown,
  LuChevronsUpDown,
} from "react-icons/lu";

/**
 * Check recursively whether a TOC node or any of its descendants is active.
 */
function containsId(node, targetId) {
  if (!targetId) return false;
  if (node.id === targetId) return true;
  return node.children?.some((child) => containsId(child, targetId)) ?? false;
}

/**
 * Collect all node IDs that have nested sub-topics.
 */
function collectParentIds(nodes, acc = []) {
  for (const node of nodes) {
    if (node.children?.length > 0) {
      acc.push(node.id);
      collectParentIds(node.children, acc);
    }
  }
  return acc;
}

function TocItem({
  node,
  depth = 0,
  activeId,
  collapsedMap,
  onToggleCollapse,
  onNavigate,
}) {
  const hasChildren = node.children && node.children.length > 0;
  const isCollapsed = Boolean(collapsedMap[node.id]);
  const isActive = activeId === node.id;
  const isAncestorOfActive = !isActive && containsId(node, activeId);

  return (
    <li className="relative">
      <div
        className={`group flex items-start gap-1.5 rounded-lg transition-colors duration-150 ${
          isActive
            ? "bg-blue-50/90 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300"
            : isAncestorOfActive
            ? "text-slate-900 dark:text-slate-100"
            : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/50"
        }`}
      >
        {/* Expand/Collapse chevron for parent topics */}
        {hasChildren ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCollapse(node.id);
            }}
            aria-label={isCollapsed ? `Expand ${node.text}` : `Collapse ${node.text}`}
            aria-expanded={!isCollapsed}
            className="mt-1.5 ml-1 p-0.5 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700/60 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors shrink-0"
          >
            {isCollapsed ? (
              <LuChevronRight className="w-3.5 h-3.5" />
            ) : (
              <LuChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        ) : (
          <span
            aria-hidden="true"
            className={`mt-2.5 ml-2.5 w-1.5 h-1.5 rounded-full shrink-0 transition-colors ${
              isActive
                ? "bg-blue-600 dark:bg-blue-400 ring-2 ring-blue-500/25"
                : "bg-slate-300 dark:bg-slate-700 group-hover:bg-blue-400"
            }`}
          />
        )}

        <a
          href={`#${node.id}`}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(node.id);
          }}
          className={`flex-1 py-1.5 pr-2.5 leading-snug break-words transition-colors ${
            depth === 0
              ? "text-[13px] font-semibold"
              : depth === 1
              ? "text-xs font-medium"
              : "text-[11.5px] font-normal"
          } ${isActive ? "font-semibold" : ""}`}
        >
          {node.text}
        </a>
      </div>

      {/* Recursive nested sub-topics */}
      {hasChildren && !isCollapsed && (
        <ul className="mt-0.5 ml-3 pl-2.5 border-l border-slate-200/90 dark:border-slate-800/90 space-y-0.5">
          {node.children.map((child) => (
            <TocItem
              key={child.id}
              node={child}
              depth={depth + 1}
              activeId={activeId}
              collapsedMap={collapsedMap}
              onToggleCollapse={onToggleCollapse}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

/**
 * Hierarchical Table of Contents component.
 * Supports arbitrary nesting depth, collapsible sub-topics, active scroll-spy,
 * and both "sidebar" (desktop sticky) and "inline" (collapsible card) variants.
 */
export default function TableOfContents({
  tocTree = [],
  totalCount = 0,
  activeId = "",
  onNavigate,
  variant = "sidebar",
  defaultExpanded = true,
}) {
  const [isCardOpen, setIsCardOpen] = useState(defaultExpanded);
  const [collapsedMap, setCollapsedMap] = useState({});

  const parentIds = useMemo(() => collectParentIds(tocTree), [tocTree]);
  const hasNestedTopics = parentIds.length > 0;
  const allCollapsed =
    hasNestedTopics && parentIds.every((id) => Boolean(collapsedMap[id]));

  if (!tocTree || tocTree.length === 0) {
    return null;
  }

  const handleToggleCollapse = (id) => {
    setCollapsedMap((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleToggleAllBranches = () => {
    if (allCollapsed) {
      setCollapsedMap({});
    } else {
      const next = {};
      for (const id of parentIds) {
        next[id] = true;
      }
      setCollapsedMap(next);
    }
  };

  const handleItemNavigate = (id) => {
    if (onNavigate) {
      onNavigate(id);
    } else {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const isInline = variant === "inline";

  return (
    <nav
      aria-label="Table of Contents"
      className={`rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/80 dark:bg-slate-900/75 backdrop-blur-xl shadow-lg shadow-slate-900/5 dark:shadow-slate-950/30 overflow-hidden ${
        isInline ? "mb-8" : ""
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/90">
        <button
          type="button"
          onClick={() => isInline && setIsCardOpen((prev) => !prev)}
          className={`flex items-center gap-2 text-left ${
            isInline ? "cursor-pointer flex-1" : "cursor-default"
          }`}
          aria-expanded={isInline ? isCardOpen : true}
        >
          <span className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/70 dark:border-blue-800/60 flex items-center justify-center shrink-0">
            <LuListTree className="w-3.5 h-3.5" />
          </span>
          <span className="font-unbounded text-xs font-bold tracking-wider uppercase text-slate-800 dark:text-slate-100">
            Contents
          </span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            {totalCount}
          </span>
        </button>

        <div className="flex items-center gap-1">
          {hasNestedTopics && (isInline ? isCardOpen : true) && (
            <button
              type="button"
              onClick={handleToggleAllBranches}
              title={allCollapsed ? "Expand all sub-topics" : "Collapse all sub-topics"}
              aria-label={allCollapsed ? "Expand all sub-topics" : "Collapse all sub-topics"}
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
            >
              <LuChevronsUpDown className="w-3.5 h-3.5" />
            </button>
          )}

          {isInline && (
            <button
              type="button"
              onClick={() => setIsCardOpen((prev) => !prev)}
              aria-label={isCardOpen ? "Hide table of contents" : "Show table of contents"}
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
            >
              {isCardOpen ? (
                <LuChevronDown className="w-4 h-4" />
              ) : (
                <LuChevronRight className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Tree List */}
      {(!isInline || isCardOpen) && (
        <div
          className={`p-3 overflow-y-auto custom-scrollbar ${
            isInline ? "max-h-80" : "max-h-[calc(100vh-11rem)]"
          }`}
        >
          <ul className="space-y-1">
            {tocTree.map((node) => (
              <TocItem
                key={node.id}
                node={node}
                depth={0}
                activeId={activeId}
                collapsedMap={collapsedMap}
                onToggleCollapse={handleToggleCollapse}
                onNavigate={handleItemNavigate}
              />
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}
