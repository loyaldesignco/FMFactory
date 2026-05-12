"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function pathFromPin(pinId: string): Promise<{ projectId: string; productId: string } | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("mockup_pins")
    .select("mockups!inner(product_id, products!inner(project_id))")
    .eq("id", pinId)
    .single();
  if (!data) return null;
  const mockup = Array.isArray(data.mockups) ? data.mockups[0] : data.mockups;
  if (!mockup) return null;
  const product = Array.isArray(mockup.products) ? mockup.products[0] : mockup.products;
  if (!product) return null;
  return { projectId: product.project_id, productId: mockup.product_id };
}

export async function uploadPinReference(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("not authenticated");

  const pinId = String(formData.get("pin_id") ?? "");
  const technique = String(formData.get("technique") ?? "") || null;
  const caption = String(formData.get("caption") ?? "") || null;
  const file = formData.get("file");
  if (!pinId || !(file instanceof File)) throw new Error("missing file");
  if (!file.type.startsWith("image/")) throw new Error("reference must be an image");

  const ctx = await pathFromPin(pinId);
  if (!ctx) throw new Error("pin not found");

  const path = `${ctx.projectId}/${ctx.productId}/${Date.now()}-${sanitize(file.name)}`;
  const { error: upErr } = await supabase.storage
    .from("references")
    .upload(path, file, { contentType: file.type, upsert: false });
  if (upErr) throw upErr;

  const { error: dbErr } = await supabase.from("pin_references").insert({
    pin_id: pinId,
    storage_path: path,
    caption,
    technique,
    uploaded_by: user.id,
  });
  if (dbErr) throw dbErr;

  revalidatePath(`/projects/${ctx.projectId}/products/${ctx.productId}`);
}

export async function deletePinReference(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  const { data: row } = await supabase
    .from("pin_references")
    .select("storage_path, pin_id")
    .eq("id", id)
    .single();
  if (!row) return;
  await supabase.storage.from("references").remove([row.storage_path]);
  await supabase.from("pin_references").delete().eq("id", id);
  const ctx = await pathFromPin(row.pin_id);
  if (ctx) revalidatePath(`/projects/${ctx.projectId}/products/${ctx.productId}`);
}

function sanitize(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}
