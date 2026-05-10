import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { StepHeader, FormField, StepFooter, inputCls, textareaCls } from "@/components/StepHeader";
import { getTestSessionUser, updateTestApplication } from "@/lib/test-session";
import { User, Briefcase, Home, Car, GraduationCap } from "lucide-react";

export const Route = createFileRoute("/apply/$appId/step-2")({
  head: () => ({ meta: [{ title: "Apply — Loan Details" }] }),
  component: Step2,
});

const TYPES = [
  { id: "Personal", icon: User, label: "Personal" },
  { id: "Business", icon: Briefcase, label: "Business" },
  { id: "Home", icon: Home, label: "Home" },
  { id: "Auto", icon: Car, label: "Auto" },
  { id: "Education", icon: GraduationCap, label: "Education" },
];
const TENURES = [6, 12, 24, 36, 48, 60];

function emi(amount: number, months: number, annualRate = 0.09) {
  if (!amount || !months) return 0;
  const r = annualRate / 12;
  return Math.round((amount * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1));
}

function Step2() {
  const { appId } = Route.useParams();
  const nav = useNavigate();
  const [loanType, setLoanType] = useState("");
  const [amount, setAmount] = useState("");
  const [purpose, setPurpose] = useState("");
  const [months, setMonths] = useState(12);
  const [hasCol, setHasCol] = useState(false);
  const [colType, setColType] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const amtNum = Number(amount.replace(/,/g, "")) || 0;
  const monthly = useMemo(() => emi(amtNum, months), [amtNum, months]);

  async function save() {
    const e: Record<string, string> = {};
    if (!loanType) e.loanType = "Select a loan type";
    if (amtNum < 10000 || amtNum > 5000000) e.amount = "Amount must be ৳10,000 – ৳50,00,000";
    if (purpose.trim().length < 5) e.purpose = "Describe your purpose";
    if (hasCol && !colType) e.colType = "Select collateral type";
    setErrs(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    if (getTestSessionUser()) {
      updateTestApplication(appId, {
        loan_type: loanType,
        loan_amount: amtNum,
        loan_purpose: purpose,
        repayment_months: months,
        current_step: 3,
      });
      nav({ to: "/apply/$appId/step-3", params: { appId } });
      return;
    }

    const { error } = await supabase.from("loan_applications").update({
      loan_type: loanType, loan_amount: amtNum, loan_purpose: purpose,
      repayment_months: months, has_collateral: hasCol,
      collateral_type: hasCol ? colType : null, current_step: 3,
      updated_at: new Date().toISOString(),
    }).eq("id", appId);
    if (error) { setBusy(false); setErrs({ form: error.message }); return; }
    nav({ to: "/apply/$appId/step-3", params: { appId } });
  }

  return (
    <main className="min-h-screen bg-background flex flex-col">
      <StepHeader step={2} total={5} title="Loan Details" backTo="/apply/new" />
      <div className="flex-1 px-5 py-5 space-y-5">
        <FormField label="Loan Type" required error={errs.loanType}>
          <div className="grid grid-cols-5 gap-2">
            {TYPES.map((t) => {
              const Icon = t.icon;
              const active = loanType === t.id;
              return (
                <button key={t.id} type="button" onClick={() => setLoanType(t.id)}
                  className={`flex flex-col items-center gap-1 py-2.5 rounded-xl border text-[10px] font-semibold ${
                    active ? "border-primary bg-primary/10 text-primary" : "border-input text-muted-foreground"
                  }`}>
                  <Icon className="h-4 w-4" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </FormField>

        <FormField label="Loan Amount" required error={errs.amount}>
          <div className="flex">
            <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-input bg-muted text-sm font-semibold">৳</span>
            <input inputMode="numeric" className={inputCls + " rounded-l-none"}
              value={amount}
              onChange={(e) => {
                const raw = e.target.value.replace(/\D/g, "");
                setAmount(raw ? Number(raw).toLocaleString("en-IN") : "");
              }} />
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">Min: ৳10,000 — Max: ৳50,00,000</p>
        </FormField>

        <FormField label="Loan Purpose" required error={errs.purpose}>
          <textarea className={textareaCls} placeholder="Describe why you need this loan..."
            value={purpose} onChange={(e) => setPurpose(e.target.value)} />
        </FormField>

        <FormField label="Repayment Period" required>
          <div className="grid grid-cols-6 gap-1.5">
            {TENURES.map((m) => (
              <button key={m} type="button" onClick={() => setMonths(m)}
                className={`h-10 rounded-xl border text-xs font-semibold ${
                  months === m ? "border-primary bg-primary/10 text-primary" : "border-input text-muted-foreground"
                }`}>{m}m</button>
            ))}
          </div>
          <div className="mt-3 rounded-xl bg-primary/5 border border-primary/15 p-3">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Estimated Monthly Payment</div>
            <div className="text-lg font-bold text-primary mt-0.5">৳{monthly.toLocaleString("en-IN")}</div>
            <div className="text-[10px] text-muted-foreground">at 9% annual interest</div>
          </div>
        </FormField>

        <FormField label="Do you have collateral?">
          <div className="flex gap-2">
            {[["Yes", true], ["No", false]].map(([l, v]) => (
              <button key={l as string} type="button" onClick={() => setHasCol(v as boolean)}
                className={`flex-1 h-11 rounded-xl border text-sm font-semibold ${
                  hasCol === v ? "border-primary bg-primary/10 text-primary" : "border-input"
                }`}>{l}</button>
            ))}
          </div>
        </FormField>

        {hasCol && (
          <FormField label="Collateral Type" required error={errs.colType}>
            <select className={inputCls} value={colType} onChange={(e) => setColType(e.target.value)}>
              <option value="">Select…</option>
              {["Land/Property", "Vehicle", "Fixed Deposit", "Gold", "Other"].map((o) => <option key={o}>{o}</option>)}
            </select>
          </FormField>
        )}
        {errs.form && <p className="text-sm text-destructive">{errs.form}</p>}
      </div>
      <StepFooter onBack={() => nav({ to: "/apply/new" })} onNext={save} submitting={busy} />
    </main>
  );
}
