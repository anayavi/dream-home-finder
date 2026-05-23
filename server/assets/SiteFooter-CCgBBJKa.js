import { H as jsxRuntimeExports } from "./server-ojcDi70z.js";
import { L as Link } from "./router-qstrdJJ-.js";
function SiteHeader() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("header", { className: "fixed top-0 inset-x-0 z-50 backdrop-blur-md bg-background/60 border-b border-border/40", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-[1400px] px-6 lg:px-10 h-16 flex items-center justify-between", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/", className: "flex items-center gap-2 group", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-display text-2xl tracking-tight", children: [
        "Belag",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-gold italic", children: "a" }),
        "vi"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-1", children: "Estates" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("nav", { className: "hidden md:flex items-center gap-9 text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/", className: "hover:text-gold transition-colors", activeOptions: { exact: true }, activeProps: { className: "text-gold" }, children: "Home" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/listings", className: "hover:text-gold transition-colors", activeProps: { className: "text-gold" }, children: "Listings" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/areas", className: "hover:text-gold transition-colors", activeProps: { className: "text-gold" }, children: "Neighbourhoods" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/about", className: "hover:text-gold transition-colors", activeProps: { className: "text-gold" }, children: "About" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/contact", className: "hover:text-gold transition-colors", activeProps: { className: "text-gold" }, children: "Contact" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Link,
      {
        to: "/contact",
        className: "hidden md:inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] border border-gold/40 text-gold px-4 py-2 rounded-full hover:bg-gold hover:text-primary-foreground transition-all",
        children: "Book a viewing"
      }
    )
  ] }) });
}
function SiteFooter() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("footer", { className: "relative mt-32 border-t border-border/40 bg-card/40", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto max-w-[1400px] px-6 lg:px-10 py-16 grid md:grid-cols-4 gap-10", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "md:col-span-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "font-display text-4xl", children: [
          "Belag",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-gold italic", children: "a" }),
          "vi Estates"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-4 text-muted-foreground max-w-md text-sm leading-relaxed", children: "A curated registry of land, homes and commercial property across 300+ neighbourhoods of Belagavi — verified, walked, and photographed by hand." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs uppercase tracking-[0.3em] text-gold mb-4", children: "Office" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground leading-relaxed", children: [
          "Club Road, Tilakwadi",
          /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
          "Belagavi, Karnataka 590006",
          /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
          "India"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs uppercase tracking-[0.3em] text-gold mb-4", children: "Reach us" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground leading-relaxed", children: [
          "+91 90000 00000",
          /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
          "hello@belagaviestates.in",
          /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
          "Mon–Sat · 10am–7pm"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border-t border-border/40 py-6 text-center text-xs text-muted-foreground font-mono", children: [
      "© ",
      (/* @__PURE__ */ new Date()).getFullYear(),
      " Belagavi Estates · Crafted with care in the foothills of the Ghats"
    ] })
  ] });
}
export {
  SiteFooter as S,
  SiteHeader as a
};
