import { CITIES, type CategorySlug, type CitySlug } from "@repo/shared";
import type { PrismaClient } from "../../src/generated/prisma/client.js";
import { seededCategories } from "./cities.js";

type SampleBusiness = {
  city: CitySlug;
  category: CategorySlug;
  name: string;
  addressLine: string;
  locality: string;
  pincode: string;
  contactPhone: string;
  description?: string;
  // Has no paid Bid, so it shows in Business Search but not in its Ranking.
  noBid?: true;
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
    contactPhone: "9800000001",
    description: "Single-origin coffee and all-day breakfast.",
  },
  {
    city: "pune",
    category: "restaurants-cafes",
    name: "Brew & Bean",
    addressLine: "Shop 4, Baner Road",
    locality: "Baner",
    pincode: "411045",
    contactPhone: "9800000002",
  },
  {
    city: "pune",
    category: "restaurants-cafes",
    name: "Misal Junction",
    addressLine: "Near Shaniwar Wada, Bajirao Road",
    locality: "Shaniwar Peth",
    pincode: "411030",
    contactPhone: "9800000003",
  },
  {
    city: "pune",
    category: "real-estate",
    name: "Green Meadows Phase 2",
    addressLine: "Survey No. 42, Hinjewadi Phase 1",
    locality: "Hinjewadi",
    pincode: "411057",
    contactPhone: "9800000004",
    description: "2 and 3 BHK homes near the IT park.",
  },
  {
    city: "mumbai",
    category: "gyms-fitness",
    name: "Iron Republic Fitness",
    addressLine: "2nd Floor, Linking Road",
    locality: "Bandra West",
    pincode: "400050",
    contactPhone: "9800000005",
  },
];

// Real neighbourhoods of each City, so generated Businesses get believable Localities.
const LOCALITIES: Record<CitySlug, { locality: string; pincode: string }[]> = {
  mumbai: [
    { locality: "Bandra West", pincode: "400050" },
    { locality: "Andheri East", pincode: "400069" },
    { locality: "Powai", pincode: "400076" },
    { locality: "Colaba", pincode: "400005" },
    { locality: "Dadar West", pincode: "400028" },
    { locality: "Malad West", pincode: "400064" },
  ],
  pune: [
    { locality: "Koregaon Park", pincode: "411001" },
    { locality: "Baner", pincode: "411045" },
    { locality: "Kothrud", pincode: "411038" },
    { locality: "Viman Nagar", pincode: "411014" },
    { locality: "Hinjewadi", pincode: "411057" },
    { locality: "Aundh", pincode: "411007" },
  ],
  delhi: [
    { locality: "Connaught Place", pincode: "110001" },
    { locality: "Hauz Khas", pincode: "110016" },
    { locality: "Karol Bagh", pincode: "110005" },
    { locality: "Lajpat Nagar", pincode: "110024" },
    { locality: "Rajouri Garden", pincode: "110027" },
    { locality: "Saket", pincode: "110017" },
  ],
  bengaluru: [
    { locality: "Indiranagar", pincode: "560038" },
    { locality: "Koramangala", pincode: "560034" },
    { locality: "Whitefield", pincode: "560066" },
    { locality: "Jayanagar", pincode: "560041" },
    { locality: "HSR Layout", pincode: "560102" },
    { locality: "Malleshwaram", pincode: "560003" },
  ],
};

// Fictional Business names per Category, with a description given to every other one so
// Rankings show Businesses both with and without one.
const DUMMY_BY_CATEGORY: Record<CategorySlug, { names: string[]; description: string }> = {
  "real-estate": {
    names: ["Skyline Residences", "Green Valley Heights", "Lakeview Enclave", "Orchid Towers"],
    description: "Ready-to-move 2 and 3 BHK apartments with clubhouse and parking.",
  },
  "hotels-accommodation": {
    names: ["The Grand Comfort Inn", "Sunrise Residency", "Urban Nest Suites", "Heritage Courtyard Hotel"],
    description: "Clean, air-conditioned rooms with breakfast and free Wi-Fi.",
  },
  "restaurants-cafes": {
    names: ["Spice Route", "The Tiffin Box", "Chai & Chatter", "Coastal Curry House"],
    description: "Home-style thalis, regional specials and fresh filter coffee.",
  },
  "healthcare-clinics": {
    names: ["CarePlus Clinic", "Sanjeevani Multispeciality", "SmileBright Dental", "Wellness First Clinic"],
    description: "Walk-in consultations, diagnostics and same-day appointments.",
  },
  "education-coaching": {
    names: ["Bright Minds Academy", "Apex Coaching Classes", "Vidya Tutorials", "CodeCraft Institute"],
    description: "Small batches for school boards, entrance exams and coding.",
  },
  "gyms-fitness": {
    names: ["Iron Paradise Gym", "FitNation", "Pulse Fitness Studio", "CoreStrength CrossFit"],
    description: "Strength, cardio and group classes with certified trainers.",
  },
  "salons-beauty": {
    names: ["Glow Studio", "The Mane Event", "Blush & Brush Salon", "Urban Groom Lounge"],
    description: "Haircuts, colour, skin care and bridal makeup.",
  },
  "retail-shopping": {
    names: ["Corner Mart", "Threads Fashion Store", "GadgetHub", "Kirana Express"],
    description: "Everyday essentials and the latest arrivals at fair prices.",
  },
  "events-venues": {
    names: ["The Royal Banquet", "Skyline Rooftop Venue", "Garden Courtyard Lawns", "Celebration Hall"],
    description: "Banquet and lawn spaces for 50 to 800 guests, catering on request.",
  },
  "wellness-yoga": {
    names: ["Prana Yoga Shala", "Serenity Spa", "Mindful Living Studio", "Ayur Wellness Centre"],
    description: "Morning yoga batches, meditation and Ayurvedic therapies.",
  },
  "home-services": {
    names: ["QuickFix Home Services", "Sparkle Cleaners", "PlumbRight", "CoolBreeze AC Repair"],
    description: "Verified technicians for repairs, cleaning and servicing at home.",
  },
  "arts-music-hobby-classes": {
    names: ["Sur Sangam Music Academy", "Canvas & Colours Art Studio", "Natya Dance School", "Clay Craft Workshop"],
    description: "Weekend and evening classes for kids and adults.",
  },
  "wedding-party-services": {
    names: ["Shubh Vivah Planners", "Mehendi Magic", "Click Moments Photography", "Royal Caterers"],
    description: "Planning, décor, photography and catering for every function.",
  },
  "childcare-daycare": {
    names: ["Little Steps Daycare", "Sunshine Kids Corner", "Happy Hearts Creche", "Tiny Tots Playschool"],
    description: "Safe, CCTV-monitored daycare with meals and activities.",
  },
  "sports-activities": {
    names: ["Smash Badminton Arena", "Goal Line Football Turf", "Aqua Swim Academy", "Box Cricket Club"],
    description: "Courts and turfs by the hour, plus coaching for all ages.",
  },
};

