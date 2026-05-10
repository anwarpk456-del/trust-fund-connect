import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useLang } from "@/lib/i18n";
import { LangToggle } from "@/components/LangToggle";
import { GoogleIcon } from "@/components/GoogleIcon";

export const Route = createFileRoute("/signin")({
  head: () => ({
    meta: [
      { title: "Sign In — Trust Fund i-Bank" },
      {
        name: "description",
        content: "Sign in to your Trust Fund i-Bank account.",
      },
    ],
  }),
  component: SignInPage,
});

function SignInPage() {
  const { t } = useLang();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function buildPhone(input: string) {
    const digits = input.replace(/\D/g, "");
    if (input.startsWith("+")) return `+${digits}`;
    if (digits.startsWith("880")) return `+${digits}`;
    if (digits.length === 11 && digits.startsWith("0")) return `+880${digits.slice(1)}`;
    if (digits.length === 10) return `+880${digits}`;
    return null;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const id = identifier.trim();
    if (!id || !password) {
      setError(t("required"));
      return;
    }

    setSubmitting(true);
    const isEmail = id.includes("@");
    let result;
    if (isEmail) {
      result = await supabase.auth.signInWithPassword({ email: id, password });
    } else {
      const phone = buildPhone(id);
      if (!phone) {
        setSubmitting(false);
        setError(t("invalidPhone"));
        return;
      }
      result = await supabase.auth.signInWithPassword({ phone, password });
    }

    setSubmitting(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    navigate({ to: "/home" });
  }

  async function onGoogle() {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/home` },
    });
  }

  return (
    <main className="min-h-screen bg-background flex flex-col">
      <header className="flex items-center justify-between px-6 pt-6">
        <Link
          to="/onboarding"
          className="text-sm font-medium text-muted-foreground hover:text-primary"
        >
          ←
        </Link>
        <div className="text-primary">
          <LangToggle />
        </div>
      </header>

      <div className="px-6 pt-4 pb-10 flex-1">
        <h1 className="text-2xl font-bold text-primary">{t("welcomeBack")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("brand")}</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label className="block text-xs font-medium text-foreground/80 mb-1">
              {t("emailOrPhone")}
            </label>
            <input
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              autoComplete="username"
              className="w-full h-12 rounded-xl border border-input px-3 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground/80 mb-1">
              {t("password")}
            </label>
            <div className="relative">
              <input
                type={showPwd ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                className="w-full h-12 rounded-xl border border-input pl-3 pr-11 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
              <button
                type="button"
                aria-label={showPwd ? "Hide password" : "Show password"}
                onClick={() => setShowPwd((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-primary"
              >
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex justify-end -mt-1">
            <button
              type="button"
              className="text-xs font-medium text-primary hover:underline"
              onClick={() =>
                alert("Forgot password screen coming next — let me know to build it.")
              }
            >
              {t("forgotPassword")}
            </button>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-13 py-3.5 rounded-2xl text-base font-semibold text-primary-foreground shadow-lg active:scale-[0.99] transition-transform disabled:opacity-70 inline-flex items-center justify-center gap-2"
            style={{ background: "var(--brand-gradient)" }}
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? t("signingIn") : t("signIn")}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          <Link to="/signup" className="text-primary font-medium hover:underline">
            {t("noAccount")}
          </Link>
        </p>

        <div className="my-6 flex items-center gap-3">
          <div className="flex-1 h-px bg-border" />
          <span className="text-xs text-muted-foreground">{t("or")}</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        <button
          type="button"
          onClick={onGoogle}
          className="w-full h-12 rounded-2xl border border-input bg-background hover:bg-muted transition-colors inline-flex items-center justify-center gap-3 text-sm font-semibold text-foreground"
        >
          <GoogleIcon />
          {t("continueGoogle")}
        </button>
      </div>
    </main>
  );
}