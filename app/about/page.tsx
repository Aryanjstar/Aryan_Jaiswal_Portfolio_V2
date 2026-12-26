import Image from "next/image";
import Link from "next/link";

import { JsonLd } from "@/components/site/json-ld";
import { about } from "@/content/about";
import { songs } from "@/content/music";
import { profile, SITE_URL } from "@/content/profile";
import { recognition, recognitionSmall } from "@/content/recognition";
import { PERSON_ID, pageMeta, WEBSITE_ID } from "@/lib/seo";

export const metadata = pageMeta({ path: "/about", title: about.title, description: about.description, type: "profile", absolute: true });

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${SITE_URL}/about#page`,
  url: `${SITE_URL}/about`,
  name: about.title,
  inLanguage: "en",
  isPartOf: { "@id": WEBSITE_ID },
  mainEntity: { "@id": PERSON_ID },
};

const paper = recognition.find((r) => r.kicker.startsWith("Paper"))!;
const msa = recognition.find((r) => r.kicker === "Microsoft")!;
const talk = recognitionSmall.find((r) => r.text.startsWith("Talk: "))!;

const profiles = [
  ["LinkedIn", profile.links.linkedin],
  ["GitHub", profile.links.github],
  ["X", profile.links.x],
  ["Instagram (music)", profile.links.music],
  ["YouTube", profile.links.youtube],
  ["LeetCode", profile.links.leetcode],
  ["GeeksforGeeks", profile.links.gfg],
] as const;

const Out = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a className="link" href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </a>
);

/** Who this is, in plain words. The page to link to from other profiles. */
export default function About() {
  const rows = [
    { k: "Work", v: <>{profile.current.title} at {profile.current.company}. The details are in my <Link className="link" href="/resume">resume</Link> and the <Link className="link" href="/projects">projects list</Link>.</> },
    { k: "Studied", v: <>{profile.education.degree}, {profile.education.school}, {profile.education.years}.</> },
    { k: "Research", v: <><Out href={profile.links.paper}>{paper.title}</Out>, COMSNETS 2026.</> },
    { k: "Community", v: <>{msa.title}. {msa.detail} <Out href={msa.links[0].href}>Read the Microsoft feature</Out>.</> },
    { k: "Talk", v: <Out href={talk.href!}>{talk.text.replace("Talk: ", "")}</Out> },
    { k: "Singing", v: <>{songs.length} Hindi and English covers as <Link className="link" href="/notesbyaryan">notesbyaryan</Link>.</> },
    { k: "Email", v: <a className="link" href={`mailto:${profile.email}`}>{profile.email}</a> },
  ];
  return (
    <section className="mx-auto max-w-[760px] px-5 pb-24 pt-14 md:pt-20">
      <div className="flex flex-col gap-7 sm:flex-row-reverse sm:items-center sm:justify-between">
        <Image src="/aryan-x.jpg" alt={about.photoAlt} width={384} height={384} priority sizes="176px" className="h-36 w-36 flex-none rounded-full object-cover sm:h-44 sm:w-44" />
        <div>
          <p className="enter text-[15px] font-semibold text-muted">About</p>
          <h1 className="display enter mt-2 text-[clamp(2.5rem,6vw,4.5rem)]" style={{ "--i": 1 } as React.CSSProperties}>
            {profile.name}
          </h1>
        </div>
      </div>
      <p className="enter mt-6 text-[19px] leading-snug text-ink-2 md:text-[23px]" style={{ "--i": 2 } as React.CSSProperties}>
        {about.identity}
      </p>
      <dl className="mt-10 divide-y divide-hairline border-y border-hairline">
        {rows.map((r) => (
          <div key={r.k} className="grid gap-1 py-5 sm:grid-cols-[130px_1fr] sm:gap-6">
            <dt className="font-semibold">{r.k}</dt>
            <dd className="text-[17px] leading-relaxed text-ink-2">{r.v}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-12 text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-[-0.02em]">Find me elsewhere</h2>
      <p className="mt-3 text-[17px] leading-relaxed text-ink-2">{about.handles}</p>
      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-[17px]">
        {profiles.map(([label, href]) => (
          <li key={label}>
            <a className="link" href={href} target="_blank" rel="me noopener noreferrer">{label}</a>
          </li>
        ))}
      </ul>
      <JsonLd data={jsonLd} />
    </section>
  );
}
