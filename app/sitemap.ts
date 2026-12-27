import type { MetadataRoute } from "next";

import { caseStudies } from "@/content/caseStudies";
import { songs } from "@/content/music";
import { allShots, dayShots, type Shot, shotFile } from "@/content/day";
import { SITE_URL } from "@/content/profile";
import { FILMS_IN_SEARCH, filmPages } from "@/content/studio";

// The day each page's content last changed. Search engines ignore dates that are always "today",
// so change a date only when the page itself changes.
const UPDATED = {
  "": "2026-12-27",
  "/about": "2026-12-27",
  "/studio": "2026-12-27",
  "/studio/photos": "2026-12-27",
  "/projects": "2026-12-27",
  "/resume": "2026-12-27",
  "/notesbyaryan": "2026-12-27",
  "/colophon": "2026-11-03",
  "/now": "2026-11-03",
} as const;
const PHOTOS: Record<string, Shot[]> = { "/studio": dayShots, "/studio/photos": allShots };
const FILMS_UPDATED = "2026-12-27";
const CASE_STUDIES_UPDATED = "2026-12-27";

export default function sitemap(): MetadataRoute.Sitemap {
  const newestSong = songs.map((s) => s.postedAt).sort().at(-1) ?? "";
  return [
    ...Object.entries(UPDATED).map(([p, d]) => ({ url: `${SITE_URL}${p}`, lastModified: p === "/notesbyaryan" && newestSong > d ? newestSong : d, ...(p in PHOTOS && { images: PHOTOS[p].filter((s) => !s.clip).map((s) => SITE_URL + shotFile(s)) }) })),
    ...(FILMS_IN_SEARCH ? filmPages : []).map((f) => ({
      url: `${SITE_URL}/studio/${f.id}`,
      lastModified: FILMS_UPDATED,
      videos: [{ title: f.title, description: f.description, thumbnail_loc: SITE_URL + f.poster, content_loc: `${SITE_URL}/studio/${f.id}.mp4` }],
    })),
    ...caseStudies.map((c) => ({ url: `${SITE_URL}/work/${c.slug}`, lastModified: CASE_STUDIES_UPDATED })),
  ];
}
