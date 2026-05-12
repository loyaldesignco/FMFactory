"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateProductSpecs(formData: FormData) {
  const supabase = await createClient();
  const productId = String(formData.get("product_id") ?? "");
  const raw = String(formData.get("specs") ?? "").trim();

  let specs: Record<string, unknown> = {};
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        specs = parsed as Record<string, unknown>;
      }
    } catch {
      // ignore — fall through and overwrite to empty
    }
  }

  const { data: row } = await supabase
    .from("products")
    .update({ specs })
    .eq("id", productId)
    .select("project_id")
    .single();

  if (row) revalidatePath(`/projects/${row.project_id}/products/${productId}`);
}
