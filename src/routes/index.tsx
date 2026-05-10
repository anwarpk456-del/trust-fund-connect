import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useLang } from "@/lib/i18n";
import { LangToggle } from "@/components/LangToggle";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Trust Fund i-Bank — Your Trusted Financial Partner" },
      {
        name: "description",
        content:
          "Trust Fund i-Bank mobile banking. Apply for loans, manage accounts, and bank securely from anywhere.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const { t } = useLang();

  useEffect(() => {
    const t = setTimeout(() => {
      navigate({ to: "/onboarding" });
    }, 2000);
    return () => clearTimeout(t);
  }, [navigate]);

  return (
    <main
      className="min-h-screen w-full flex flex-col items-center justify-center px-6 text-primary-foreground"
      style={{ background: "var(--brand-gradient)" }}
    >
      <div className="absolute top-5 right-5 text-white">
        <LangToggle />
      </div>
      <div className="flex flex-col items-center gap-6 animate-in fade-in zoom-in duration-700">
        {/* Logo */}
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-white/20 blur-2xl" />
          <div className="relative h-28 w-28 rounded-full bg-white flex items-center justify-center shadow-2xl ring-4 ring-white/30">
            <span
              className="text-4xl font-extrabold tracking-tight"
              style={{ color: "#0A2463" }}
            >
              TF
            </span>
          </div>
        </div>

        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">{t("brand")}</h1>
          <p className="mt-2 text-sm text-white/80">{t("tagline")}</p>
        </div>
      </div>

      {/* Loader */}
      <div className="absolute bottom-16 flex flex-col items-center gap-3">
        <div className="h-10 w-10 rounded-full border-2 border-white/30 border-t-white animate-spin" />
        <p className="text-xs text-white/70">{t("loading")}</p>
      </div>
    </main>
  );
}
