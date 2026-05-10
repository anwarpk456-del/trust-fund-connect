import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { StepHeader, FormField, StepFooter, inputCls, textareaCls } from "@/components/StepHeader";
import { getTestSessionUser, updateTestApplication } from "@/lib/test-session";
import { Briefcase, Store, Laptop, Building2, Coffee, MoreHorizontal } from "lucide-react";

export const Route = createFileRoute("/apply/$appId/step-3")({
  head: () => ({ meta: [{ title: "Apply — Employment & Income" }] }),
  component: Step3,
});

const OCCUPATIONS = [
  { id: "Salaried", label: "Salaried", icon: Briefcase },
  { id: "Business", label: "Business", icon: Store },
  { id: "Freelancer", label: "Freelancer", icon: Laptop },
  { id: "Government", label: "Government", icon: Building2 },
  { id: "Retired", label: "Retired", icon: Coffee },
  { id: "Other", label: "Other", icon: MoreHorizontal },
];

function Step3() {
  const { appId } = Route.useParams();
  const nav = useNavigate();
  const [occ, setOcc] = useState("");
  const [employer, setEmployer] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [years, setYears] = useState("");
  const [income, setIncome] = useState("");
  const [hasOther, setHasOther] = useState(false);
  const [otherIncome, setOtherIncome] = useState("");
  const [expenses, setExpenses] = useState("");
  const [hasLoan, setHasLoan] = useState(false);
  const [loanEmi, setLoanEmi] = useState("");
  const [officeAddr, setOfficeAddr] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const num = (s: string) => Number(s.replace(/\D/g, "")) || 0;

  async function save() {
    const e: Record<string, string> = {};
    if (!occ) e.occ = "Required";
    if (employer.trim().length < 2) e.employer = "Required";
    if (occ !== "Freelancer" && jobTitle.trim().length < 2) e.jobTitle = "Required";
    if (!years) e.years = "Required";
    if (num(income) <= 0) e.income = "Enter monthly income";
    if (num(expenses) < 0) e.expenses = "Required";
    if (hasOther && num(otherIncome) <= 0) e.otherIncome = "Enter amount";
    if (hasLoan && num(loanEmi) <= 0) e.loanEmi = "Enter EMI";
    if (officeAddr.trim().length < 5) e.officeAddr = "Required";
    setErrs(e);
    if (Object.keys(e).length) return;

    setBusy(true);
    const testUser = getTestSessionUser();
    if (testUser) {
      updateTestApplication(appId, {
        current_step: 4,
        employment: {
          application_id: appId,
          user_id: testUser.id,
          occupation_type: occ,
          employer_name: employer,
          job_title: occ === "Freelancer" ? null : jobTitle,
          years_at_job: years,
          monthly_income: num(income),
          other_income: hasOther ? num(otherIncome) : 0,
          monthly_expenses: num(expenses),
          existing_loan_emi: hasLoan ? num(loanEmi) : 0,
          office_address: officeAddr,
        },
      });
      nav({ to: "/apply/$appId/step-4", params: { appId } });
      return;
    }

    const { data: s } = await supabase.auth.getSession();
    if (!s.session) { nav({ to: "/signin" }); return; }
    const { error } = await supabase.from("employment_info").insert({
      application_id: appId, user_id: s.session.user.id,
      occupation_type: occ, employer_name: employer,
      job_title: occ === "Freelancer" ? null : jobTitle,
      years_at_job: years, monthly_income: num(income),
      other_income: hasOther ? num(otherIncome) : 0,
      monthly_expenses: num(expenses),
      existing_loan_emi: hasLoan ? num(loanEmi) : 0,
      office_address: officeAddr,
    });
    if (error) { setBusy(false); setErrs({ form: error.message }); return; }
    await supabase.from("loan_applications").update({ current_step: 4 }).eq("id", appId);
    nav({ to: "/apply/$appId/step-4", params: { appId } });
  }

  return (
    <main className="min-h-screen bg-background flex flex-col">
      <StepHeader step={3} total={5} title="Employment & Income" backTo="/apply/$appId/step-2" backParams={{ appId }} />
      <div className="flex-1 px-5 py-5 space-y-5">
        <FormField label="Occupation Type" required error={errs.occ}>
          <div className="grid grid-cols-3 gap-2">
            {OCCUPATIONS.map((o) => {
              const Icon = o.icon;
              const active = occ === o.id;
              return (
                <button key={o.id} type="button" onClick={() => setOcc(o.id)}
                  className={`flex flex-col items-center gap-1 py-3 rounded-xl border text-[11px] font-semibold ${
                    active ? "border-primary bg-primary/10 text-primary" : "border-input text-muted-foreground"
                  }`}>
                  <Icon className="h-4 w-4" />
                  {o.label}
                </button>
              );
            })}
          </div>
        </FormField>

        <FormField label="Employer / Business Name" required error={errs.employer}>
          <input className={inputCls} value={employer} onChange={(e) => setEmployer(e.target.value)} />
        </FormField>

        {occ !== "Freelancer" && (
          <FormField label="Job Title / Designation" required error={errs.jobTitle}>
            <input className={inputCls} value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
          </FormField>
        )}

        <FormField label="Years at Current Job" required error={errs.years}>
          <select className={inputCls} value={years} onChange={(e) => setYears(e.target.value)}>
            <option value="">Select…</option>
            {["Less than 1", "1-3", "3-5", "5+"].map((y) => <option key={y}>{y} years</option>)}
          </select>
        </FormField>

        <FormField label="Monthly Income" required error={errs.income}>
          <div className="flex">
            <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-input bg-muted text-sm font-semibold">৳</span>
            <input inputMode="numeric" className={inputCls + " rounded-l-none"}
              value={income} onChange={(e) => setIncome(e.target.value.replace(/\D/g, ""))} />
          </div>
        </FormField>

        <FormField label="Any other monthly income?">
          <div className="flex gap-2">
            {[["Yes", true], ["No", false]].map(([l, v]) => (
              <button key={l as string} type="button" onClick={() => setHasOther(v as boolean)}
                className={`flex-1 h-11 rounded-xl border text-sm font-semibold ${
                  hasOther === v ? "border-primary bg-primary/10 text-primary" : "border-input"
                }`}>{l}</button>
            ))}
          </div>
          {hasOther && (
            <input inputMode="numeric" placeholder="Other income amount"
              className={inputCls + " mt-2"} value={otherIncome}
              onChange={(e) => setOtherIncome(e.target.value.replace(/\D/g, ""))} />
          )}
          {errs.otherIncome && <p className="mt-1 text-xs text-destructive">{errs.otherIncome}</p>}
        </FormField>

        <FormField label="Total Monthly Expenses" required error={errs.expenses}>
          <div className="flex">
            <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-input bg-muted text-sm font-semibold">৳</span>
            <input inputMode="numeric" className={inputCls + " rounded-l-none"}
              value={expenses} onChange={(e) => setExpenses(e.target.value.replace(/\D/g, ""))} />
          </div>
        </FormField>

        <FormField label="Do you have any existing loans?">
          <div className="flex gap-2">
            {[["Yes", true], ["No", false]].map(([l, v]) => (
              <button key={l as string} type="button" onClick={() => setHasLoan(v as boolean)}
                className={`flex-1 h-11 rounded-xl border text-sm font-semibold ${
                  hasLoan === v ? "border-primary bg-primary/10 text-primary" : "border-input"
                }`}>{l}</button>
            ))}
          </div>
          {hasLoan && (
            <input inputMode="numeric" placeholder="Existing loan monthly EMI"
              className={inputCls + " mt-2"} value={loanEmi}
              onChange={(e) => setLoanEmi(e.target.value.replace(/\D/g, ""))} />
          )}
          {errs.loanEmi && <p className="mt-1 text-xs text-destructive">{errs.loanEmi}</p>}
        </FormField>

        <FormField label="Office / Business Address" required error={errs.officeAddr}>
          <textarea className={textareaCls} value={officeAddr} onChange={(e) => setOfficeAddr(e.target.value)} />
        </FormField>
        {errs.form && <p className="text-sm text-destructive">{errs.form}</p>}
      </div>
      <StepFooter onBack={() => nav({ to: "/apply/$appId/step-2", params: { appId } })}
        onNext={save} submitting={busy} />
    </main>
  );
}
