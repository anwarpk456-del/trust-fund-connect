import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { BottomNav } from "./home";
import { getTestSessionUser, listTestApplications } from "@/lib/test-session";
import { ChevronRight, FileSearch, ArrowRight } from "lucide-react";
import { STATUS_BADGE, statusLabel } from "@/lib/status";

export const Route = createFileRoute("/status")({
  head: () => ({ meta: [{ title: "Application Status — Trust Fund i-Bank" }] }),
  component: StatusListPage,
});

type App = {
  id: string;
  application_number: string | null;
  status: string;
  loan_type: string | null;
  loan_amount: number | null;
  current_step: number | null;
  created_at: string;
  submitted_at: string | null;
};

function StatusListPage() {
  const nav = useNavigate();
  const [apps, setApps] = useState<App[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (getTestSessionUser()) {
        setApps(listTestApplications() as App[]);
        setLoading(false);
        return;
      }

      const { data: s } = await supabase.auth.getSession();
      if (!s.session) { nav({ to: "/signin" }); return; }
      const { data } = await supabase
        .from("loan_applications")
        .select("id, application_number, status, loan_type, loan_amount, current_step, created_at, submitted_at")
        .order("created_at", { ascending: false });
      setApps((data as App[]) || []);
      setLoading(false);
    })();
  }, [nav]);

  return (
    <main className="min-h-screen bg-background pb-24">
      <header
        className="px-5 pt-6 pb-10 text-primary-foreground rounded-b-3xl"
        style={{ background: "var(--brand-gradient)" }}
      >
        <h1 className="text-xl font-bold">My Applications</h1>
        <p className="text-xs opacity-80 mt-1">
          {apps.length} {apps.length === 1 ? "application" : "applications"} found
        </p>
      </header>

      <div className="px-5 -mt-5 space-y-3">
        {loading ? (
          <div className="rounded-2xl bg-card border border-border p-6 text-center text-sm text-muted-foreground">
            Loading…
          </div>
        ) : apps.length === 0 ? (
          <EmptyState />
        ) : (
          apps.map((a) => <AppCard key={a.id} app={a} />)
        )}
      </div>

      <BottomNav active="status" />
    </main>
  );
}

function AppCard({ app }: { app: App }) {
  const b = STATUS_BADGE[app.status] ?? STATUS_BADGE.draft;
  return (
    <Link
      to="/status/$appId"
      params={{ appId: app.id }}
      className="block rounded-2xl bg-card border border-border p-4 active:scale-[0.99] transition"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
            Application No.
          </div>
          <div className="font-mono text-sm font-bold truncate">
            {app.application_number || "Draft"}
          </div>
        </div>
        <span className={`text-[10px] font-semibold px-2 py-1 rounded-full whitespace-nowrap ${b.cls}`}>
          {statusLabel(app.status)}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="text-muted-foreground capitalize">
          {app.loan_type || "Loan"}
        </span>
        <span className="font-semibold">
          {app.loan_amount ? `৳${Number(app.loan_amount).toLocaleString()}` : "—"}
        </span>
      </div>

      <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
        <span>
          {app.submitted_at
            ? `Submitted ${new Date(app.submitted_at).toLocaleDateString()}`
            : `Created ${new Date(app.created_at).toLocaleDateString()}`}
        </span>
        <ChevronRight className="h-4 w-4" />
      </div>

      {app.status === "draft" && (
        <Link
          to="/apply/$appId/step-2"
          params={{ appId: app.id }}
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary"
          onClick={(e) => e.stopPropagation()}
        >
          Resume application <ArrowRight className="h-3 w-3" />
        </Link>
      )}
    </Link>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl bg-card border border-border p-8 text-center">
      <div className="h-16 w-16 rounded-full bg-primary/10 grid place-items-center mx-auto mb-3">
        <FileSearch className="h-8 w-8 text-primary" />
      </div>
      <div className="text-sm font-semibold">No applications yet</div>
      <p className="text-xs text-muted-foreground mt-1 max-w-[220px] mx-auto">
        You haven't applied for any loans. Start your journey today.
      </p>
      <Link
        to="/apply/new"
        className="mt-5 inline-flex items-center justify-center h-11 px-6 rounded-full text-primary-foreground text-sm font-semibold shadow-lg"
        style={{ background: "var(--brand-gradient)" }}
      >
        Apply Now
      </Link>
    </div>
  );
}