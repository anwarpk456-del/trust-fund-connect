import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { StepHeader, FormField, StepFooter, inputCls, textareaCls } from "@/components/StepHeader";
import { createTestApplication, getTestSessionUser } from "@/lib/test-session";

export const Route = createFileRoute("/apply/new")({
  head: () => ({ meta: [{ title: "Apply — Personal Info" }] }),
  component: Step1,
});

const schema = z.object({
  full_name_en: z.string().trim().min(2, "Required"),
  full_name_bn: z.string().trim().min(1, "Required"),
  date_of_birth: z.string().min(1, "Required"),
  gender: z.enum(["Male", "Female", "Other"], { message: "Required" }),
  marital_status: z.enum(["Single", "Married", "Divorced", "Widowed"], { message: "Required" }),
  nid_number: z.string().regex(/^(\d{10}|\d{17})$/, "NID must be 10 or 17 digits"),
  father_name: z.string().trim().min(2, "Required"),
  mother_name: z.string().trim().min(2, "Required"),
  spouse_name: z.string().optional(),
  present_address: z.string().trim().min(5, "Required"),
  permanent_address: z.string().trim().min(5, "Required"),
});

function Step1() {
  const nav = useNavigate();
  const [f, setF] = useState({
    full_name_en: "", full_name_bn: "", date_of_birth: "",
    gender: "", marital_status: "", nid_number: "",
    father_name: "", mother_name: "", spouse_name: "",
    present_address: "", permanent_address: "",
  });
  const [sameAddr, setSameAddr] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (sameAddr) setF((s) => ({ ...s, permanent_address: s.present_address }));
  }, [sameAddr, f.present_address]);

  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));

  async function save() {
    setErrs({});
    const parsed = schema.safeParse(f);
    if (!parsed.success) {
      const e: Record<string, string> = {};
      for (const i of parsed.error.issues) e[i.path[0] as string] = i.message;
      setErrs(e);
      return;
    }
    setBusy(true);
    const testUser = getTestSessionUser();
    if (testUser) {
      const app = createTestApplication({ ...parsed.data, user_id: testUser.id });
      nav({ to: "/apply/$appId/step-2", params: { appId: app.id } });
      return;
    }

    const { data: s } = await supabase.auth.getSession();
    if (!s.session) { nav({ to: "/signin" }); return; }
    const userId = s.session.user.id;

    const { data: app, error: e1 } = await supabase
      .from("loan_applications")
      .insert({ user_id: userId, status: "draft", current_step: 2 })
      .select("id")
      .single();
    if (e1 || !app) { setBusy(false); setErrs({ form: e1?.message || "Failed" }); return; }

    const { error: e2 } = await supabase.from("personal_info").insert({
      ...parsed.data, application_id: app.id, user_id: userId,
    });
    if (e2) { setBusy(false); setErrs({ form: e2.message }); return; }

    nav({ to: "/apply/$appId/step-2", params: { appId: app.id } });
  }

  return (
    <main className="min-h-screen bg-background flex flex-col">
      <StepHeader step={1} total={5} title="Personal Information" backTo="/home" />
      <div className="flex-1 px-5 py-5 space-y-4">
        <FormField label="Full Name (English)" required error={errs.full_name_en}>
          <input className={inputCls} value={f.full_name_en} onChange={(e) => set("full_name_en")(e.target.value)} />
        </FormField>
        <FormField label="Full Name (Bangla)" required error={errs.full_name_bn}>
          <input className={inputCls} value={f.full_name_bn} onChange={(e) => set("full_name_bn")(e.target.value)} />
        </FormField>
        <FormField label="Date of Birth" required error={errs.date_of_birth}>
          <input type="date" className={inputCls} value={f.date_of_birth} onChange={(e) => set("date_of_birth")(e.target.value)} />
        </FormField>
        <FormField label="Gender" required error={errs.gender}>
          <div className="grid grid-cols-3 gap-2">
            {["Male", "Female", "Other"].map((g) => (
              <label key={g} className={`h-11 rounded-xl border text-sm font-medium grid place-items-center cursor-pointer ${
                f.gender === g ? "border-primary bg-primary/10 text-primary" : "border-input"
              }`}>
                <input type="radio" name="gender" value={g} checked={f.gender === g}
                  onChange={(e) => set("gender")(e.target.value)} className="sr-only" />
                {g}
              </label>
            ))}
          </div>
        </FormField>
        <FormField label="Marital Status" required error={errs.marital_status}>
          <select className={inputCls} value={f.marital_status} onChange={(e) => set("marital_status")(e.target.value)}>
            <option value="">Select…</option>
            {["Single", "Married", "Divorced", "Widowed"].map((o) => <option key={o}>{o}</option>)}
          </select>
        </FormField>
        <FormField label="NID Card Number (10 or 17 digits)" required error={errs.nid_number}>
          <input inputMode="numeric" className={inputCls} value={f.nid_number}
            onChange={(e) => set("nid_number")(e.target.value.replace(/\D/g, "").slice(0, 17))} />
        </FormField>
        <FormField label="Father's Name" required error={errs.father_name}>
          <input className={inputCls} value={f.father_name} onChange={(e) => set("father_name")(e.target.value)} />
        </FormField>
        <FormField label="Mother's Name" required error={errs.mother_name}>
          <input className={inputCls} value={f.mother_name} onChange={(e) => set("mother_name")(e.target.value)} />
        </FormField>
        {f.marital_status === "Married" && (
          <FormField label="Spouse Name" error={errs.spouse_name}>
            <input className={inputCls} value={f.spouse_name} onChange={(e) => set("spouse_name")(e.target.value)} />
          </FormField>
        )}
        <FormField label="Present Address" required error={errs.present_address}>
          <textarea className={textareaCls} value={f.present_address} onChange={(e) => set("present_address")(e.target.value)} />
        </FormField>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={sameAddr} onChange={(e) => setSameAddr(e.target.checked)}
            className="h-4 w-4 rounded accent-[var(--primary)]" />
          Same as present address
        </label>
        <FormField label="Permanent Address" required error={errs.permanent_address}>
          <textarea className={textareaCls} disabled={sameAddr} value={f.permanent_address}
            onChange={(e) => set("permanent_address")(e.target.value)} />
        </FormField>
        {errs.form && <p className="text-sm text-destructive">{errs.form}</p>}
      </div>
      <StepFooter onBack={() => nav({ to: "/home" })} onNext={save} submitting={busy} />
    </main>
  );
}
