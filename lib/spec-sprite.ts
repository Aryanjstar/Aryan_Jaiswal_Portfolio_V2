import { specId } from "@/content/specs";

import { SPEC_ICONS } from "./spec-icons";

// One cached sprite for the tech-spec brand icons (D-62). Inline, their paths were ~60 KB of the homepage HTML
// and were sent twice (HTML + React payload). The URL carries a content hash, so it can be cached for good.
function hash(text: string) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

export const SPEC_SPRITE_URL = `/icons/specs.svg?v=${hash(JSON.stringify(SPEC_ICONS))}`;

export const specSprite = () =>
  `<svg xmlns="http://www.w3.org/2000/svg">${Object.entries(SPEC_ICONS)
    .map(([name, { path }]) => `<symbol id="${specId(name)}" viewBox="0 0 24 24"><path d="${path}"/></symbol>`)
    .join("")}</svg>`;
