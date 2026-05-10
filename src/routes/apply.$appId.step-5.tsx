import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { StepHeader, StepFooter } from "@/components/StepHeader";
import { CheckCircle2, FileText, Pencil } from "lucide-react";

export const Route = createFileRoute("/apply/$appId/step-5")({
  head: () => ({ meta: [{ title: "Apply — Review & Submit" }] }),
  component: Step5,
});

function Row({ label, value }: { label: string; value: any }) {
  return (
    <div className="flex justify-between gap-3 py-1.5 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right break-words">{value ?? "—"}</span>
    </div>
  );
}

function Section({ title, editTo, editParams, children }: any) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-bold text-primary">{title}</h3>
        {editTo && (
          <Link to={editTo} params={editParams} className="flex items-center gap-1 text-xs text-accent font-semibold">
            <Pencil className="h-3 w-3" /> Edit
          </Link>
        )}
      </div>
      <div className="divide-y divide-border/60">{children}</div>
    </section>
  );
}

function Step5() {
  const { appId } = Route.useParams();
  const nav = useNavigate();
  const [app, setApp] = useState<any>(null);
  const [pi, setPi] = useState<any>(null);
  const [emp, setEmp] = useState<any>(null);
  const [docs, setDocs] = useState<any[]>([]);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState<{ no: string } | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      const [a, p, e, d] = await Promise.all([
        supabase.from("loan_applications").select("*").eq("id", appId).single(),
        supabase.from("personal_info").select("*").eq("application_id", appId).maybeSingle(),
        supabase.from("employment_info").select("*").eq("application_id", appId).maybeSingle(),
        supabase.from("documents").select("doc_type, file_name").eq("application_id", appId),
      ]);
      setApp(a.data); setPi(p.data); setEmp(e.data); setDocs(d.data || []);
    })();
  }, [appId]);

  async function submit() {
    if (!agree) { setErr("Please accept the terms"); return; }
    setBusy(true); setErr("");
    const { data, error } = await supabase.from("loan_applications").update({
      status: "submitted", current_step: 5, submitted_at: new Date().toISOString(),
    }).eq("id", appId).select("application_number").single();
    setBusy(false);
    if (error) { setErr(error.message); return; }
    setSubmitted({ no: data?.application_number || appId.slice(0, 8).toUpperCase() });
  }

  if (submitted) {
    return (
      <main className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
        <div className="h-20 w-20 grid place-items-center rounded-full bg-emerald-100 text-emerald-600 mb-5">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h1 className="text-2xl font-bold text-primary">Application Submitted!</h1>
        <p className="text-sm text-muted-foreground mt-2">Your loan application has been received.</p>
        <div className="mt-5 rounded-2xl bg-primary/5 border border-primary/15 px-6 py-4">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Application No.</div>
          <div className="text-lg font-bold text-primary mt-0.5">{submitted.no}</div>
        </div>
        <p className="text-xs text-muted-foreground mt-5 max-w-xs">
          We'll review your application and contact you within 24-48 hours.
        </p>
        <div className="mt-6 flex gap-2 w-full max-w-sm">
          <button onClick={() => nav({ to: "/applications" })}
            className="flex-1 h-12 rounded-2xl border border-input font-semibold text-sm">View Applications</button>
          <button onClick={() => nav({ to: "/home" })}
            className="flex-1 h-12 rounded-2xl text-primary-foreground font-semibold text-sm shadow-lg"
            style={{ background: "var(--brand-gradient)" }}>Go to Home</button>
        </div>
      </main>
    );
  }

  if (!app) return <main className="min-h-screen grid place-items-center text-sm text-muted-foreground">Loading…</main>;

  const months = app.repayment_months || 0;
  const amount = Number(app.loan_amount || 0);
  const r = 0.09 / 12;
  const monthly = amount && months ? Math.round((amount * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1)) : 0;

  return (
    <main className="min-h-screen bg-background flex flex-col">
      <StepHeader step={5} total={5} title="Review & Submit" backTo="/apply/$appId/step-4" backParams={{ appId }} />
      <div className="flex-1 px-5 py-5 space-y-4">
        <Section title="Personal Information" editTo="/apply/new">
          <Row label="Full Name" value={pi?.full_name_en} />
          <Row label="Bangla Name" value={pi?.full_name_bn} />
          <Row label="Date of Birth" value={pi?.date_of_birth} />
          <Row label="Gender" value={pi?.gender} />
          <Row label="NID" value={pi?.nid_number} />
          <Row label="Father" value={pi?.father_name} />
          <Row label="Mother" value={pi?.mother_name} />
        </Section>

        <Section title="Loan Details" editTo="/apply/$appId/step-2" editParams={{ appId }}>
          <Row label="Loan Type" value={app.loan_type} />
          <Row label="Amount" value={`৳${amount.toLocaleString("en-IN")}`} />
          <Row label="Tenure" value={`${months} months`} />
          <Row label="Monthly EMI" value={`৳${monthly.toLocaleString("en-IN")}`} />
          <Row label="Collateral" value={app.has_collateral ? app.collateral_type : "No"} />
        </Section>

        <Section title="Employment & Income" editTo="/apply/$appId/step-3" editParams={{ appId }}>
          <Row label="Occupation" value={emp?.occupation_type} />
          <Row label="Employer" value={emp?.employer_name} />
          <Row label="Monthly Income" value={`৳${Number(emp?.monthly_income || 0).toLocaleString("en-IN")}`} />
          <Row label="Expenses" value={`৳${Number(emp?.monthly_expenses || 0).toLocaleString("en-IN")}`} />
          {emp?.existing_loan_emi > 0 && <Row label="Existing EMI" value={`৳${Number(emp.existing_loan_emi).toLocaleString("en-IN")}`} />}
        </Section>

        <Section title={`Documents (${docs.length})`} editTo="/apply/$appId/step-4" editParams={{ appId }}>
          {docs.length === 0 && <div className="text-xs text-muted-foreground py-2">No documents uploaded</div>}
          {docs.map((d) => (
            <div key={d.doc_type} className="flex items-center gap-2 py-1.5 text-sm">
              <FileText className="h-4 w-4 text-primary" />
              <span className="flex-1 truncate">{d.doc_type.replace(/_/g, " ")}</span>
              <span className="text-xs text-muted-foreground truncate max-w-[120px]">{d.file_name}</span>
            </div>
          ))}
        </Section>

        <label className="flex items-start gap-2 text-xs text-foreground/80 px-1">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[var(--primary)]" />
          <span>I declare the information above is true and accurate. I agree to Trust Fund i-Bank's Terms & Conditions and Privacy Policy.</span>
        </label>
        {err && <p className="text-sm text-destructive">{err}</p>}
      </div>
      <StepFooter onBack={() => nav({ to: "/apply/$appId/step-4", params: { appId } })}
        onNext={submit} submitting={busy} nextLabel="Submit Application" />
    </main>
  );
}
