import { Link } from "@tanstack/react-router";

export function SiteHeader() {
  return (
    <header className="fixed top-0 inset-x-0 z-50 backdrop-blur-md bg-background/60 border-b border-border/40">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="font-display text-2xl tracking-tight">
            Belag<span className="text-gold italic">a</span>vi
          </span>
          <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-1">Estates</span>
        </Link>
        <nav className="hidden md:flex items-center gap-9 text-sm">
          <Link to="/" className="hover:text-gold transition-colors" activeOptions={{ exact: true }} activeProps={{ className: "text-gold" }}>Home</Link>
          <Link to="/listings" className="hover:text-gold transition-colors" activeProps={{ className: "text-gold" }}>Listings</Link>
          <Link to="/areas" className="hover:text-gold transition-colors" activeProps={{ className: "text-gold" }}>Neighbourhoods</Link>
          <Link to="/about" className="hover:text-gold transition-colors" activeProps={{ className: "text-gold" }}>About</Link>
          <Link to="/contact" className="hover:text-gold transition-colors" activeProps={{ className: "text-gold" }}>Contact</Link>
        </nav>
        <Link
          to="/contact"
          className="hidden md:inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] border border-gold/40 text-gold px-4 py-2 rounded-full hover:bg-gold hover:text-primary-foreground transition-all"
        >
          Book a viewing
        </Link>
      </div>
    </header>
  );
}
