import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { useLang } from "@/lib/i18n";
import { LangToggle } from "@/components/LangToggle";
import { GoogleIcon } from "@/components/GoogleIcon";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Create Account — Trust Fund i-Bank" },
      {
        name: "description",
        content: "Create your Trust Fund i-Bank account to start banking securely.",
      },
    ],
  }),
  component: SignUpPage,
});

function SignUpPage() {
  const { t } = useLang();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [info, setInfo] = useState<string | null>(null);

  const schema = z
    .object({
      fullName: z.string().trim().min(2, t("required")).max(80),
      phone: z
        .string()
        .regex(/^\d{10}$/, t("invalidPhone")),
      email: z.string().trim().email(t("invalidEmail")).max(255),
      password: z.string().min(6, t("passwordMin")).max(72),
      confirm: z.string(),
    })
    .refine((d) => d.password === d.confirm, {
      message: t("passwordsMismatch"),
      path: ["confirm"],
    });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setInfo(null);
    const parsed = schema.safeParse({ fullName, phone, email, password, confirm });
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0]?.toString() ?? "form";
        if (!fieldErrors[k]) fieldErrors[k] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    const fullPhone = `+880${phone}`;
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/home`,
        data: {
          full_name: parsed.data.fullName,
          phone: fullPhone,
        },
      },
    });

    if (error) {
      setSubmitting(false);
      setErrors({ form: error.message });
      return;
    }

    // Best-effort profile insert (works once signed in or via trigger).
    if (data.user) {
      await supabase
        .from("profiles")
        .upsert({
          id: data.user.id,
          full_name: parsed.data.fullName,
          phone: fullPhone,
          email: parsed.data.email,
        })
        .then(() => undefined);
    }

    setSubmitting(false);

    if (data.session) {
      navigate({ to: "/home" });
    } else {
      setInfo(t("checkEmail"));
    }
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
        <h1 className="text-2xl font-bold text-primary">{t("createAccount")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("brand")}</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
          <Field
            label={t("fullName")}
            value={fullName}
            onChange={setFullName}
            error={errors.fullName}
            autoComplete="name"
          />

          <div>
            <label className="block text-xs font-medium text-foreground/80 mb-1">
              {t("phone")}
            </label>
            <div className="flex">
              <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-input bg-muted text-sm text-muted-foreground">
                +880
              </span>
              <input
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) =>
                  setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                }
                placeholder="1XXXXXXXXX"
                autoComplete="tel-national"
                className="flex-1 h-12 rounded-r-xl border border-input px-3 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            {errors.phone && (
              <p className="mt-1 text-xs text-destructive">{errors.phone}</p>
            )}
          </div>

          <Field
            label={t("email")}
            type="email"
            value={email}
            onChange={setEmail}
            error={errors.email}
            autoComplete="email"
          />

          <PasswordField
            label={t("password")}
            value={password}
            onChange={setPassword}
            show={showPwd}
            setShow={setShowPwd}
            error={errors.password}
            autoComplete="new-password"
          />

          <PasswordField
            label={t("confirmPassword")}
            value={confirm}
            onChange={setConfirm}
            show={showConfirm}
            setShow={setShowConfirm}
            error={errors.confirm}
            autoComplete="new-password"
          />

          {errors.form && (
            <p className="text-sm text-destructive">{errors.form}</p>
          )}
          {info && (
            <p className="text-sm text-primary bg-primary/5 border border-primary/20 rounded-lg p-3">
              {info}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-13 py-3.5 rounded-2xl text-base font-semibold text-primary-foreground shadow-lg active:scale-[0.99] transition-transform disabled:opacity-70 inline-flex items-center justify-center gap-2"
            style={{ background: "var(--brand-gradient)" }}
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? t("signingUp") : t("createAccount")}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          <Link to="/signin" className="text-primary font-medium hover:underline">
            {t("haveAccount")}
          </Link>
        </p>

        <Divider label={t("or")} />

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

function Field(props: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  error?: string;
  autoComplete?: string;
}) {
  const { label, value, onChange, type = "text", error, autoComplete } = props;
  return (
    <div>
      <label className="block text-xs font-medium text-foreground/80 mb-1">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        className="w-full h-12 rounded-xl border border-input px-3 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
      />
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}

function PasswordField(props: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  show: boolean;
  setShow: (b: boolean) => void;
  error?: string;
  autoComplete?: string;
}) {
  const { label, value, onChange, show, setShow, error, autoComplete } = props;
  return (
    <div>
      <label className="block text-xs font-medium text-foreground/80 mb-1">
        {label}
      </label>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          className="w-full h-12 rounded-xl border border-input pl-3 pr-11 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
        <button
          type="button"
          aria-label={show ? "Hide password" : "Show password"}
          onClick={() => setShow(!show)}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-primary"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}

function Divider({ label }: { label: string }) {
  return (
    <div className="my-6 flex items-center gap-3">
      <div className="flex-1 h-px bg-border" />
      <span className="text-xs text-muted-foreground">{label}</span>
      <div className="flex-1 h-px bg-border" />
    </div>
  );
}