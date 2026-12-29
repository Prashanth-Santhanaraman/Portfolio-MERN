export function slugify(title) {
  const slug = String(title || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || "post";
}

export function getPostSlug(item) {
  if (!item) return "post";
  return item.slug || slugify(item.title) || item._id || "post";
}

export function getProjectRouteKey(project) {
  return project?._id || getPostSlug(project);
}
