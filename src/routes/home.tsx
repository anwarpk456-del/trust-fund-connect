import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useLang } from "@/lib/i18n";
import { LangToggle } from "@/components/LangToggle";
import { getTestSessionUser, listTestApplications } from "@/lib/test-session";
import {
  Bell, ArrowRight, FileText, Headphones, User as UserIcon,
  Briefcase, Home as HomeIcon, GraduationCap, Activity, LayoutGrid, Calculator,
} from "lucide-react";

export const Route = createFileRoute("/home")({
  head: () => ({ meta: [{ title: "Home — Trust Fund i-Bank" }] }),
  component: HomePage,
});

type App = {
  id: string;
  application_number: string | null;
  status: string;
  loan_type: string | null;
  loan_amount: number | null;
  created_at: string;
};

const statusColor: Record<string, string> = {
  draft: "bg-slate-100 text-slate-700 border-slate-200",
  submitted: "bg-blue-50 text-blue-700 border-blue-200",
  under_review: "bg-orange-50 text-orange-700 border-orange-200",
  approved: "bg-green-50 text-green-700 border-green-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

function HomePage() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [apps, setApps] = useState<App[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const testUser = getTestSessionUser();
      if (testUser) {
        if (mounted) {
          setName(testUser.name || testUser.email);
          setApps(listTestApplications() as App[]);
          setLoading(false);
        }
        return;
      }

      const { data: s } = await supabase.auth.getSession();
      if (!s.session) { navigate({ to: "/signin" }); return; }
      const u = s.session.user;
      const meta = u.user_metadata as { full_name?: string };
      if (mounted) setName(meta?.full_name || u.email || "");
      const { data } = await supabase
        .from("loan_applications")
        .select("id, application_number, status, loan_type, loan_amount, created_at")
        .order("created_at", { ascending: false })
        .limit(1);
      if (mounted) {
        setApps((data as App[]) || []);
        setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [navigate]);

  const latest = apps[0];

  return (
    <main className="min-h-screen bg-background pb-24">
      <header className="px-5 pt-5 pb-8 text-primary-foreground rounded-b-3xl"
        style={{ background: "var(--brand-gradient)" }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-full bg-white/15 grid place-items-center font-bold text-sm">TF</div>
            <div className="text-[11px] leading-tight">
              <div className="opacity-70">{t("welcome")}</div>
              <div className="font-semibold text-sm">{loading ? "…" : name}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LangToggle />
            <button className="h-9 w-9 grid place-items-center rounded-full bg-white/15 hover:bg-white/25 relative">
              <Bell className="h-4 w-4" />
              <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-red-400" />
            </button>
          </div>
        </div>

        {latest && (
          <div className="mt-5 rounded-2xl bg-white/10 backdrop-blur p-4 border border-white/15">
            <div className="flex items-center justify-between">
              <div className="text-[10px] uppercase tracking-widest opacity-70">Application</div>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusColor[latest.status] || statusColor.draft}`}>
                {latest.status.replace("_", " ").toUpperCase()}
              </span>
            </div>
            <div className="mt-1 font-mono text-base font-semibold">{latest.application_number || "—"}</div>
            {latest.loan_amount && (
              <div className="text-xs opacity-80 mt-0.5">
                {latest.loan_type} · ৳{Number(latest.loan_amount).toLocaleString()}
              </div>
            )}
          </div>
        )}
      </header>

      <section className="px-5 -mt-3">
        <Link to="/apply/new" className="block w-full rounded-2xl p-4 text-primary-foreground shadow-lg active:scale-[0.99] transition"
          style={{ background: "var(--brand-gradient)" }}>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-widest opacity-70">Get started</div>
              <div className="text-lg font-bold">Apply for Loan</div>
            </div>
            <div className="h-10 w-10 rounded-full bg-white/20 grid place-items-center">
              <ArrowRight className="h-5 w-5" />
            </div>
          </div>
        </Link>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <SecondaryAction icon={<FileText className="h-4 w-4" />} label="My Applications" to="/applications" />
          <SecondaryAction icon={<Headphones className="h-4 w-4" />} label="Contact Support" to="/support" />
          <SecondaryAction icon={<Calculator className="h-4 w-4" />} label="EMI Calculator" to="/calculator" />
          <SecondaryAction icon={<Activity className="h-4 w-4" />} label="Track Status" to="/status" />
        </div>
      </section>

      <section className="px-5 mt-6">
        <h2 className="text-sm font-semibold text-foreground mb-3">Loan products</h2>
        <div className="grid grid-cols-2 gap-3">
          <ProductCard icon={<UserIcon className="h-5 w-5" />} title="Personal Loans" desc="Quick personal cash" />
          <ProductCard icon={<Briefcase className="h-5 w-5" />} title="Business Loans" desc="Grow your business" />
          <ProductCard icon={<HomeIcon className="h-5 w-5" />} title="Home Loans" desc="Own your dream home" />
          <ProductCard icon={<GraduationCap className="h-5 w-5" />} title="Education Loans" desc="Invest in learning" />
        </div>
      </section>

      <BottomNav active="home" />
    </main>
  );
}

function SecondaryAction({ icon, label, to }: { icon: React.ReactNode; label: string; to: string }) {
  return (
    <Link to={to} className="rounded-2xl bg-card border border-border p-3 flex items-center gap-2 hover:border-primary/40 transition">
      <span className="h-8 w-8 grid place-items-center rounded-full bg-primary/10 text-primary">{icon}</span>
      <span className="text-xs font-semibold text-foreground">{label}</span>
    </Link>
  );
}

function ProductCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="rounded-2xl bg-card border border-border p-4 hover:border-primary/40 transition">
      <div className="h-10 w-10 rounded-xl text-primary-foreground grid place-items-center mb-3"
        style={{ background: "var(--brand-gradient)" }}>{icon}</div>
      <div className="text-sm font-semibold text-foreground">{title}</div>
      <div className="text-[11px] text-muted-foreground mt-0.5">{desc}</div>
    </div>
  );
}

export function BottomNav({ active }: { active: "home" | "apps" | "status" | "profile" }) {
  const items = [
    { key: "home", label: "Home", to: "/home", icon: <LayoutGrid className="h-5 w-5" /> },
    { key: "apps", label: "Applications", to: "/applications", icon: <FileText className="h-5 w-5" /> },
    { key: "status", label: "Status", to: "/status", icon: <Activity className="h-5 w-5" /> },
    { key: "profile", label: "Profile", to: "/profile", icon: <UserIcon className="h-5 w-5" /> },
  ] as const;
  return (
    <nav className="fixed bottom-0 inset-x-0 max-w-[480px] mx-auto bg-card border-t border-border flex justify-around py-2 z-40">
      {items.map((it) => (
        <Link key={it.key} to={it.to}
          className={`flex flex-col items-center gap-0.5 px-3 py-1.5 text-[10px] font-medium ${
            active === it.key ? "text-primary" : "text-muted-foreground"
          }`}>
          {it.icon}
          {it.label}
        </Link>
      ))}
    </nav>
  );
}
