## Plan

1. **Update signup error handling**
   - In `src/routes/signup.tsx`, treat `email_provider_disabled` / “Email signups are disabled” the same as the existing rate-limit fallback.
   - Start the local test session with the entered name, email, and phone.
   - Navigate directly to `/home` so testing can continue immediately.

2. **Keep real auth unchanged when available**
   - If the backend signup succeeds, keep the existing real account flow.
   - If another error happens, still show the real error message.

3. **Verify the behavior**
   - Confirm the signup form no longer blocks testing when email signup is disabled and redirects into the app interface instead.