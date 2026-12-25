import translations from "./translations.json" with { type: "json" };

const languages = new Set("tr en ar id ur bn fr de ms fa ru es".split(" "));
const regions = new Map();

/** Keep the catalog spelling when there is no language-specific name. */
export function localizedCity({ id, city, countryCode }, locale) {
  const language = new Intl.Locale(locale).language;
  if (!languages.has(language)) return city;
  if (!regions.has(language)) {
    regions.set(language, new Intl.DisplayNames(language, { type: "region", fallback: "none" }));
  }
  const parts = city.split(" · ");
  const country = regions.get(language).of(countryCode) ?? parts.at(-1);
  if (parts.length === 1) return country;
  parts[0] = translations[id]?.[language] ?? parts[0];
  parts[parts.length - 1] = country;
  if (parts.length === 2 && parts[0] === country) return country;
  return parts.join(" · ");
}
