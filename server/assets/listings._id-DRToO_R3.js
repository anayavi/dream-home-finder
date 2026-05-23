import { H as jsxRuntimeExports } from "./server-ojcDi70z.js";
import { a as Route, m as listings, L as Link, k as imageForType, i as formatPrice, l as listingId } from "./router-qstrdJJ-.js";
import { a as SiteHeader, S as SiteFooter } from "./SiteFooter-CCgBBJKa.js";
import { R as Ruler, C as Compass, M as MapPin } from "./ruler-BvAyjmYf.js";
import { c as createLucideIcon } from "./createLucideIcon-DYosdfJ4.js";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
const __iconNode$3 = [
  ["path", { d: "m12 19-7-7 7-7", key: "1l729n" }],
  ["path", { d: "M19 12H5", key: "x3x0zl" }]
];
const ArrowLeft = createLucideIcon("arrow-left", __iconNode$3);
const __iconNode$2 = [
  ["path", { d: "M8 2v4", key: "1cmpym" }],
  ["path", { d: "M16 2v4", key: "4m81vk" }],
  ["rect", { width: "18", height: "18", x: "3", y: "4", rx: "2", key: "1hopcy" }],
  ["path", { d: "M3 10h18", key: "8toen8" }]
];
const Calendar = createLucideIcon("calendar", __iconNode$2);
const __iconNode$1 = [
  [
    "path",
    {
      d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
      key: "1oefj6"
    }
  ],
  ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5", key: "wfsgrz" }],
  ["path", { d: "M10 9H8", key: "b1mrlr" }],
  ["path", { d: "M16 13H8", key: "t4e002" }],
  ["path", { d: "M16 17H8", key: "z1uh3a" }]
];
const FileText = createLucideIcon("file-text", __iconNode$1);
const __iconNode = [
  [
    "path",
    {
      d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
      key: "1s2grr"
    }
  ],
  ["path", { d: "M20 2v4", key: "1rf3ol" }],
  ["path", { d: "M22 4h-4", key: "gwowj6" }],
  ["circle", { cx: "4", cy: "20", r: "2", key: "6kqj1y" }]
];
const Sparkles = createLucideIcon("sparkles", __iconNode);
function Detail() {
  const {
    idx,
    l
  } = Route.useLoaderData();
  const related = listings.filter((x, i) => i !== idx && x.area_norm === l.area_norm).slice(0, 3);
  const facts = [{
    icon: Ruler,
    label: "Size",
    value: l.size
  }, {
    icon: Compass,
    label: "Direction",
    value: l.direction
  }, {
    icon: FileText,
    label: "Legal",
    value: l.legal
  }, {
    icon: Calendar,
    label: "Verified",
    value: l.date && l.date !== "pending" ? new Date(l.date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    }) : "Pending verification"
  }].filter((f) => f.value);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen pt-16", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(SiteHeader, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mx-auto max-w-[1400px] px-6 lg:px-10 pt-12", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/listings", className: "inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-muted-foreground hover:text-gold transition-colors", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "w-4 h-4" }),
        " Back to the registry"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-8 relative aspect-[21/9] rounded-2xl overflow-hidden border border-border/60", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: imageForType(l.type_norm), alt: `${l.type_norm} in ${l.area_norm}`, width: 1920, height: 820, className: "absolute inset-0 w-full h-full object-cover" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-0 bg-gradient-to-t from-background/80 via-background/10 to-transparent" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "absolute bottom-5 left-5 inline-flex items-center gap-2 bg-background/80 backdrop-blur px-3 py-1.5 rounded-full text-[10px] uppercase tracking-[0.3em] text-gold border border-gold/30", children: [
          "Representative image · ",
          l.type_norm
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-10 grid lg:grid-cols-12 gap-12 items-start", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "lg:col-span-7", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs uppercase tracking-[0.4em] text-gold mb-4", children: [
            l.type_norm,
            " · № ",
            String(idx + 1).padStart(4, "0")
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-6xl md:text-8xl leading-[0.9]", children: l.area_norm }),
          l.landmark && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-6 text-lg text-muted-foreground flex items-start gap-2 max-w-2xl", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-5 h-5 text-gold mt-1 shrink-0" }),
            " ",
            l.landmark
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-12 hairline pt-8 grid sm:grid-cols-2 gap-6", children: facts.map((f) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(f.icon, { className: "w-5 h-5 text-gold mt-0.5" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-1", children: f.label }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-base", children: f.value })
            ] })
          ] }, f.label)) }),
          l.additional && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-12 hairline pt-8", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs uppercase tracking-[0.3em] text-gold mb-4 flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3.5 h-3.5" }),
              " Notes from the visit"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-display text-3xl leading-snug", children: l.additional })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("aside", { className: "lg:col-span-5 lg:sticky lg:top-28", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative overflow-hidden rounded-2xl border border-gold/30 bg-card p-10 shadow-elev grain", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute -top-20 -right-20 w-72 h-72 bg-gradient-gold opacity-15 blur-3xl rounded-full" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs uppercase tracking-[0.3em] text-muted-foreground mb-3", children: "Asking" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-display text-6xl text-gold leading-none", children: formatPrice(l) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-2 text-sm text-muted-foreground", children: l.price_unit === "per_sqft" ? "per square foot" : l.price_unit === "per_gunta" ? "per gunta" : l.price_unit === "per_acre" ? "per acre" : "all-in" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-10 space-y-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/contact", className: "block w-full text-center bg-gradient-gold text-primary-foreground py-4 rounded-full text-sm uppercase tracking-[0.2em] hover:scale-[1.01] transition-transform", children: "Request private viewing" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "tel:+919000000000", className: "block w-full text-center border border-border py-4 rounded-full text-sm uppercase tracking-[0.2em] hover:border-gold hover:text-gold transition-colors", children: "Call the desk" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-10 pt-6 border-t border-border/40 text-xs text-muted-foreground leading-relaxed", children: "All listings cross-checked against CTS and NA records. Site visit arranged within 72 hours." })
          ] })
        ] }) })
      ] })
    ] }),
    related.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mx-auto max-w-[1400px] px-6 lg:px-10 mt-32", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs uppercase tracking-[0.4em] text-gold mb-4", children: [
        "— Also in ",
        l.area_norm
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-4xl md:text-5xl mb-10", children: "Nearby in the registry" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid md:grid-cols-3 gap-5", children: related.map((x) => {
        const i = listings.indexOf(x);
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/listings/$id", params: {
          id: listingId(x, i)
        }, className: "group block p-6 bg-card border border-border/50 rounded-lg hover:border-gold/50 transition-all", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] uppercase tracking-[0.25em] text-gold mb-2", children: x.type_norm }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-display text-2xl mb-2", children: x.area_norm }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm text-muted-foreground", children: x.size }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-4 font-display text-xl text-gold", children: formatPrice(x) })
        ] }, i);
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(SiteFooter, {})
  ] });
}
export {
  Detail as component
};
