import type { CategoriesResponse } from "@repo/shared";
import { env } from "@repo/env/web";
import { CategoryPills } from "@/components/category-pills";

// Server Component: fetches categories from the API and hands them to the clickable pill bar.
export async function CategoryList() {
  const res = await fetch(`${env.NEXT_PUBLIC_SERVER_URL}/categories`);

  if (!res.ok) {
    return <p className="text-sm text-muted-foreground">Categories are unavailable right now.</p>;
  }

  const { categories }: CategoriesResponse = await res.json();

  return <CategoryPills categories={categories} />;
}
