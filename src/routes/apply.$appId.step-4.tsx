import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { StepHeader, FormField, StepFooter } from "@/components/StepHeader";
import { getTestApplication, getTestSessionUser, updateTestApplication } from "@/lib/test-session";
import { Camera, CheckCircle2, X } from "lucide-react";

export const Route = createFileRoute("/apply/$appId/step-4")({
  head: () => ({ meta: [{ title: "Apply — Documents" }] }),
  component: Step4,
});

type DocKey = "nid_front" | "nid_back" | "photo";

const DOCS: { key: DocKey; label: string; hint: string }[] = [
  { key: "nid_front", label: "NID Card — Front Side", hint: "Tap to upload front of NID" },
  { key: "nid_back", label: "NID Card — Back Side", hint: "Tap to upload back of NID" },
  { key: "photo", label: "Your Passport Size Photo", hint: "Upload a recent passport photo" },
];

function Step4() {
  const { appId } = Route.useParams();
  const nav = useNavigate();
  const [files, setFiles] = useState<Partial<Record<DocKey, File>>>({});
  const [previews, setPreviews] = useState<Partial<Record<DocKey, string>>>({});
  const [existing, setExisting] = useState<Partial<Record<DocKey, string>>>({});
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<string>("");
  const [errs, setErrs] = useState<Record<string, string>>({});

  useEffect(() => {
    (async () => {
      const testApp = getTestApplication(appId);
      if (testApp) {
        setExisting(testApp.documents || {});
        return;
      }

      const { data } = await supabase
        .from("documents")
        .select("doc_type, file_path")
        .eq("application_id", appId);
      const map: Partial<Record<DocKey, string>> = {};
      data?.forEach((d: any) => { map[d.doc_type as DocKey] = d.file_path; });
      setExisting(map);
    })();
  }, [appId]);

  function pick(k: DocKey, f: File | undefined) {
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { setErrs((p) => ({ ...p, [k]: "Max 5MB" })); return; }
    if (!/^image\/(jpe?g|png)$/i.test(f.type)) { setErrs((p) => ({ ...p, [k]: "JPG or PNG only" })); return; }
    setErrs((p) => ({ ...p, [k]: "" }));
    setFiles((s) => ({ ...s, [k]: f }));
    setPreviews((s) => ({ ...s, [k]: URL.createObjectURL(f) }));
  }

  async function save() {
    const e: Record<string, string> = {};
    for (const d of DOCS) {
      if (!files[d.key] && !existing[d.key]) e[d.key] = "Required";
    }
    setErrs(e);
    if (Object.keys(e).length) return;

    setBusy(true);
    if (getTestSessionUser()) {
      setProgress("Saving documents…");
      updateTestApplication(appId, {
        current_step: 5,
        documents: {
          nid_front: "saved",
          nid_back: "saved",
          photo: "saved",
        },
      });
      nav({ to: "/apply/$appId/step-5", params: { appId } });
      return;
    }

    const { data: s } = await supabase.auth.getSession();
    if (!s.session) { nav({ to: "/signin" }); return; }
    const userId = s.session.user.id;

    try {
      for (const [k, f] of Object.entries(files)) {
        if (!f) continue;
        setProgress(`Uploading ${k}…`);
        const ext = f.name.split(".").pop() || "bin";
        const path = `${userId}/${appId}/${k}-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("loan-documents")
          .upload(path, f, { upsert: true });
        if (upErr) throw upErr;
        const { error: dbErr } = await supabase.from("documents").upsert({
          application_id: appId, user_id: userId, doc_type: k, file_path: path,
          file_name: f.name, file_size: f.size, mime_type: f.type,
        }, { onConflict: "application_id,doc_type" });
        if (dbErr) throw dbErr;
      }
      await supabase.from("loan_applications")
        .update({ current_step: 5, updated_at: new Date().toISOString() })
        .eq("id", appId);
      nav({ to: "/apply/$appId/step-5", params: { appId } });
    } catch (err: any) {
      setErrs({ form: err.message || "Upload failed" });
      setBusy(false);
      setProgress("");
    }
  }

  return (
    <main className="min-h-screen bg-background flex flex-col">
      <StepHeader step={4} total={5} title="Documents" backTo="/apply/$appId/step-3" backParams={{ appId }} />
      <div className="flex-1 px-5 py-5 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-primary">Upload Your Documents</h2>
          <p className="text-xs text-muted-foreground mt-1">
            Please upload clear photos of your NID and a passport photo.
          </p>
        </div>

        {DOCS.map((d) => {
          const picked = files[d.key];
          const preview = previews[d.key];
          const has = !!picked || !!existing[d.key];
          return (
            <FormField key={d.key} label={d.label} required error={errs[d.key]}>
              <label
                className={`relative block rounded-2xl border-2 border-dashed cursor-pointer transition overflow-hidden ${
                  has ? "border-emerald-500 bg-emerald-50/40" : "border-input bg-muted/30 hover:bg-muted/50"
                }`}
              >
                {preview ? (
                  <div className="relative">
                    <img src={preview} alt={d.label} className="w-full h-44 object-cover" />
                    <div className="absolute top-2 right-2 h-8 w-8 grid place-items-center rounded-full bg-emerald-600 text-white shadow">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setFiles((s) => { const n = { ...s }; delete n[d.key]; return n; });
                        setPreviews((s) => { const n = { ...s }; delete n[d.key]; return n; });
                      }}
                      className="absolute top-2 left-2 h-8 w-8 grid place-items-center rounded-full bg-white/95 shadow"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : existing[d.key] ? (
                  <div className="relative h-44 grid place-items-center bg-emerald-50">
                    <CheckCircle2 className="h-10 w-10 text-emerald-600" />
                    <span className="absolute bottom-3 text-xs font-semibold text-emerald-700">
                      Already uploaded — tap to replace
                    </span>
                  </div>
                ) : (
                  <div className="py-10 flex flex-col items-center justify-center text-center px-4">
                    <div className="h-14 w-14 grid place-items-center rounded-full bg-primary/10 text-primary mb-2">
                      <Camera className="h-7 w-7" />
                    </div>
                    <div className="text-sm font-semibold text-foreground">{d.hint}</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">JPG or PNG, max 5MB</div>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  className="sr-only"
                  onChange={(e) => pick(d.key, e.target.files?.[0])}
                />
              </label>
            </FormField>
          );
        })}

        <div className="rounded-2xl bg-sky-50 border border-sky-100 p-4 space-y-1.5 text-xs text-sky-900">
          <p>📸 Make sure all text is clearly visible</p>
          <p>💡 Avoid glare or shadows</p>
          <p>✅ Both sides of NID are required</p>
        </div>

        {progress && <p className="text-xs text-primary">{progress}</p>}
        {errs.form && <p className="text-sm text-destructive">{errs.form}</p>}
      </div>
      <StepFooter
        onBack={() => nav({ to: "/apply/$appId/step-3", params: { appId } })}
        onNext={save}
        submitting={busy}
      />
    </main>
  );
}
