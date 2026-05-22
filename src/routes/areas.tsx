import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { areaCounts } from "@/lib/listings";
import { ArrowUpRight } from "lucide-react";

export const Route = createFileRoute("/areas")({
  head: () => ({
    meta: [
      { title: "Neighbourhoods — Belagavi Estates" },
      { name: "description", content: "Explore every neighbourhood we cover in Belagavi, from Tilakwadi to Sahyadri Nagar." },
    ],
  }),
  component: Areas,
});

function Areas() {
  const areas = areaCounts();
  // group by first letter
  const groups = new Map<string, [string, number][]>();
  areas.forEach(([a, n]) => {
    const k = a[0].toUpperCase();
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push([a, n]);
  });
  const sortedKeys = [...groups.keys()].sort();

  return (
    <div className="min-h-screen pt-16">
      <SiteHeader />
      <section className="mx-auto max-w-[1400px] px-6 lg:px-10 pt-20 pb-16">
        <div className="text-xs uppercase tracking-[0.4em] text-gold mb-6">— The map</div>
        <h1 className="font-display text-6xl md:text-8xl leading-[0.9]">
          {areas.length} <span className="italic text-gold">neighbourhoods</span>,
          <br />one city.
        </h1>
        <p className="mt-8 max-w-2xl text-muted-foreground text-lg leading-relaxed">
          From Adarsh Nagar to Yellur — every postcode we walk, sorted alphabetically.
        </p>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 lg:px-10 pb-32">
        <div className="space-y-16">
          {sortedKeys.map((k) => (
            <div key={k}>
              <div className="flex items-baseline gap-6 mb-6 hairline pt-6">
                <div className="font-display text-7xl text-gold">{k}</div>
                <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                  {groups.get(k)!.length} neighbourhood{groups.get(k)!.length > 1 ? "s" : ""}
                </div>
              </div>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-px bg-border/30">
                {groups.get(k)!.map(([a, n]) => (
                  <Link key={a} to="/listings" search={{ area: a } as any}
                    className="group bg-background p-5 flex items-start justify-between hover:bg-card transition-colors">
                    <div>
                      <div className="text-lg group-hover:text-gold transition-colors">{a}</div>
                      <div className="text-xs text-muted-foreground mt-1 font-mono">{n} listings</div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-muted-foreground/40 group-hover:text-gold transition-colors" />
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
