import type { MetadataRoute } from "next";

import { caseStudies } from "@/content/caseStudies";
import { songs } from "@/content/music";
import { SITE_URL } from "@/content/profile";

// The day each page's content last changed. Search engines ignore dates that are always "today",
// so change a date only when the page itself changes.
const UPDATED = {
  "": "2026-12-27",
  "/about": "2026-12-27",
  "/studio": "2026-12-27",
  "/projects": "2026-12-27",
  "/resume": "2026-12-27",
  "/notesbyaryan": "2026-12-27",
  "/colophon": "2026-11-03",
  "/now": "2026-11-03",
} as const;
const CASE_STUDIES_UPDATED = "2026-12-27";

export default function sitemap(): MetadataRoute.Sitemap {
  const newestSong = songs.map((s) => s.postedAt).sort().at(-1) ?? "";
  return [
    ...Object.entries(UPDATED).map(([p, d]) => ({ url: `${SITE_URL}${p}`, lastModified: p === "/notesbyaryan" && newestSong > d ? newestSong : d })),
    ...caseStudies.map((c) => ({ url: `${SITE_URL}/work/${c.slug}`, lastModified: CASE_STUDIES_UPDATED })),
  ];
}
