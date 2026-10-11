"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

// Wraps the app in the root layout. Toggles the `dark` class on <html>, which swaps the token
// set in globals.css; defaults to the OS preference until the user picks one.
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
    </NextThemesProvider>
  );
}
