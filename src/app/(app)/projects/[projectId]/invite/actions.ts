"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createInvite(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const projectId = String(formData.get("project_id") ?? "");
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = String(formData.get("role") ?? "viewer");
  if (!projectId || !email) return;

  const token = randomBytes(24).toString("base64url");

  await supabase.from("project_invites").insert({
    project_id: projectId,
    email,
    role: role === "editor" ? "editor" : "viewer",
    token,
    invited_by: user.id,
  });

  revalidatePath(`/projects/${projectId}/invite`);
}

export async function revokeInvite(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  const projectId = String(formData.get("project_id") ?? "");
  if (id) {
    await supabase.from("project_invites").delete().eq("id", id);
  }
  if (projectId) revalidatePath(`/projects/${projectId}/invite`);
}
