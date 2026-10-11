import { CITIES, type CategorySlug, type CitySlug } from "@repo/shared";
import type { PrismaClient } from "../../src/generated/prisma/client.js";

// Every city gets these; they lead searches nationally (Justdial 2023/2024 reports).
const CORE_CATEGORIES: CategorySlug[] = [
  "restaurants-cafes",
  "healthcare-clinics",
  "education-coaching",
  "salons-beauty",
  "gyms-fitness",
  "real-estate",
];

// City-specific picks on top of the core list. Seed policy, so it lives here, not in @repo/shared.
const EXTRA_CATEGORIES: Record<CitySlug, CategorySlug[]> = {
  // Top city for hobby-class searches; large events/wedding market; tourism and business travel
  mumbai: ["arts-music-hobby-classes", "events-venues", "wedding-party-services", "hotels-accommodation"],
  // Student city + IT families; strong wellness/hobby-class demand; renters need home services
  pune: ["wellness-yoga", "arts-music-hobby-classes", "childcare-daycare", "home-services"],
  // Big retail/market economy and a large wedding and events market; tourism hub
  delhi: ["retail-shopping", "wedding-party-services", "events-venues", "hotels-accommodation"],
  // Tech workforce prioritising wellness, sport, and daycare; business travel; home services
  bengaluru: [
    "wellness-yoga",
    "sports-activities",
    "childcare-daycare",
    "hotels-accommodation",
    "home-services",
  ],
};

// The Categories the seed switches on in a City.
export function seededCategories(city: CitySlug): CategorySlug[] {
  return [...CORE_CATEGORIES, ...EXTRA_CATEGORIES[city]];
}

// Idempotent: upserts the shared City list by slug (list order is sortOrder) and enables each
// city's categories. Never deletes or disables anything — a category dropped from these lists
// stays enabled in the DB. Requires states and categories to be seeded first.
export async function seedCities(prisma: PrismaClient) {
  for (const [sortOrder, { name, slug, state: cityState }] of CITIES.entries()) {
    const state = await prisma.state.findUniqueOrThrow({ where: { slug: cityState.slug } });
    const city = await prisma.city.upsert({
      where: { slug },
      update: { name, stateId: state.id, sortOrder },
      create: { name, slug, stateId: state.id, sortOrder },
    });

    for (const categorySlug of seededCategories(slug)) {
      const category = await prisma.category.findUniqueOrThrow({ where: { slug: categorySlug } });
      await prisma.cityCategory.upsert({
        where: { cityId_categoryId: { cityId: city.id, categoryId: category.id } },
        update: {},
        create: { cityId: city.id, categoryId: category.id },
      });
    }
  }
  console.log(`[seed] cities: ${CITIES.length} upserted with their categories`);
}
