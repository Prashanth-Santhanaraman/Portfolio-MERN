import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { formatPageTitle } from "../hooks/useDocumentTitle";

const ROUTE_TITLES = {
  "/": "Prashanth | Portfolio",
  "/home-v2": "Prashanth | Portfolio",
  "/projects": formatPageTitle("Projects"),
  "/blogs": formatPageTitle("Blogs"),
  "/admin-v2/login": formatPageTitle("Admin Login"),
  "/admin-v2": formatPageTitle("Admin Dashboard"),
  "/admin-v2/addblog": formatPageTitle("Add Blog"),
  "/admin-v2/addproject": formatPageTitle("Add Project"),
  "/admin-v2/editblog": formatPageTitle("Edit Blog"),
  "/admin-v2/editproject": formatPageTitle("Edit Project"),
  "/admin-v2/edittop3projects": formatPageTitle("Edit Top 3 Projects"),
  "/admin-v2/blogsettings": formatPageTitle("Blog Visibility"),
  "/admin-v2/projectsettings": formatPageTitle("Project Visibility"),
  "/admin-v2/deleteblog": formatPageTitle("Delete Blog"),
  "/admin-v2/deleteproject": formatPageTitle("Delete Project"),
  "/admin-v2/mongodb-data": formatPageTitle("MongoDB Data"),
};

const DYNAMIC_POST_ROUTE_RE = /^\/(blogs|projects)\/posts?\/[^/]+$/;

export default function RouteTitleManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const normalizedPath =
      pathname.length > 1 ? pathname.replace(/\/+$/, "").toLowerCase() : "/";

    if (DYNAMIC_POST_ROUTE_RE.test(normalizedPath)) {
      return;
    }

    document.title =
      ROUTE_TITLES[normalizedPath] || formatPageTitle("Page Not Found");
  }, [pathname]);

  return null;
}
