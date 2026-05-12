import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const supabase = await createClient();

  const { data: project } = await supabase
    .from("projects")
    .select("id, name, client, description, status")
    .eq("id", projectId)
    .single();
  if (!project) notFound();

  const { data: products } = await supabase
    .from("products")
    .select("id, name, product_type, sku")
    .eq("project_id", projectId)
    .order("created_at", { ascending: true });

  const { data: members } = await supabase
    .from("project_members")
    .select("role, user_id, profiles!inner(full_name, email, role, company)")
    .eq("project_id", projectId);

  // Determine whether viewer can edit
  const { data: { user } } = await supabase.auth.getUser();
  const myRole = members?.find((m) => m.user_id === user?.id)?.role;
  const canEdit = myRole === "owner" || myRole === "editor";

  return (
    <div>
      <div className="mb-2 text-sm text-muted">
        <Link href="/projects" className="hover:text-ink">← Projects</Link>
      </div>

      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="text-sm text-muted">{project.client ?? "—"}</div>
          <h1 className="text-2xl font-semibold">{project.name}</h1>
          {project.description && (
            <p className="text-sm text-muted mt-2 max-w-2xl">{project.description}</p>
          )}
        </div>
        {canEdit && (
          <div className="flex gap-2">
            <Link
              href={`/projects/${projectId}/invite`}
              className="rounded border border-line bg-white px-3 py-1.5 text-sm hover:border-ink"
            >
              Invite factory
            </Link>
            <Link
              href={`/projects/${projectId}/products/new`}
              className="rounded bg-ink text-paper px-3 py-1.5 text-sm font-medium hover:opacity-90"
            >
              Add product
            </Link>
          </div>
        )}
      </div>

      <section className="mb-10">
        <h2 className="text-sm font-medium uppercase tracking-wide text-muted mb-3">
          Products
        </h2>
        {(!products || products.length === 0) ? (
          <p className="text-sm text-muted">No products yet.</p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/projects/${projectId}/products/${p.id}`}
                  className="block rounded border border-line bg-white p-4 hover:border-ink"
                >
                  <div className="text-sm text-muted">{p.product_type ?? "—"}</div>
                  <div className="font-medium">{p.name}</div>
                  {p.sku && <div className="text-xs text-muted mt-1">SKU: {p.sku}</div>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-sm font-medium uppercase tracking-wide text-muted mb-3">
          Members
        </h2>
        <ul className="rounded border border-line bg-white divide-y divide-line">
          {members?.map((m) => {
            const profile = Array.isArray(m.profiles) ? m.profiles[0] : m.profiles;
            return (
              <li key={m.user_id} className="px-4 py-2 text-sm flex justify-between">
                <span>
                  {profile?.full_name ?? profile?.email}
                  {profile?.company && <span className="text-muted"> · {profile.company}</span>}
                </span>
                <span className="text-muted">{m.role}</span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
