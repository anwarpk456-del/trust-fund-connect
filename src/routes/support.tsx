import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BottomNav } from "./home";
import { Phone, Mail, MessageCircle, MapPin, ChevronDown } from "lucide-react";

export const Route = createFileRoute("/support")({
  head: () => ({ meta: [{ title: "Support — Trust Fund i-Bank" }] }),
  component: SupportPage,
});

const FAQS = [
  { q: "How long does loan approval take?", a: "Most loans are approved within 24–48 hours after all documents are submitted and verified." },
  { q: "What documents do I need?", a: "NID (front & back), recent photo, salary slip / income proof, 6-month bank statement, and a utility bill." },
  { q: "What is the interest rate?", a: "Our standard interest rate starts at 9% per annum. Final rate depends on loan type, tenure, and your profile." },
  { q: "Can I prepay my loan?", a: "Yes, partial and full prepayment is allowed. A small prepayment fee may apply depending on your loan terms." },
  { q: "Is my data secure?", a: "All your data is end-to-end encrypted and stored securely. We never share your information with third parties." },
];

function SupportPage() {
  return (
    <main className="min-h-screen bg-background pb-24">
      <header className="px-5 pt-6 pb-10 text-primary-foreground rounded-b-3xl"
        style={{ background: "var(--brand-gradient)" }}>
        <h1 className="text-xl font-bold">Contact Support</h1>
        <p className="text-xs opacity-80 mt-1">We're here to help, 24/7</p>
      </header>

      <section className="px-5 -mt-6">
        <div className="grid grid-cols-2 gap-3">
          <ContactCard icon={<Phone className="h-5 w-5" />} title="Call us" value="16XXX" href="tel:16000" />
          <ContactCard icon={<MessageCircle className="h-5 w-5" />} title="WhatsApp" value="+880 1700-000000" href="https://wa.me/8801700000000" />
          <ContactCard icon={<Mail className="h-5 w-5" />} title="Email" value="help@trustfund.bd" href="mailto:help@trustfund.bd" />
          <ContactCard icon={<MapPin className="h-5 w-5" />} title="Branch" value="Find nearest" />
        </div>
      </section>

      <section className="px-5 mt-7">
        <h2 className="text-sm font-semibold mb-3">Frequently asked</h2>
        <div className="rounded-2xl bg-card border border-border divide-y divide-border overflow-hidden">
          {FAQS.map((f, i) => <Faq key={i} q={f.q} a={f.a} />)}
        </div>
      </section>

      <section className="px-5 mt-7">
        <h2 className="text-sm font-semibold mb-3">Send us a message</h2>
        <SupportForm />
      </section>

      <BottomNav active="profile" />
    </main>
  );
}

function ContactCard({ icon, title, value, href }: { icon: React.ReactNode; title: string; value: string; href?: string }) {
  const Tag: any = href ? "a" : "div";
  return (
    <Tag href={href} target={href?.startsWith("http") ? "_blank" : undefined} rel="noreferrer"
      className="rounded-2xl bg-card border border-border p-4 hover:border-primary/40 transition block">
      <span className="h-9 w-9 grid place-items-center rounded-xl text-primary-foreground"
        style={{ background: "var(--brand-gradient)" }}>{icon}</span>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-3">{title}</div>
      <div className="text-sm font-semibold text-foreground">{value}</div>
    </Tag>
  );
}

function Faq({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <button onClick={() => setOpen((o) => !o)} className="w-full text-left px-4 py-3.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-foreground">{q}</span>
        <ChevronDown className={`h-4 w-4 text-muted-foreground shrink-0 transition ${open ? "rotate-180" : ""}`} />
      </div>
      {open && <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{a}</p>}
    </button>
  );
}

function SupportForm() {
  const [sent, setSent] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); setSent(true); setSubject(""); setMessage(""); setTimeout(() => setSent(false), 3000); }}
      className="rounded-2xl bg-card border border-border p-4 space-y-3">
      <input
        required value={subject} onChange={(e) => setSubject(e.target.value)}
        placeholder="Subject"
        className="w-full h-11 px-3 rounded-xl border border-input bg-background text-sm" />
      <textarea
        required value={message} onChange={(e) => setMessage(e.target.value)}
        rows={4} placeholder="Describe your issue…"
        className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm resize-none" />
      <button type="submit"
        className="w-full h-11 rounded-xl text-primary-foreground font-semibold text-sm"
        style={{ background: "var(--brand-gradient)" }}>
        {sent ? "Message sent ✓" : "Send Message"}
      </button>
    </form>
  );
}