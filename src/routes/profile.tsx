import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/lib/supabase";
import { BottomNav } from "./home";
export const Route = createFileRoute("/profile")({ component: ProfilePage });
function ProfilePage() {
  const nav = useNavigate();
  return (
    <main className="min-h-screen bg-background pb-24">
      <header className="px-5 pt-6 pb-4 text-primary-foreground" style={{ background: "var(--brand-gradient)" }}>
        <h1 className="text-xl font-bold">Profile</h1>
      </header>
      <div className="px-5 pt-6">
        <button onClick={async () => { await supabase.auth.signOut(); nav({ to: "/signin" }); }}
          className="w-full h-12 rounded-2xl border border-destructive text-destructive font-semibold">
          Sign Out
        </button>
      </div>
      <BottomNav active="profile" />
    </main>
  );
}
