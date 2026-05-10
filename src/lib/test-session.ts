export type TestSessionUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
};

const KEY = "tf_test_session_user";
const APPS_KEY = "tf_test_applications";

export type TestApplication = {
  id: string;
  application_number: string | null;
  status: string;
  loan_type: string | null;
  loan_amount: number | null;
  loan_purpose?: string | null;
  repayment_months?: number | null;
  current_step: number;
  created_at: string;
  updated_at: string;
  submitted_at: string | null;
  personal?: Record<string, unknown>;
  employment?: Record<string, unknown>;
  documents?: Record<string, string>;
  nominee?: Record<string, unknown>;
};

export function startTestSession(user: Omit<TestSessionUser, "id">) {
  if (typeof window === "undefined") return;
  const testUser: TestSessionUser = {
    id: "00000000-0000-4000-8000-000000000001",
    ...user,
  };
  window.localStorage.setItem(KEY, JSON.stringify(testUser));
}

export function getTestSessionUser(): TestSessionUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as TestSessionUser;
  } catch {
    window.localStorage.removeItem(KEY);
    return null;
  }
}

export function clearTestSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
  window.localStorage.removeItem(APPS_KEY);
}

export function listTestApplications(): TestApplication[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(APPS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as TestApplication[];
  } catch {
    window.localStorage.removeItem(APPS_KEY);
    return [];
  }
}

export function createTestApplication(personal: Record<string, unknown>) {
  const now = new Date().toISOString();
  const app: TestApplication = {
    id: `test-${Date.now()}`,
    application_number: null,
    status: "draft",
    loan_type: null,
    loan_amount: null,
    current_step: 2,
    created_at: now,
    updated_at: now,
    submitted_at: null,
    personal,
  };
  saveTestApplications([app, ...listTestApplications()]);
  return app;
}

export function getTestApplication(id: string) {
  return listTestApplications().find((app) => app.id === id) ?? null;
}

export function updateTestApplication(id: string, patch: Partial<TestApplication>) {
  const apps = listTestApplications();
  const next = apps.map((app) =>
    app.id === id ? { ...app, ...patch, updated_at: new Date().toISOString() } : app,
  );
  saveTestApplications(next);
  return next.find((app) => app.id === id) ?? null;
}

function saveTestApplications(apps: TestApplication[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(APPS_KEY, JSON.stringify(apps));
}