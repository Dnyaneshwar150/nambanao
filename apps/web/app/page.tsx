import { CategoryList } from "@/components/category-list";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="mb-6 text-4xl font-bold tracking-tight">Browse by category</h1>
      <CategoryList />
    </main>
  );
}
