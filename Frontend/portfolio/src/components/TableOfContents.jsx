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
        className={`group flex min-w-0 items-start gap-1.5 border-l-2 transition-colors duration-150 motion-reduce:transition-none ${
          isActive
            ? "border-accent text-ink"
            : isAncestorOfActive
            ? "border-transparent text-ink"
            : "border-transparent text-muted hover:text-ink"
        }`}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCollapse(node.id);
            }}
            aria-label={isCollapsed ? `Expand ${node.text}` : `Collapse ${node.text}`}
            aria-expanded={!isCollapsed}
            className="mt-1.5 ml-1 min-h-11 min-w-11 shrink-0 rounded p-0.5 text-muted transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none"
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
            className="mt-2.5 ml-2.5 h-1 w-1 shrink-0 bg-line"
          />
        )}

        <a
          href={`#${node.id}`}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(node.id);
          }}
          className={`flex min-h-11 min-w-0 flex-1 items-center py-1.5 pr-2.5 leading-snug break-words [overflow-wrap:anywhere] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none ${
            depth === 0
              ? "text-sm font-medium"
              : depth === 1
              ? "text-[13px]"
              : "text-xs"
          } ${isActive ? "font-semibold" : ""}`}
        >
          {node.text}
        </a>
      </div>

      {hasChildren && !isCollapsed && (
        <ul className="mt-0.5 ml-3 min-w-0 space-y-0.5 border-l border-line pl-2.5">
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
        const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth";
        el.scrollIntoView({ behavior, block: "start" });
      }
    }
  };

  const isInline = variant === "inline";

  return (
    <nav
      aria-label="Table of Contents"
      className={`overflow-hidden rounded-md border border-line bg-surface ${
        isInline ? "mb-8" : ""
      }`}
    >
      <div className="flex min-w-0 items-center justify-between gap-2 border-b border-line bg-surface px-4 py-3">
        <button
          type="button"
          onClick={() => isInline && setIsCardOpen((prev) => !prev)}
          className={`flex min-h-11 min-w-0 items-center gap-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 ${
            isInline ? "cursor-pointer flex-1" : "cursor-default"
          }`}
          aria-expanded={isInline ? isCardOpen : true}
        >
          <LuListTree className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
          <span className="min-w-0 font-mono text-xs font-medium uppercase tracking-wider text-ink">
            Contents
          </span>
          <span className="min-w-0 font-mono text-xs text-muted">{totalCount}</span>
        </button>

        <div className="flex items-center gap-1">
          {hasNestedTopics && (isInline ? isCardOpen : true) && (
            <button
              type="button"
              onClick={handleToggleAllBranches}
              title={allCollapsed ? "Expand all sub-topics" : "Collapse all sub-topics"}
              aria-label={allCollapsed ? "Expand all sub-topics" : "Collapse all sub-topics"}
              className="min-h-11 min-w-11 rounded p-1.5 text-muted transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none"
            >
              <LuChevronsUpDown className="h-3.5 w-3.5" />
            </button>
          )}

          {isInline && (
            <button
              type="button"
              onClick={() => setIsCardOpen((prev) => !prev)}
              aria-label={isCardOpen ? "Hide table of contents" : "Show table of contents"}
              className="min-h-11 min-w-11 rounded p-1.5 text-muted transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 motion-reduce:transition-none"
            >
              {isCardOpen ? (
                <LuChevronDown className="h-4 w-4" />
              ) : (
                <LuChevronRight className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
      </div>

      {(!isInline || isCardOpen) && (
        <div
          className={`custom-scrollbar overflow-y-auto p-3 ${
            isInline ? "max-h-72" : "max-h-[calc(100dvh-11rem)]"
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
