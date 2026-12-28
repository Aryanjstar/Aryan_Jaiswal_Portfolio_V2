import Link from "next/link";

import { JsonLd } from "@/components/site/json-ld";
import { Day } from "@/components/studio/day";
import { album, albumCopy as copy, allShots, shotFile } from "@/content/day";
import { SITE_URL } from "@/content/profile";
import { PERSON_ID, pageMeta, photosJsonLd, WEBSITE_ID } from "@/lib/seo";

const cover = allShots.find((s) => s.id === "jetty-lake-dawn-karnataka")!;
const url = `${SITE_URL}/studio/photos`;

export const metadata = pageMeta({ path: "/studio/photos", title: copy.title, description: copy.description, absolute: true, image: { url: shotFile(cover), width: cover.w, height: cover.h, alt: cover.alt } });

const photos = photosJsonLd("/studio/photos", allShots);
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["CollectionPage", "ImageGallery"],
      "@id": `${url}#page`,
      url,
      name: copy.title,
      description: copy.description,
      inLanguage: "en",
      author: { "@id": PERSON_ID },
      isPartOf: { "@id": WEBSITE_ID },
      primaryImageOfPage: { "@id": `${url}#${cover.id}` },
      image: photos.map((p) => ({ "@id": p["@id"] })),
    },
    ...photos,
  ],
};

export default function Photos() {
  return (
    <>
      <header className="mx-auto max-w-[1400px] px-5 pb-8 pt-10 md:px-8 md:pb-10 md:pt-16">
        <p>
          <Link href="/studio#camera" className="link text-[15px]">
            Studio
          </Link>
        </p>
        <h1 className="display mt-4 text-balance text-[clamp(2.6rem,7vw,5.25rem)]">{copy.heading}</h1>
        <p className="mt-5 max-w-[46ch] text-[18px] leading-snug text-ink-2 md:text-[21px]">{copy.intro}</p>
      </header>
      <div className="day-wrap album">
        <Day groups={album} />
      </div>
      <p className="mx-auto max-w-[1400px] px-5 pt-16 md:px-8 md:pt-24">
        <Link href="/studio#camera" className="btn btn-primary">
          Have something shot
        </Link>
      </p>
      <p id="licence" className="mx-auto max-w-[1400px] scroll-mt-24 px-5 pb-[clamp(72px,10vw,136px)] pt-8 text-[15px] leading-relaxed text-ink-2 md:px-8">
        {copy.licence}{" "}
        <Link href="/#contact" className="link">
          Contact
        </Link>
      </p>
      <JsonLd data={jsonLd} />
    </>
  );
}
