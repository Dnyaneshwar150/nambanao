import type { CategorySlug } from "@repo/shared";
import type { AnimatedIcon } from "@/components/ui/animated-icon";
import BookIcon from "@/components/ui/book-icon";
import FlameIcon from "@/components/ui/flame-icon";
import HandHeartIcon from "@/components/ui/hand-heart-icon";
import HashtagIcon from "@/components/ui/hashtag-icon";
import HeartIcon from "@/components/ui/heart-icon";
import HomeIcon from "@/components/ui/home-icon";
import HotelIcon from "@/components/ui/hotel-icon";
import PaintIcon from "@/components/ui/paint-icon";
import PartyPopperIcon from "@/components/ui/party-popper-icon";
import ScanHeartIcon from "@/components/ui/scan-heart-icon";
import ShoppingCartIcon from "@/components/ui/shopping-cart-icon";
import SoupIcon from "@/components/ui/soup-icon";
import SparklesIcon from "@/components/ui/sparkles-icon";
import TrophyIcon from "@/components/ui/trophy-icon";
import UsersGroupIcon from "@/components/ui/users-group-icon";
import WashingMachineIcon from "@/components/ui/washing-machine-icon";

const CATEGORY_ICONS: Record<CategorySlug, AnimatedIcon> = {
  "real-estate": HomeIcon,
  "hotels-accommodation": HotelIcon,
  "restaurants-cafes": SoupIcon,
  "healthcare-clinics": ScanHeartIcon,
  "education-coaching": BookIcon,
  "gyms-fitness": FlameIcon,
  "salons-beauty": SparklesIcon,
  "retail-shopping": ShoppingCartIcon,
  "events-venues": PartyPopperIcon,
  "wellness-yoga": HandHeartIcon,
  "home-services": WashingMachineIcon,
  "arts-music-hobby-classes": PaintIcon,
  "wedding-party-services": HeartIcon,
  "childcare-daycare": UsersGroupIcon,
  "sports-activities": TrophyIcon,
};

// Hover icon for a Category slug. Takes any string so a Category added later (not yet in the
// map) falls back to a generic hashtag instead of breaking the header or /categories.
export function categoryIcon(slug: string): AnimatedIcon {
  return CATEGORY_ICONS[slug as CategorySlug] ?? HashtagIcon;
}
