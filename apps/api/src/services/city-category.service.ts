import type { AvailableCityCategory } from "@repo/shared";
import { ERROR_CODES } from "../errors/error.codes.js";
import { NotFoundError } from "../errors/not-found.error.js";
import {
  findActiveCityBySlug,
  findAvailableCategories,
} from "../repositories/city-category.repository.js";

// Categories a Business can be listed under in this City. Throws NotFoundError for an unknown
// or inactive City; a known City with nothing open returns an empty list.
export async function listAvailableCategories(citySlug: string): Promise<AvailableCityCategory[]> {
  const city = await findActiveCityBySlug(citySlug);
  if (!city) throw new NotFoundError(`City "${citySlug}" not found`, ERROR_CODES.CITY_NOT_FOUND);

  return findAvailableCategories(city.id);
}
