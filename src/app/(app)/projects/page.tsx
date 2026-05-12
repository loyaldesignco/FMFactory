import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

const STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  in_review: "In review",
  handed_off: "Handed off",
  complete: "Complete",
};

export default async function ProjectsPage() {
  const supabase = await createClient();
  const { data: projects } = await supabase
    .from("projects")
    .select("id, name, client, status, updated_at")
    .order("updated_at", { ascending: false });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold">Projects</h1>
        <Link
          href="/projects/new"
          className="rounded bg-ink text-paper px-3 py-1.5 text-sm font-medium hover:opacity-90"
        >
          New project
        </Link>
      </div>

      {(!projects || projects.length === 0) ? (
        <p className="text-sm text-muted">No projects yet. Create one to get started.</p>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => (
            <li key={p.id}>
              <Link
                href={`/projects/${p.id}`}
                className="block rounded border border-line bg-white p-4 hover:border-ink"
              >
                <div className="text-sm text-muted">{p.client ?? "—"}</div>
                <div className="font-medium">{p.name}</div>
                <div className="mt-2 inline-block text-xs rounded bg-paper px-2 py-0.5 border border-line">
                  {STATUS_LABELS[p.status] ?? p.status}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
