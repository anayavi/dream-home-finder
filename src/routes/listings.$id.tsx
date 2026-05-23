import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { listings, listingId, formatPrice, imageForType } from "@/lib/listings";
import { ArrowLeft, MapPin, Compass, Ruler, FileText, Calendar, Sparkles } from "lucide-react";

export const Route = createFileRoute("/listings/$id")({
  loader: ({ params }) => {
    const idx = listings.findIndex((l, i) => listingId(l, i) === params.id);
    if (idx === -1) throw notFound();
    return { idx, l: listings[idx] };
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [
      { title: `${loaderData.l.type_norm} in ${loaderData.l.area_norm} — Belagavi Estates` },
      { name: "description", content: `${loaderData.l.type_norm} · ${loaderData.l.size ?? ""} · ${formatPrice(loaderData.l)}. ${loaderData.l.landmark ?? ""}`.slice(0, 160) },
    ] : [],
  }),
  notFoundComponent: () => (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="font-display text-6xl mb-4">Listing not found.</div>
        <Link to="/listings" className="text-gold underline">Back to the registry</Link>
      </div>
    </div>
  ),
  component: Detail,
});

function Detail() {
  const { idx, l } = Route.useLoaderData();
  const related = listings.filter((x, i) => i !== idx && x.area_norm === l.area_norm).slice(0, 3);

  const facts = [
    { icon: Ruler, label: "Size", value: l.size },
    { icon: Compass, label: "Direction", value: l.direction },
    { icon: FileText, label: "Legal", value: l.legal },
    { icon: Calendar, label: "Verified", value: l.date && l.date !== "pending" ? new Date(l.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Pending verification" },
  ].filter((f) => f.value);

  return (
    <div className="min-h-screen pt-16">
      <SiteHeader />

      <section className="mx-auto max-w-[1400px] px-6 lg:px-10 pt-12">
        <Link to="/listings" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-muted-foreground hover:text-gold transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to the registry
        </Link>

        <div className="mt-8 relative aspect-[21/9] rounded-2xl overflow-hidden border border-border/60">
          <img
            src={imageForType(l.type_norm)}
            alt={`${l.type_norm} in ${l.area_norm}`}
            width={1920}
            height={820}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/10 to-transparent" />
          <div className="absolute bottom-5 left-5 inline-flex items-center gap-2 bg-background/80 backdrop-blur px-3 py-1.5 rounded-full text-[10px] uppercase tracking-[0.3em] text-gold border border-gold/30">
            Representative image · {l.type_norm}
          </div>
        </div>

        <div className="mt-10 grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7">
            <div className="text-xs uppercase tracking-[0.4em] text-gold mb-4">{l.type_norm} · № {String(idx + 1).padStart(4, "0")}</div>
            <h1 className="font-display text-6xl md:text-8xl leading-[0.9]">{l.area_norm}</h1>
            {l.landmark && (
              <p className="mt-6 text-lg text-muted-foreground flex items-start gap-2 max-w-2xl">
                <MapPin className="w-5 h-5 text-gold mt-1 shrink-0" /> {l.landmark}
              </p>
            )}

            <div className="mt-12 hairline pt-8 grid sm:grid-cols-2 gap-6">
              {facts.map((f) => (
                <div key={f.label} className="flex items-start gap-3">
                  <f.icon className="w-5 h-5 text-gold mt-0.5" />
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-1">{f.label}</div>
                    <div className="text-base">{f.value}</div>
                  </div>
                </div>
              ))}
            </div>

            {l.additional && (
              <div className="mt-12 hairline pt-8">
                <div className="text-xs uppercase tracking-[0.3em] text-gold mb-4 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5" /> Notes from the visit
                </div>
                <p className="font-display text-3xl leading-snug">{l.additional}</p>
              </div>
            )}
          </div>

          {/* Sticky price card */}
          <aside className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="relative overflow-hidden rounded-2xl border border-gold/30 bg-card p-10 shadow-elev grain">
              <div className="absolute -top-20 -right-20 w-72 h-72 bg-gradient-gold opacity-15 blur-3xl rounded-full" />
              <div className="relative">
                <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-3">Asking</div>
                <div className="font-display text-6xl text-gold leading-none">{formatPrice(l)}</div>
                <div className="mt-2 text-sm text-muted-foreground">
                  {l.price_unit === "per_sqft" ? "per square foot" :
                   l.price_unit === "per_gunta" ? "per gunta" :
                   l.price_unit === "per_acre" ? "per acre" : "all-in"}
                </div>

                <div className="mt-10 space-y-3">
                  <Link to="/contact" className="block w-full text-center bg-gradient-gold text-primary-foreground py-4 rounded-full text-sm uppercase tracking-[0.2em] hover:scale-[1.01] transition-transform">
                    Request private viewing
                  </Link>
                  <a href="tel:+919000000000" className="block w-full text-center border border-border py-4 rounded-full text-sm uppercase tracking-[0.2em] hover:border-gold hover:text-gold transition-colors">
                    Call the desk
                  </a>
                </div>

                <div className="mt-10 pt-6 border-t border-border/40 text-xs text-muted-foreground leading-relaxed">
                  All listings cross-checked against CTS and NA records. Site visit arranged within 72 hours.
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-[1400px] px-6 lg:px-10 mt-32">
          <div className="text-xs uppercase tracking-[0.4em] text-gold mb-4">— Also in {l.area_norm}</div>
          <h2 className="font-display text-4xl md:text-5xl mb-10">Nearby in the registry</h2>
          <div className="grid md:grid-cols-3 gap-5">
            {related.map((x) => {
              const i = listings.indexOf(x);
              return (
                <Link key={i} to="/listings/$id" params={{ id: listingId(x, i) }}
                  className="group block p-6 bg-card border border-border/50 rounded-lg hover:border-gold/50 transition-all">
                  <div className="text-[10px] uppercase tracking-[0.25em] text-gold mb-2">{x.type_norm}</div>
                  <div className="font-display text-2xl mb-2">{x.area_norm}</div>
                  <div className="text-sm text-muted-foreground">{x.size}</div>
                  <div className="mt-4 font-display text-xl text-gold">{formatPrice(x)}</div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <SiteFooter />
    </div>
  );
}
