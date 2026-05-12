import { login, signup } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; mode?: string; next?: string }>;
}) {
  const params = await searchParams;
  const isSignup = params.mode === "signup";
  return (
    <main className="mx-auto max-w-md px-6 py-20">
      <h1 className="text-2xl font-semibold mb-1">FMFactory</h1>
      <p className="text-sm text-muted mb-8">
        {isSignup ? "Create your designer account." : "Sign in to your workspace."}
      </p>

      <form action={isSignup ? signup : login} className="space-y-4">
        <input type="hidden" name="next" value={params.next ?? "/projects"} />
        {isSignup && (
          <label className="block">
            <span className="block text-sm mb-1">Full name</span>
            <input
              name="full_name"
              required
              className="w-full rounded border border-line bg-white px-3 py-2"
            />
          </label>
        )}
        <label className="block">
          <span className="block text-sm mb-1">Email</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            className="w-full rounded border border-line bg-white px-3 py-2"
          />
        </label>
        <label className="block">
          <span className="block text-sm mb-1">Password</span>
          <input
            type="password"
            name="password"
            required
            minLength={8}
            autoComplete={isSignup ? "new-password" : "current-password"}
            className="w-full rounded border border-line bg-white px-3 py-2"
          />
        </label>

        {params.error && (
          <p className="text-sm text-red-600">{params.error}</p>
        )}

        <button
          type="submit"
          className="w-full rounded bg-ink text-paper py-2 font-medium hover:opacity-90"
        >
          {isSignup ? "Create account" : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-sm text-muted">
        {isSignup ? (
          <a href="/login" className="underline">Have an account? Sign in</a>
        ) : (
          <a href="/login?mode=signup" className="underline">New here? Create an account</a>
        )}
      </p>
    </main>
  );
}
