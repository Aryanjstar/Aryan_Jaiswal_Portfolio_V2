import type { NextConfig } from "next";
import bundleAnalyzer from "@next/bundle-analyzer";
import { execSync } from "node:child_process";

const sha = (() => {
  try {
    return execSync("git rev-parse --short HEAD").toString().trim();
  } catch {
    return "";
  }
})();

// `?role=` tailoring without per-request rendering: each role's page is prebuilt under /r/[role] and the
// CDN rewrites to it, keeping the visitor's URL. Unknown roles fall through to the static default page.
const ROLE = "(?<role>sde|ai|backend|frontend|fullstack|devops|fde)";

const withAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === "true" });

// Vercel Analytics is opt-in (D-20). When it is off, swap the packages for a no-op so their client code
// stays out of the bundle (about 2 KB gz on every page).
const analyticsOff = process.env.NEXT_PUBLIC_ANALYTICS !== "vercel";
const noAnalytics = "./components/site/analytics-off.tsx";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: analyticsOff
    ? { resolveAlias: { "@vercel/analytics/next": noAnalytics, "@vercel/speed-insights/next": noAnalytics } }
    : {},
  env: { BUILD_DATE: new Date().toISOString().slice(0, 10), BUILD_SHA: sha },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", has: [{ type: "query", key: "role", value: ROLE }], destination: "/r/:role" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    return [
      // Netlify's Next runtime caches pages keyed only on its own query params (_rsc, __nextDataReq), so every
      // `?role=` view of "/" would share one cache entry. It merges this header into its own (headers.js in
      // @netlify/plugin-nextjs), so the CDN keeps one entry per role. Other hosts ignore it.
      { source: "/", headers: [{ key: "Netlify-Vary", value: "query=role|mode" }] },
    ];
  },
  async redirects() {
    return [
      // The old plain "Resume view" (?mode=resume) now lives only at /resume; keep old links working.
      // A redirect passes the visitor's query through, so `&role=x` reaches /resume too (it ignores `mode`).
      { source: "/", has: [{ type: "query", key: "mode", value: "resume" }], destination: "/resume", permanent: false },
      { source: "/r/:path*", destination: "/", permanent: false },
      { source: "/experience", destination: "/#work", permanent: true },
      { source: "/music", destination: "/notesbyaryan", permanent: true },
      { source: "/contact", destination: "/#contact", permanent: true },
      { source: "/resume.pdf", destination: "/resume/Aryan-Jaiswal-Resume.pdf", permanent: true },
      { source: "/Aryan_CV.pdf", destination: "/resume/Aryan-Jaiswal-Resume.pdf", permanent: true },
      { source: "/Aryan_Resume.pdf", destination: "/resume/Aryan-Jaiswal-Resume.pdf", permanent: true },
    ];
  },
};

export default withAnalyzer(nextConfig);
