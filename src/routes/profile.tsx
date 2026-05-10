import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { BottomNav } from "./home";
import { LangToggle } from "@/components/LangToggle";
import {
  User as UserIcon, Mail, Phone, FileText, Headphones, Shield,
  ChevronRight, LogOut, Bell, Lock,
} from "lucide-react";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Profile — Trust Fund i-Bank" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const nav = useNavigate();
  const [user, setUser] = useState<{ name: string; email: string; phone: string } | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    (async () => {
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

  return (
    <main className="min-h-screen bg-background pb-24">
      <header className="px-5 pt-6 pb-10 text-primary-foreground rounded-b-3xl"
        style={{ background: "var(--brand-gradient)" }}>
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">Profile</h1>
          <LangToggle />
        </div>
        <div className="mt-5 flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-white/15 grid place-items-center text-xl font-bold border border-white/20">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="text-base font-semibold truncate">{user?.name || "—"}</div>
            <div className="text-xs opacity-80 truncate">{user?.email}</div>
          </div>
        </div>
      </header>

      <section className="px-5 -mt-5">
        <div className="rounded-2xl bg-card border border-border divide-y divide-border">
          <Info icon={<Mail className="h-4 w-4" />} label="Email" value={user?.email || "—"} />
          <Info icon={<Phone className="h-4 w-4" />} label="Phone" value={user?.phone || "—"} />
        </div>
      </section>

      <section className="px-5 mt-6">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Account</h2>
        <div className="rounded-2xl bg-card border border-border divide-y divide-border">
          <Row icon={<FileText className="h-4 w-4" />} label="My Applications" to="/applications" />
          <Row icon={<Bell className="h-4 w-4" />} label="Notifications" />
          <Row icon={<Lock className="h-4 w-4" />} label="Change Password" />
          <Row icon={<Shield className="h-4 w-4" />} label="Privacy & Security" />
        </div>
      </section>

      <section className="px-5 mt-6">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Support</h2>
        <div className="rounded-2xl bg-card border border-border divide-y divide-border">
          <Row icon={<Headphones className="h-4 w-4" />} label="Contact Support" to="/support" />
          <Row icon={<UserIcon className="h-4 w-4" />} label="About Trust Fund i-Bank" />
        </div>
      </section>

      <div className="px-5 mt-8">
        <button
          onClick={async () => {
            setSigningOut(true);
            await supabase.auth.signOut();
            nav({ to: "/signin" });
          }}
          disabled={signingOut}
          className="w-full h-12 rounded-2xl border border-destructive/30 text-destructive font-semibold flex items-center justify-center gap-2 disabled:opacity-50">
          <LogOut className="h-4 w-4" />
          {signingOut ? "Signing out…" : "Sign Out"}
        </button>
        <p className="text-center text-[10px] text-muted-foreground mt-4">Trust Fund i-Bank · v1.0.0</p>
      </div>

      <BottomNav active="profile" />
    </main>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5">
      <span className="h-8 w-8 grid place-items-center rounded-full bg-primary/10 text-primary">{icon}</span>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="text-sm font-medium text-foreground truncate">{value}</div>
      </div>
    </div>
  );
}

function Row({ icon, label, to }: { icon: React.ReactNode; label: string; to?: string }) {
  const inner = (
    <div className="flex items-center gap-3 px-4 py-3.5">
      <span className="h-8 w-8 grid place-items-center rounded-full bg-primary/10 text-primary">{icon}</span>
      <span className="text-sm font-medium text-foreground flex-1">{label}</span>
      <ChevronRight className="h-4 w-4 text-muted-foreground" />
    </div>
  );
  return to ? <Link to={to}>{inner}</Link> : <button className="w-full text-left">{inner}</button>;
}