import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export function StepHeader({ step, total, title, backTo, backParams }: {
  step: number; total: number; title: string;
  backTo?: string; backParams?: any;
}) {
  const pct = (step / total) * 100;
  return (
    <header className="px-5 pt-5 pb-4 text-primary-foreground" style={{ background: "var(--brand-gradient)" }}>
      <div className="flex items-center gap-3 mb-3">
        {backTo ? (
          <Link to={backTo as any} params={backParams} className="h-9 w-9 grid place-items-center rounded-full bg-white/15">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        ) : <div className="h-9 w-9" />}
        <div className="flex-1">
          <div className="text-[10px] uppercase tracking-widest opacity-70">Step {step} of {total}</div>
          <div className="text-base font-bold">{title}</div>
        </div>
      </div>
      <div className="h-2 rounded-full bg-white/20 overflow-hidden">
        <div className="h-full bg-white transition-all" style={{ width: `${pct}%` }} />
      </div>
    </header>
  );
}

export function FormField({ label, error, required, children }: {
  label: string; error?: string; required?: boolean; children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-foreground/80 mb-1.5">
        {label} {required && <span className="text-destructive">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}

export const inputCls = "w-full h-12 rounded-xl border border-input px-3 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/40";
export const textareaCls = "w-full min-h-[88px] rounded-xl border border-input px-3 py-2.5 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/40";

export function StepFooter({ onBack, onNext, submitting, nextLabel = "Save & Next" }: {
  onBack?: () => void; onNext: () => void; submitting?: boolean; nextLabel?: string;
}) {
  return (
    <div className="sticky bottom-0 bg-background/95 backdrop-blur border-t border-border px-5 py-3 flex gap-2">
      {onBack && (
        <button type="button" onClick={onBack}
          className="h-12 px-5 rounded-2xl border border-input font-semibold text-sm">
          Back
        </button>
      )}
      <button type="button" onClick={onNext} disabled={submitting}
        className="flex-1 h-12 rounded-2xl text-primary-foreground font-semibold text-sm shadow-lg active:scale-[0.99] disabled:opacity-70"
        style={{ background: "var(--brand-gradient)" }}>
        {submitting ? "Saving…" : nextLabel}
      </button>
    </div>
  );
}
