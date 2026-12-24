export interface CountryPoint {
  latitude: number;
  longitude: number;
  countryCode: string;
}
type Polygon = [number, number][][];
export interface Boundaries {
  type: "FeatureCollection";
  features: Array<{
    properties: { countryCode: string };
    geometry: { type: "Polygon"; coordinates: Polygon }
      | { type: "MultiPolygon"; coordinates: Polygon[] };
  }>;
}
export type CountryLookup = (latitude: number, longitude: number) => string | null;
export function createCountryLookup(locations: Iterable<CountryPoint>, boundaries?: Boundaries): CountryLookup;
