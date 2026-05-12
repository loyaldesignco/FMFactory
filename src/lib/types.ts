export type ProjectStatus = "draft" | "in_review" | "handed_off" | "complete";
export type MemberRole = "owner" | "editor" | "viewer";
export type UserRole = "designer" | "factory" | "admin";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  company: string | null;
}

export interface Project {
  id: string;
  name: string;
  client: string | null;
  description: string | null;
  status: ProjectStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  project_id: string;
  name: string;
  product_type: string | null;
  sku: string | null;
  description: string | null;
  specs: Record<string, unknown>;
}

export interface ArtworkFile {
  id: string;
  product_id: string;
  filename: string;
  storage_path: string;
  mime_type: string | null;
  size_bytes: number | null;
  preview_path: string | null;
  notes: string | null;
  created_at: string;
}

export interface Mockup {
  id: string;
  product_id: string;
  name: string;
  storage_path: string;
  width: number | null;
  height: number | null;
  sort_order: number;
}

export interface PinColor {
  name?: string;
  pantone?: string;
  hex?: string;
}

export interface MockupPin {
  id: string;
  mockup_id: string;
  artwork_file_id: string | null;
  x: number;
  y: number;
  label: string | null;
  notes: string | null;
  width_mm: number | null;
  height_mm: number | null;
  print_method: string | null;
  pantone: string | null;
  finish: string | null;
  substrate: string | null;
  placement_anchor: string | null;
  placement_offset_mm: number | null;
  colors: PinColor[];
  approved_at: string | null;
  approved_by: string | null;
}

export interface PinReference {
  id: string;
  pin_id: string;
  storage_path: string;
  caption: string | null;
  technique: string | null;
  created_at: string;
}

export type SampleStatus =
  | "pending"
  | "revision_requested"
  | "rejected"
  | "approved";

export interface Sample {
  id: string;
  product_id: string;
  submitted_by: string;
  status: SampleStatus;
  factory_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface SampleImage {
  id: string;
  sample_id: string;
  storage_path: string;
  caption: string | null;
  created_at: string;
}

export type ReviewDecision =
  | "approved"
  | "revision_requested"
  | "rejected"
  | "comment";

export interface SampleReview {
  id: string;
  sample_id: string;
  reviewer_id: string;
  decision: ReviewDecision;
  comment: string | null;
  created_at: string;
}
