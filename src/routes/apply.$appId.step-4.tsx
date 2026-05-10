import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { StepHeader, FormField, StepFooter } from "@/components/StepHeader";
import { Upload, FileCheck2, X, FileText } from "lucide-react";

export const Route = createFileRoute("/apply/$appId/step-4")({
  head: () => ({ meta: [{ title: "Apply — Documents" }] }),
  component: Step4,
});

type DocKey = "nid_front" | "nid_back" | "photo" | "salary_slip" | "bank_statement" | "trade_license" | "utility_bill";

const DOCS: { key: DocKey; label: string; required: boolean; accept: string }[] = [
  { key: "nid_front", label: "NID Card (Front)", required: true, accept: "image/*" },
  { key: "nid_back", label: "NID Card (Back)", required: true, accept: "image/*" },
  { key: "photo", label: "Passport-size Photo", required: true, accept: "image/*" },
  { key: "salary_slip", label: "Salary Slip / Income Proof (last 3 months)", required: true, accept: "image/*,application/pdf" },
  { key: "bank_statement", label: "Bank Statement (last 6 months)", required: true, accept: "application/pdf,image/*" },
  { key: "trade_license", label: "Trade License (if business)", required: false, accept: "image/*,application/pdf" },
  { key: "utility_bill", label: "Utility Bill (address proof)", required: false, accept: "image/*,application/pdf" },
];

function Step4() {
  const { appId } = Route.useParams();
  const nav = useNavigate();
  const [files, setFiles] = useState<Partial<Record<DocKey, File>>>({});
  const [existing, setExisting] = useState<Partial<Record<DocKey, string>>>({});
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<string>("");
  const [errs, setErrs] = useState<Record<string, string>>({});

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("documents").select("doc_type, file_path").eq("application_id", appId);
      const map: Partial<Record<DocKey, string>> = {};
      data?.forEach((d: any) => { map[d.doc_type as DocKey] = d.file_path; });
      setExisting(map);
    })();
  }, [appId]);

  function pick(k: DocKey, f: File | undefined) {
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { setErrs({ ...errs, [k]: "Max 5MB" }); return; }
    setErrs({ ...errs, [k]: "" });
    setFiles((s) => ({ ...s, [k]: f }));
  }

  async function save() {
    const e: Record<string, string> = {};
    for (const d of DOCS) {
      if (d.required && !files[d.key] && !existing[d.key]) e[d.key] = "Required";
    }
    setErrs(e);
    if (Object.keys(e).length) return;

    setBusy(true);
    const { data: s } = await supabase.auth.getSession();
    if (!s.session) { nav({ to: "/signin" }); return; }
    const userId = s.session.user.id;

    try {
      for (const [k, f] of Object.entries(files)) {
        if (!f) continue;
        setProgress(`Uploading ${k}…`);
        const ext = f.name.split(".").pop() || "bin";
        const path = `${userId}/${appId}/${k}-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("loan-documents").upload(path, f, { upsert: true });
        if (upErr) throw upErr;
        const { error: dbErr } = await supabase.from("documents").upsert({
          application_id: appId, user_id: userId, doc_type: k, file_path: path,
          file_name: f.name, file_size: f.size, mime_type: f.type,
        }, { onConflict: "application_id,doc_type" });
        if (dbErr) throw dbErr;
      }
      await supabase.from("loan_applications").update({ current_step: 5, updated_at: new Date().toISOString() }).eq("id", appId);
      nav({ to: "/apply/$appId/step-5", params: { appId } });
    } catch (err: any) {
      setErrs({ form: err.message || "Upload failed" });
      setBusy(false);
      setProgress("");
    }
  }

  return (
    <main className="min-h-screen bg-background flex flex-col">
      <StepHeader step={4} total={5} title="Upload Documents" backTo="/apply/$appId/step-3" backParams={{ appId }} />
      <div className="flex-1 px-5 py-5 space-y-3">
        <p className="text-xs text-muted-foreground">Accepted: JPG, PNG, PDF — max 5MB per file.</p>
        {DOCS.map((d) => {
          const picked = files[d.key];
          const has = !!picked || !!existing[d.key];
          return (
            <FormField key={d.key} label={d.label} required={d.required} error={errs[d.key]}>
              <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
                has ? "border-primary bg-primary/5" : "border-dashed border-input"
              }`}>
                <div className={`h-10 w-10 grid place-items-center rounded-lg ${has ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                  {has ? <FileCheck2 className="h-5 w-5" /> : <Upload className="h-5 w-5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">
                    {picked ? picked.name : existing[d.key] ? "Already uploaded" : "Tap to upload"}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {picked ? `${(picked.size / 1024).toFixed(0)} KB` : "JPG, PNG or PDF"}
                  </div>
                </div>
                {picked && (
                  <button type="button" onClick={(e) => { e.preventDefault(); setFiles((s) => { const n = { ...s }; delete n[d.key]; return n; }); }}
                    className="p-1.5 rounded-full bg-muted">
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                <input type="file" accept={d.accept} className="sr-only"
                  onChange={(e) => pick(d.key, e.target.files?.[0])} />
              </label>
            </FormField>
          );
        })}
        {progress && <p className="text-xs text-primary">{progress}</p>}
        {errs.form && <p className="text-sm text-destructive">{errs.form}</p>}
      </div>
      <StepFooter onBack={() => nav({ to: "/apply/$appId/step-3", params: { appId } })}
        onNext={save} submitting={busy} />
    </main>
  );
}
