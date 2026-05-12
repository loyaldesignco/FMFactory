"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function projectIdForProduct(productId: string): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("project_id")
    .eq("id", productId)
    .single();
  return data?.project_id ?? null;
}

export async function uploadArtwork(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("not authenticated");

  const productId = String(formData.get("product_id") ?? "");
  const file = formData.get("file");
  if (!productId || !(file instanceof File)) throw new Error("missing file");

  const projectId = await projectIdForProduct(productId);
  if (!projectId) throw new Error("product not found");

  const path = `${projectId}/${productId}/${Date.now()}-${sanitize(file.name)}`;
  const { error: upErr } = await supabase.storage
    .from("artwork")
    .upload(path, file, { contentType: file.type, upsert: false });
  if (upErr) throw upErr;

  const { error: dbErr } = await supabase.from("artwork_files").insert({
    product_id: productId,
    filename: file.name,
    storage_path: path,
    mime_type: file.type,
    size_bytes: file.size,
    uploaded_by: user.id,
  });
  if (dbErr) throw dbErr;

  revalidatePath(`/projects/${projectId}/products/${productId}`);
}

export async function uploadMockup(formData: FormData) {
  const supabase = await createClient();
  const productId = String(formData.get("product_id") ?? "");
  const name = String(formData.get("name") ?? "").trim() || "Mockup";
  const file = formData.get("file");
  if (!productId || !(file instanceof File)) throw new Error("missing file");
  if (!file.type.startsWith("image/")) throw new Error("mockup must be an image");

  const projectId = await projectIdForProduct(productId);
  if (!projectId) throw new Error("product not found");

  const path = `${projectId}/${productId}/${Date.now()}-${sanitize(file.name)}`;
  const { error: upErr } = await supabase.storage
    .from("mockups")
    .upload(path, file, { contentType: file.type, upsert: false });
  if (upErr) throw upErr;

  const { error: dbErr } = await supabase.from("mockups").insert({
    product_id: productId,
    name,
    storage_path: path,
  });
  if (dbErr) throw dbErr;

  revalidatePath(`/projects/${projectId}/products/${productId}`);
}

export async function deleteArtwork(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  const { data: row } = await supabase
    .from("artwork_files")
    .select("storage_path, product_id, products!inner(project_id)")
    .eq("id", id)
    .single();
  if (!row) return;
  await supabase.storage.from("artwork").remove([row.storage_path]);
  await supabase.from("artwork_files").delete().eq("id", id);
  const projectId = Array.isArray(row.products) ? row.products[0]?.project_id : (row.products as { project_id: string }).project_id;
  revalidatePath(`/projects/${projectId}/products/${row.product_id}`);
}

export async function deleteMockup(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  const { data: row } = await supabase
    .from("mockups")
    .select("storage_path, product_id, products!inner(project_id)")
    .eq("id", id)
    .single();
  if (!row) return;
  await supabase.storage.from("mockups").remove([row.storage_path]);
  await supabase.from("mockups").delete().eq("id", id);
  const projectId = Array.isArray(row.products) ? row.products[0]?.project_id : (row.products as { project_id: string }).project_id;
  revalidatePath(`/projects/${projectId}/products/${row.product_id}`);
}

function sanitize(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}
