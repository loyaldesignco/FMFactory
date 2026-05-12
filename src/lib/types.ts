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
}
