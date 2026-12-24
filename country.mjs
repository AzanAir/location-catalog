// Coordinates in GeoJSON are [longitude, latitude]. Input polygons must
// already be split at the antimeridian, as described in RFC 7946.
function key(latitude, longitude) {
  if (!Number.isFinite(latitude) || Math.abs(latitude) > 90 ||
      !Number.isFinite(longitude) || Math.abs(longitude) > 180) {
    throw new RangeError("Invalid coordinates");
  }
  return latitude + "," + longitude;
}

function code(value) {
  if (typeof value !== "string" || !/^[A-Z]{2}$/.test(value))
    throw new TypeError("Expected a two-letter countryCode");
  return value;
}

function prepare(rings, countryCode) {
  if (!Array.isArray(rings) || !rings.length) throw new TypeError("Missing polygon");
  let west = 180, east = -180, south = 90, north = -90;
  for (const ring of rings) {
    if (!Array.isArray(ring) || ring.length < 4 ||
        ring[0][0] !== ring.at(-1)[0] || ring[0][1] !== ring.at(-1)[1])
      throw new TypeError("Expected a closed ring");
    let previous = ring[0][0];
    for (const [x, y] of ring) {
      key(y, x);
      if (Math.abs(x - previous) > 180) throw new RangeError("Split at the antimeridian");
      previous = x;
      west = Math.min(west, x);
      east = Math.max(east, x);
      south = Math.min(south, y);
      north = Math.max(north, y);
    }
  }
  return { countryCode, rings, west, east, south, north };
}

// null is a boundary. Do not select a side by iteration order.
function inside(ring, x, y) {
  let hit = false;
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = ring[i - 1], [c, d] = ring[i];
    if (y < Math.min(b, d) || y > Math.max(b, d)) continue;
    const cross = (c - a) * (y - b) - (d - b) * (x - a);
    if (Math.abs(cross) <= 1e-10 * Math.hypot(c - a, d - b) &&
        x >= Math.min(a, c) && x <= Math.max(a, c)) return null;
    if ((b > y) !== (d > y) && (cross > 0) === (d > b)) hit = !hit;
  }
  return hit;
}

/** Exact catalog matches first. Else use supplied GeoJSON or return null. */
export function createCountryLookup(locations, boundaries) {
  const points = new Map(), polygons = [];
  for (const {latitude, longitude, countryCode} of locations) {
    const position = key(latitude, longitude);
    const value = code(countryCode);
    points.set(position, points.has(position) && points.get(position) !== value ? null : value);
  }
  if (boundaries !== undefined) {
    if (boundaries?.type !== "FeatureCollection" || !Array.isArray(boundaries.features))
      throw new TypeError("Expected a GeoJSON FeatureCollection");
    for (const {geometry, properties} of boundaries.features) {
      const country = code(properties.countryCode);
      if (geometry.type === "Polygon") polygons.push(prepare(geometry.coordinates, country));
      else if (geometry.type === "MultiPolygon") {
        for (const rings of geometry.coordinates) polygons.push(prepare(rings, country));
      } else throw new TypeError("Expected Polygon or MultiPolygon");
    }
  }
  return function countryAt(latitude, longitude) {
    const position = key(latitude, longitude);
    if (points.has(position)) return points.get(position);
    let match = null;
    for (const {countryCode, rings, west, east, north, south} of polygons) {
      if (longitude < west || longitude > east || latitude < south || latitude > north) continue;
      const exterior = inside(rings[0], longitude, latitude);
      if (exterior === null) return null;
      if (!exterior) continue;
      let excluded = false;
      for (let i = 1; i < rings.length; i++) {
        const hole = inside(rings[i], longitude, latitude);
        if (hole === null) return null;
        if (hole) excluded = true;
      }
      if (excluded) continue;
      if (match && match !== countryCode) return null;
      match = countryCode;
    }
    return match;
  };
}
