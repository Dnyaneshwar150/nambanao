"use client";

import { useRouter } from "next/navigation";
import { searchPath } from "@/lib/search";
import SearchIcon from "@/components/ui/search-icon";

export function SearchBar({ defaultValue = "" }: { defaultValue?: string }) {
  const router = useRouter();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q");
    const term = typeof q === "string" ? q.trim() : "";
    if (!term) return;
    router.push(searchPath(term));
  }

  return (
    <form
      role='search'
      onSubmit={handleSubmit}
    >
      <label className='flex h-12 items-center gap-3 rounded-full border border-input bg-background px-4 text-muted-foreground transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50'>
        <span
          aria-hidden='true'
          className='pointer-events-none inline-flex shrink-0'
        >
          <SearchIcon
            size={20}
            strokeWidth={1.5}
          />
        </span>
        <span className='sr-only'>Search businesses</span>
        <input
          type='search'
          name='q'
          defaultValue={defaultValue}
          autoComplete='off'
          placeholder='Search businesses'
          className='h-full w-full bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground'
        />
      </label>
    </form>
  );
}
