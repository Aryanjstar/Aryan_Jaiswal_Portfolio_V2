import Link from "next/link";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/site/json-ld";
import { SITE_URL } from "@/content/profile";
import { FILMS_IN_SEARCH, filmPages } from "@/content/studio";
import { PERSON_ID, pageMeta, WEBSITE_ID } from "@/lib/seo";

type Props = { params: Promise<{ film: string }> };

/** The day the films went up on this site. */
const UPLOADED = "2026-12-27T00:00:00+05:30";

export const dynamicParams = false;
export const generateStaticParams = () => filmPages.map((f) => ({ film: f.id }));

const find = async (params: Props["params"]) => {
  const { film } = await params;
  return filmPages.find((f) => f.id === film) ?? notFound();
};

export async function generateMetadata({ params }: Props) {
  const f = await find(params);
  const size = f.wide ? { width: 1600, height: 704 } : { width: 720, height: 1280 };
  const meta = pageMeta({ path: `/studio/${f.id}`, title: f.title, description: f.description, image: { url: f.poster, alt: f.title, ...size } });
  return FILMS_IN_SEARCH ? meta : { ...meta, robots: { index: false, follow: true } };
}

export default async function FilmPage({ params }: Props) {
  const f = await find(params);
  const url = `${SITE_URL}/studio/${f.id}`;
  const others = filmPages.filter((o) => o.id !== f.id);
  const player = (
    <div className={`watch ${f.wide ? "watch-wide" : "watch-tall"}`}>
      <video src={`/studio/${f.id}.mp4`} poster={f.poster} controls playsInline preload="metadata" aria-label={f.title} />
    </div>
  );
  const text = (
    <div className="max-w-[62ch]">
      <p>
        <Link href="/studio#films" className="link text-[15px]">
          All films
        </Link>
      </p>
      <h1 className="display mt-4 text-balance text-[clamp(2rem,4.5vw,3.25rem)]">{f.title}</h1>
      <p className="mt-3 text-[15px] text-muted">
        {f.length}, {f.language}. Made by Aryan Jaiswal.
      </p>
      {f.notes.map((n) => (
        <p key={n} className="mt-5 text-[17px] leading-relaxed text-ink-2 md:text-[19px]">
          {n}
        </p>
      ))}
      <h2 className="mt-9 text-[21px] font-semibold tracking-[-0.015em]">What is real and what is drawn</h2>
      <p className="mt-2 text-[17px] leading-relaxed text-ink-2">{f.drawn}</p>
      <h2 className="mt-9 text-[21px] font-semibold tracking-[-0.015em]">Sources</h2>
      <ul className="mt-2 text-[17px] leading-relaxed">
        {f.sources.map((s) => (
          <li key={s.href} className="py-1">
            <a href={s.href} className="link">
              {s.name}
            </a>
          </li>
        ))}
      </ul>
      <h2 className="mt-9 text-[21px] font-semibold tracking-[-0.015em]">More films</h2>
      <ul className="mt-2 text-[17px] leading-relaxed">
        {others.map((o) => (
          <li key={o.id} className="py-1">
            <Link href={`/studio/${o.id}`} className="link">
              {o.title}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-10">
        <Link href="/studio" className="btn btn-primary">
          Have a film like this made
        </Link>
      </p>
    </div>
  );

  return (
    <article className="mx-auto max-w-[1200px] px-5 pb-[clamp(72px,10vw,136px)] pt-6 md:px-8 md:pt-10">
      {f.wide ? (
        <>
          {player}
          <div className="mx-auto mt-10 max-w-[720px]">{text}</div>
        </>
      ) : (
        <div className="grid items-start gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-12 lg:gap-20">
          {player}
          {text}
        </div>
      )}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "VideoObject",
          "@id": `${url}#video`,
          name: f.title,
          description: f.description,
          thumbnailUrl: [SITE_URL + f.poster],
          uploadDate: UPLOADED,
          duration: f.duration,
          contentUrl: `${url}.mp4`,
          url,
          mainEntityOfPage: url,
          inLanguage: f.language === "Hindi" ? "hi" : "en",
          creator: { "@id": PERSON_ID },
          isPartOf: { "@id": WEBSITE_ID },
        }}
      />
    </article>
  );
}
