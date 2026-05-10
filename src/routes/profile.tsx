import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { BottomNav } from "./home";
import { LangToggle } from "@/components/LangToggle";
import { clearTestSession, getTestSessionUser } from "@/lib/test-session";
import {
  Info as InfoIcon, FileText, Headphones, Shield, FileCheck2, Clock,
  ChevronRight, LogOut, Pencil, X,
} from "lucide-react";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Profile — Trust Fund i-Bank" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const nav = useNavigate();
  const [user, setUser] = useState<{ name: string; email: string; phone: string } | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [confirmOut, setConfirmOut] = useState(false);

  useEffect(() => {
    (async () => {
      const testUser = getTestSessionUser();
      if (testUser) {
        setUser({ name: testUser.name, email: testUser.email, phone: testUser.phone });
        return;
      }

      const { data } = await supabase.auth.getUser();
      const u = data.user;
      if (!u) { nav({ to: "/signin" }); return; }
      const meta = (u.user_metadata || {}) as { full_name?: string; phone?: string };
      setUser({
        name: meta.full_name || u.email?.split("@")[0] || "User",
        email: u.email || "—",
        phone: meta.phone || u.phone || "—",
      });
    })();
  }, [nav]);

  const initials = (user?.name || "U")
    .split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  async function doSignOut() {
    setSigningOut(true);
    clearTestSession();
    await supabase.auth.signOut();
    nav({ to: "/signin" });
  }

  return (
    <main className="min-h-screen bg-background pb-24">
      <header className="px-5 pt-6 pb-12 text-primary-foreground rounded-b-3xl"
        style={{ background: "var(--brand-gradient)" }}>
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">Profile</h1>
          <LangToggle />
        </div>
        <div className="mt-6 flex flex-col items-center text-center">
          <div
            className="h-24 w-24 rounded-full grid place-items-center text-3xl font-bold text-white shadow-xl ring-4 ring-white/20"
            style={{ background: "hsl(var(--primary, 222 80% 25%))" }}
          >
            {initials}
          </div>
          <div className="mt-3 text-lg font-bold">{user?.name || "—"}</div>
          <div className="text-xs opacity-80 mt-0.5">{user?.phone || user?.email || "—"}</div>
          {user?.phone && user?.email && (
            <div className="text-[11px] opacity-70">{user.email}</div>
          )}
          <button className="mt-4 inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold backdrop-blur transition">
            <Pencil className="h-3.5 w-3.5" />
            Edit Profile
          </button>
        </div>
      </header>

      <section className="px-5 -mt-6">
        <div className="rounded-2xl bg-card border border-border divide-y divide-border shadow-sm">
          <Row icon={<FileText className="h-4 w-4" />} label="My Applications" to="/applications" />
          <Row icon={<Clock className="h-4 w-4" />} label="Application Status" to="/status" />
          <Row icon={<Headphones className="h-4 w-4" />} label="Contact Support" to="/support" />
          <Row icon={<InfoIcon className="h-4 w-4" />} label="About Trust Fund i-Bank" />
          <Row icon={<Shield className="h-4 w-4" />} label="Privacy Policy" />
          <Row icon={<FileCheck2 className="h-4 w-4" />} label="Terms & Conditions" />
          <button
            onClick={() => setConfirmOut(true)}
            className="w-full text-left flex items-center gap-3 px-4 py-3.5 hover:bg-destructive/5 transition"
          >
            <span className="h-8 w-8 grid place-items-center rounded-full bg-destructive/10 text-destructive">
              <LogOut className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold text-destructive flex-1">Log Out</span>
          </button>
        </div>
        <p className="text-center text-[10px] text-muted-foreground mt-5">
          Trust Fund i-Bank · v1.0.0
        </p>
      </section>

      {confirmOut && (
        <LogoutDialog
          onCancel={() => setConfirmOut(false)}
          onConfirm={doSignOut}
          busy={signingOut}
        />
      )}

      <BottomNav active="profile" />
    </main>
  );
}

function Row({ icon, label, to }: { icon: React.ReactNode; label: string; to?: string }) {
  const inner = (
    <div className="flex items-center gap-3 px-4 py-3.5 hover:bg-muted/40 transition">
      <span className="h-8 w-8 grid place-items-center rounded-full bg-primary/10 text-primary">{icon}</span>
      <span className="text-sm font-medium text-foreground flex-1">{label}</span>
      <ChevronRight className="h-4 w-4 text-muted-foreground" />
    </div>
  );
  return to ? <Link to={to}>{inner}</Link> : <button className="w-full text-left">{inner}</button>;
}

function LogoutDialog({
  onCancel, onConfirm, busy,
}: { onCancel: () => void; onConfirm: () => void; busy: boolean }) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm grid place-items-center px-6"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-card border border-border p-6 shadow-2xl animate-in fade-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-full bg-destructive/10 text-destructive grid place-items-center shrink-0">
            <LogOut className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-base font-bold text-foreground">Log out?</h3>
            <p className="text-xs text-muted-foreground mt-1">
              You will need to sign in again to access your applications.
            </p>
          </div>
          <button onClick={onCancel} className="h-8 w-8 grid place-items-center rounded-full hover:bg-muted -mt-1 -mr-1">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-5 flex gap-2">
          <button
            onClick={onCancel}
            className="flex-1 h-11 rounded-2xl border border-input font-semibold text-sm"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={busy}
            className="flex-1 h-11 rounded-2xl bg-destructive text-destructive-foreground font-semibold text-sm disabled:opacity-70"
          >
            {busy ? "Logging out…" : "Log Out"}
          </button>
        </div>
      </div>
    </div>
  );
}