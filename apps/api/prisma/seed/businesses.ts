import type { CategorySlug, CitySlug } from "@repo/shared";
import type { PrismaClient } from "../../src/generated/prisma/client.js";

type SampleBusiness = {
  city: CitySlug;
  category: CategorySlug;
  name: string;
  addressLine: string;
  locality: string;
  pincode: string;
  phone: string;
  description?: string;
};

// Fictional sample Businesses for local development. The two "Brew & Bean" branches share a
// name on purpose: Locality is what tells them apart in a Ranking.
const SAMPLE_BUSINESSES: SampleBusiness[] = [
  {
    city: "pune",
    category: "restaurants-cafes",
    name: "Brew & Bean",
    addressLine: "Lane 6, North Main Road",
    locality: "Koregaon Park",
    pincode: "411001",
    phone: "9800000001",
    description: "Single-origin coffee and all-day breakfast.",
  },
  {
    city: "pune",
    category: "restaurants-cafes",
    name: "Brew & Bean",
    addressLine: "Shop 4, Baner Road",
    locality: "Baner",
    pincode: "411045",
    phone: "9800000002",
  },
  {
    city: "pune",
    category: "restaurants-cafes",
    name: "Misal Junction",
    addressLine: "Near Shaniwar Wada, Bajirao Road",
    locality: "Shaniwar Peth",
    pincode: "411030",
    phone: "9800000003",
  },
  {
    city: "pune",
    category: "real-estate",
    name: "Green Meadows Phase 2",
    addressLine: "Survey No. 42, Hinjewadi Phase 1",
    locality: "Hinjewadi",
    pincode: "411057",
    phone: "9800000004",
    description: "2 and 3 BHK homes near the IT park.",
  },
  {
    city: "mumbai",
    category: "gyms-fitness",
    name: "Iron Republic Fitness",
    addressLine: "2nd Floor, Linking Road",
    locality: "Bandra West",
    pincode: "400050",
    phone: "9800000005",
  },
];

// Idempotent: a sample is skipped when a Business with the same name and Locality already
// exists in its City Category. Requires cities (and their City Categories) to be seeded first.
export async function seedBusinesses(prisma: PrismaClient) {
  let created = 0;

  for (const { city: citySlug, category: categorySlug, ...fields } of SAMPLE_BUSINESSES) {
    const city = await prisma.city.findUniqueOrThrow({ where: { slug: citySlug } });
    const category = await prisma.category.findUniqueOrThrow({ where: { slug: categorySlug } });
    const cityCategory = { cityId: city.id, categoryId: category.id };

    const existing = await prisma.business.findFirst({
      where: { ...cityCategory, name: fields.name, locality: fields.locality },
    });
    if (existing) continue;

    await prisma.business.create({ data: { ...cityCategory, ...fields } });
    created++;
  }
  console.log(`[seed] businesses: ${created} created, ${SAMPLE_BUSINESSES.length - created} already present`);
}
