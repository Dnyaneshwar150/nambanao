import type { Metadata } from "next";
import { CategoryGrid } from "@/components/category-grid";

export const metadata: Metadata = {
  title: "All categories · Nambanao",
  description: "Every kind of local business you can discover on Nambanao",
};

// /categories: every Category, reached from "Explore" at the end of the header's Category bar.
export default function CategoriesPage() {
  return (
    <main className="mx-auto w-full max-w-310 px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">All categories</h1>
      <CategoryGrid />
    </main>
  );
}
