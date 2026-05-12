import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createInvite, revokeInvite } from "./actions";

export default async function InvitePage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("project_members")
    .select("role")
    .eq("project_id", projectId)
    .eq("user_id", user.id)
    .single();
  if (membership?.role !== "owner") {
    return <p className="text-sm text-muted">Only the project owner can invite users.</p>;
  }

  const { data: invites } = await supabase
    .from("project_invites")
    .select("id, email, role, token, accepted_at, created_at")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";

  return (
    <div className="max-w-2xl">
      <div className="mb-2 text-sm text-muted">
        <Link href={`/projects/${projectId}`} className="hover:text-ink">
          ← Project
        </Link>
      </div>
      <h1 className="text-xl font-semibold mb-6">Invite a factory</h1>

      <form action={createInvite} className="space-y-3 mb-8">
        <input type="hidden" name="project_id" value={projectId} />
        <div className="flex gap-2">
          <input
            name="email"
            type="email"
            required
            placeholder="factory-contact@example.com"
            className="flex-1 rounded border border-line bg-white px-3 py-2"
          />
          <select
            name="role"
            defaultValue="viewer"
            className="rounded border border-line bg-white px-3 py-2"
          >
            <option value="viewer">Viewer (read-only)</option>
            <option value="editor">Editor</option>
          </select>
          <button className="rounded bg-ink text-paper px-3 py-2 text-sm font-medium">
            Create invite
          </button>
        </div>
        <p className="text-xs text-muted">
          Share the generated link with your factory contact. They&apos;ll sign
          up or sign in and be added to this project automatically.
        </p>
      </form>

      <h2 className="text-sm font-medium uppercase tracking-wide text-muted mb-3">
        Invites
      </h2>
      {(!invites || invites.length === 0) ? (
        <p className="text-sm text-muted">No invites yet.</p>
      ) : (
        <ul className="rounded border border-line bg-white divide-y divide-line">
          {invites.map((i) => (
            <li key={i.id} className="px-4 py-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-medium">{i.email}</div>
                  <div className="text-xs text-muted">
                    {i.role}
                    {i.accepted_at ? " · accepted" : " · pending"}
                  </div>
                </div>
                {!i.accepted_at && (
                  <form action={revokeInvite}>
                    <input type="hidden" name="id" value={i.id} />
                    <input type="hidden" name="project_id" value={projectId} />
                    <button className="text-xs text-red-600 hover:underline">
                      Revoke
                    </button>
                  </form>
                )}
              </div>
              {!i.accepted_at && (
                <div className="mt-2 text-xs">
                  <code className="rounded bg-paper px-2 py-1 break-all border border-line">
                    {siteUrl}/invite/{i.token}
                  </code>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
