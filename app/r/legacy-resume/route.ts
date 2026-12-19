import { type NextRequest, NextResponse } from "next/server";

import { parseRole } from "@/content/roles";

// Old `/?mode=resume[&role=x]` links (the former "Resume view") land on /resume, as before.
// next.config.ts rewrites only those rare requests here, so the homepage itself stays static.
export function GET(req: NextRequest) {
  const role = parseRole(req.nextUrl.searchParams.get("role"));
  return NextResponse.redirect(new URL(role === "all" ? "/resume" : `/resume?role=${role}`, req.url), 307);
}