// Generated filler: every City Category the seed switches on gets one Business per name in
// its Category (the last with no Bid), spread across the City's Localities. Phones are unique
// within one run; they come from list position, so editing these lists renumbers later ones (the
// phone isn't part of the idempotency check, so re-seeding is still safe).
function dummyBusinesses(): SampleBusiness[] {
  const businesses = CITIES.flatMap(({ slug: city }) =>
    seededCategories(city).flatMap((category, categoryIndex) => {
      const { names, description } = DUMMY_BY_CATEGORY[category];
      return names.map((name, i) => {
        const { locality, pincode } = LOCALITIES[city][(categoryIndex + i) % LOCALITIES[city].length]!;
        return {
          city,
          category,
          name,
          addressLine: `Shop ${i + 1}, ${locality} Main Road`,
          locality,
          pincode,
          description: i % 2 === 0 ? description : undefined,
          ...(i === names.length - 1 && { noBid: true as const }),
        };
      });
    }),
  );
  return businesses.map((business, i) => ({ ...business, contactPhone: String(9810000000 + i) }));
}

// The Owner every seeded Business belongs to. Its fields mirror what Better Auth's phone-number
// plugin creates on sign-up (see src/lib/auth.ts), so logging in as +91 9800000000 in console
// OTP mode reaches it.
const SEED_OWNER = {
  id: "seed-owner",
  name: "+919800000000",
  email: "919800000000@owners.nambanao.invalid",
  phoneNumber: "+919800000000",
  phoneNumberVerified: true,
};

// Idempotent: a Business is skipped when one with the same name and Locality already exists
// in its City Category, and a skipped Business gets no Bid, so re-seeding never adds to a Bid
// Total. Requires cities (and their City Categories) to be seeded first.
export async function seedBusinesses(prisma: PrismaClient) {
  const all = [...SAMPLE_BUSINESSES, ...dummyBusinesses()];
  const { id: ownerId } = await prisma.user.upsert({
    where: { id: SEED_OWNER.id },
    create: SEED_OWNER,
    update: {},
    select: { id: true },
  });

  const cityIds = new Map((await prisma.city.findMany({ select: { slug: true, id: true } })).map((c) => [c.slug, c.id]));
  const categoryIds = new Map(
    (await prisma.category.findMany({ select: { slug: true, id: true } })).map((c) => [c.slug, c.id]),
  );
  const key = (b: { cityId: number; categoryId: number; name: string; locality: string }) =>
    `${b.cityId}|${b.categoryId}|${b.name}|${b.locality}`;
  const existing = new Set(
    (await prisma.business.findMany({ select: { cityId: true, categoryId: true, name: true, locality: true } })).map(key),
  );

  // Bid Totals ₹100 apart, falling with seed order, so each Ranking's order is the seed's order.
  const missing = all
    .map(({ city, category, noBid, ...fields }, i) => ({
      business: { ownerId, cityId: cityIds.get(city)!, categoryId: categoryIds.get(category)!, ...fields },
      bidTotal: noBid ? null : (all.length - i) * 10_000,
    }))
    .filter(({ business }) => !existing.has(key(business)));

  const created = await prisma.business.createManyAndReturn({
    data: missing.map(({ business }) => business),
    select: { id: true, cityId: true, categoryId: true, name: true, locality: true },
  });

  // One PAID Payment and its TopBidder per new Business with a Bid, matched back by the same key.
  const bidTotals = new Map(missing.map(({ business, bidTotal }) => [key(business), bidTotal]));
  const paidAt = new Date();
  const bids = created.flatMap((business) => {
    const amount = bidTotals.get(key(business));
    return amount ? [{ businessId: business.id, cityId: business.cityId, categoryId: business.categoryId, amount }] : [];
  });
  await prisma.$transaction([
    prisma.payment.createMany({
      data: bids.map(({ businessId, amount }) => ({
        businessId,
        amount,
        razorpayOrderId: `seed_order_${businessId}`,
        razorpayPaymentId: `seed_pay_${businessId}`,
        status: "PAID" as const,
        paidAt,
      })),
    }),
    prisma.topBidder.createMany({ data: bids.map((bid) => ({ ...bid, lastPaidAt: paidAt })) }),
  ]);

  console.log(
    `[seed] businesses: ${created.length} created (${bids.length} with a Bid), ${all.length - created.length} already present`,
  );
}
