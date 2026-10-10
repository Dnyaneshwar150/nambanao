// Every Category, in display order. Used by the API seed (slug, name, sortOrder) and the web
// header's Category bar, so the two can't drift apart.
export const CATEGORIES = [
  { slug: "real-estate", name: "Real Estate" },
  { slug: "hotels-accommodation", name: "Hotels & Accommodation" },
  { slug: "restaurants-cafes", name: "Restaurants & Cafes" },
  { slug: "healthcare-clinics", name: "Healthcare & Clinics" },
  { slug: "education-coaching", name: "Education & Coaching" },
  { slug: "gyms-fitness", name: "Gyms & Fitness" },
  { slug: "salons-beauty", name: "Salons & Beauty" },
  { slug: "retail-shopping", name: "Retail & Shopping" },
  { slug: "events-venues", name: "Events & Venues" },
  { slug: "wellness-yoga", name: "Wellness & Yoga" },
  { slug: "home-services", name: "Home Services" },
  { slug: "arts-music-hobby-classes", name: "Arts, Music & Hobby Classes" },
  { slug: "wedding-party-services", name: "Wedding & Party Services" },
  { slug: "childcare-daycare", name: "Childcare & Daycare" },
  { slug: "sports-activities", name: "Sports & Activities" },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];
