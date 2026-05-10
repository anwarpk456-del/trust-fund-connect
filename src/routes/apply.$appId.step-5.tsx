import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { StepHeader, FormField, StepFooter, inputCls, textareaCls } from "@/components/StepHeader";
import { getTestApplication, getTestSessionUser, updateTestApplication } from "@/lib/test-session";
import { CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/apply/$appId/step-5")({
  head: () => ({ meta: [{ title: "Apply — Nominee" }] }),
  component: Step5,
});

const RELATIONS = ["Father", "Mother", "Spouse", "Son", "Daughter", "Brother", "Sister", "Other"];

type Form = {
  full_name: string;
  relationship: string;
  date_of_birth: string;
  nid_number: string;
  phone: string;
  address: string;
};

const empty: Form = {
  full_name: "",
  relationship: "",
  date_of_birth: "",
  nid_number: "",
  phone: "",
  address: "",
};

function genAppNumber() {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `TFB-${year}-${rand}`;
}

function Step5() {
  const { appId } = Route.useParams();
  const nav = useNavigate();
  const [form, setForm] = useState<Form>(empty);
  const [errs, setErrs] = useState<Partial<Record<keyof Form | "form", string>>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ no: string } | null>(null);

  useEffect(() => {
    (async () => {
      const testApp = getTestApplication(appId);
      if (testApp?.nominee) {
        const nominee = testApp.nominee as Record<string, string>;
        setForm({
          full_name: nominee.full_name ?? "",
          relationship: nominee.relationship ?? "",
          date_of_birth: nominee.date_of_birth ?? "",
          nid_number: nominee.nid_number ?? "",
          phone: (nominee.phone ?? "").replace(/^\+880/, ""),
          address: nominee.address ?? "",
        });
        return;
      }

      const { data } = await supabase
        .from("nominees")
        .select("*")
        .eq("application_id", appId)
        .maybeSingle();
      if (data) {
        setForm({
          full_name: data.full_name ?? "",
          relationship: data.relationship ?? "",
          date_of_birth: data.date_of_birth ?? "",
          nid_number: data.nid_number ?? "",
          phone: (data.phone ?? "").replace(/^\+880/, ""),
          address: data.address ?? "",
        });
      }
    })();
  }, [appId]);

  function set<K extends keyof Form>(k: K, v: Form[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function validate() {
    const e: typeof errs = {};
    if (!form.full_name.trim()) e.full_name = "Required";
    if (!form.relationship) e.relationship = "Select relationship";
    if (!form.date_of_birth) e.date_of_birth = "Required";
    if (!/^\d{10,17}$/.test(form.nid_number.replace(/\D/g, ""))) e.nid_number = "Invalid NID";
    if (!/^\d{10}$/.test(form.phone.replace(/\D/g, ""))) e.phone = "10 digits after +880";
    if (!form.address.trim()) e.address = "Required";
    setErrs(e);
    return Object.keys(e).length === 0;
  }

  async function submit() {
    if (!validate()) return;
    setBusy(true);
    setErrs({});
    try {
      const testUser = getTestSessionUser();
      if (testUser) {
        const phone = `+880${form.phone.replace(/\D/g, "")}`;
        const appNo = getTestApplication(appId)?.application_number || genAppNumber();
        updateTestApplication(appId, {
          status: "submitted",
          current_step: 5,
          application_number: appNo,
          submitted_at: new Date().toISOString(),
          nominee: {
            application_id: appId,
            user_id: testUser.id,
            full_name: form.full_name.trim(),
            relationship: form.relationship,
            date_of_birth: form.date_of_birth,
            nid_number: form.nid_number.trim(),
            phone,
            address: form.address.trim(),
          },
        });
        setDone({ no: appNo });
        return;
      }

      const { data: s } = await supabase.auth.getSession();
      if (!s.session) { nav({ to: "/signin" }); return; }
      const userId = s.session.user.id;

      const phone = `+880${form.phone.replace(/\D/g, "")}`;

      const { error: nErr } = await supabase.from("nominees").upsert({
        application_id: appId,
        user_id: userId,
        full_name: form.full_name.trim(),
        relationship: form.relationship,
        date_of_birth: form.date_of_birth,
        nid_number: form.nid_number.trim(),
        phone,
        address: form.address.trim(),
      }, { onConflict: "application_id" });
      if (nErr) throw nErr;

      const { data: existing } = await supabase
        .from("loan_applications")
        .select("application_number")
        .eq("id", appId)
        .single();

      const appNo = existing?.application_number || genAppNumber();

      const { error: uErr } = await supabase
        .from("loan_applications")
        .update({
          status: "submitted",
          current_step: 5,
          application_number: appNo,
          submitted_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", appId);
      if (uErr) throw uErr;

      setDone({ no: appNo });
    } catch (err: any) {
      setErrs({ form: err.message || "Submission failed" });
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <main className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-emerald-400/30 animate-ping" />
          <div className="relative h-24 w-24 grid place-items-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-12 w-12" />
          </div>
        </div>
        <h1 className="mt-6 text-2xl font-bold text-primary">Application Submitted!</h1>
        <p className="text-sm text-muted-foreground mt-2 max-w-xs">
          We will review and contact you within 2-3 business days.
        </p>
        <div className="mt-5 rounded-2xl bg-primary/5 border border-primary/15 px-6 py-4">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Your Application Number</div>
          <div className="text-lg font-bold text-primary mt-1">{done.no}</div>
        </div>
        <div className="mt-6 flex flex-col gap-2 w-full max-w-sm">
          <button
            onClick={() => nav({ to: "/status" })}
            className="h-12 rounded-2xl text-primary-foreground font-semibold text-sm shadow-lg"
            style={{ background: "var(--brand-gradient)" }}
          >
            Track My Application
          </button>
          <button
            onClick={() => nav({ to: "/home" })}
            className="h-12 rounded-2xl border border-input font-semibold text-sm"
          >
            Go to Home
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background flex flex-col">
      <StepHeader step={5} total={5} title="Nominee" backTo="/apply/$appId/step-4" backParams={{ appId }} />
      <div className="flex-1 px-5 py-5 space-y-3">
        <p className="text-xs text-muted-foreground">
          Your nominee will be contacted in case of emergency.
        </p>

        <FormField label="Nominee Full Name" required error={errs.full_name}>
          <input
            className={inputCls}
            value={form.full_name}
            onChange={(e) => set("full_name", e.target.value)}
            placeholder="As per NID"
          />
        </FormField>

        <FormField label="Relationship with Applicant" required error={errs.relationship}>
          <select
            className={inputCls}
            value={form.relationship}
            onChange={(e) => set("relationship", e.target.value)}
          >
            <option value="">Select relationship</option>
            {RELATIONS.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </FormField>

        <FormField label="Date of Birth" required error={errs.date_of_birth}>
          <input
            type="date"
            className={inputCls}
            value={form.date_of_birth}
            onChange={(e) => set("date_of_birth", e.target.value)}
          />
        </FormField>

        <FormField label="NID Number" required error={errs.nid_number}>
          <input
            inputMode="numeric"
            className={inputCls}
            value={form.nid_number}
            onChange={(e) => set("nid_number", e.target.value.replace(/\D/g, ""))}
            placeholder="10 / 13 / 17 digits"
          />
        </FormField>

        <FormField label="Phone Number" required error={errs.phone}>
          <div className="flex">
            <span className="h-12 px-3 grid place-items-center rounded-l-xl border border-r-0 border-input bg-muted text-sm font-semibold">
              +880
            </span>
            <input
              inputMode="numeric"
              className={`${inputCls} rounded-l-none`}
              value={form.phone}
              onChange={(e) => set("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder="1XXXXXXXXX"
            />
          </div>
        </FormField>

        <FormField label="Address" required error={errs.address}>
          <textarea
            className={textareaCls}
            value={form.address}
            onChange={(e) => set("address", e.target.value)}
            placeholder="Village/House, Road, Thana, District"
          />
        </FormField>

        {errs.form && <p className="text-sm text-destructive">{errs.form}</p>}
      </div>

      <div className="sticky bottom-0 bg-background/95 backdrop-blur border-t border-border px-5 py-3 flex gap-2">
        <button
          type="button"
          onClick={() => nav({ to: "/apply/$appId/step-4", params: { appId } })}
          className="h-12 px-5 rounded-2xl border border-input font-semibold text-sm"
        >
          Back
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={busy}
          className="flex-1 h-12 rounded-2xl bg-emerald-600 text-white font-semibold text-sm shadow-lg active:scale-[0.99] disabled:opacity-70 flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="h-5 w-5" />
          {busy ? "Submitting…" : "Submit Application"}
        </button>
      </div>
    </main>
  );
}
