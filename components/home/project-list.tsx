import type { Project } from "@/content/schema";
import { cn } from "@/lib/cn";

import { type Preview, ProjectPreview } from "./project-preview";
import { ShowMore } from "./show-more";

/** Rows shown on phones before "Show more" (D-58). */
const PHONE_ROWS = 3;

const PLACE: Record<string, string> = {
  "ai-career-navigator": "career-navigator",
  myriox: "myriox",
  devtinder: "devtinder",
  "cognitive-os": "cognitive-os",
  "digit-motor-fnol": "fnol",
};

/** "github.com/Aryanjstar/<repo>" for the preview card, or the live host when there is no repo. */
function repoPath(p: Project) {
  const href = p.links.find((l) => l.label === "GitHub")?.href ?? p.links[0]?.href ?? "";
  return href.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

/**
 * Compact list (I11). Fine pointers get a preview card that follows the cursor (screenshot when one exists,
 * otherwise the stack). Touch and keyboard see everything inline; nothing depends on hover.
 */
export function ProjectList({ projects, matchSlugs }: { projects: Project[]; matchSlugs: string[] }) {
  const previews: Preview[] = projects.map((p) => ({ slug: p.slug, name: p.name, line: p.line, shot: p.shot, repo: repoPath(p), stack: p.stack.slice(0, 5) }));

  return (
    <ProjectPreview items={previews}>
      <ShowMore count={projects.filter((p, i) => i >= PHONE_ROWS && !matchSlugs.includes(p.slug)).length}>
      <ul className="-mx-3 divide-y divide-hairline border-y border-hairline">
        {projects.map((p, i) => {
          const primary = p.links[0];
          return (
            <li
              key={p.slug}
              data-slug={p.slug}
              data-place={PLACE[p.slug]}
              {...(i >= PHONE_ROWS ? { "data-more-extra": "" } : {})}
              className={cn("proj-row lens-item reveal group relative px-3 py-5 md:py-6", matchSlugs.includes(p.slug) && "lens-match")}
            >
              <div className="flex flex-col gap-2 md:flex-row md:items-baseline md:gap-8">
                <h3 className="text-[19px] font-semibold tracking-[-0.015em] md:w-[260px] md:flex-none md:text-[21px]">
                  <a href={primary.href} target="_blank" rel="noopener noreferrer" className="proj-link after:absolute after:inset-0 after:content-['']">
                    {p.name}
                    <span className="proj-arrow ml-1.5 inline-block text-link" aria-hidden>
                      ↗
                    </span>
                    <span className="sr-only"> ({primary.label === "Live" ? "live site" : primary.label})</span>
                  </a>

                </h3>
                <div className="flex-1">
                  <p className="text-[16px] leading-relaxed text-ink-2">{p.line}</p>
                  {p.badge && <p className="mt-1.5 text-[13px] font-medium text-muted">{p.badge}</p>}
                  <p className="relative z-10 mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[14px]">
                    {p.links.map((l) => (
                      <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="link-quiet">
                        {l.label}
                        <span className="sr-only"> for {p.name}</span> <span className="chev" aria-hidden>›</span>
                      </a>
                    ))}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      </ShowMore>
    </ProjectPreview>
  );
}
