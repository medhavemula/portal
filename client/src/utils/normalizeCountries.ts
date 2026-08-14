import { Country, Destination } from '../types';

/**
 * Ensures every destination in every country carries a slim `country`
 * back-reference (id/slug/name/code/lat/lon -- no nested destinations, to
 * avoid circular structures). Neither the Prisma `/api/countries` response
 * nor the local PORTAL_COUNTRIES fallback data set this by default, which
 * previously left destination cards unable to show their flag/country name
 * in the Journey builder. Safe to call on any Country[] regardless of
 * source (backend or local fallback) -- always returns a fresh array.
 */
export function attachCountryRefs(countries: Country[]): Country[] {
  return countries.map((country) => {
    const countrySummary = {
      id: country.id,
      slug: country.slug,
      name: country.name,
      code: country.code,
      latitude: country.latitude,
      longitude: country.longitude,
    };
    return {
      ...country,
      destinations: (country.destinations || []).map((dest: Destination) => ({
        ...dest,
        country: countrySummary,
      })),
    };
  });
}

/** Flat lookup map of destinationId -> Destination (with country attached), built from a Country[] list. */
export function flattenDestinations(countries: Country[]): Map<string, Destination> {
  const map = new Map<string, Destination>();
  countries.forEach((country) => {
    (country.destinations || []).forEach((dest) => {
      map.set(dest.id, dest);
    });
  });
  return map;
}
