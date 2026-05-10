export type TestSessionUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
};

const KEY = "tf_test_session_user";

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
}