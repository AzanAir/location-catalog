# AzanAir Location Catalog

[npm package](https://www.npmjs.com/package/@azanair/location-catalog) · [GitHub releases](https://github.com/AzanAir/location-catalog/releases)

A searchable list of 8,490 locations with decimal coordinates and 306 IANA
time zone identifiers. Each point is distinct.
Different districts can share a name. Each location has one
representative point. For 28 cities, we used estimates from archived winter
times checked against the corresponding GeoNames localities (within 4 km).
These points are approximate and do not identify official calculation sites.

**[locations.json](locations.json)** · [Checksums](manifest.json)

## Install

```sh
npm install @azanair/location-catalog@1.2.0
```

## Try it

Open the [AzanAir calculator](https://azanair.github.io/prayer-times/calculator.html),
choose **Open a local catalog**, and select the downloaded JSON file.
Search by name or ID. The file stays in the browser.

## Data format

Each entry in the array has six fields. For example,

```json
{
  "id": "BJU89",
  "city": "İstanbul · Türkiye",
  "latitude": 41.007107,
  "longitude": 28.972182,
  "timezone": "Europe/Istanbul",
  "countryCode": "TR"
}
```

Use the five-character AzanAir ID as the key. IDs are randomly assigned
from uppercase A–Z and digits 2–9, excluding I and O. Each ID includes at least one letter. Keep them stable across updates. Do not infer location or
source from their values. Treat `city` as a display label. Latitude is
positive north and longitude is positive east. The zone identifies the local
clock rules for the requested date. No UTC offset or prayer calendar is stored.

## Localized display names

```js
import { locations, localizedCity } from "@azanair/location-catalog";

const place = locations.find(row => row.id === "CANEP");
localizedCity(place, "tr-TR"); // Kaynaşlı · Düzce · Türkiye
localizedCity(place, "de");    // Kaynaşlı · Düzce · Türkei
```

The six fields are unchanged. Display names now use mixed case and Unicode.
The first component is the local name or an established romanization. Regional
qualifiers retain their local spelling. Country labels use English by default.
Use the ID for matching across releases.

The helper accepts tr, en, ar, id, ur, bn, fr, de, ms, fa, ru and es, including
regional variants. It uses [language-specific names](translations.json) by ID
and falls back to the catalog spelling when no translation is available.
Country names come from the runtime's Intl.DisplayNames and can vary by ICU
version. Other valid language tags return the stored label unchanged.

### Searching names

```js
import { createLocationSearch, localizedCity } from "@azanair/location-catalog";

const search = createLocationSearch("tr");
const results = search("m.ereglisi");
console.log(results.map(row => localizedCity(row, "tr")));
```

Build the index once per UI language. Search accepts IDs, current names,
translations and old town names. It ignores case, Latin accents and punctuation.
Legacy spellings only help find records. Render the returned records with
`localizedCity` and retain their IDs when multiple points share a label.

## Countries and territories

The catalog contains 204 distinct two-letter codes. We use ISO 3166-1
alpha-2 codes and the user-assigned XK for Kosovo. The code identifies
a catalog group, not citizenship. Cyprus uses CY, Svalbard uses SJ and
Curaçao uses CW. Time zones can be shared across borders. Use the code
directly instead of parsing the city label or time zone.

## Offline coordinate lookup

```js
import locations from "./locations.json" with { type: "json" };
import { createCountryLookup } from "./country.mjs";

const countryAt = createCountryLookup(locations);
console.log(countryAt(41.007107, 28.972182)); // TR
```

Exact catalog matches take precedence. Otherwise a point returns null
unless you pass local boundaries as a second argument. Use a GeoJSON
FeatureCollection of Polygon or MultiPolygon features with an uppercase
`properties.countryCode`. Positions are longitude then latitude in the
file. Supply valid closed rings and split shapes crossing the antimeridian.
The lookup accepts latitude then longitude. It returns null on polygon
edges, conflicting matches, unassigned points or ambiguous catalog points.
For custom GeoJSON, map resolution and
coastline coverage matter. No nearest-city fallback or network call occurs.

## Use with Node.js

Save the following as `example.mjs` next to the downloaded file. Use Node.js 24.

```js
import locations from "./locations.json" with { type: "json" };

const location = locations.find(({ id }) => id === "BJU89");
const time = new Intl.DateTimeFormat("en-GB", {
  timeZone: location.timezone,
  dateStyle: "medium",
  timeStyle: "short"
});
console.log(location.city, time.format(new Date()));
```

For offline prayer calculations, pass the coordinates and timezone to
[AzanAir Prayer Times](https://github.com/AzanAir/prayer-times) along with a
local date and an explicit method.

## Reproducibility

Use the version and hashes in [manifest.json](manifest.json) to pin a snapshot. Run `node verify.mjs` from a checkout to verify file hashes,
identifiers, coordinate ranges, time zones and duplicate records.

## Reference points and limits

Six pairs of locations previously shared coordinates. All six now have
distinct points. The [location review](LOCATION-REVIEW.md) documents the
choices, including the following limits.

| ID | Place | How to interpret the point |
| --- | --- | --- |
| QK8QG | Horst, Germany | The point refers to Heinsberg. Hückelhoven also has a Horst. |
| AXHY6 | Mabula, South Africa | The point represents the farm. |
| K4NCS | Amur Oblast, Russia | Regional reference at 54° N, 128° E. Use Asia/Yakutsk (UTC+9 in 2027). |
| U3YA6 | Marl-Hamm, Germany | The label supports Marl. Haltern also has a Hamm. |
| SXHWY | Pingxiang, Jiangxi, China | The stored point represents the city. |

## Local ESM package

Use a runtime supporting JSON import attributes, such as Node 22.12+.

```js
import { locations, createCountryLookup } from "@azanair/location-catalog";
const countryAt = createCountryLookup(locations);
const { latitude, longitude } = locations[0];
console.log(countryAt(latitude, longitude));
```

No polygon data is bundled. See the [map audit](MAP-AUDIT.md)
for coverage and known disagreements. Code is MIT. Keep the geographic
data attribution in NOTICE when redistributing the catalog.


## Build and verify locally

```sh
npm ci --ignore-scripts
npm run check
npm pack
```

Install the generated archive in a separate project with
`npm install /path/to/azanair-location-catalog-1.2.0.tgz`.
This works without a registry release. The package includes TypeScript declarations.


## Project

[Contributing](CONTRIBUTING.md) · [Changes](CHANGELOG.md) · [Security](SECURITY.md)

Code and declarations are MIT. See [NOTICE](NOTICE) for GeoNames CC BY 4.0 attribution and the additional regional reference.
