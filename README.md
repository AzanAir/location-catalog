# @azanair/location-catalog

**English** · [Türkçe](README.tr.md)

[![npm](https://img.shields.io/npm/v/@azanair/location-catalog)](https://www.npmjs.com/package/@azanair/location-catalog)
[![Tests](https://github.com/AzanAir/location-catalog/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/AzanAir/location-catalog/actions/workflows/test.yml)
[![Code license](https://img.shields.io/badge/Code-MIT-176b61)](LICENSE)

Look up coordinates, country codes and local time zones for 8,490 city and district records. The catalog works offline and covers 306 IANA time zones and 204 country or territory codes.

[Explore the map](https://azanair.github.io/prayer-times/map.html?lang=en) · [View the JSON](locations.json) · [Version and checksums](manifest.json)

## Install

```sh
npm install @azanair/location-catalog@1.3.0
```

This ESM package includes TypeScript declarations. Use a runtime with JSON import attributes, such as Node.js 22.12 or later.

**Version 1.3.0** separates local names from Latin spellings. All 8,490 IDs and country codes are unchanged. We corrected the coordinates and time zone for Aqshi in Almaty Region. [Display and search names](docs/catalog.md#localized-display-names).

Browse the [changes and sources](https://azanair.github.io/prayer-times/catalog.html?lang=en) for all 8,490 records. Use `locationNames(row)` for the local and Latin forms, or `displayCity(row, locale)` for a localized label. The previous `localizedCity` behavior is preserved.

## Find Istanbul’s time zone and country code

```js
import {
  locations,
  createCountryLookup,
} from "@azanair/location-catalog";

const city = locations.find(
  row => row.id === "BJU89"
);
console.log(city.timezone);
// Europe/Istanbul

const countryAt = createCountryLookup(
  locations
);
console.log(countryAt(
  city.latitude,
  city.longitude
));
// TR
```

**Different places can share a name.** Match records by `id` and display `city`. Use `timezone` for the date you need, since the UTC offset can change.

## Example record in 1.3.0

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

## Coverage and limits

- Each record has a distinct representative point. It may differ from the city center or an official calculation site.
- `countryAt` checks exact coordinates first. Without your own boundary data it returns `null` for unmatched points. It never picks the nearest city.
- To calculate prayer times, pass the coordinates and time zone to [Prayer Times](https://github.com/AzanAir/prayer-times) with a local date and method.

## Explore further

- [Fields, GeoJSON boundaries and offline usage](docs/catalog.md)
- [Reference point review](LOCATION-REVIEW.md) and [map audit](MAP-AUDIT.md)
- [Try the calculator](https://azanair.github.io/prayer-times/calculator.html?lang=en) — choose **Open a local catalog** and select the JSON file. The file stays in your browser.

Code and declarations use [MIT](LICENSE). When redistributing the data, keep the [NOTICE](NOTICE) credits for GeoNames (CC BY 4.0) and the additional regional reference.

## Project

[Releases](https://github.com/AzanAir/location-catalog/releases) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)
