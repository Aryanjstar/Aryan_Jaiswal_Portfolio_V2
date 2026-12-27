import Link from "next/link";

import { CopyEmail } from "@/components/site/copy-email";
import { Img } from "@/components/site/img";
import { JsonLd } from "@/components/site/json-ld";
import { Day } from "@/components/studio/day";
import { FilmLink, PlayIcon } from "@/components/studio/film";
import { TileVisual } from "@/components/work/tile-visual";
import { dayCopy, shotFile, shots } from "@/content/day";
import { profile, SITE_URL } from "@/content/profile";
import { camera, documentaries, faqs, type Film, films, type Service, simple, steps, studioCopy as copy, trailer, websites } from "@/content/studio";
import { PERSON_ID, pageMeta, WEBSITE_ID } from "@/lib/seo";

export const metadata = pageMeta({ path: "/studio", title: copy.title, description: copy.description, absolute: true });

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebPage", "@id": `${SITE_URL}/studio#page`, url: `${SITE_URL}/studio`, name: copy.title, inLanguage: "en", primaryImageOfPage: { "@id": `${SITE_URL}/studio#${shots[0].id}` }, isPartOf: { "@id": WEBSITE_ID }, about: { "@id": PERSON_ID } },
    ...shots
      .filter((s) => !s.clip)
      .map((s) => ({
        "@type": "ImageObject",
        "@id": `${SITE_URL}/studio#${s.id}`,
        contentUrl: SITE_URL + shotFile(s),
        width: s.w,
        height: s.h,
        caption: s.alt,
        contentLocation: { "@type": "Place", name: s.place },
        creator: { "@id": PERSON_ID, "@type": "Person", name: profile.name },
        creditText: profile.name,
        copyrightNotice: `© ${profile.name}`,
        acquireLicensePage: `${SITE_URL}/studio#camera`,
      })),
    ...[films, camera, websites].map((s) => ({
      "@type": "Service",
      "@id": `${SITE_URL}/studio#${s.id}`,
      name: s.name,
      serviceType: s.name,
      description: s.problem,
      url: `${SITE_URL}/studio#${s.id}`,
      provider: { "@id": PERSON_ID },
      areaServed: "Worldwide",
      ...(s.price && {
        offers: [
          { "@type": "Offer", priceSpecification: { "@type": "PriceSpecification", minPrice: s.price.inr, priceCurrency: "INR" } },
          { "@type": "Offer", priceSpecification: { "@type": "PriceSpecification", minPrice: s.price.usd, priceCurrency: "USD" } },
        ],
      }),
    })),
  ],
};

const mail = `mailto:${profile.email}?subject=${encodeURIComponent(copy.mailSubject)}`;
const band = "py-[clamp(72px,10vw,136px)]";
const wide = "mx-auto max-w-[1200px] px-5 md:px-8";
const h2 = "display text-[clamp(2rem,4.5vw,3.25rem)]";

function Offer({ service, wide }: { service: Service; wide?: boolean }) {
  const { price } = service;
  return (
    <div className={wide ? "offer offer-wide" : "offer"}>
      <div className="offer-name">
        <h2 id={`${service.id}-title`} className={h2}>
          {service.name}
        </h2>
        <p className="mt-4 max-w-[34ch] text-[19px] leading-snug text-ink-2 md:text-[21px]">{service.problem}</p>
      </div>
      <ul className="offer-gets divide-y divide-hairline border-y border-hairline text-[17px]">
        {service.gets.map((g) => (
          <li key={g} className="py-3.5">
            {g}
          </li>
        ))}
      </ul>
      <p className="offer-price text-[17px] text-ink-2">
        {price ? (
          <>
            <span className="block text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-tight tracking-[-0.022em] text-ink">
              From ₹{price.inr.toLocaleString("en-IN")} or ${price.usd}
            </span>
            {price.unit}
          </>
        ) : (
          service.priceNote
        )}
      </p>
    </div>
  );
}

function Films({ items }: { items: Film[] }) {
  return (
    <ul className="grid grid-cols-2 gap-4 md:gap-6">
      {items.map((f) => (
        <li key={f.id}>
          <FilmLink src={`/studio/${f.id}.mp4`} title={f.title} length={f.length} page={"notes" in f ? `/studio/${f.id}` : undefined} className="film group">
            <span className="film-frame">
              <Img src={`/studio/${f.id}.webp`} alt="" width={720} height={1280} className="zoom-target block h-full w-full object-cover" />
              <span className="film-play">
                <PlayIcon />
              </span>
            </span>
            <span className="mt-3 block text-[15px] font-semibold leading-snug text-ink md:text-[17px]">{f.title}</span>
            <span className="mt-1 block text-[14px] text-muted">
              {f.length}, {f.language}
            </span>
          </FilmLink>
        </li>
      ))}
    </ul>
  );
}

