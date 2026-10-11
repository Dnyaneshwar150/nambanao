import { connection } from "next/server";

export default async function Home() {
  // The header reads the catalogue, so render at request time to keep the API out of the build.
  // The catalogue itself stays cached for 5 minutes, so this doesn't call the API per request.
  await connection();

  return (
    <main className="flex min-h-screen items-center justify-center">
      <h1 className="text-4xl font-bold tracking-tight">Hello, monorepo 👋</h1>
    </main>
  );
}
