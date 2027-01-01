# Changelog

## 1.4.2 (2027-01-01)

- Distinguish the two historical Altay aliases when a search includes Govi Altay or Bayan Ölgii. Both remain discoverable by Altay alone.

- Correct eleven [reference points](LOCATION-REVIEW.md#web-review-142-candidate).
  Preserve all 8,490 IDs, labels, country codes and time zones.

## 1.4.1 (2026-12-27)

- Use settlement points for Bodø and Murmansk. Preserve all location IDs,
  country codes and time zones. See the [geographic review](LOCATION-REVIEW.md).

## 1.4.0 (2026-12-27)

- Update Harstad and Posio to settlement points. Saved IDs and time zones stay unchanged.

- Use land references in Morobe and Singapore and the named district in Güglingen-Eibensbach. See [reference point review](LOCATION-REVIEW.md).

- Rank search matches by ID and place name. Add createCityLabeler for ambiguous selection labels. Keep all 8,490 IDs, country codes and time zones.
- Move Seattle from water to its GeoNames city point. Restore the full local name of Tuxtla Gutiérrez and 21 historical search entries.

## 1.3.1 (2026-12-25)

- Update documentation links and the npm homepage to docs.azanair.com. All 8,490 locations, IDs, names, time zones and lookup behavior are unchanged.

## 1.3.0 (2026-12-25)

- Add locationNames, displayCity and the latin.json export. Keep the six
  location fields, all IDs and the localizedCity fallback policy.
- Review 8,490 primary names, revise 443 labels and expand search to Latin
  spellings. Retain the sourced Latin spelling for 3 unresolved local scripts.
- Correct 5RGVA to Ақши (Aqshi) in Ile District, Almaty Region, and use
  Asia/Almaty instead of Asia/Qostanay. Search still accepts Akshiy.
- Expand language-specific names for all 12 supported languages.

## 1.2.0 (2026-12-25)

- Normalize local display names and country labels. Correct 129 representative
  points and 10 IANA identifiers while preserving all 8,490 IDs and country
  codes. Four records change local clock readings in 2027.
- Add localizedCity and sparse translations for twelve languages.
- Add createLocationSearch for current and legacy names.

## 1.1.0 (2026-12-24)

- Add Darh Obası (Al Jabalīyah), Syria. All 8,489 existing records are unchanged.
- See [reference point review](LOCATION-REVIEW.md) for the geographic evidence.

## 1.0.0

- Include 8,489 distinct positions with stable five-character IDs, 204 country codes and 306 IANA zones.
- Resolve exact catalog points before optional polygon lookup.
- Document geographic uncertainties and the two-map comparison.
