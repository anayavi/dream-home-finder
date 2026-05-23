import { H as jsxRuntimeExports } from "./server-ojcDi70z.js";
import { d as areaCounts, L as Link } from "./router-qstrdJJ-.js";
import { a as SiteHeader, S as SiteFooter } from "./SiteFooter-CCgBBJKa.js";
import { A as ArrowUpRight } from "./arrow-up-right-5NYKcTwQ.js";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
import "./createLucideIcon-DYosdfJ4.js";
function Areas() {
  const areas = areaCounts();
  const groups = /* @__PURE__ */ new Map();
  areas.forEach(([a, n]) => {
    const k = a[0].toUpperCase();
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push([a, n]);
  });
  const sortedKeys = [...groups.keys()].sort();
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen pt-16", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(SiteHeader, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mx-auto max-w-[1400px] px-6 lg:px-10 pt-20 pb-16", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs uppercase tracking-[0.4em] text-gold mb-6", children: "— The map" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "font-display text-6xl md:text-8xl leading-[0.9]", children: [
        areas.length,
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "italic text-gold", children: "neighbourhoods" }),
        ",",
        /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
        "one city."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-8 max-w-2xl text-muted-foreground text-lg leading-relaxed", children: "From Adarsh Nagar to Yellur — every postcode we walk, sorted alphabetically." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "mx-auto max-w-[1400px] px-6 lg:px-10 pb-32", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-16", children: sortedKeys.map((k) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-baseline gap-6 mb-6 hairline pt-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-display text-7xl text-gold", children: k }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs uppercase tracking-[0.3em] text-muted-foreground", children: [
          groups.get(k).length,
          " neighbourhood",
          groups.get(k).length > 1 ? "s" : ""
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-px bg-border/30", children: groups.get(k).map(([a, n]) => /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/listings", search: {
        area: a
      }, className: "group bg-background p-5 flex items-start justify-between hover:bg-card transition-colors", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-lg group-hover:text-gold transition-colors", children: a }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-muted-foreground mt-1 font-mono", children: [
            n,
            " listings"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowUpRight, { className: "w-4 h-4 text-muted-foreground/40 group-hover:text-gold transition-colors" })
      ] }, a)) })
    ] }, k)) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(SiteFooter, {})
  ] });
}
export {
  Areas as component
};
