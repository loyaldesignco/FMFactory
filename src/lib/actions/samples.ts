"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ReviewDecision } from "@/lib/types";

async function productContext(productId: string): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("project_id")
    .eq("id", productId)
    .single();
  return data?.project_id ?? null;
}

async function sampleContext(
  sampleId: string,
): Promise<{ projectId: string; productId: string } | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("samples")
    .select("product_id, products!inner(project_id)")
    .eq("id", sampleId)
    .single();
  if (!data) return null;
  const product = Array.isArray(data.products) ? data.products[0] : data.products;
  return { projectId: product.project_id, productId: data.product_id };
}

function sanitize(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

// Factory (or anyone on the project) submits one or more sample photos in
// a single submission.
export async function submitSample(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("not authenticated");

  const productId = String(formData.get("product_id") ?? "");
  const factoryNotes = String(formData.get("factory_notes") ?? "") || null;
  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (!productId) throw new Error("missing product");
  if (files.length === 0) throw new Error("upload at least one image");

  const projectId = await productContext(productId);
  if (!projectId) throw new Error("product not found");

  const { data: sample, error } = await supabase
    .from("samples")
    .insert({
      product_id: productId,
      submitted_by: user.id,
      factory_notes: factoryNotes,
    })
    .select("id")
    .single();
  if (error || !sample) throw error ?? new Error("failed to create sample");

  for (const file of files) {
    if (!file.type.startsWith("image/")) continue;
    const path = `${projectId}/${productId}/${sample.id}/${Date.now()}-${sanitize(file.name)}`;
    const { error: upErr } = await supabase.storage
      .from("samples")
      .upload(path, file, { contentType: file.type, upsert: false });
    if (upErr) throw upErr;
    const { error: imgErr } = await supabase.from("sample_images").insert({
      sample_id: sample.id,
      storage_path: path,
    });
    if (imgErr) throw imgErr;
  }

  revalidatePath(`/projects/${projectId}/products/${productId}`);
}

// Designer (owner/editor) posts a review and optionally changes status.
export async function reviewSample(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("not authenticated");

  const sampleId = String(formData.get("sample_id") ?? "");
  const decision = String(formData.get("decision") ?? "comment") as ReviewDecision;
  const comment = String(formData.get("comment") ?? "") || null;
  if (!sampleId) throw new Error("missing sample");

  const ctx = await sampleContext(sampleId);
  if (!ctx) throw new Error("sample not found");

  const { error: revErr } = await supabase.from("sample_reviews").insert({
    sample_id: sampleId,
    reviewer_id: user.id,
    decision,
    comment,
  });
  if (revErr) throw revErr;

  // A non-comment review transitions sample status.
  if (decision !== "comment") {
    await supabase
      .from("samples")
      .update({ status: decision })
      .eq("id", sampleId);
  }

  revalidatePath(`/projects/${ctx.projectId}/products/${ctx.productId}`);
}

export async function deleteSample(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  const ctx = await sampleContext(id);
  if (!ctx) return;
  // Best-effort storage cleanup (RLS prevents non-owners from deleting others' files).
  const { data: imgs } = await supabase
    .from("sample_images")
    .select("storage_path")
    .eq("sample_id", id);
  if (imgs?.length) {
    await supabase.storage.from("samples").remove(imgs.map((i) => i.storage_path));
  }
  await supabase.from("samples").delete().eq("id", id);
  revalidatePath(`/projects/${ctx.projectId}/products/${ctx.productId}`);
}
