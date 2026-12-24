# Contributing

Run `npm ci` and `npm run check` with Node 24. Tests and package checks
run offline after installation. Keep runtime dependencies empty.
Include a public reference, a minimal reproduction and evidence of the
effect on other locations. Do not include private addresses, raw calendars
or provider identifiers. Keep source attribution in NOTICE.

Keep existing IDs stable. Never derive them from provider keys. Use one
coordinate pair per record. Preserve the field order in locations.json,
review all affected country and time-zone values, and update the counts
and SHA-256 in manifest.json. See research/README.md for the optional
cross-map comparison. Update the documented sample if its row changes.
