// Regenerates content/globe-dots.json (land dots for the contact globe) from Natural Earth via world-atlas.
// One-off tool, deps not in package.json: `npm i --no-save world-atlas@2 topojson-client@3 d3-geo@3 && node scripts/make-globe-dots.mjs content/globe-dots.json`
// Output: { names: country names, dots: flat [lat, lng, countryIndex, ...] } (countryIndex -1 if none).
import fs from "node:fs";
import { feature } from "topojson-client";
import { geoCentroid, geoContains, geoDistance } from "d3-geo";

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../node_modules/world-atlas/${f}`, import.meta.url), "utf8"));
const land = feature(read("land-110m.json"), read("land-110m.json").objects.land);
const countriesTopo = read("countries-110m.json");
const countries = feature(countriesTopo, countriesTopo.objects.countries).features;

// Natural Earth's short forms, written out where the abbreviation would read oddly on a label.
const RENAME = {
  "United States of America": "United States",
  "Dem. Rep. Congo": "DR Congo",
  "Central African Rep.": "Central African Republic",
  "Dominican Rep.": "Dominican Republic",
  "Bosnia and Herz.": "Bosnia and Herzegovina",
  "S. Sudan": "South Sudan",
  "Eq. Guinea": "Equatorial Guinea",
  "Solomon Is.": "Solomon Islands",
  "Falkland Is.": "Falkland Islands",
  "Fr. S. Antarctic Lands": "French Southern Lands",
  "W. Sahara": "Western Sahara",
  "N. Cyprus": "Northern Cyprus",
  "Côte d'Ivoire": "Côte d’Ivoire",
};
const names = countries.map((c) => RENAME[c.properties.name] ?? c.properties.name);
const centroids = countries.map((c) => geoCentroid(c));

// Evenly spaced points on the sphere (Fibonacci lattice), kept where they fall on land.
const N = 18000, out = [];
const g = Math.PI * (3 - Math.sqrt(5));
let unmatched = 0;
for (let i = 0; i < N; i++) {
  const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = g * i;
  const lat = Math.asin(y) * 180 / Math.PI, lng = ((Math.atan2(Math.sin(th) * r, Math.cos(th) * r) * 180) / Math.PI);
  if (lat < -60) continue; // no Antarctica
  if (!geoContains(land, [lng, lat])) continue;
  let ci = countries.findIndex((c) => geoContains(c, [lng, lat]));
  if (ci < 0) {
    // Coastline dots just outside a country's simplified outline: take the nearest country centre within ~6°.
    let best = Infinity;
    centroids.forEach((c, k) => {
      const d = geoDistance(c, [lng, lat]);
      if (d < best) (best = d), (ci = k);
    });
    if (best > 0.1) ci = -1;
    unmatched++;
  }
  out.push(Math.round(lat * 10) / 10, Math.round(lng * 10) / 10, ci);
}
fs.writeFileSync(process.argv[2], JSON.stringify({ names, dots: out }));
console.log(out.length / 3, "dots,", names.length, "countries,", unmatched, "matched by nearest centre");
