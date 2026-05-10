import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Lang = "en" | "bn";

type Dict = Record<string, { en: string; bn: string }>;

const dict: Dict = {
  // Brand
  brand: { en: "Trust Fund i-Bank", bn: "ট্রাস্ট ফান্ড আই-ব্যাংক" },
  tagline: {
    en: "Your Trusted Financial Partner",
    bn: "আপনার বিশ্বস্ত আর্থিক সঙ্গী",
  },
  loading: { en: "Loading…", bn: "লোড হচ্ছে…" },

  // Onboarding
  skip: { en: "Skip", bn: "এড়িয়ে যান" },
  next: { en: "Next", bn: "পরবর্তী" },
  back: { en: "Back", bn: "পেছনে" },
  getStarted: { en: "Get Started", bn: "শুরু করুন" },
  ob1Title: { en: "Apply From Home", bn: "ঘরে বসে আবেদন" },
  ob1Desc: {
    en: "Apply for loans anytime, anywhere",
    bn: "যেকোনো সময়, যেকোনো স্থান থেকে ঋণের আবেদন করুন",
  },
  ob2Title: { en: "Safe & Secure", bn: "নিরাপদ ও সুরক্ষিত" },
  ob2Desc: {
    en: "Your data is fully encrypted",
    bn: "আপনার তথ্য সম্পূর্ণ এনক্রিপ্ট করা",
  },
  ob3Title: { en: "Quick Approval", bn: "দ্রুত অনুমোদন" },
  ob3Desc: {
    en: "Get approval within 24-48 hours",
    bn: "২৪-৪৮ ঘণ্টার মধ্যে অনুমোদন পান",
  },

  // Auth common
  or: { en: "OR", bn: "অথবা" },
  continueGoogle: { en: "Continue with Google", bn: "গুগল দিয়ে চালিয়ে যান" },
  email: { en: "Email Address", bn: "ইমেইল ঠিকানা" },
  phone: { en: "Phone Number", bn: "ফোন নম্বর" },
  password: { en: "Password", bn: "পাসওয়ার্ড" },

  // Sign up
  createAccount: { en: "Create Account", bn: "অ্যাকাউন্ট তৈরি করুন" },
  fullName: { en: "Full Name", bn: "পুরো নাম" },
  confirmPassword: { en: "Confirm Password", bn: "পাসওয়ার্ড নিশ্চিত করুন" },
  haveAccount: {
    en: "Already have account? Sign In",
    bn: "অ্যাকাউন্ট আছে? সাইন ইন করুন",
  },

  // Sign in
  welcomeBack: { en: "Welcome Back", bn: "আবার স্বাগতম" },
  emailOrPhone: { en: "Phone or Email", bn: "ফোন বা ইমেইল" },
  signIn: { en: "Sign In", bn: "সাইন ইন" },
  forgotPassword: { en: "Forgot Password?", bn: "পাসওয়ার্ড ভুলে গেছেন?" },
  noAccount: {
    en: "Don't have account? Sign Up",
    bn: "অ্যাকাউন্ট নেই? সাইন আপ করুন",
  },

  // Home
  welcome: { en: "Welcome", bn: "স্বাগতম" },
  signOut: { en: "Sign Out", bn: "সাইন আউট" },
  homeIntro: {
    en: "You're signed in. Dashboard coming next.",
    bn: "আপনি সাইন ইন করেছেন। ড্যাশবোর্ড শীঘ্রই আসছে।",
  },

  // Errors / helpers
  required: { en: "This field is required", bn: "এই ঘরটি পূরণ করুন" },
  invalidEmail: { en: "Invalid email address", bn: "অবৈধ ইমেইল ঠিকানা" },
  passwordMin: {
    en: "Password must be at least 6 characters",
    bn: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে",
  },
  passwordsMismatch: {
    en: "Passwords do not match",
    bn: "পাসওয়ার্ড মিলছে না",
  },
  invalidPhone: {
    en: "Enter a valid Bangladeshi phone (10 digits after +880)",
    bn: "একটি বৈধ বাংলাদেশি ফোন নম্বর দিন (+৮৮০ এর পরে ১০ ডিজিট)",
  },
  signingUp: { en: "Creating account…", bn: "অ্যাকাউন্ট তৈরি হচ্ছে…" },
  signingIn: { en: "Signing in…", bn: "সাইন ইন হচ্ছে…" },
  checkEmail: {
    en: "Check your email to confirm your account.",
    bn: "আপনার অ্যাকাউন্ট নিশ্চিত করতে ইমেইল চেক করুন।",
  },
};

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: keyof typeof dict) => string;
};

const LanguageContext = createContext<Ctx | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem("tf_lang") as Lang | null;
    if (stored === "en" || stored === "bn") setLangState(stored);
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("tf_lang", l);
    }
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      lang,
      setLang,
      t: (key) => dict[key]?.[lang] ?? String(key),
    }),
    [lang, setLang],
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used within LanguageProvider");
  return ctx;
}