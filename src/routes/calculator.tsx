import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, Calculator as CalcIcon, TrendingUp, Wallet, Calendar } from "lucide-react";

export const Route = createFileRoute("/calculator")({
  head: () => ({ meta: [{ title: "EMI Calculator — Trust Fund i-Bank" }] }),
  component: CalculatorPage,
});

const LOAN_TYPES = [
  { key: "personal", label: "Personal", rate: 12 },
  { key: "home", label: "Home", rate: 9 },
  { key: "car", label: "Car", rate: 10.5 },
  { key: "education", label: "Education", rate: 8 },
  { key: "business", label: "Business", rate: 13 },
];

function fmtBDT(n: number) {
  if (!isFinite(n)) return "—";
  return new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 }).format(Math.round(n));
}

function CalculatorPage() {
  const nav = useNavigate();
  const [type, setType] = useState("personal");
  const [amount, setAmount] = useState(500000);
  const [years, setYears] = useState(5);
  const [rate, setRate] = useState(12);

  const { emi, totalPay, totalInterest } = useMemo(() => {
    const P = amount;
    const r = rate / 12 / 100;
    const n = years * 12;
    if (P <= 0 || r <= 0 || n <= 0) return { emi: 0, totalPay: 0, totalInterest: 0 };
    const e = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const total = e * n;
    return { emi: e, totalPay: total, totalInterest: total - P };
  }, [amount, rate, years]);

  function pickType(k: string) {
    setType(k);
    const t = LOAN_TYPES.find((x) => x.key === k);
    if (t) setRate(t.rate);
  }

  return (
    <main className="min-h-screen bg-background pb-32">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-5 py-3 flex items-center gap-3">
        <button onClick={() => nav({ to: "/home" })} className="h-9 w-9 grid place-items-center rounded-full hover:bg-muted">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-base font-bold text-primary">EMI Calculator</h1>
          <p className="text-[11px] text-muted-foreground">Plan your monthly installment</p>
        </div>
      </header>

      <section className="px-5 pt-4 space-y-5">
        <div>
          <label className="text-xs font-semibold text-muted-foreground">Loan Type</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {LOAN_TYPES.map((l) => (
              <button
                key={l.key}
                onClick={() => pickType(l.key)}
                className={`h-9 px-3 rounded-full text-xs font-semibold border transition ${
                  type === l.key
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-foreground border-input hover:bg-muted"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <Slider
          icon={<Wallet className="h-4 w-4" />}
          label="Loan Amount"
          value={amount}
          min={50000}
          max={10000000}
          step={10000}
          format={(v) => `BDT ${fmtBDT(v)}`}
          onChange={setAmount}
        />

        <Slider
          icon={<Calendar className="h-4 w-4" />}
          label="Tenure"
          value={years}
          min={1}
          max={25}
          step={1}
          format={(v) => `${v} ${v === 1 ? "year" : "years"}`}
          onChange={setYears}
        />

        <Slider
          icon={<TrendingUp className="h-4 w-4" />}
          label="Interest Rate"
          value={rate}
          min={5}
          max={20}
          step={0.25}
          format={(v) => `${v.toFixed(2)}% p.a.`}
          onChange={setRate}
        />
      </section>

      <section className="px-5 mt-6">
        <div
          className="rounded-3xl p-6 text-primary-foreground shadow-xl"
          style={{ background: "var(--brand-gradient)" }}
        >
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest opacity-80">
            <CalcIcon className="h-4 w-4" />
            Monthly EMI
          </div>
          <div className="mt-2 text-4xl font-bold tracking-tight">
            BDT {fmtBDT(emi)}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <Stat label="Principal" value={`BDT ${fmtBDT(amount)}`} />
            <Stat label="Interest" value={`BDT ${fmtBDT(totalInterest)}`} />
            <Stat label="Total Payable" value={`BDT ${fmtBDT(totalPay)}`} wide />
          </div>
        </div>

        <Link
          to="/apply/new"
          className="mt-5 h-12 rounded-2xl border border-input font-semibold text-sm flex items-center justify-center"
        >
          Apply for this loan
        </Link>

        <p className="mt-3 text-[11px] text-muted-foreground text-center">
          Indicative figures only. Actual EMI depends on bank approval &amp; processing fees.
        </p>
      </section>
    </main>
  );
}

function Stat({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={`${wide ? "col-span-2" : ""} rounded-2xl bg-white/10 backdrop-blur px-3 py-2`}>
      <div className="text-[10px] uppercase tracking-wider opacity-75">{label}</div>
      <div className="text-sm font-semibold">{value}</div>
    </div>
  );
}

function Slider({
  icon, label, value, min, max, step, format, onChange,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
          {icon}
          {label}
        </div>
        <div className="text-sm font-bold text-primary">{format(value)}</div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-primary"
      />
      <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
        <span>{format(min)}</span>
        <span>{format(max)}</span>
      </div>
    </div>
  );
}