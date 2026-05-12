import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { acceptInvite } from "./actions";

export default async function InviteAcceptPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const service = createServiceClient();
  const { data: invite } = await service
    .from("project_invites")
    .select("id, project_id, email, role, accepted_at, projects(name, client)")
    .eq("token", token)
    .single();

  if (!invite) {
    return (
      <main className="mx-auto max-w-md px-6 py-20 text-center">
        <h1 className="text-xl font-semibold mb-2">Invite not found</h1>
        <p className="text-sm text-muted">The link may have been revoked.</p>
      </main>
    );
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    if ((user.email ?? "").toLowerCase() !== invite.email.toLowerCase()) {
      return (
        <main className="mx-auto max-w-md px-6 py-20 text-center">
          <h1 className="text-xl font-semibold mb-2">Wrong account</h1>
          <p className="text-sm text-muted">
            This invite is for <strong>{invite.email}</strong>, but you&apos;re
            signed in as <strong>{user.email}</strong>. Sign out and accept the
            invite using the invited email.
          </p>
        </main>
      );
    }
    await acceptInvite(token);
    redirect(`/projects/${invite.project_id}`);
  }

  const project = Array.isArray(invite.projects) ? invite.projects[0] : invite.projects;

  return (
    <main className="mx-auto max-w-md px-6 py-20">
      <h1 className="text-xl font-semibold mb-1">You&apos;ve been invited</h1>
      <p className="text-sm text-muted mb-6">
        {project?.client && <>{project.client} · </>}
        <strong className="text-ink">{project?.name}</strong> · {invite.role}
      </p>
      <p className="text-sm mb-6">
        Sign in or create an account using <strong>{invite.email}</strong> to
        accept this invite.
      </p>
      <div className="flex gap-2">
        <a
          href={`/login?next=/invite/${token}`}
          className="rounded bg-ink text-paper px-4 py-2 font-medium"
        >
          Sign in
        </a>
        <a
          href={`/login?mode=signup&next=/invite/${token}`}
          className="rounded border border-line bg-white px-4 py-2 font-medium hover:border-ink"
        >
          Create account
        </a>
      </div>
    </main>
  );
}
