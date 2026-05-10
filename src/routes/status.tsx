import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { BottomNav } from "./home";
import { CheckCircle2, Circle, Clock, FileText, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/status")({
  head: () => ({ meta: [{ title: "Application Status — Trust Fund i-Bank" }] }),
  component: StatusPage,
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

const STAGES = [
  { key: "submitted", label: "Submitted", desc: "Application received" },
  { key: "under_review", label: "Under Review", desc: "Documents being verified" },
  { key: "approved", label: "Decision", desc: "Final approval / rejection" },
] as const;

const order: Record<string, number> = {
  draft: 0, submitted: 1, under_review: 2, approved: 3, rejected: 3,
};

const badge: Record<string, string> = {
  draft: "bg-slate-100 text-slate-700",
  submitted: "bg-blue-50 text-blue-700",
  under_review: "bg-orange-50 text-orange-700",
  approved: "bg-green-50 text-green-700",
  rejected: "bg-red-50 text-red-700",
};

function StatusPage() {
  const nav = useNavigate();
  const [app, setApp] = useState<App | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: s } = await supabase.auth.getSession();
      if (!s.session) { nav({ to: "/signin" }); return; }
      const { data } = await supabase
        .from("loan_applications")
        .select("id, application_number, status, loan_type, loan_amount, current_step, created_at, submitted_at")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      setApp(data as App | null);
      setLoading(false);
    })();
  }, [nav]);

  const reached = app ? order[app.status] ?? 0 : 0;
  const isRejected = app?.status === "rejected";

  return (
    <main className="min-h-screen bg-background pb-24">
      <header className="px-5 pt-6 pb-8 text-primary-foreground rounded-b-3xl"
        style={{ background: "var(--brand-gradient)" }}>
        <h1 className="text-xl font-bold">Application Status</h1>
        <p className="text-xs opacity-80 mt-1">Track your latest loan application</p>
      </header>

      <div className="px-5 -mt-4">
        {loading ? (
          <div className="rounded-2xl bg-card border border-border p-6 text-center text-sm text-muted-foreground">Loading…</div>
        ) : !app ? (
          <EmptyState />
        ) : (
          <>
            <div className="rounded-2xl bg-card border border-border p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Application No.</div>
                  <div className="font-mono text-base font-semibold">{app.application_number || "—"}</div>
                </div>
                <span className={`text-[10px] font-semibold px-2 py-1 rounded-full ${badge[app.status]}`}>
                  {app.status.replace("_", " ").toUpperCase()}
                </span>
              </div>
              {app.loan_amount && (
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{app.loan_type}</span>
                  <span className="font-semibold">৳{Number(app.loan_amount).toLocaleString()}</span>
                </div>
              )}
              <div className="mt-2 text-[11px] text-muted-foreground">
                Submitted {app.submitted_at ? new Date(app.submitted_at).toLocaleDateString() : "—"}
              </div>
            </div>

            {app.status === "draft" ? (
              <Link to="/apply/$appId/step-2" params={{ appId: app.id }}
                className="mt-4 block rounded-2xl p-4 text-primary-foreground"
                style={{ background: "var(--brand-gradient)" }}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[11px] uppercase tracking-widest opacity-70">Continue</div>
                    <div className="text-sm font-bold">Resume Application</div>
                  </div>
                  <ArrowRight className="h-5 w-5" />
                </div>
              </Link>
            ) : (
              <div className="mt-5 rounded-2xl bg-card border border-border p-4">
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">Progress</div>
                <ol className="relative ml-2">
                  {STAGES.map((stage, i) => {
                    const done = reached > i;
                    const active = reached === i + 1 && !isRejected;
                    const failed = isRejected && i === 2;
                    return (
                      <li key={stage.key} className="relative pl-8 pb-5 last:pb-0">
                        {i < STAGES.length - 1 && (
                          <span className={`absolute left-[11px] top-6 bottom-0 w-px ${done ? "bg-primary" : "bg-border"}`} />
                        )}
                        <span className="absolute left-0 top-0">
                          {failed ? (
                            <Circle className="h-6 w-6 text-destructive" />
                          ) : done ? (
                            <CheckCircle2 className="h-6 w-6 text-primary" />
                          ) : active ? (
                            <Clock className="h-6 w-6 text-primary animate-pulse" />
                          ) : (
                            <Circle className="h-6 w-6 text-muted-foreground/40" />
                          )}
                        </span>
                        <div className={`text-sm font-semibold ${done || active ? "text-foreground" : "text-muted-foreground"}`}>
                          {failed ? "Rejected" : stage.label}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">{stage.desc}</div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
          </>
        )}
      </div>

      <BottomNav active="status" />
    </main>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl bg-card border border-border p-8 text-center">
      <FileText className="h-10 w-10 mx-auto text-muted-foreground/40 mb-3" />
      <div className="text-sm font-semibold">No applications yet</div>
      <p className="text-xs text-muted-foreground mt-1">Start your first loan application now.</p>
      <Link to="/apply/new"
        className="mt-4 inline-flex items-center justify-center h-10 px-5 rounded-full text-primary-foreground text-sm font-semibold"
        style={{ background: "var(--brand-gradient)" }}>
        Apply for Loan
      </Link>
    </div>
  );
}