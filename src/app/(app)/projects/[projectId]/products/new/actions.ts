"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createProduct(formData: FormData) {
  const supabase = await createClient();
  const projectId = String(formData.get("project_id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  if (!projectId || !name) redirect(`/projects/${projectId}`);

  const { data, error } = await supabase
    .from("products")
    .insert({
      project_id: projectId,
      name,
      product_type: String(formData.get("product_type") ?? "") || null,
      sku: String(formData.get("sku") ?? "") || null,
      description: String(formData.get("description") ?? "") || null,
    })
    .select("id")
    .single();

  if (error || !data) {
    redirect(`/projects/${projectId}?error=${encodeURIComponent(error?.message ?? "")}`);
  }
  redirect(`/projects/${projectId}/products/${data.id}`);
}
