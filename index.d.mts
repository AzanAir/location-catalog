import type { CountryPoint } from "./country.mjs";
export * from "./country.mjs";
export interface Location extends CountryPoint {
  id: string;
  city: string;
  timezone: string;
}
export const locations: Location[];
export interface LocationNames {
  local: string;
  latin: string;
  translations: Readonly<Partial<Record<string, string>>>;
}
export function locationNames(location: Location): LocationNames;
export function displayCity(location: Location, locale: string): string;
export function localizedCity(location: Location, locale: string): string;
export function createLocationSearch(locale?: string): (query: string) => Location[];
export function createCityLabeler(locale?: string): (row: Location) => string;
