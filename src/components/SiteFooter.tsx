export function SiteFooter() {
  return (
    <footer className="relative mt-32 border-t border-border/40 bg-card/40">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10 py-16 grid md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <div className="font-display text-4xl">Belag<span className="text-gold italic">a</span>vi Estates</div>
          <p className="mt-4 text-muted-foreground max-w-md text-sm leading-relaxed">
            A curated registry of land, homes and commercial property across 300+ neighbourhoods
            of Belagavi — verified, walked, and photographed by hand.
          </p>
        </div>
        <div>
          <div className="text-xs uppercase tracking-[0.3em] text-gold mb-4">Office</div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Club Road, Tilakwadi<br />Belagavi, Karnataka 590006<br />India
          </p>
        </div>
        <div>
          <div className="text-xs uppercase tracking-[0.3em] text-gold mb-4">Reach us</div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            +91 90000 00000<br />hello@belagaviestates.in<br />Mon–Sat · 10am–7pm
          </p>
        </div>
      </div>
      <div className="border-t border-border/40 py-6 text-center text-xs text-muted-foreground font-mono">
        © {new Date().getFullYear()} Belagavi Estates · Crafted with care in the foothills of the Ghats
      </div>
    </footer>
  );
}
