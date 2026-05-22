import { Link } from "@tanstack/react-router";
import type { Listing } from "@/lib/listings";
import { formatPrice, listingId } from "@/lib/listings";
import { MapPin, Compass, Ruler } from "lucide-react";

export function ListingCard({ l, i }: { l: Listing; i: number }) {
  return (
    <Link
      to="/listings/$id"
      params={{ id: listingId(l, i) }}
      className="group relative block bg-card border border-border/50 rounded-lg overflow-hidden hover:border-gold/50 transition-all duration-500 hover:-translate-y-1 hover:shadow-elev"
    >
      <div className="flex items-start justify-between p-5 border-b border-border/40">
        <div>
          <div className="text-[10px] uppercase tracking-[0.25em] text-gold mb-1">{l.type_norm}</div>
          <div className="font-display text-2xl leading-tight">{l.area_norm}</div>
        </div>
        <div className="text-right">
          <div className="font-display text-xl text-gold whitespace-nowrap">{formatPrice(l)}</div>
        </div>
      </div>
      <div className="p-5 space-y-3 text-sm text-muted-foreground">
        {l.size && (
          <div className="flex items-center gap-2"><Ruler className="w-3.5 h-3.5 text-gold/70" />{l.size}</div>
        )}
        {l.direction && (
          <div className="flex items-center gap-2"><Compass className="w-3.5 h-3.5 text-gold/70" />Facing {l.direction.toLowerCase()}</div>
        )}
        {l.landmark && (
          <div className="flex items-start gap-2"><MapPin className="w-3.5 h-3.5 text-gold/70 mt-0.5 shrink-0" /><span className="line-clamp-2">{l.landmark}</span></div>
        )}
      </div>
      <div className="px-5 pb-5 flex items-center justify-between text-xs">
        <span className="font-mono text-muted-foreground/70">№ {String(i + 1).padStart(4, "0")}</span>
        <span className="text-gold opacity-0 group-hover:opacity-100 transition-opacity">View detail →</span>
      </div>
    </Link>
  );
}
