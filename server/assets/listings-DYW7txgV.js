import { Q as reactExports, H as jsxRuntimeExports } from "./server-ojcDi70z.js";
import { R as Route, m as listings, P as PRICE_BUCKETS, c as allTypes, b as allAreas, L as Link } from "./router-qstrdJJ-.js";
import { a as SiteHeader, S as SiteFooter } from "./SiteFooter-CCgBBJKa.js";
import { L as ListingCard } from "./ListingCard-Pr1LQzAe.js";
import { c as createLucideIcon } from "./createLucideIcon-DYosdfJ4.js";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
import "./ruler-BvAyjmYf.js";
const __iconNode$1 = [
  ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }],
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]
];
const Search = createLucideIcon("search", __iconNode$1);
const __iconNode = [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
];
const X = createLucideIcon("x", __iconNode);
function Listings() {
  const sp = Route.useSearch();
  const nav = Route.useNavigate();
  const [q, setQ] = reactExports.useState(sp.q ?? "");
  const [visible, setVisible] = reactExports.useState(36);
  const filtered = reactExports.useMemo(() => {
    const needle = (sp.q || "").toLowerCase().trim();
    return listings.filter((l) => {
      if (sp.type && l.type_norm !== sp.type) return false;
      if (sp.area && l.area_norm !== sp.area) return false;
      if (sp.min != null && (l.price_val == null || l.price_val < sp.min)) return false;
      if (sp.max != null && (l.price_val == null || l.price_val > sp.max)) return false;
      if (needle) {
        const hay = `${l.type_norm} ${l.area_norm} ${l.landmark ?? ""} ${l.size ?? ""} ${l.additional ?? ""}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [sp]);
  const update = (patch) => {
    nav({
      search: (prev) => ({
        ...prev,
        ...patch
      })
    });
    setVisible(36);
  };
  const active = !!(sp.type || sp.area || sp.q || sp.min != null || sp.max != null);
  const maxOptions = PRICE_BUCKETS.filter((b) => sp.min == null || b.value > sp.min);
  const minOptions = PRICE_BUCKETS.filter((b) => sp.max == null || b.value < sp.max);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen pt-16", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(SiteHeader, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mx-auto max-w-[1400px] px-6 lg:px-10 pt-20 pb-10", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs uppercase tracking-[0.4em] text-gold mb-6", children: "— The registry" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "font-display text-6xl md:text-8xl leading-[0.9]", children: [
        filtered.length.toLocaleString(),
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "italic text-gold", children: "properties" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
        "in Belagavi."
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "sticky top-16 z-40 bg-background/85 backdrop-blur-md border-y border-border/40", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-[1400px] px-6 lg:px-10 py-4 flex flex-wrap items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: (e) => {
        e.preventDefault();
        update({
          q: q || void 0
        });
      }, className: "flex items-center gap-2 bg-card rounded-full px-4 py-2 border border-border flex-1 min-w-[200px] max-w-md", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-4 h-4 text-muted-foreground" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { value: q, onChange: (e) => setQ(e.target.value), placeholder: "Search size, landmark, area…", className: "bg-transparent outline-none text-sm flex-1 placeholder:text-muted-foreground" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: sp.type ?? "", onChange: (e) => update({
        type: e.target.value || void 0
      }), className: "bg-card border border-border rounded-full px-4 py-2 text-sm outline-none hover:border-gold/60 transition-colors", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "All types" }),
        allTypes.map((t) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: t, children: t }, t))
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: sp.area ?? "", onChange: (e) => update({
        area: e.target.value || void 0
      }), className: "bg-card border border-border rounded-full px-4 py-2 text-sm outline-none hover:border-gold/60 transition-colors max-w-[200px]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "All neighbourhoods" }),
        allAreas.map((a) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: a, children: a }, a))
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 bg-card border border-border rounded-full px-2 py-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] uppercase tracking-[0.25em] text-muted-foreground pl-2", children: "Price" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: sp.min ?? "", onChange: (e) => update({
          min: e.target.value ? Number(e.target.value) : void 0
        }), className: "bg-transparent text-sm outline-none px-2 py-1 hover:text-gold transition-colors", "aria-label": "Minimum price", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "Min" }),
          minOptions.map((b) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: b.value, children: b.label }, b.value))
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground", children: "–" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: sp.max ?? "", onChange: (e) => update({
          max: e.target.value ? Number(e.target.value) : void 0
        }), className: "bg-transparent text-sm outline-none px-2 py-1 hover:text-gold transition-colors", "aria-label": "Maximum price", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "Max" }),
          maxOptions.map((b) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: b.value, children: b.label }, b.value))
        ] })
      ] }),
      active && /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { onClick: () => {
        setQ("");
        nav({
          search: {}
        });
      }, className: "inline-flex items-center gap-1 text-xs uppercase tracking-widest text-gold hover:text-cream transition-colors", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-3 h-3" }),
        " Clear"
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "mx-auto max-w-[1400px] px-6 lg:px-10 py-12", children: filtered.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center py-32", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-display text-4xl mb-4", children: "Nothing matches — yet." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground", children: "Try widening your filters or get in touch for a private brief." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/contact", className: "mt-8 inline-block text-gold border-b border-gold/40 pb-1 text-sm uppercase tracking-widest", children: "Contact us" })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid md:grid-cols-2 lg:grid-cols-3 gap-5", children: filtered.slice(0, visible).map((l) => /* @__PURE__ */ jsxRuntimeExports.jsx(ListingCard, { l, i: listings.indexOf(l) }, listings.indexOf(l))) }),
      visible < filtered.length && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-16 text-center", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { onClick: () => setVisible((v) => v + 48), className: "inline-flex items-center gap-2 border border-gold/40 text-gold px-7 py-4 rounded-full text-sm uppercase tracking-[0.2em] hover:bg-gold hover:text-primary-foreground transition-all", children: [
        "Show more · ",
        filtered.length - visible,
        " remaining"
      ] }) })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(SiteFooter, {})
  ] });
}
export {
  Listings as component
};
