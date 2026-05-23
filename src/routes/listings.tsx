import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ListingCard } from "@/components/ListingCard";
import { listings, allTypes, allAreas, PRICE_BUCKETS } from "@/lib/listings";
import { Search, X } from "lucide-react";

type SearchParams = { type?: string; area?: string; q?: string; min?: number; max?: number };

export const Route = createFileRoute("/listings")({
  validateSearch: (s: Record<string, unknown>): SearchParams => ({
    type: typeof s.type === "string" ? s.type : undefined,
    area: typeof s.area === "string" ? s.area : undefined,
    q: typeof s.q === "string" ? s.q : undefined,
    min: typeof s.min === "number" ? s.min : s.min ? Number(s.min) || undefined : undefined,
    max: typeof s.max === "number" ? s.max : s.max ? Number(s.max) || undefined : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Listings — Belagavi Estates" },
      { name: "description", content: "Browse 1,400+ verified plots, bungalows, flats and commercial properties across Belagavi. Filter by price, type and neighbourhood." },
    ],
  }),
  component: Listings,
});

function Listings() {
  const sp = Route.useSearch();
  const nav = Route.useNavigate();
  const [q, setQ] = useState(sp.q ?? "");
  const [visible, setVisible] = useState(36);

  const filtered = useMemo(() => {
    const needle = (sp.q || "").toLowerCase().trim();
    return listings.filter((l) => {
      if (sp.type && l.type_norm !== sp.type) return false;
      if (sp.area && l.area_norm !== sp.area) return false;
      if (sp.min != null && (l.price_val == null || l.price_val < sp.min)) return false;
      if (sp.max != null && (l.price_val == null || l.price_val > sp.max)) return false;
      if (needle) {
        const hay = `${l.type_norm} ${l.area_norm} ${l.landmark ?? ""} ${l.size ?? ""} ${l.additional ?? ""}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [sp]);

  const update = (patch: Partial<SearchParams>) => {
    nav({ search: (prev: SearchParams) => ({ ...prev, ...patch }) });
    setVisible(36);
  };

  const active = !!(sp.type || sp.area || sp.q || sp.min != null || sp.max != null);
  const maxOptions = PRICE_BUCKETS.filter((b) => sp.min == null || b.value > sp.min);
  const minOptions = PRICE_BUCKETS.filter((b) => sp.max == null || b.value < sp.max);

  return (
    <div className="min-h-screen pt-16">
      <SiteHeader />

      <section className="mx-auto max-w-[1400px] px-6 lg:px-10 pt-20 pb-10">
        <div className="text-xs uppercase tracking-[0.4em] text-gold mb-6">— The registry</div>
        <h1 className="font-display text-6xl md:text-8xl leading-[0.9]">
          {filtered.length.toLocaleString()} <span className="italic text-gold">properties</span>
          <br />in Belagavi.
        </h1>
      </section>

      {/* Filter bar */}
      <section className="sticky top-16 z-40 bg-background/85 backdrop-blur-md border-y border-border/40">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-4 flex flex-wrap items-center gap-3">
          <form
            onSubmit={(e) => { e.preventDefault(); update({ q: q || undefined }); }}
            className="flex items-center gap-2 bg-card rounded-full px-4 py-2 border border-border flex-1 min-w-[200px] max-w-md"
          >
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search size, landmark, area…"
              className="bg-transparent outline-none text-sm flex-1 placeholder:text-muted-foreground"
            />
          </form>
          <select
            value={sp.type ?? ""}
            onChange={(e) => update({ type: e.target.value || undefined })}
            className="bg-card border border-border rounded-full px-4 py-2 text-sm outline-none hover:border-gold/60 transition-colors"
          >
            <option value="">All types</option>
            {allTypes.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <select
            value={sp.area ?? ""}
            onChange={(e) => update({ area: e.target.value || undefined })}
            className="bg-card border border-border rounded-full px-4 py-2 text-sm outline-none hover:border-gold/60 transition-colors max-w-[200px]"
          >
            <option value="">All neighbourhoods</option>
            {allAreas.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>

          {/* Price range */}
          <div className="flex items-center gap-2 bg-card border border-border rounded-full px-2 py-1">
            <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground pl-2">Price</span>
            <select
              value={sp.min ?? ""}
              onChange={(e) => update({ min: e.target.value ? Number(e.target.value) : undefined })}
              className="bg-transparent text-sm outline-none px-2 py-1 hover:text-gold transition-colors"
              aria-label="Minimum price"
            >
              <option value="">Min</option>
              {minOptions.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
            </select>
            <span className="text-muted-foreground">–</span>
            <select
              value={sp.max ?? ""}
              onChange={(e) => update({ max: e.target.value ? Number(e.target.value) : undefined })}
              className="bg-transparent text-sm outline-none px-2 py-1 hover:text-gold transition-colors"
              aria-label="Maximum price"
            >
              <option value="">Max</option>
              {maxOptions.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
            </select>
          </div>

          {active && (
            <button onClick={() => { setQ(""); nav({ search: {} }); }}
              className="inline-flex items-center gap-1 text-xs uppercase tracking-widest text-gold hover:text-cream transition-colors">
              <X className="w-3 h-3" /> Clear
            </button>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 lg:px-10 py-12">
        {filtered.length === 0 ? (
          <div className="text-center py-32">
            <div className="font-display text-4xl mb-4">Nothing matches — yet.</div>
            <p className="text-muted-foreground">Try widening your filters or get in touch for a private brief.</p>
            <Link to="/contact" className="mt-8 inline-block text-gold border-b border-gold/40 pb-1 text-sm uppercase tracking-widest">Contact us</Link>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.slice(0, visible).map((l) => (
                <ListingCard key={listings.indexOf(l)} l={l} i={listings.indexOf(l)} />
              ))}
            </div>
            {visible < filtered.length && (
              <div className="mt-16 text-center">
                <button onClick={() => setVisible((v) => v + 48)}
                  className="inline-flex items-center gap-2 border border-gold/40 text-gold px-7 py-4 rounded-full text-sm uppercase tracking-[0.2em] hover:bg-gold hover:text-primary-foreground transition-all">
                  Show more · {filtered.length - visible} remaining
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <SiteFooter />
    </div>
  );
}
