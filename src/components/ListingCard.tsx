import { Link } from "@tanstack/react-router";
import type { Listing } from "@/lib/listings";
import { formatPrice, listingId, imageForType } from "@/lib/listings";
import { MapPin, Compass, Ruler } from "lucide-react";

export function ListingCard({ l, i }: { l: Listing; i: number }) {
  const img = imageForType(l.type_norm);
  return (
    <Link
      to="/listings/$id"
      params={{ id: listingId(l, i) }}
      className="group relative block bg-card border border-border/50 rounded-lg overflow-hidden hover:border-gold/60 transition-all duration-500 hover:-translate-y-1 hover:shadow-elev"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={img}
          alt={`${l.type_norm} in ${l.area_norm}`}
          width={800}
          height={600}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/10 to-transparent" />
        <div className="absolute top-3 left-3 inline-flex items-center gap-2 bg-background/80 backdrop-blur px-3 py-1 rounded-full text-[10px] uppercase tracking-[0.25em] text-gold border border-gold/30">
          {l.type_norm}
        </div>
        <div className="absolute bottom-3 right-3 bg-gradient-gold text-primary-foreground px-3 py-1.5 rounded-full font-display text-base whitespace-nowrap shadow-elev">
          {formatPrice(l)}
        </div>
      </div>

      <div className="p-5 border-b border-border/40">
        <div className="font-display text-2xl leading-tight">{l.area_norm}</div>
      </div>
      <div className="p-5 space-y-3 text-sm text-muted-foreground">
        {l.size && (
          <div className="flex items-center gap-2"><Ruler className="w-3.5 h-3.5 text-gold/80" />{l.size}</div>
        )}
        {l.direction && (
          <div className="flex items-center gap-2"><Compass className="w-3.5 h-3.5 text-gold/80" />Facing {l.direction.toLowerCase()}</div>
        )}
        {l.landmark && (
          <div className="flex items-start gap-2"><MapPin className="w-3.5 h-3.5 text-gold/80 mt-0.5 shrink-0" /><span className="line-clamp-2">{l.landmark}</span></div>
        )}
      </div>
      <div className="px-5 pb-5 flex items-center justify-between text-xs">
        <span className="font-mono text-muted-foreground/70">№ {String(i + 1).padStart(4, "0")}</span>
        <span className="text-gold opacity-0 group-hover:opacity-100 transition-opacity">View detail →</span>
      </div>
    </Link>
  );
}
