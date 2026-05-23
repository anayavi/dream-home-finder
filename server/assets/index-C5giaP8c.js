import { H as jsxRuntimeExports } from "./server-ojcDi70z.js";
import { m as listings, d as areaCounts, t as typeCounts, f as catComm, g as catFlat, h as catPlot, e as catBung, j as hero, L as Link } from "./router-qstrdJJ-.js";
import { a as SiteHeader, S as SiteFooter } from "./SiteFooter-CCgBBJKa.js";
import { L as ListingCard } from "./ListingCard-Pr1LQzAe.js";
import { c as createLucideIcon } from "./createLucideIcon-DYosdfJ4.js";
import { A as ArrowUpRight } from "./arrow-up-right-5NYKcTwQ.js";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
import "./ruler-BvAyjmYf.js";
const __iconNode = [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
];
const ArrowRight = createLucideIcon("arrow-right", __iconNode);
const catImages = {
  Bungalow: catBung,
  Plot: catPlot,
  Flat: catFlat,
  Commercial: catComm
};
function Home() {
  const total = listings.length;
  const areas = areaCounts();
  const types = typeCounts().filter(([t]) => catImages[t]);
  const featured = listings.filter((l) => l.price_val && l.landmark).slice(0, 6);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(SiteHeader, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "relative h-[100svh] min-h-[720px] w-full overflow-hidden", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: hero, alt: "Belagavi at twilight, foothills of the Western Ghats", width: 1920, height: 1280, className: "absolute inset-0 w-full h-full object-cover scale-105" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/40 to-foreground/20" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-0 bg-foreground/20" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 mx-auto max-w-[1400px] px-6 lg:px-10 h-full flex flex-col justify-end pb-24", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 text-xs uppercase tracking-[0.4em] text-gold animate-rise", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "h-px w-12 bg-gold" }),
          " Est. 2014 · Belagavi · Karnataka"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "mt-8 font-display text-[14vw] md:text-[8.5vw] lg:text-[7rem] leading-[0.9] tracking-tighter animate-rise", style: {
          animationDelay: ".1s"
        }, children: [
          "Land where the",
          /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "italic text-gold", children: "Ghats" }),
          " come down",
          /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
          "to meet the city."
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-10 max-w-xl text-base md:text-lg text-cream/80 leading-relaxed animate-rise", style: {
          animationDelay: ".2s"
        }, children: [
          "A hand-walked registry of ",
          total.toLocaleString(),
          " plots, bungalows, flats and commercial spaces across ",
          areas.length,
          "+ neighbourhoods of Belagavi."
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-12 flex flex-wrap items-center gap-4 animate-rise", style: {
          animationDelay: ".3s"
        }, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/listings", className: "group inline-flex items-center gap-3 bg-gradient-gold text-primary-foreground px-7 py-4 rounded-full text-sm uppercase tracking-[0.2em] font-medium hover:scale-[1.02] transition-transform", children: [
            "Explore the registry ",
            /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "w-4 h-4 group-hover:translate-x-1 transition-transform" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/areas", className: "inline-flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-cream/90 border-b border-cream/30 pb-1 hover:text-gold hover:border-gold transition-colors", children: "Browse by neighbourhood" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute bottom-0 inset-x-0 z-10 border-t border-gold/20 backdrop-blur-md bg-background/30", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mx-auto max-w-[1400px] px-6 lg:px-10 grid grid-cols-2 md:grid-cols-4 divide-x divide-border/40", children: [["Properties", total.toLocaleString()], ["Neighbourhoods", `${areas.length}+`], ["Categories", `${types.length + 4}`], ["Years verifying", "11"]].map(([k, v]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-6 px-4 first:pl-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-display text-4xl text-gold", children: v }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-1", children: k })
      ] }, k)) }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "border-y border-border/40 overflow-hidden bg-card/30 py-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex whitespace-nowrap animate-marquee gap-12 font-display text-3xl text-muted-foreground/70", children: [...areas.slice(0, 30), ...areas.slice(0, 30)].map(([a], idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-12", children: [
      a,
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-gold", children: "✦" })
    ] }, idx)) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mx-auto max-w-[1400px] px-6 lg:px-10 py-32", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid lg:grid-cols-12 gap-12 items-end mb-20", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "lg:col-span-7", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs uppercase tracking-[0.4em] text-gold mb-6", children: "— The collection" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "font-display text-5xl md:text-7xl leading-[0.95]", children: [
            "Four ways to put down",
            /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
            "roots in ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "italic", children: "Belagavi" }),
            "."
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "lg:col-span-5 text-muted-foreground leading-relaxed", children: "From red-soil plots above Sambra to G+1 bungalows in Tilakwadi, every listing is inspected on foot, photographed at golden hour, and cross-checked against CTS and NA records before it enters the registry." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid md:grid-cols-2 lg:grid-cols-4 gap-5", children: types.map(([t, n]) => /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/listings", search: {
        type: t
      }, className: "group relative aspect-[3/4] overflow-hidden rounded-lg border border-border/40 hover:border-gold/60 transition-all", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: catImages[t], alt: t, width: 1024, height: 1280, loading: "lazy", className: "absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/40 to-transparent" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "absolute inset-0 p-6 flex flex-col justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-xs text-cream/90", children: String(n).padStart(3, "0") }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowUpRight, { className: "w-5 h-5 text-cream opacity-0 group-hover:opacity-100 transition-opacity" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-cream", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] uppercase tracking-[0.3em] text-cream/80 mb-2", children: "Category" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-display text-3xl", children: t })
          ] })
        ] })
      ] }, t)) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mx-auto max-w-[1400px] px-6 lg:px-10 py-20", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-end justify-between mb-12", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs uppercase tracking-[0.4em] text-gold mb-4", children: "— Recently verified" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-5xl md:text-6xl leading-[0.95]", children: "From the registry" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/listings", className: "hidden md:inline-flex items-center gap-2 text-sm uppercase tracking-[0.2em] border-b border-gold/40 pb-1 text-gold hover:gap-3 transition-all", children: [
          "See all ",
          total,
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "w-4 h-4" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid md:grid-cols-2 lg:grid-cols-3 gap-5", children: featured.map((l, idx) => /* @__PURE__ */ jsxRuntimeExports.jsx(ListingCard, { l, i: listings.indexOf(l) }, idx)) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "relative mx-auto max-w-[1400px] px-6 lg:px-10 py-32", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid lg:grid-cols-12 gap-12 mb-16", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "lg:col-span-5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs uppercase tracking-[0.4em] text-gold mb-6", children: "— Neighbourhoods" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-5xl md:text-6xl leading-[0.95]", children: "The city, mapped by the streets we know." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "lg:col-span-5 lg:col-start-8 text-muted-foreground leading-relaxed self-end", children: "Every postcode in Belagavi has its own character — the quiet of Sahyadri Nagar, the bustle of Tilakwadi, the new builds rising past Mahantesh Nagar. Start where your story begins." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-px bg-border/30", children: areas.slice(0, 24).map(([a, n]) => /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/listings", search: {
        area: a
      }, className: "group bg-background p-6 hover:bg-card transition-colors flex items-start justify-between gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-display text-2xl group-hover:text-gold transition-colors", children: a }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-muted-foreground mt-1", children: [
            n,
            " listings"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowUpRight, { className: "w-4 h-4 text-muted-foreground/40 group-hover:text-gold group-hover:rotate-12 transition-all shrink-0 mt-1" })
      ] }, a)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-12 text-center", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/areas", className: "inline-flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-gold border-b border-gold/40 pb-1 hover:gap-3 transition-all", children: [
        "All ",
        areas.length,
        " neighbourhoods ",
        /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "w-4 h-4" })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "mx-auto max-w-[1400px] px-6 lg:px-10 py-32", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative overflow-hidden rounded-2xl border border-gold/30 bg-card p-12 md:p-20 grain", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute -top-32 -right-32 w-96 h-96 bg-gradient-gold opacity-20 blur-3xl rounded-full" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative max-w-2xl", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs uppercase tracking-[0.4em] text-gold mb-6", children: "— Personal service" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "font-display text-5xl md:text-7xl leading-[0.95]", children: [
          "Tell us what",
          /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
          "you're looking for."
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-8 text-muted-foreground text-lg leading-relaxed", children: "We'll walk the property, verify the paperwork and send you a private file — usually within seventy-two hours." }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-10 flex flex-wrap gap-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/contact", className: "inline-flex items-center gap-3 bg-gradient-gold text-primary-foreground px-7 py-4 rounded-full text-sm uppercase tracking-[0.2em]", children: [
            "Start a private brief ",
            /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "w-4 h-4" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/listings", className: "inline-flex items-center gap-2 text-sm uppercase tracking-[0.2em] border border-border px-7 py-4 rounded-full hover:border-gold hover:text-gold transition-colors", children: "Browse the registry" })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(SiteFooter, {})
  ] });
}
export {
  Home as component
};
