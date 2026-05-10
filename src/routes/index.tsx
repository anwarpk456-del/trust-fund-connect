import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const [status, setStatus] = useState<"checking" | "ok" | "error">("checking");
  const [detail, setDetail] = useState<string>("");

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ error }) => {
        if (error) {
          setStatus("error");
          setDetail(error.message);
        } else {
          setStatus("ok");
          setDetail("Supabase client initialized and reachable.");
        }
      })
      .catch((e) => {
        setStatus("error");
        setDetail(e?.message ?? "Unknown error");
      });
  }, []);

  const badge =
    status === "ok"
      ? "bg-green-500/15 text-green-700 border-green-500/30"
      : status === "error"
        ? "bg-red-500/15 text-red-700 border-red-500/30"
        : "bg-muted text-muted-foreground border-border";

  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-6">
      <div className="max-w-xl w-full rounded-xl border border-border bg-card p-8 shadow-sm">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">
          Trust Fund
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-foreground">
          Trust Fund i-Banking
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Backend connection check for your Supabase project.
        </p>

        <div className={`mt-6 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${badge}`}>
          <span className="h-2 w-2 rounded-full bg-current" />
          {status === "checking" && "Checking connection…"}
          {status === "ok" && "Connected to Supabase"}
          {status === "error" && "Connection failed"}
        </div>

        {detail && (
          <p className="mt-4 text-sm text-muted-foreground break-words">{detail}</p>
        )}

        <div className="mt-6 text-xs text-muted-foreground">
          Project: <code>vfdyatovpxgeovwnkfvb</code>
        </div>
      </div>
    </main>
  );
}
