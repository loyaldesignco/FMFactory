"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { PinColor } from "@/lib/types";

export interface PinPayload {
  id?: string;
  mockup_id: string;
  artwork_file_id?: string | null;
  x: number;
  y: number;
  label?: string | null;
  notes?: string | null;
  width_mm?: number | null;
  height_mm?: number | null;
  print_method?: string | null;
  pantone?: string | null;
  finish?: string | null;
  substrate?: string | null;
  placement_anchor?: string | null;
  placement_offset_mm?: number | null;
  colors?: PinColor[];
}

async function pathForMockup(mockupId: string): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("mockups")
    .select("product_id, products!inner(project_id)")
    .eq("id", mockupId)
    .single();
  if (!data) return null;
  const projectId = Array.isArray(data.products)
    ? data.products[0]?.project_id
    : (data.products as { project_id: string }).project_id;
  return `/projects/${projectId}/products/${data.product_id}`;
}

function normalizeColors(colors: PinColor[] | undefined): PinColor[] {
  return (colors ?? [])
    .map((c) => ({
      name: (c.name ?? "").trim() || undefined,
      pantone: (c.pantone ?? "").trim() || undefined,
      hex: (c.hex ?? "").trim() || undefined,
    }))
    .filter((c) => c.name || c.pantone || c.hex);
}

function pinRow(pin: PinPayload) {
  return {
    artwork_file_id: pin.artwork_file_id ?? null,
    x: pin.x,
    y: pin.y,
    label: pin.label ?? null,
    notes: pin.notes ?? null,
    width_mm: pin.width_mm ?? null,
    height_mm: pin.height_mm ?? null,
    print_method: pin.print_method ?? null,
    pantone: pin.pantone ?? null,
    finish: pin.finish ?? null,
    substrate: pin.substrate ?? null,
    placement_anchor: pin.placement_anchor ?? null,
    placement_offset_mm: pin.placement_offset_mm ?? null,
    colors: normalizeColors(pin.colors),
  };
}

export async function savePin(pin: PinPayload) {
  const supabase = await createClient();
  if (pin.id) {
    const { error } = await supabase
      .from("mockup_pins")
      .update(pinRow(pin))
      .eq("id", pin.id);
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from("mockup_pins")
      .insert({ mockup_id: pin.mockup_id, ...pinRow(pin) });
    if (error) throw error;
  }
  const path = await pathForMockup(pin.mockup_id);
  if (path) revalidatePath(path);
}

export async function deletePin(id: string, mockupId: string) {
  const supabase = await createClient();
  await supabase.from("mockup_pins").delete().eq("id", id);
  const path = await pathForMockup(mockupId);
  if (path) revalidatePath(path);
}

export async function approvePin(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("not authenticated");
  const id = String(formData.get("id") ?? "");
  const approve = String(formData.get("approve") ?? "1") === "1";
  const mockupId = String(formData.get("mockup_id") ?? "");
  await supabase
    .from("mockup_pins")
    .update({
      approved_at: approve ? new Date().toISOString() : null,
      approved_by: approve ? user.id : null,
    })
    .eq("id", id);
  const path = await pathForMockup(mockupId);
  if (path) revalidatePath(path);
}
