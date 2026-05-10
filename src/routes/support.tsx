import { createFileRoute } from "@tanstack/react-router";
import { BottomNav } from "./home";
export const Route = createFileRoute("/support")({ component: () => (
  <main className="min-h-screen bg-background pb-24">
    <header className="px-5 pt-6 pb-4 text-primary-foreground" style={{ background: "var(--brand-gradient)" }}>
      <h1 className="text-xl font-bold">Contact Support</h1>
    </header>
    <div className="px-5 pt-6 space-y-3 text-sm">
      <div className="rounded-2xl border border-border p-4 bg-card">
        <div className="text-xs text-muted-foreground">Hotline</div>
        <div className="font-semibold">+880 9610-000000</div>
      </div>
      <div className="rounded-2xl border border-border p-4 bg-card">
        <div className="text-xs text-muted-foreground">Email</div>
        <div className="font-semibold">support@trustfund.bd</div>
      </div>
    </div>
    <BottomNav active="home" />
  </main>
)});
