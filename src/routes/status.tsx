import { createFileRoute } from "@tanstack/react-router";
import { BottomNav } from "./home";
export const Route = createFileRoute("/status")({ component: () => (
  <main className="min-h-screen bg-background pb-24">
    <header className="px-5 pt-6 pb-4 text-primary-foreground" style={{ background: "var(--brand-gradient)" }}>
      <h1 className="text-xl font-bold">Status</h1>
    </header>
    <p className="px-5 pt-6 text-sm text-muted-foreground">Track your application status here.</p>
    <BottomNav active="status" />
  </main>
)});
