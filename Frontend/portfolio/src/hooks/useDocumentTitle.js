import { useEffect } from "react";

const SITE_NAME = "Prashanth";

export function formatPageTitle(title) {
  if (!title || !title.trim()) {
    return `${SITE_NAME} | Portfolio`;
  }
  return `${title.trim()} | ${SITE_NAME}`;
}

export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
