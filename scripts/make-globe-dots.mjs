// Regenerates content/globe-dots.json (land dots for the contact globe) from Natural Earth via world-atlas.
// One-off tool, deps not in package.json: `npm i --no-save world-atlas@2 topojson-client@3 d3-geo@3 && node scripts/make-globe-dots.mjs content/globe-dots.json`
import fs from "node:fs";
import { feature } from "topojson-client";
import { geoContains } from "d3-geo";
const topo = JSON.parse(fs.readFileSync(new URL("../node_modules/world-atlas/land-110m.json", import.meta.url), "utf8"));
const land = feature(topo, topo.objects.land);
// Evenly spaced points on the sphere (Fibonacci lattice), kept where they fall on land.
const N = 18000, out = [];
const g = Math.PI * (3 - Math.sqrt(5));
for (let i = 0; i < N; i++) {
  const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = g * i;
  const lat = Math.asin(y) * 180 / Math.PI, lng = ((Math.atan2(Math.sin(th) * r, Math.cos(th) * r) * 180) / Math.PI);
  if (lat < -60) continue; // no Antarctica
  if (geoContains(land, [lng, lat])) out.push(Math.round(lat * 10) / 10, Math.round(lng * 10) / 10);
}
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(out.length / 2, "dots");
