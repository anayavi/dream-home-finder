import { Q as reactExports, H as jsxRuntimeExports } from "./server-ojcDi70z.js";
import { a as SiteHeader, S as SiteFooter } from "./SiteFooter-CCgBBJKa.js";
import { c as allTypes } from "./router-qstrdJJ-.js";
import { c as createLucideIcon } from "./createLucideIcon-DYosdfJ4.js";
import "node:async_hooks";
import "node:stream/web";
import "node:stream";
const __iconNode = [
  [
    "path",
    {
      d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",
      key: "1ffxy3"
    }
  ],
  ["path", { d: "m21.854 2.147-10.94 10.939", key: "12cjpa" }]
];
const Send = createLucideIcon("send", __iconNode);
function Contact() {
  const [sent, setSent] = reactExports.useState(false);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen pt-16", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(SiteHeader, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mx-auto max-w-[1400px] px-6 lg:px-10 pt-24 pb-32 grid lg:grid-cols-12 gap-16", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "lg:col-span-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs uppercase tracking-[0.4em] text-gold mb-6", children: "— Get in touch" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "font-display text-6xl md:text-7xl leading-[0.9]", children: [
          "Start a",
          /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "italic text-gold", children: "private brief" }),
          "."
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-8 text-muted-foreground leading-relaxed", children: "Tell us the shape of what you're after — a budget, a neighbourhood, a direction your grandmother insists on. We'll send a curated file within seventy-two hours." }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-12 space-y-6 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] uppercase tracking-[0.3em] text-gold mb-2", children: "Office" }),
            "Club Road, Tilakwadi, Belagavi 590006"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] uppercase tracking-[0.3em] text-gold mb-2", children: "Phone" }),
            "+91 90000 00000"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[10px] uppercase tracking-[0.3em] text-gold mb-2", children: "Email" }),
            "hello@belagaviestates.in"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "lg:col-span-7", children: /* @__PURE__ */ jsxRuntimeExports.jsx("form", { onSubmit: (e) => {
        e.preventDefault();
        setSent(true);
      }, className: "bg-card border border-border rounded-2xl p-8 md:p-12 space-y-6", children: sent ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center py-16", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-display text-5xl text-gold mb-4", children: "Received." }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground", children: "We'll be in touch within 72 hours." })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid sm:grid-cols-2 gap-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Your name", name: "name", required: true }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Phone", name: "phone", required: true })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Email", name: "email", type: "email", required: true }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid sm:grid-cols-2 gap-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SelectField, { label: "Looking for", name: "type", options: ["Any", ...allTypes] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Budget (₹)", name: "budget", placeholder: "e.g. 1.2 cr" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "Preferred neighbourhood", name: "area", placeholder: "e.g. Tilakwadi" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-[10px] uppercase tracking-[0.3em] text-gold mb-2 block", children: "Notes" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("textarea", { name: "notes", rows: 4, className: "w-full bg-background border border-border rounded-lg px-4 py-3 text-sm outline-none focus:border-gold transition-colors", placeholder: "Anything specific — direction, age of build, vaastu requirements…" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "submit", className: "w-full inline-flex items-center justify-center gap-3 bg-gradient-gold text-primary-foreground py-4 rounded-full text-sm uppercase tracking-[0.2em] hover:scale-[1.01] transition-transform", children: [
          "Send brief ",
          /* @__PURE__ */ jsxRuntimeExports.jsx(Send, { className: "w-4 h-4" })
        ] })
      ] }) }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(SiteFooter, {})
  ] });
}
function Field({
  label,
  name,
  type = "text",
  required,
  placeholder
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-[10px] uppercase tracking-[0.3em] text-gold mb-2 block", children: label }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("input", { name, type, required, placeholder, className: "w-full bg-background border border-border rounded-lg px-4 py-3 text-sm outline-none focus:border-gold transition-colors" })
  ] });
}
function SelectField({
  label,
  name,
  options
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-[10px] uppercase tracking-[0.3em] text-gold mb-2 block", children: label }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("select", { name, className: "w-full bg-background border border-border rounded-lg px-4 py-3 text-sm outline-none focus:border-gold transition-colors", children: options.map((o) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { children: o }, o)) })
  ] });
}
export {
  Contact as component
};
