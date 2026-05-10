import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { getTestApplication } from "@/lib/test-session";
import {
  ArrowLeft, CheckCircle2, Circle, Clock, XCircle, FileText, Upload,
  User, Briefcase, Users, Phone, MapPin, Calendar, AlertTriangle, Sparkles,
} from "lucide-react";
import { STATUS_BADGE, STAGES, STAGE_ORDER, statusLabel } from "@/lib/status";

export const Route = createFileRoute("/status/$appId")({
  head: () => ({ meta: [{ title: "Application Detail — Trust Fund i-Bank" }] }),
  component: AppDetailPage,
});

type Loan = any;
type Personal = any;
type Employment = any;
type Nominee = any;
type Doc = { id: string; doc_type: string; file_path: string; file_name: string | null };

function AppDetailPage() {
  const { appId } = Route.useParams();
  const nav = useNavigate();
  const [loan, setLoan] = useState<Loan | null>(null);
  const [personal, setPersonal] = useState<Personal | null>(null);
  const [emp, setEmp] = useState<Employment | null>(null);
  const [nominee, setNominee] = useState<Nominee | null>(null);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const testApp = getTestApplication(appId);
      if (testApp) {
        setLoan(testApp);
        setPersonal(testApp.personal || null);
        setEmp(testApp.employment || null);
        setNominee(testApp.nominee || null);
        setDocs(
          Object.keys(testApp.documents || {}).map((key) => ({
            id: key,
            doc_type: key,
            file_path: "",
            file_name: key,
          })),
        );
        setLoading(false);
        return;
      }

      const { data: s } = await supabase.auth.getSession();
      if (!s.session) { nav({ to: "/signin" }); return; }

      const [{ data: l }, { data: p }, { data: e }, { data: n }, { data: d }] = await Promise.all([
        supabase.from("loan_applications").select("*").eq("id", appId).maybeSingle(),
        supabase.from("personal_info").select("*").eq("application_id", appId).maybeSingle(),
        supabase.from("employment_info").select("*").eq("application_id", appId).maybeSingle(),
        supabase.from("nominees").select("*").eq("application_id", appId).maybeSingle(),
        supabase.from("documents").select("id, doc_type, file_path, file_name").eq("application_id", appId),
      ]);

      setLoan(l); setPersonal(p); setEmp(e); setNominee(n);
      const dl = (d as Doc[]) || [];
      setDocs(dl);

      const map: Record<string, string> = {};
      await Promise.all(dl.map(async (doc) => {
        const { data: signed } = await supabase.storage
          .from("loan-documents")
          .createSignedUrl(doc.file_path, 60 * 60);
        if (signed?.signedUrl) map[doc.id] = signed.signedUrl;
      }));
      setPreviews(map);
      setLoading(false);
    })();
  }, [appId, nav]);

  if (loading) {
    return (
      <main className="min-h-screen bg-background grid place-items-center text-sm text-muted-foreground">
        Loading…
      </main>
    );
  }

  if (!loan) {
    return (
      <main className="min-h-screen bg-background grid place-items-center px-6 text-center">
        <div>
          <p className="text-sm text-muted-foreground">Application not found.</p>
          <Link to="/status" className="mt-3 inline-block text-sm font-semibold text-primary">
            Back to applications
          </Link>
        </div>
      </main>
    );
  }

  const badge = STATUS_BADGE[loan.status] ?? STATUS_BADGE.draft;
  const reached = STAGE_ORDER[loan.status] ?? 0;
  const isRejected = loan.status === "rejected";
  const isApproved = loan.status === "approved";
  const needsDocs = loan.status === "document_needed";

  return (
    <main className="min-h-screen bg-background pb-20">
      <header
        className="px-5 pt-5 pb-10 text-primary-foreground"
        style={{ background: "var(--brand-gradient)" }}
      >
        <div className="flex items-center gap-3">
          <button onClick={() => nav({ to: "/status" })} className="h-9 w-9 grid place-items-center rounded-full bg-white/15">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <div className="text-[10px] uppercase tracking-widest opacity-80">Application</div>
            <div className="font-mono text-base font-bold">{loan.application_number || "Draft"}</div>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-widest opacity-70 capitalize">{loan.loan_type || "Loan"}</div>
            <div className="text-2xl font-bold">
              ৳{loan.loan_amount ? Number(loan.loan_amount).toLocaleString() : "—"}
            </div>
          </div>
          <span className={`text-[10px] font-semibold px-3 py-1.5 rounded-full ${badge.cls}`}>
            {statusLabel(loan.status)}
          </span>
        </div>
      </header>

      <div className="px-5 -mt-5 space-y-4">
        {/* Decision banners */}
        {isApproved && (
          <Banner tone="emerald" icon={<Sparkles className="h-5 w-5" />} title="Congratulations — Approved!">
            <p>Your loan has been approved. A representative will contact you within 1-2 business days to finalize the disbursement.</p>
            <ul className="mt-2 list-disc list-inside text-xs space-y-0.5">
              <li>Visit your branch with original NID</li>
              <li>Sign the loan agreement</li>
              <li>Funds will be disbursed within 24 hours</li>
            </ul>
          </Banner>
        )}
        {isRejected && (
          <Banner tone="red" icon={<XCircle className="h-5 w-5" />} title="Application Rejected">
            <p>{loan.rejection_reason || "Unfortunately your application did not meet our current criteria. You may re-apply after 30 days."}</p>
          </Banner>
        )}
        {needsDocs && (
          <Banner tone="amber" icon={<AlertTriangle className="h-5 w-5" />} title="Additional Documents Required">
            <p>{loan.documents_needed_note || "Please upload the requested documents to continue processing."}</p>
            <Link
              to="/apply/$appId/step-4"
              params={{ appId }}
              className="mt-3 inline-flex items-center gap-2 h-10 px-4 rounded-full bg-amber-600 text-white text-xs font-semibold"
            >
              <Upload className="h-4 w-4" /> Upload Documents
            </Link>
          </Banner>
        )}

        {/* Timeline */}
        <Card title="Status Timeline">
          <ol className="relative ml-2">
            {STAGES.map((stage, i) => {
              const done = reached > i;
              const active = reached === i + 1 && !isRejected;
              const failed = isRejected && i === 2;
              return (
                <li key={stage.key} className="relative pl-8 pb-5 last:pb-0">
                  {i < STAGES.length - 1 && (
                    <span className={`absolute left-[11px] top-6 bottom-0 w-px ${done ? "bg-primary" : "bg-border"}`} />
                  )}
                  <span className="absolute left-0 top-0">
                    {failed ? <XCircle className="h-6 w-6 text-destructive" />
                      : done ? <CheckCircle2 className="h-6 w-6 text-primary" />
                      : active ? <Clock className="h-6 w-6 text-primary animate-pulse" />
                      : <Circle className="h-6 w-6 text-muted-foreground/40" />}
                  </span>
                  <div className={`text-sm font-semibold ${done || active || failed ? "text-foreground" : "text-muted-foreground"}`}>
                    {failed ? "Rejected" : stage.label}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">{stage.desc}</div>
                </li>
              );
            })}
          </ol>
        </Card>

        {/* Loan summary */}
        <Card title="Loan Details" icon={<FileText className="h-4 w-4" />}>
          <Row label="Loan Type" value={cap(loan.loan_type)} />
          <Row label="Amount" value={loan.loan_amount ? `৳${Number(loan.loan_amount).toLocaleString()}` : "—"} />
          <Row label="Tenure" value={loan.tenure_months ? `${loan.tenure_months} months` : "—"} />
          <Row label="Purpose" value={loan.loan_purpose || "—"} />
          <Row label="Submitted" value={loan.submitted_at ? new Date(loan.submitted_at).toLocaleString() : "—"} />
        </Card>

        {/* Personal info */}
        {personal && (
          <Card title="Personal Information" icon={<User className="h-4 w-4" />}>
            <Row label="Full Name" value={personal.full_name} />
            <Row label="Father's Name" value={personal.father_name} />
            <Row label="Mother's Name" value={personal.mother_name} />
            <Row label="Date of Birth" value={personal.date_of_birth} />
            <Row label="Gender" value={cap(personal.gender)} />
            <Row label="NID" value={personal.nid_number} />
            <Row label="Marital Status" value={cap(personal.marital_status)} />
            <Row label="Address" value={personal.present_address} />
          </Card>
        )}

        {/* Employment */}
        {emp && (
          <Card title="Employment & Income" icon={<Briefcase className="h-4 w-4" />}>
            <Row label="Type" value={cap(emp.employment_type)} />
            <Row label="Company" value={emp.company_name} />
            <Row label="Designation" value={emp.designation} />
            <Row label="Experience" value={emp.work_experience} />
            <Row label="Monthly Income" value={emp.monthly_income ? `৳${Number(emp.monthly_income).toLocaleString()}` : "—"} />
            <Row label="Other Income" value={emp.other_income ? `৳${Number(emp.other_income).toLocaleString()}` : "None"} />
            <Row label="Monthly Expenses" value={emp.monthly_expenses ? `৳${Number(emp.monthly_expenses).toLocaleString()}` : "—"} />
            <Row label="Existing Loan EMI" value={emp.existing_loan_emi ? `৳${Number(emp.existing_loan_emi).toLocaleString()}` : "None"} />
          </Card>
        )}

        {/* Nominee */}
        {nominee && (
          <Card title="Nominee" icon={<Users className="h-4 w-4" />}>
            <Row label="Name" value={nominee.full_name} />
            <Row label="Relationship" value={nominee.relationship} />
            <Row label="Phone" icon={<Phone className="h-3 w-3" />} value={nominee.phone} />
            <Row label="DOB" icon={<Calendar className="h-3 w-3" />} value={nominee.date_of_birth} />
            <Row label="Address" icon={<MapPin className="h-3 w-3" />} value={nominee.address} />
          </Card>
        )}

        {/* Documents */}
        <Card title={`Documents (${docs.length})`} icon={<FileText className="h-4 w-4" />}>
          {docs.length === 0 ? (
            <p className="text-xs text-muted-foreground">No documents uploaded.</p>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {docs.map((d) => (
                <a
                  key={d.id}
                  href={previews[d.id]}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-xl overflow-hidden border border-border bg-muted aspect-square relative group"
                >
                  {previews[d.id] ? (
                    <img src={previews[d.id]} alt={d.doc_type} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full grid place-items-center text-muted-foreground">
                      <FileText className="h-6 w-6" />
                    </div>
                  )}
                  <div className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[9px] font-semibold px-1.5 py-1 truncate">
                    {d.doc_type.replace(/_/g, " ")}
                  </div>
                </a>
              ))}
            </div>
          )}
        </Card>
      </div>
    </main>
  );
}

function cap(s?: string | null) {
  if (!s) return "—";
  return s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function Card({ title, icon, children }: { title: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-card border border-border p-4">
      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
        {icon}
        {title}
      </h3>
      <div className="space-y-1">{children}</div>
    </section>
  );
}

function Row({ label, value, icon }: { label: string; value?: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 py-1.5 border-b border-border/40 last:border-0">
      <span className="text-xs text-muted-foreground flex items-center gap-1">{icon}{label}</span>
      <span className="text-xs font-medium text-foreground text-right max-w-[60%] break-words">{value || "—"}</span>
    </div>
  );
}

function Banner({
  tone, icon, title, children,
}: {
  tone: "emerald" | "red" | "amber";
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  const styles = {
    emerald: "bg-emerald-50 border-emerald-200 text-emerald-900",
    red: "bg-red-50 border-red-200 text-red-900",
    amber: "bg-amber-50 border-amber-200 text-amber-900",
  }[tone];
  return (
    <div className={`rounded-2xl border p-4 ${styles}`}>
      <div className="flex items-center gap-2 font-semibold text-sm">
        {icon}
        {title}
      </div>
      <div className="mt-2 text-xs leading-relaxed">{children}</div>
    </div>
  );
}