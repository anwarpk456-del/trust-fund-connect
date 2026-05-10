import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { BottomNav } from "./home";
import { getTestSessionUser, listTestApplications } from "@/lib/test-session";
import { FileText } from "lucide-react";

export const Route = createFileRoute("/applications")({
  head: () => ({ meta: [{ title: "My Applications — Trust Fund i-Bank" }] }),
  component: AppsPage,
});

const statusColor: Record<string, string> = {
  draft: "bg-slate-100 text-slate-700",
  submitted: "bg-blue-50 text-blue-700",
  under_review: "bg-orange-50 text-orange-700",
  approved: "bg-green-50 text-green-700",
  rejected: "bg-red-50 text-red-700",
};

function AppsPage() {
  const [apps, setApps] = useState<any[]>([]);
  useEffect(() => {
    if (getTestSessionUser()) {
      setApps(listTestApplications());
      return;
    }

    supabase.from("loan_applications").select("*").order("created_at", { ascending: false })
      .then(({ data }) => setApps(data || []));
  }, []);
  return (
    <main className="min-h-screen bg-background pb-24">
      <header className="px-5 pt-6 pb-4 text-primary-foreground" style={{ background: "var(--brand-gradient)" }}>
        <h1 className="text-xl font-bold">My Applications</h1>
      </header>
      <div className="px-5 pt-4 space-y-3">
        {apps.length === 0 && (
          <div className="text-center py-16 text-muted-foreground text-sm">
            <FileText className="h-10 w-10 mx-auto opacity-40 mb-2" />
            No applications yet.
          </div>
        )}
        {apps.map((a) => (
          <Link key={a.id} to="/apply/$appId/step-2" params={{ appId: a.id }}
            className="block rounded-2xl bg-card border border-border p-4">
            <div className="flex justify-between items-start">
              <div>
                <div className="font-mono text-sm font-semibold">{a.application_number}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{a.loan_type || "—"}</div>
              </div>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${statusColor[a.status] || statusColor.draft}`}>
                {a.status.replace("_", " ").toUpperCase()}
              </span>
            </div>
            {a.loan_amount && <div className="text-sm font-semibold mt-2">৳{Number(a.loan_amount).toLocaleString()}</div>}
          </Link>
        ))}
      </div>
      <BottomNav active="apps" />
    </main>
  );
}
