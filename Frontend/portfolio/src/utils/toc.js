/**
 * Utilities for extracting a hierarchical Table of Contents (TOC) from blog HTML.
 *
 * Handles every common and edge-case structure:
 * - Standard semantic headings (h1-h6)
 * - Skipped heading levels (e.g., h2 -> h4, or starting at h3 then h2)
 * - Arbitrary nesting depth (topics -> sub-topics -> sub-sub-topics...)
 * - Inline formatting inside headings (strong, em, code, span, links)
 * - Duplicate heading titles (generates unique deterministic IDs)
 * - Empty or whitespace-only headings (ignored)
 * - Fallback pseudo-headings (bold/large standalone <p> or <div>) when no h1-h6 exist
 */

const HEADING_SELECTOR = "h1, h2, h3, h4, h5, h6";

/**
 * Convert heading text into a URL-safe slug.
 * Falls back to `section-<index>` if no ASCII alphanumeric characters remain.
 */
export function slugifyHeading(text, fallbackIndex = 1) {
  const slug = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || `section-${fallbackIndex}`;
}

/**
 * Normalize whitespace in extracted heading text.
 */
function cleanHeadingText(rawText) {
  return (rawText || "")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Parse a CSS font-size string into approximate pixels.
 */
function parseFontSizePx(fontSizeStr) {
  if (!fontSizeStr) return 0;
  const match = String(fontSizeStr).trim().match(/^([\d.]+)\s*(px|pt|rem|em)$/i);
  if (!match) return 0;
  const value = parseFloat(match[1]);
  const unit = match[2].toLowerCase();
  if (unit === "px") return value;
  if (unit === "pt") return value * 1.333;
  if (unit === "rem" || unit === "em") return value * 16;
  return 0;
}

/**
 * Detect whether a standalone <p> or <div> looks like a side-heading
 * when the article contains no semantic <h1>-<h6> tags.
 */
function getPseudoHeadingLevel(el) {
  const tag = el.tagName?.toLowerCase();
  if (tag !== "p" && tag !== "div") return null;

  // Must not contain nested block elements
  if (
    el.querySelector(
      "p, div, ul, ol, li, table, blockquote, pre, img, video, iframe, hr, h1, h2, h3, h4, h5, h6"
    )
  ) {
    return null;
  }

  const text = cleanHeadingText(el.textContent);
  if (!text || text.length < 2 || text.length > 90) return null;

  // Avoid treating regular sentences as headings
  if (/[.!?]$/.test(text) && text.length > 40) return null;

  const styleSize = parseFontSizePx(el.style?.fontSize);
  if (styleSize >= 24) return 1;
  if (styleSize >= 20) return 2;
  if (styleSize >= 18) return 3;

  // Check if entire non-empty text is wrapped in bold/strong or styled font-weight
  const boldChildren = el.querySelectorAll("strong, b");
  if (boldChildren.length > 0) {
    const boldText = cleanHeadingText(
      Array.from(boldChildren)
        .map((node) => node.textContent)
        .join(" ")
    );
    if (boldText === text) {
      return 2;
    }
  }

  const fontWeight = el.style?.fontWeight;
  if (fontWeight === "bold" || Number(fontWeight) >= 600) {
    return 2;
  }

  return null;
}

/**
 * Build a nested tree from flat heading items using a monotonic stack.
 * Handles skipped levels (e.g. h2 -> h4) and out-of-order starts (e.g. h3 -> h2).
 */
export function buildTocTree(flatItems) {
  const roots = [];
  const stack = []; // Each entry: { node, level }

  for (const item of flatItems) {
    const node = {
      ...item,
      children: [],
    };

    while (stack.length > 0 && stack[stack.length - 1].level >= item.level) {
      stack.pop();
    }

    if (stack.length === 0) {
      roots.push(node);
    } else {
      stack[stack.length - 1].node.children.push(node);
    }

    stack.push({ node, level: item.level });
  }

  return roots;
}

/**
 * Parse blog HTML, inject unique IDs & scroll-margin classes onto headings,
 * and return both the processed HTML and the hierarchical TOC tree.
 */
export function extractTableOfContents(html) {
  if (!html || typeof html !== "string") {
    return { htmlWithIds: html || "", tocTree: [], flatItems: [] };
  }

  // Fallback for non-DOM environments
  if (typeof DOMParser === "undefined") {
    return { htmlWithIds: html, tocTree: [], flatItems: [] };
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const body = doc.body;

  if (!body) {
    return { htmlWithIds: html, tocTree: [], flatItems: [] };
  }

  const semanticHeadings = Array.from(body.querySelectorAll(HEADING_SELECTOR));
  const usedIds = new Map();
  const flatItems = [];

  const registerHeading = (el, level) => {
    const text = cleanHeadingText(el.textContent);
    if (!text) return;

    const existingId = el.getAttribute("id")?.trim();
    const baseId = existingId || slugifyHeading(text, flatItems.length + 1);

    const count = usedIds.get(baseId) || 0;
    usedIds.set(baseId, count + 1);
    const uniqueId = count === 0 ? baseId : `${baseId}-${count + 1}`;

    el.setAttribute("id", uniqueId);
    el.classList.add("scroll-mt-24");

    flatItems.push({
      id: uniqueId,
      text,
      level,
    });
  };

  if (semanticHeadings.length > 0) {
    for (const heading of semanticHeadings) {
      const level = parseInt(heading.tagName.slice(1), 10);
      registerHeading(heading, level);
    }
  } else {
    // Fallback: inspect top-level paragraphs/divs for bold or enlarged pseudo-headings
    const candidates = Array.from(body.querySelectorAll("p, div"));
    for (const el of candidates) {
      const pseudoLevel = getPseudoHeadingLevel(el);
      if (pseudoLevel !== null) {
        registerHeading(el, pseudoLevel);
      }
    }
  }

  const tocTree = buildTocTree(flatItems);

  return {
    htmlWithIds: body.innerHTML,
    tocTree,
    flatItems,
  };
}
