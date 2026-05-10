## Connect to your existing Supabase project ("Trust Fund i-banking")

You've shared a Supabase Project ref and a publishable (anon) key. Since this is your own external Supabase project — not Lovable Cloud — we'll wire it up directly using the official `@supabase/supabase-js` client. The publishable key is safe to keep in the frontend.

### What I'll do

1. **Install the Supabase client**
   - `bun add @supabase/supabase-js`

2. **Create a typed Supabase client**
   - New file: `src/lib/supabase.ts`
   - Exports a single `supabase` instance configured with:
     - URL: `https://vfdyatovpxgeovwnkfvb.supabase.co`
     - Anon/publishable key: `sb_publishable_rcirjVG1sQEXjlh3ZiuJDQ_HeoSt3h0`
   - Uses `persistSession: true` so auth sessions survive reloads.

3. **Smoke-test the connection on the home page**
   - Update `src/routes/index.tsx` with a minimal "Trust Fund i-Banking" landing card that calls `supabase.auth.getSession()` on mount and shows a green "Connected" / red "Failed" status badge so you can immediately verify the wiring works in the preview.

### A few things to confirm before I build features

- **Server-side calls (service role key)?** The publishable key only allows what your RLS policies permit. If you later want server-only actions (admin tasks, secure writes bypassing RLS), I'll need to store a `SUPABASE_SERVICE_ROLE_KEY` as a secret and call it from a TanStack `createServerFn`. Not needed for this connection step.
- **What to build next?** Once connected, common next steps are: Auth (sign up / sign in), an Accounts dashboard, Transactions list, Transfers form. Tell me which to start with and I'll plan that separately.

### Notes / caveats

- I won't enable Lovable Cloud since you're using your own Supabase.
- Project ref `vfdyatovpxgeovwnkfvb` → URL `https://vfdyatovpxgeovwnkfvb.supabase.co`. Tell me if that's wrong.
- I can't read your tables/RLS from here (that's only available with Lovable Cloud), so when we build features I'll ask you for table/column names or you can paste schema.
