import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Belagavi Estates" },
      { name: "description", content: "How we verify, photograph and curate property in Belagavi." },
    ],
  }),
  component: About,
});

function About() {
  return (
    <div className="min-h-screen pt-16">
      <SiteHeader />
      <section className="mx-auto max-w-[1100px] px-6 lg:px-10 pt-24 pb-32">
        <div className="text-xs uppercase tracking-[0.4em] text-gold mb-6">— Our practice</div>
        <h1 className="font-display text-6xl md:text-8xl leading-[0.9]">
          We walk every<br /><span className="italic text-gold">property</span> we list.
        </h1>
        <div className="mt-16 prose-lg max-w-none space-y-8 text-lg leading-relaxed text-muted-foreground">
          <p>
            Belagavi Estates began in 2014 as a single notebook — a list of plots and
            bungalows that one of our founders had seen, walked, and could vouch for.
            Eleven years on, the notebook has become a registry of more than 1,400
            properties across 300+ neighbourhoods, but the principle hasn't changed.
          </p>
          <p>
            Every entry is inspected on foot. The size is measured, the direction
            verified with a compass, the paperwork cross-checked against CTS and NA
            records. Then it's photographed — preferably at golden hour, never with
            a wide-angle lens that lies about the room.
          </p>
          <p>
            We list plots in Mahantesh Nagar that we'd buy for our own families. We
            list bungalows in Tilakwadi we've watched go up over three monsoons. We
            list shops on Bauxite Road because we know the owner's grandfather.
          </p>
          <p className="font-display text-3xl text-foreground not-italic">
            The registry is honest, hand-walked, and held to the same standard we'd
            hold for a friend.
          </p>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
