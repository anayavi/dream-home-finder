import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ListingCard } from "@/components/ListingCard";
import { listings, areaCounts, typeCounts } from "@/lib/listings";
import hero from "@/assets/hero-belagavi.jpg";
import catBung from "@/assets/cat-bungalow.jpg";
import catPlot from "@/assets/cat-plot.jpg";
import catFlat from "@/assets/cat-flat.jpg";
import catComm from "@/assets/cat-commercial.jpg";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Belagavi Estates — Land, Homes & Commercial Property in Belagavi" },
      { name: "description", content: "A curated registry of 1,400+ verified properties across 300+ neighbourhoods of Belagavi. Plots, bungalows, flats and commercial spaces." },
      { property: "og:title", content: "Belagavi Estates" },
      { property: "og:description", content: "1,400+ verified properties across Belagavi." },
    ],
  }),
  component: Home,
});

const catImages: Record<string, string> = {
  Bungalow: catBung, Plot: catPlot, Flat: catFlat, Commercial: catComm,
};

function Home() {
  const total = listings.length;
  const areas = areaCounts();
  const types = typeCounts().filter(([t]) => catImages[t]);
  const featured = listings.filter((l) => l.price_val && l.landmark).slice(0, 6);

  return (
    <div className="min-h-screen">
      <SiteHeader />

      {/* HERO */}
      <section className="relative h-[100svh] min-h-[720px] w-full overflow-hidden">
        <img src={hero} alt="Belagavi at twilight, foothills of the Western Ghats" width={1920} height={1280} className="absolute inset-0 w-full h-full object-cover scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/40 to-foreground/20" />
        <div className="absolute inset-0 bg-foreground/20" />

        <div className="relative z-10 mx-auto max-w-[1400px] px-6 lg:px-10 h-full flex flex-col justify-end pb-24">
          <div className="flex items-center gap-3 text-xs uppercase tracking-[0.4em] text-gold animate-rise">
            <span className="h-px w-12 bg-gold" /> Est. 2014 · Belagavi · Karnataka
          </div>
          <h1 className="mt-8 font-display text-[14vw] md:text-[8.5vw] lg:text-[7rem] leading-[0.9] tracking-tighter animate-rise" style={{animationDelay:'.1s'}}>
            Land where the<br />
            <span className="italic text-gold">Ghats</span> come down
            <br />to meet the city.
          </h1>
          <p className="mt-10 max-w-xl text-base md:text-lg text-cream/80 leading-relaxed animate-rise" style={{animationDelay:'.2s'}}>
            A hand-walked registry of {total.toLocaleString()} plots, bungalows, flats and
            commercial spaces across {areas.length}+ neighbourhoods of Belagavi.
          </p>

          <div className="mt-12 flex flex-wrap items-center gap-4 animate-rise" style={{animationDelay:'.3s'}}>
            <Link to="/listings" className="group inline-flex items-center gap-3 bg-gradient-gold text-primary-foreground px-7 py-4 rounded-full text-sm uppercase tracking-[0.2em] font-medium hover:scale-[1.02] transition-transform">
              Explore the registry <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/areas" className="inline-flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-cream/90 border-b border-cream/30 pb-1 hover:text-gold hover:border-gold transition-colors">
              Browse by neighbourhood
            </Link>
          </div>
        </div>

        {/* Stat strip */}
        <div className="absolute bottom-0 inset-x-0 z-10 border-t border-gold/20 backdrop-blur-md bg-background/30">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid grid-cols-2 md:grid-cols-4 divide-x divide-border/40">
            {[
              ["Properties", total.toLocaleString()],
              ["Neighbourhoods", `${areas.length}+`],
              ["Categories", `${types.length + 4}`],
              ["Years verifying", "11"],
            ].map(([k, v]) => (
              <div key={k} className="py-6 px-4 first:pl-0">
                <div className="font-display text-4xl text-gold">{v}</div>
                <div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-1">{k}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MARQUEE of neighbourhoods */}
      <section className="border-y border-border/40 overflow-hidden bg-card/30 py-6">
        <div className="flex whitespace-nowrap animate-marquee gap-12 font-display text-3xl text-muted-foreground/70">
          {[...areas.slice(0, 30), ...areas.slice(0, 30)].map(([a], idx) => (
            <span key={idx} className="flex items-center gap-12">
              {a} <span className="text-gold">✦</span>
            </span>
          ))}
        </div>
      </section>

      {/* INTRO + categories */}
      <section className="mx-auto max-w-[1400px] px-6 lg:px-10 py-32">
        <div className="grid lg:grid-cols-12 gap-12 items-end mb-20">
          <div className="lg:col-span-7">
            <div className="text-xs uppercase tracking-[0.4em] text-gold mb-6">— The collection</div>
            <h2 className="font-display text-5xl md:text-7xl leading-[0.95]">
              Four ways to put down<br />roots in <span className="italic">Belagavi</span>.
            </h2>
          </div>
          <p className="lg:col-span-5 text-muted-foreground leading-relaxed">
            From red-soil plots above Sambra to G+1 bungalows in Tilakwadi, every listing is
            inspected on foot, photographed at golden hour, and cross-checked against CTS and
            NA records before it enters the registry.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {types.map(([t, n]) => (
            <Link key={t} to="/listings" search={{ type: t } as any}
              className="group relative aspect-[3/4] overflow-hidden rounded-lg border border-border/40 hover:border-gold/60 transition-all">
              <img src={catImages[t]} alt={t} width={1024} height={1280} loading="lazy"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/40 to-transparent" />
              <div className="absolute inset-0 p-6 flex flex-col justify-between">
                <div className="flex items-start justify-between">
                  <span className="font-mono text-xs text-cream/90">{String(n).padStart(3, "0")}</span>
                  <ArrowUpRight className="w-5 h-5 text-cream opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="text-cream">
                  <div className="text-[10px] uppercase tracking-[0.3em] text-cream/80 mb-2">Category</div>
                  <div className="font-display text-3xl">{t}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED listings */}
      <section className="mx-auto max-w-[1400px] px-6 lg:px-10 py-20">
        <div className="flex items-end justify-between mb-12">
          <div>
            <div className="text-xs uppercase tracking-[0.4em] text-gold mb-4">— Recently verified</div>
            <h2 className="font-display text-5xl md:text-6xl leading-[0.95]">From the registry</h2>
          </div>
          <Link to="/listings" className="hidden md:inline-flex items-center gap-2 text-sm uppercase tracking-[0.2em] border-b border-gold/40 pb-1 text-gold hover:gap-3 transition-all">
            See all {total} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featured.map((l, idx) => <ListingCard key={idx} l={l} i={listings.indexOf(l)} />)}
        </div>
      </section>

      {/* NEIGHBOURHOODS GRID */}
      <section className="relative mx-auto max-w-[1400px] px-6 lg:px-10 py-32">
        <div className="grid lg:grid-cols-12 gap-12 mb-16">
          <div className="lg:col-span-5">
            <div className="text-xs uppercase tracking-[0.4em] text-gold mb-6">— Neighbourhoods</div>
            <h2 className="font-display text-5xl md:text-6xl leading-[0.95]">
              The city, mapped by the streets we know.
            </h2>
          </div>
          <p className="lg:col-span-5 lg:col-start-8 text-muted-foreground leading-relaxed self-end">
            Every postcode in Belagavi has its own character — the quiet of Sahyadri Nagar,
            the bustle of Tilakwadi, the new builds rising past Mahantesh Nagar. Start where
            your story begins.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-px bg-border/30">
          {areas.slice(0, 24).map(([a, n]) => (
            <Link key={a} to="/listings" search={{ area: a } as any}
              className="group bg-background p-6 hover:bg-card transition-colors flex items-start justify-between gap-2">
              <div>
                <div className="font-display text-2xl group-hover:text-gold transition-colors">{a}</div>
                <div className="text-xs text-muted-foreground mt-1">{n} listings</div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-muted-foreground/40 group-hover:text-gold group-hover:rotate-12 transition-all shrink-0 mt-1" />
            </Link>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link to="/areas" className="inline-flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-gold border-b border-gold/40 pb-1 hover:gap-3 transition-all">
            All {areas.length} neighbourhoods <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-[1400px] px-6 lg:px-10 py-32">
        <div className="relative overflow-hidden rounded-2xl border border-gold/30 bg-card p-12 md:p-20 grain">
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-gradient-gold opacity-20 blur-3xl rounded-full" />
          <div className="relative max-w-2xl">
            <div className="text-xs uppercase tracking-[0.4em] text-gold mb-6">— Personal service</div>
            <h2 className="font-display text-5xl md:text-7xl leading-[0.95]">
              Tell us what<br />you're looking for.
            </h2>
            <p className="mt-8 text-muted-foreground text-lg leading-relaxed">
              We'll walk the property, verify the paperwork and send you a private file —
              usually within seventy-two hours.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/contact" className="inline-flex items-center gap-3 bg-gradient-gold text-primary-foreground px-7 py-4 rounded-full text-sm uppercase tracking-[0.2em]">
                Start a private brief <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/listings" className="inline-flex items-center gap-2 text-sm uppercase tracking-[0.2em] border border-border px-7 py-4 rounded-full hover:border-gold hover:text-gold transition-colors">
                Browse the registry
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
