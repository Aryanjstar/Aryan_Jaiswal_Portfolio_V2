import type { Metadata } from "next";

import { HomeView } from "@/components/home/home-view";

// Tailored views (?role=) are the same page; keep one canonical URL.
export const metadata: Metadata = { alternates: { canonical: "/" } }; // shares the root layout's Open Graph block

// Static: served from the CDN edge with no server work. Role links are prebuilt under /r/[role].
export default function Home() {
  return <HomeView role="all" />;
}
