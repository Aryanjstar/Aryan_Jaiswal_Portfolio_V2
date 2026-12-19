import type { Metadata } from "next";

import { HomeView } from "@/components/home/home-view";
import { ROLE_KEYS, type RoleKey } from "@/content/schema";

// Prebuilt tailored homepages. Visitors never see this path: next.config.ts rewrites `/?role=x` here,
// so the URL stays `/?role=x` and the page is served static from the CDN instead of rendered per request.
export const dynamicParams = false;
export const generateStaticParams = () => ROLE_KEYS.filter((r) => r !== "all").map((role) => ({ role }));
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function RoleHome({ params }: { params: Promise<{ role: RoleKey }> }) {
  return <HomeView role={(await params).role} />;
}
