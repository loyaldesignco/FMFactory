"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createProject(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const name = String(formData.get("name") ?? "").trim();
  if (!name) redirect("/projects/new?error=name");

  const { data: project, error } = await supabase
    .from("projects")
    .insert({
      name,
      client: String(formData.get("client") ?? "") || null,
      description: String(formData.get("description") ?? "") || null,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (error || !project) {
    redirect(`/projects/new?error=${encodeURIComponent(error?.message ?? "unknown")}`);
  }

  // Add creator as owner.
  await supabase.from("project_members").insert({
    project_id: project.id,
    user_id: user.id,
    role: "owner",
  });

  redirect(`/projects/${project.id}`);
}
