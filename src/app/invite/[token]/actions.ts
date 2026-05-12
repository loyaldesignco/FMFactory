"use server";

import { createClient, createServiceClient } from "@/lib/supabase/server";

export async function acceptInvite(token: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const service = createServiceClient();
  const { data: invite } = await service
    .from("project_invites")
    .select("id, project_id, email, role, accepted_at")
    .eq("token", token)
    .single();
  if (!invite || invite.accepted_at) return;

  // Soft email-match (case-insensitive). If the user signed up with a different
  // email, the invite owner can re-issue.
  if ((user.email ?? "").toLowerCase() !== invite.email.toLowerCase()) return;

  // Mark profile as factory if it's currently the default designer.
  await service
    .from("profiles")
    .update({ role: "factory" })
    .eq("id", user.id)
    .eq("role", "designer");

  // Insert membership; ignore conflict if already present.
  await service.from("project_members").upsert(
    {
      project_id: invite.project_id,
      user_id: user.id,
      role: invite.role,
      invited_by: null,
    },
    { onConflict: "project_id,user_id", ignoreDuplicates: true },
  );

  await service
    .from("project_invites")
    .update({ accepted_at: new Date().toISOString() })
    .eq("id", invite.id);
}
