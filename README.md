# AzanAir Location Catalog

A searchable list of 8,489 locations with decimal coordinates and 306 IANA
time zone identifiers. Version 1.0.0 contains 8,474 distinct points.
Different districts can share a point or a name.

**[locations.json](locations.json)** · [Checksums](manifest.json)

## Try it

Open the [AzanAir calculator](https://azanair.github.io/prayer-times/calculator.html),
choose **Open a local catalog**, and select the downloaded JSON file.
Search by name or ID. The file stays in the browser.

## Data format

Each entry in the array has five fields. For example,

```json
{
  "id": "BJU89",
  "city": "ISTANBUL · TURKEY",
  "latitude": 41.007107,
  "longitude": 28.972182,
  "timezone": "Europe/Istanbul"
}
```

Use the five-character AzanAir ID as the key. IDs are randomly assigned
from uppercase A–Z and digits 2–9, excluding I and O. Each ID includes at least one letter. Keep them stable across updates. Do not infer location or
source from their values. Treat `city` as a display label. Latitude is
positive north and longitude is positive east. The zone identifies the local
clock rules for the requested date. No UTC offset or prayer calendar is stored.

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

## Unconfirmed locations in v1.0.0

The sample covers sunrise, noon and sunset from 21 December 2026 to 21 January 2027. We compared the experimental European model with archived Diyanet times at the printed UTC offset, including exploratory checks outside Europe. A timing match alone cannot identify a settlement.

| ID | Location | What remains uncertain |
| --- | --- | --- |
| QK8QG | Horst, Germany | Two nearby villages share the name. Heinsberg matches all 96 sampled times. The other village matches 77, with all differences within one minute. |
| AXHY6 | Mabula, South Africa | The name refers to both a farm and a nearby reserve. The farm fits the sample better, but both points are within one minute. |
| K4NCS | Amur Oblast, Russia | Regional reference point. The archived calendar used UTC+8 while Asia/Yakutsk used UTC+9. |
