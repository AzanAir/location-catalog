import locations from "./locations.json" with { type: "json" };
import translations from "./translations.json" with { type: "json" };
import latin from "./latin.json" with { type: "json" };
import aliases from "./search-aliases.json" with { type: "json" };
import { localizedCity, displayCity } from "./localize.mjs";
import { fold } from "./fold.mjs";

/** Preserve the catalog order within each rank and the original row objects. */
export function createLocationSearch(locale = "en") {
  const index = locations.map(row => {
    const localized = localizedCity(row, locale);
    const names = [row.city, localized, ...Object.values(translations[row.id] ?? {})];
    if (latin[row.id]) names.push(latin[row.id]);
    const primary = [...new Set(names.map(name => fold(name.split(" · ")[0])))];
    const regions = [row.city, localized].flatMap(name => name.split(" · ").slice(1).map(fold));
    if (aliases[row.id]) names.push(aliases[row.id]);
    return { row, primary, regions, text: fold(names.join(" ")) };
  });
  return query => {
    const id = query.trim().toUpperCase();
    const term = fold(query);
    if (!term) return [];
    const words = term.split(" ");
    const ranks = [[], [], [], [], []];
    for (const { row, primary, regions, text } of index) {
      if (row.id === id) ranks[0].push(row);
      else if (primary.includes(term)) ranks[1].push(row);
      else if (primary.some(name => name.startsWith(term))) ranks[2].push(row);
      else if (regions.includes(term)) ranks[3].push(row);
      else if (words.every(word => text.includes(word))) ranks[4].push(row);
    }
    return ranks.flat();
  };
}

/** Resolve collisions against the whole catalog, even in filtered results. */
export function createCityLabeler(locale = "en") {
  const labels = new Map(), seen = new Set(), repeated = new Set();
  for (const row of locations) {
    const label = displayCity(row, locale);
    labels.set(row.id, label);
    if (seen.has(label)) repeated.add(label);
    seen.add(label);
  }
  return row => {
    const label = labels.get(row.id) ?? displayCity(row, locale);
    return repeated.has(label)
      ? label + " · " + row.latitude + ", " + row.longitude + " · " + row.id
      : label;
  };
}
