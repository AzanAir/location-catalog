import type { CountryPoint } from "./country.mjs";
export * from "./country.mjs";
export interface Location extends CountryPoint {
  id: string;
  city: string;
  timezone: string;
}
export const locations: Location[];
