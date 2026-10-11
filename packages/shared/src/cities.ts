export const CITIES = [
  {
    slug: "mumbai",
    name: "Mumbai",
    state: { slug: "maharashtra", name: "Maharashtra" },
  },
  {
    slug: "pune",
    name: "Pune",
    state: { slug: "maharashtra", name: "Maharashtra" },
  },
  { slug: "delhi", name: "Delhi", state: { slug: "delhi", name: "Delhi" } },
  {
    slug: "bengaluru",
    name: "Bengaluru",
    state: { slug: "karnataka", name: "Karnataka" },
  },
] as const;

export type CitySlug = (typeof CITIES)[number]["slug"];

// True when `slug` is in the code list, so it is guaranteed a landmark icon.
export function isCitySlug(slug: string): slug is CitySlug {
  return CITIES.some((city) => city.slug === slug);
}
