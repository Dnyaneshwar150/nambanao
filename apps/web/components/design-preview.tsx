"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import PlugConnectedIcon from "@/components/ui/plug-connected-icon";
import type { ReactNode } from "react";

const SWATCHES = [
  ["background", "bg-background"],
  ["foreground", "bg-foreground"],
  ["primary", "bg-primary"],
  ["muted", "bg-muted"],
  ["border", "bg-border"],
  ["live", "bg-live"],
  ["destructive", "bg-destructive"],
  ["chart-2", "bg-chart-2"],
  ["chart-3", "bg-chart-3"],
  ["chart-4", "bg-chart-4"],
] as const;

const CATEGORIES = ["All", "Cafes", "Restaurants", "Salons", "Fitness", "Retail"];

// One full theme panel. Rendered twice so light and dark can be compared side by side.
function Panel({ title, dark, header }: { title: string; dark?: boolean; header: ReactNode }) {
  return (
    <section
      className={`${dark ? "dark " : ""}rounded-3xl border border-border bg-background p-6 text-foreground`}
    >
      <h2 className="mb-6 text-lg font-semibold">{title}</h2>

      <h3 className="mb-2 text-xs font-medium text-muted-foreground">
        Site header (hover or tab to a City)
      </h3>
      <div className="mb-6 overflow-hidden rounded-2xl border border-border">
        {header}
      </div>

      <h3 className="mb-2 text-xs font-medium text-muted-foreground">Buttons</h3>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Button>Default</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="link">Link</Button>
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <Button className="rounded-full">Pill default</Button>
        <Button variant="outline" className="rounded-full">
          Pill outline
        </Button>
        <Button size="lg" className="rounded-full">
          <PlugConnectedIcon size={16} />
          With icon
        </Button>
        <Button disabled>Disabled</Button>
      </div>

      <h3 className="mb-2 text-xs font-medium text-muted-foreground">
        Icon buttons (hover the icon)
      </h3>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <Button size="icon" className="rounded-full" aria-label="Connect">
          <PlugConnectedIcon size={18} />
        </Button>
        <Button size="icon" variant="outline" className="rounded-full" aria-label="Connect">
          <PlugConnectedIcon size={18} />
        </Button>
        <Button size="icon" variant="secondary" className="rounded-full" aria-label="Connect">
          <PlugConnectedIcon size={18} />
        </Button>
        <Button size="icon-sm" variant="ghost" className="rounded-full" aria-label="Connect">
          <PlugConnectedIcon size={16} />
        </Button>
        <Button size="icon-lg" className="rounded-full" aria-label="Connect">
          <PlugConnectedIcon size={22} />
        </Button>
      </div>

      <h3 className="mb-2 text-xs font-medium text-muted-foreground">Category pills</h3>
      <div className="mb-6 overflow-x-auto rounded-full bg-muted px-3 py-1.5">
        <div className="flex w-max items-center gap-0.5">
          {CATEGORIES.map((name, i) => (
            <Button
              key={name}
              size="sm"
              variant={i === 0 ? "default" : "ghost"}
              className="rounded-full font-semibold"
            >
              {name}
            </Button>
          ))}
        </div>
      </div>

      <h3 className="mb-2 text-xs font-medium text-muted-foreground">Status badge</h3>
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
          <span className="relative inline-flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-live opacity-75 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2 rounded-full bg-live" />
          </span>
          <span className="font-semibold text-live">27 online</span>
          <span> · 1,567 visitors today</span>
        </span>
      </div>

      <h3 className="mb-2 text-xs font-medium text-muted-foreground">Cards</h3>
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Brew &amp; Co. Cafe</CardTitle>
            <CardDescription>Koregaon Park, Pune</CardDescription>
            <CardAction>
              <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
                #1
              </span>
            </CardAction>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Specialty coffee and all-day breakfast. Top-ranked cafe in the city this week.
          </CardContent>
          <CardFooter className="gap-2">
            <Button size="sm" className="rounded-full">
              View listing
            </Button>
            <Button size="icon-sm" variant="outline" className="rounded-full" aria-label="Connect">
              <PlugConnectedIcon size={16} />
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Spice Route</CardTitle>
            <CardDescription>Baner, Pune</CardDescription>
            <CardAction>
              <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                #2
              </span>
            </CardAction>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            North Indian dining with a rooftop section. Climbing the rankings fast.
          </CardContent>
          <CardFooter className="gap-2">
            <Button size="sm" variant="secondary" className="rounded-full">
              View listing
            </Button>
          </CardFooter>
        </Card>
      </div>

      <h3 className="mb-2 text-xs font-medium text-muted-foreground">Color tokens</h3>
      <div className="grid grid-cols-5 gap-2">
        {SWATCHES.map(([name, cls]) => (
          <div key={name} className="text-center">
            <div className={`${cls} h-10 rounded-lg border border-border`} />
            <span className="mt-1 block text-[10px] text-muted-foreground">{name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

// The /design-preview page body. `header` is the server-rendered site header, shown in both
// panels.
export function DesignPreview({ header }: { header: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      <h1 className="mb-1 text-2xl font-semibold tracking-tight">
        Nambanao<span className="text-primary">.</span> design preview
      </h1>
      <p className="mb-8 text-sm text-muted-foreground">
        shadcn (Base UI) components on the Nambanao tokens, light and dark. Temporary page —
        delete <code className="font-mono">app/(site)/design-preview</code> and <code className="font-mono">components/design-preview.tsx</code> when done.
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Light" header={header} />
        <Panel title="Dark" dark header={header} />
      </div>
    </main>
  );
}
