import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { allTypes } from "@/lib/listings";
import { Send } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Belagavi Estates" },
      { name: "description", content: "Tell us what you're looking for. We'll send a private file within 72 hours." },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <div className="min-h-screen pt-16">
      <SiteHeader />
      <section className="mx-auto max-w-[1400px] px-6 lg:px-10 pt-24 pb-32 grid lg:grid-cols-12 gap-16">
        <div className="lg:col-span-5">
          <div className="text-xs uppercase tracking-[0.4em] text-gold mb-6">— Get in touch</div>
          <h1 className="font-display text-6xl md:text-7xl leading-[0.9]">
            Start a<br /><span className="italic text-gold">private brief</span>.
          </h1>
          <p className="mt-8 text-muted-foreground leading-relaxed">
            Tell us the shape of what you're after — a budget, a neighbourhood, a
            direction your grandmother insists on. We'll send a curated file within
            seventy-two hours.
          </p>
          <div className="mt-12 space-y-6 text-sm">
            <div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-gold mb-2">Office</div>
              Club Road, Tilakwadi, Belagavi 590006
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-gold mb-2">Phone</div>
              +91 90000 00000
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-gold mb-2">Email</div>
              hello@belagaviestates.in
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={(e) => { e.preventDefault(); setSent(true); }}
            className="bg-card border border-border rounded-2xl p-8 md:p-12 space-y-6"
          >
            {sent ? (
              <div className="text-center py-16">
                <div className="font-display text-5xl text-gold mb-4">Received.</div>
                <p className="text-muted-foreground">We'll be in touch within 72 hours.</p>
              </div>
            ) : (
              <>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Your name" name="name" required />
                  <Field label="Phone" name="phone" required />
                </div>
                <Field label="Email" name="email" type="email" required />
                <div className="grid sm:grid-cols-2 gap-4">
                  <SelectField label="Looking for" name="type" options={["Any", ...allTypes]} />
                  <Field label="Budget (₹)" name="budget" placeholder="e.g. 1.2 cr" />
                </div>
                <Field label="Preferred neighbourhood" name="area" placeholder="e.g. Tilakwadi" />
                <div>
                  <label className="text-[10px] uppercase tracking-[0.3em] text-gold mb-2 block">Notes</label>
                  <textarea name="notes" rows={4}
                    className="w-full bg-background border border-border rounded-lg px-4 py-3 text-sm outline-none focus:border-gold transition-colors"
                    placeholder="Anything specific — direction, age of build, vaastu requirements…"
                  />
                </div>
                <button type="submit" className="w-full inline-flex items-center justify-center gap-3 bg-gradient-gold text-primary-foreground py-4 rounded-full text-sm uppercase tracking-[0.2em] hover:scale-[1.01] transition-transform">
                  Send brief <Send className="w-4 h-4" />
                </button>
              </>
            )}
          </form>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}

function Field({ label, name, type = "text", required, placeholder }: any) {
  return (
    <div>
      <label className="text-[10px] uppercase tracking-[0.3em] text-gold mb-2 block">{label}</label>
      <input
        name={name} type={type} required={required} placeholder={placeholder}
        className="w-full bg-background border border-border rounded-lg px-4 py-3 text-sm outline-none focus:border-gold transition-colors"
      />
    </div>
  );
}
function SelectField({ label, name, options }: any) {
  return (
    <div>
      <label className="text-[10px] uppercase tracking-[0.3em] text-gold mb-2 block">{label}</label>
      <select name={name} className="w-full bg-background border border-border rounded-lg px-4 py-3 text-sm outline-none focus:border-gold transition-colors">
        {options.map((o: string) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
}