export default function Studio() {
  return (
    <>
      <section className="pt-14 md:pt-20">
        <div className="mx-auto max-w-[980px] px-5 text-center md:px-8">
          <h1 className="display enter text-balance text-[clamp(2.6rem,7vw,5.25rem)]">{copy.heading}</h1>
          <p className="enter mx-auto mt-5 max-w-[600px] text-balance text-[18px] leading-snug text-ink-2 md:text-[21px]" style={{ "--i": 1 } as React.CSSProperties}>
            {copy.intro}
          </p>
          <div className="enter mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-4" style={{ "--i": 2 } as React.CSSProperties}>
            <a href={mail} className="btn btn-primary">
              Write to me
            </a>
            <a href="#films" className="link-quiet text-[17px] font-medium">
              See the work <span className="chev" aria-hidden>›</span>
            </a>
          </div>
        </div>
        {/* Under 5 seconds, silent, plays once and holds its last frame. With reduced motion only that last frame is shown. */}
        <figure className="mx-auto mt-10 max-w-[1264px] sm:px-5 md:mt-14 md:px-8">
          <div className="stage">
            <video className="stage-clip" autoPlay muted playsInline preload="auto" poster="/studio/cable-first.webp" width={1600} height={704} aria-hidden tabIndex={-1}>
              <source src="/studio/cable.mp4" type="video/mp4" />
            </video>
            <Img className="stage-still" src="/studio/cable-open.webp" alt="An undersea cable opened up: steel wire, copper, and lit glass threads at the centre." width={1600} height={704} />
            <FilmLink src={`/studio/${trailer.id}.mp4`} title={trailer.title} length={trailer.length} page={`/studio/${trailer.id}`} wide className="stage-play">
              <PlayIcon /> Watch the trailer
            </FilmLink>
          </div>
          <figcaption className="mt-4 px-5 text-center text-[14px] text-muted">{copy.stageCaption}</figcaption>
        </figure>
      </section>

      <section id="films" aria-labelledby="films-title" className={band}>
        <div className={`${wide} grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20`}>
          <Offer service={films} />
          <div>
            <Films items={documentaries} />
            <p className="mt-6 text-[14px] text-muted">All of these are my own projects. The voices are AI, and some shots are stock footage.</p>
          </div>
        </div>
        <div className={`${wide} mt-20 grid items-center gap-8 md:grid-cols-2 md:gap-12 lg:mt-28 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20`}>
          <div>
            <h3 className="text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-tight tracking-[-0.022em]">Or keep it simple</h3>
            <p className="mt-3 max-w-[36ch] text-[17px] leading-relaxed text-ink-2 md:text-[19px]">One object, one question, plain colours. Good for a product or a single feature.</p>
          </div>
          <div className="lg:max-w-[440px]">
            <Films items={simple} />
          </div>
        </div>
      </section>

      <section id="camera" aria-labelledby="camera-title" className={`border-t border-hairline ${band}`}>
        <div className={wide}>
          <Offer service={camera} wide />
          <h3 className="mt-20 text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-tight tracking-[-0.022em] lg:mt-28">{dayCopy.title}</h3>
          <p className="mb-7 mt-3 max-w-[58ch] text-[17px] leading-relaxed text-ink-2 md:mb-9 md:text-[19px]">{dayCopy.intro}</p>
        </div>
        <div className="day-wrap">
          <Day shots={shots} />
        </div>
      </section>

      <section id="websites" aria-labelledby="websites-title" className={`on-alt bg-bg-alt ${band}`}>
        <div className={`${wide} grid items-center gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-20`}>
          <div className="lg:order-2">
            <Offer service={websites} />
          </div>
          <div>
            <div className="studio-app">
              <TileVisual slug="the-wedding-home" sizes="(min-width: 1024px) 560px, 92vw" />
            </div>
            <p className="mt-5 text-[17px] leading-relaxed text-ink-2">
              The Wedding Home, my own app for planning a wedding: guest lists, RSVPs without a login and a shared photo gallery.{" "}
              <Link className="link" href="/work/the-wedding-home">
                How I built it
              </Link>
            </p>
            <p className="mt-3 text-[17px] leading-relaxed text-ink-2">
              The other sample is the site you are on.{" "}
              <Link className="link" href="/colophon">
                How it is made
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="steps-title" className={band}>
        <div className={wide}>
          <h2 id="steps-title" className={h2}>
            How a project runs
          </h2>
          <ol className="studio-steps mt-10 md:mt-14">
            {steps.map((s) => (
              <li key={s.name}>
                <h3 className="text-[21px] font-semibold tracking-[-0.015em]">{s.name}</h3>
                <p className="mt-1.5 text-[17px] leading-relaxed text-ink-2">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="faq-title" className="pb-[clamp(72px,10vw,136px)]">
        <div className={wide}>
          <h2 id="faq-title" className={h2}>
            Before you ask
          </h2>
          <dl className="mt-8 divide-y divide-hairline border-y border-hairline md:mt-12">
            {faqs.map((f) => (
              <div key={f.q} className="grid gap-1.5 py-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10 md:py-6">
                <dt className="text-[17px] font-semibold">{f.q}</dt>
                <dd className="max-w-[62ch] text-[17px] leading-relaxed text-ink-2">{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="ask-title" className={`on-alt bg-bg-alt text-center ${band}`}>
        <div className="mx-auto max-w-[980px] px-5 md:px-8">
          <h2 id="ask-title" className="display text-balance text-[clamp(2.25rem,5.5vw,4rem)]">
            {copy.ask.title}
          </h2>
          <p className="mx-auto mt-4 max-w-[560px] text-balance text-[17px] text-ink-2 md:text-[19px]">{copy.ask.body}</p>
          <p className="mt-8 select-all break-words text-[clamp(1.35rem,4.4vw,2.5rem)] font-semibold tracking-[-0.02em]">{profile.email}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <CopyEmail />
            <a href={mail} className="btn btn-primary">
              Write to me
            </a>
          </div>
          <p className="mx-auto mt-8 max-w-[520px] text-balance text-[15px] text-muted">{copy.other}</p>
        </div>
      </section>
      <JsonLd data={jsonLd} />
    </>
  );
}
