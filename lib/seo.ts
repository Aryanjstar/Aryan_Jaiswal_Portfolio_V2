import type { Metadata } from "next";

import { type Shot, shotFile } from "@/content/day";
import { profile, SITE_URL } from "@/content/profile";

/** Stable ids, so every page's structured data points at the same person and the same site. */
export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

const OG_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: "Aryan Jaiswal, software engineer" };

type PageMeta = {
  path: string;
  title: string;
  description: string;
  type?: "website" | "article" | "profile";
  /** The page has its own opengraph-image file. */
  ownImage?: boolean;
  /** A picture of the page itself, for share cards. */
  image?: { url: string; width: number; height: number; alt: string };
  /** Use the title as it is, without "· Aryan Jaiswal". */
  absolute?: boolean;
};

/**
 * Metadata for one page. Next.js replaces `openGraph` and `twitter` instead of merging them with the root layout's,
 * so a page that sets only a title would still be shared as the homepage. This always writes the full block.
 */
export function pageMeta({ path, title, description, type = "website", ownImage, image, absolute }: PageMeta): Metadata {
  const full = absolute ? title : `${title} · ${profile.name}`;
  const images = ownImage ? {} : { images: [image ?? OG_IMAGE] };
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: path },
    openGraph: { type, url: path, siteName: profile.name, locale: "en_IN", title: full, description, ...images },
    twitter: { card: "summary_large_image", creator: "@Aryanjstar", title: full, description, ...images },
  };
}

/** Structured data for the photos on one page. */
export const photosJsonLd = (page: string, shots: Shot[]) =>
  shots
    .filter((s) => !s.clip)
    .map((s) => ({
      "@type": "ImageObject",
      "@id": `${SITE_URL}${page}#${s.id}`,
      contentUrl: SITE_URL + shotFile(s),
      thumbnailUrl: `${SITE_URL}/studio/day/${s.id}-480.webp`,
      width: s.w,
      height: s.h,
      caption: s.alt,
      // Without a time the original is gone, and the line under the photo is a label, not always a place. So is "Winter sky".
      ...(s.time && s.id !== "night-sky-stars" && { contentLocation: { "@type": "Place", name: s.place } }),
      creator: { "@id": PERSON_ID, "@type": "Person", name: profile.name },
      creditText: profile.name,
      copyrightNotice: `© ${profile.name}`,
      license: `${SITE_URL}/studio/photos#licence`,
      acquireLicensePage: `${SITE_URL}/studio#camera`,
    }));
