import type { Metadata } from "next";
import { connection } from "next/server";
import { CategoryGrid } from "@/components/category-grid";
import { getCatalogue } from "@/lib/api-client";

export const metadata: Metadata = {
  title: "All categories · Nambanao",
  description: "Every kind of local business you can discover on Nambanao",
};

// /categories: every visible Category (open in at least one active City), reached from
// "Explore" at the end of the header's Category bar.
export default async function CategoriesPage() {
  // Render at request time to keep the API out of the build; the catalogue stays cached.
  await connection();
  const { categories } = await getCatalogue();

  return (
    <main className="mx-auto w-full max-w-310 px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">All categories</h1>
      <CategoryGrid categories={categories} />
    </main>
  );
}
