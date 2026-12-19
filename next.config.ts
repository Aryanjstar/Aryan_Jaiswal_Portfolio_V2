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

const nextConfig: NextConfig = {
  poweredByHeader: false,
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
      { source: "/Aryan_Resume.pdf", destination: "/resume/Aryan-Jaiswal-Resume.pdf", permanent: true },
    ];
  },
};

export default withAnalyzer(nextConfig);
