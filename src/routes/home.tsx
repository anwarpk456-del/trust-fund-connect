import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useLang } from "@/lib/i18n";
import { LangToggle } from "@/components/LangToggle";
import { LogOut } from "lucide-react";

export const Route = createFileRoute("/home")({
  head: () => ({
    meta: [{ title: "Home — Trust Fund i-Bank" }],
  }),
  component: HomePage,
});

function HomePage() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [name, setName] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const session = data.session;
      if (!session) {
        navigate({ to: "/signin" });
        return;
      }
      const meta = session.user.user_metadata as { full_name?: string };
      setName(meta?.full_name || session.user.email || "");
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!session) navigate({ to: "/signin" });
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [navigate]);

  async function onSignOut() {
    await supabase.auth.signOut();
    navigate({ to: "/signin" });
  }

  return (
    <main className="min-h-screen bg-background flex flex-col">
      <header
        className="px-6 pt-6 pb-10 text-primary-foreground"
        style={{ background: "var(--brand-gradient)" }}
      >
        <div className="flex items-center justify-between">
          <div className="text-white">
            <LangToggle />
          </div>
          <button
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/15 hover:bg-white/25 transition-colors px-3 py-1.5 rounded-full"
          >
            <LogOut className="h-3.5 w-3.5" />
            {t("signOut")}
          </button>
        </div>
        <p className="mt-6 text-xs text-white/70 uppercase tracking-widest">
          {t("welcome")}
        </p>
        <h1 className="mt-1 text-2xl font-bold">
          {loading ? "…" : name || t("brand")}
        </h1>
      </header>

      <section className="px-6 -mt-6">
        <div className="rounded-2xl bg-card border border-border shadow-sm p-5">
          <p className="text-sm text-muted-foreground">{t("homeIntro")}</p>
        </div>
      </section>
    </main>
  );
}