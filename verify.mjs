import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const read = (file) => readFileSync(new URL(file, import.meta.url));
const manifest = JSON.parse(read("manifest.json"));
function load(file) {
  const data = read(file);
  assert.equal(createHash("sha256").update(data).digest("hex"), manifest.sha256[file], file);
  return JSON.parse(data);
}

const locations = load("locations.json");

const ids = new Set();
const points = new Set();
const zones = new Set();
for (const row of locations) {
  assert.deepEqual(Object.keys(row).sort(), ["city", "id", "latitude", "longitude", "timezone"]);
  const { id, city, latitude, longitude, timezone } = row;
  assert(typeof id === "string" && /^[A-HJ-NP-Z2-9]{5}$/.test(id) && /[A-Z]/.test(id) && !ids.has(id));
  assert(typeof city === "string" && city.trim());
  assert(Number.isFinite(latitude) && Math.abs(latitude) <= 90);
  assert(Number.isFinite(longitude) && Math.abs(longitude) <= 180);
  assert(typeof timezone === "string" && timezone.includes("/"));
  ids.add(id);
  points.add([latitude, longitude].join(","));
  zones.add(timezone);
}
for (const timeZone of zones) new Intl.DateTimeFormat("en", { timeZone });
const unique = new Set(locations.map(({city, latitude, longitude, timezone}) =>
  JSON.stringify([city, latitude, longitude, timezone])));
assert.equal(unique.size, ids.size, "Duplicate location");
const counts = {
  districts: ids.size,
  distinctPoints: points.size,
  timezones: zones.size,

};
assert.deepEqual(counts, manifest.counts);
assert.equal(manifest.idNamespace, "azanair");
assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
console.log("Verified version", manifest.version, counts);
