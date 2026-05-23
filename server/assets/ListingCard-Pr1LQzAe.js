import { H as jsxRuntimeExports } from "./server-ojcDi70z.js";
import { k as imageForType, L as Link, i as formatPrice, l as listingId } from "./router-qstrdJJ-.js";
import { R as Ruler, C as Compass, M as MapPin } from "./ruler-BvAyjmYf.js";
function ListingCard({ l, i }) {
  const img = imageForType(l.type_norm);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Link,
    {
      to: "/listings/$id",
      params: { id: listingId(l, i) },
      className: "group relative block bg-card border border-border/50 rounded-lg overflow-hidden hover:border-gold/60 transition-all duration-500 hover:-translate-y-1 hover:shadow-elev",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative aspect-[4/3] overflow-hidden bg-muted", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "img",
            {
              src: img,
              alt: `${l.type_norm} in ${l.area_norm}`,
              width: 800,
              height: 600,
              loading: "lazy",
              className: "absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-0 bg-gradient-to-t from-background/80 via-background/10 to-transparent" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute top-3 left-3 inline-flex items-center gap-2 bg-background/80 backdrop-blur px-3 py-1 rounded-full text-[10px] uppercase tracking-[0.25em] text-gold border border-gold/30", children: l.type_norm }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute bottom-3 right-3 bg-gradient-gold text-primary-foreground px-3 py-1.5 rounded-full font-display text-base whitespace-nowrap shadow-elev", children: formatPrice(l) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-5 border-b border-border/40", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-display text-2xl leading-tight", children: l.area_norm }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5 space-y-3 text-sm text-muted-foreground", children: [
          l.size && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Ruler, { className: "w-3.5 h-3.5 text-gold/80" }),
            l.size
          ] }),
          l.direction && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { className: "w-3.5 h-3.5 text-gold/80" }),
            "Facing ",
            l.direction.toLowerCase()
          ] }),
          l.landmark && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-3.5 h-3.5 text-gold/80 mt-0.5 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "line-clamp-2", children: l.landmark })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-5 pb-5 flex items-center justify-between text-xs", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-muted-foreground/70", children: [
            "№ ",
            String(i + 1).padStart(4, "0")
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-gold opacity-0 group-hover:opacity-100 transition-opacity", children: "View detail →" })
        ] })
      ]
    }
  );
}
export {
  ListingCard as L
};
