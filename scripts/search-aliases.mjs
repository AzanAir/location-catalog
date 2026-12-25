// Historical 1.2.0 generator. For 1.3.0 use research/build-names.py instead.
// Feed the original v1.1.0 locations.json on stdin. Never use these names for display.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fold } from "../fold.mjs";
import locations from "../locations.json" with { type: "json" };
import translations from "../translations.json" with { type: "json" };

const input = readFileSync(0);
if (createHash("sha256").update(input).digest("hex") !==
    "f12326a01e8e1d0958f637de2984fa8cfab76ea173b215bd1e28f400147da73d")
  throw new Error("Expected the original v1.1.0 locations.json");
const old = new Map(JSON.parse(input).map(row => [row.id, row.city]));
const aliases = {};
for (const { id, city } of locations) {
  // Drop legacy parentheticals such as incorrect country or province hints.
  const name = old.get(id).split(" · ")[0].split("(")[0].trim();
  // The old Bishkek qualifier identifies the Chüy village in historical searches.
  if (id === "WPX6X") {
    aliases[id] = name + " Bishkek Biskek";
    continue;
  }
  const current = [city.split(" · ")[0], ...Object.values(translations[id] ?? {})];
  if (!current.some(value => fold(value) === fold(name)))
    aliases[id] = name;
}
writeFileSync(new URL("../search-aliases.json", import.meta.url), JSON.stringify(aliases, null, 2) + "\n");
