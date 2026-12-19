// Stand-in for @vercel/analytics/next and @vercel/speed-insights/next when NEXT_PUBLIC_ANALYTICS is not
// "vercel" (aliased in next.config.ts), so their client code is not shipped to every visitor for nothing.
export function Analytics() {
  return null;
}
export function SpeedInsights() {
  return null;
}
