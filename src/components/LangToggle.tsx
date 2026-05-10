import { useLang } from "@/lib/i18n";

export function LangToggle({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();

  return (
    <div
      className={`inline-flex items-center rounded-full border border-current/20 p-0.5 text-xs font-semibold ${className}`}
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`px-2.5 py-1 rounded-full transition-colors ${
          lang === "en" ? "bg-current/15" : "opacity-60 hover:opacity-100"
        }`}
        aria-pressed={lang === "en"}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("bn")}
        className={`px-2.5 py-1 rounded-full transition-colors ${
          lang === "bn" ? "bg-current/15" : "opacity-60 hover:opacity-100"
        }`}
        aria-pressed={lang === "bn"}
      >
        বাংলা
      </button>
    </div>
  );
}