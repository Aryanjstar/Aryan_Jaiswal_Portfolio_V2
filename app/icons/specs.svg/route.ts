import { specSprite } from "@/lib/spec-sprite";

// Built once at build time; the homepage references it with a content-hash query (lib/spec-sprite.ts).
export const dynamic = "force-static";

export function GET() {
  return new Response(specSprite(), {
    headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
