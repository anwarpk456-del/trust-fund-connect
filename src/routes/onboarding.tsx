import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Smartphone, ShieldCheck, Clock, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Get Started — Trust Fund i-Bank" },
      {
        name: "description",
        content:
          "Discover Trust Fund i-Bank: apply from home, bank securely, and get fast loan approvals.",
      },
    ],
  }),
  component: OnboardingPage,
});

type Slide = {
  Icon: typeof Smartphone;
  title: string;
  description: string;
};

const slides: Slide[] = [
  {
    Icon: Smartphone,
    title: "Apply From Home",
    description: "Apply for loans anytime, anywhere",
  },
  {
    Icon: ShieldCheck,
    title: "Safe & Secure",
    description: "Your data is fully encrypted",
  },
  {
    Icon: Clock,
    title: "Quick Approval",
    description: "Get approval within 24-48 hours",
  },
];

function OnboardingPage() {
  const [index, setIndex] = useState(0);
  const navigate = useNavigate();
  const isLast = index === slides.length - 1;
  const slide = slides[index];
  const { Icon } = slide;

  const finish = () => navigate({ to: "/" }); // placeholder until auth screens exist
  const next = () => (isLast ? finish() : setIndex((i) => i + 1));

  return (
    <main className="min-h-screen w-full bg-background flex flex-col">
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 pt-6">
        <span className="text-xs font-semibold tracking-widest text-primary/70">
          TRUST FUND
        </span>
        {!isLast ? (
          <button
            onClick={finish}
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            Skip
          </button>
        ) : (
          <span className="text-sm" />
        )}
      </header>

      {/* Slide content */}
      <section
        key={index}
        className="flex-1 flex flex-col items-center justify-center px-8 text-center animate-in fade-in slide-in-from-right-4 duration-500"
      >
        <div
          className="h-36 w-36 rounded-3xl flex items-center justify-center mb-10 shadow-xl"
          style={{ background: "var(--brand-gradient)" }}
        >
          <Icon className="h-16 w-16 text-white" strokeWidth={1.75} />
        </div>

        <h2 className="text-2xl font-bold text-primary">{slide.title}</h2>
        <p className="mt-3 text-base text-muted-foreground max-w-xs leading-relaxed">
          {slide.description}
        </p>
      </section>

      {/* Dots */}
      <div className="flex items-center justify-center gap-2 pb-6">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-2 rounded-full transition-all duration-300 ${
              i === index ? "w-8 bg-primary" : "w-2 bg-primary/25"
            }`}
          />
        ))}
      </div>

      {/* Footer actions */}
      <footer className="px-6 pb-10">
        {isLast ? (
          <button
            onClick={finish}
            className="w-full h-14 rounded-2xl text-base font-semibold text-primary-foreground shadow-lg active:scale-[0.99] transition-transform"
            style={{ background: "var(--brand-gradient)" }}
          >
            Get Started
          </button>
        ) : (
          <div className="flex items-center justify-between">
            <button
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              disabled={index === 0}
              className="text-sm font-medium text-muted-foreground disabled:opacity-0 transition-opacity"
            >
              Back
            </button>
            <button
              onClick={next}
              className="inline-flex items-center gap-2 h-12 px-6 rounded-2xl bg-primary text-primary-foreground font-semibold shadow-md active:scale-[0.99] transition-transform"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </footer>
    </main>
  );
}