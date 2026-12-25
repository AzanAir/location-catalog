import translations from "./translations.json" with { type: "json" };
import latin from "./latin.json" with { type: "json" };

const languages = new Set("tr en ar id ur bn fr de ms fa ru es".split(" "));
const regions = new Map();

/** Primary place names only. Regional qualifiers are formatted separately. */
export function locationNames({id, city}) {
  const local = city.split(" · ")[0];
  return { local, latin: latin[id] ?? local, translations: { ...translations[id] } };
}

const scripts = {
  Arab: /\p{Script=Arabic}/u,
  Beng: /\p{Script=Bengali}/u,
  Cyrl: /\p{Script=Cyrillic}/u,
  Latn: /\p{Script=Latin}/u,
};

/** Prefer a translation, then readable local script, then the Latin form. */
export function displayCity(row, locale) {
  const tag = new Intl.Locale(locale);
  const language = tag.language;
  if (!languages.has(language)) return row.city;
  const { local, latin, translations } = locationNames(row);
  const script = scripts[tag.maximize().script];
  const name = translations[language] ?? (script?.test(local) ? local : latin);
  return formatCity(row, language, name);
}

/** Keep the catalog spelling when there is no language-specific name. */
export function localizedCity({ id, city, countryCode }, locale) {
  const language = new Intl.Locale(locale).language;
  if (!languages.has(language)) return city;
  return formatCity({city,countryCode}, language, translations[id]?.[language]);
}

function formatCity({city,countryCode}, language, name) {
  if (!regions.has(language)) {
    regions.set(language, new Intl.DisplayNames(language, { type: "region", fallback: "none" }));
  }
  const parts = city.split(" · ");
  const country = regions.get(language).of(countryCode) ?? parts.at(-1);
  if (parts.length === 1) return country;
  parts[0] = name ?? parts[0];
  parts[parts.length - 1] = country;
  if (parts.length === 2 && parts[0] === country) return country;
  return parts.join(" · ");
}
