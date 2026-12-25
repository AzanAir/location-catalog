import locations from "./locations.json" with { type: "json" };
import translations from "./translations.json" with { type: "json" };
import latin from "./latin.json" with { type: "json" };
import aliases from "./search-aliases.json" with { type: "json" };
import { localizedCity } from "./localize.mjs";
import { fold } from "./fold.mjs";

/** Build once per UI language. A label may identify several separate points. */
export function createLocationSearch(locale = "en") {
  const index = locations.map(row => {
    const names = [row.city, localizedCity(row, locale), ...Object.values(translations[row.id] ?? {})];
    if (latin[row.id]) names.push(latin[row.id]);
    if (aliases[row.id]) names.push(aliases[row.id]);
    return [row, fold(names.join(" "))];
  });
  return query => {
    const id = query.trim().toUpperCase();
    const words = fold(query).split(" ");
    if (!words[0]) return [];
    return index.filter(([row, text]) => row.id === id || words.every(word => text.includes(word)))
      .map(([row]) => row);
  };
}
