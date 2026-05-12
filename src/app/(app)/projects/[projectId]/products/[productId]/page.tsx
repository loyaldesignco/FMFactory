import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { FileUploader } from "@/components/FileUploader";
import { MockupPinEditor } from "@/components/MockupPinEditor";
import { SpecsEditor } from "@/components/SpecsEditor";
import {
  uploadArtwork,
  uploadMockup,
  deleteArtwork,
  deleteMockup,
} from "@/lib/actions/files";
import type { ArtworkFile, Mockup, MockupPin } from "@/lib/types";

const SIGNED_URL_TTL = 60 * 60; // 1h

export default async function ProductPage({
  params,
}: {
  params: Promise<{ projectId: string; productId: string }>;
}) {
  const { projectId, productId } = await params;
  const supabase = await createClient();

  const { data: product } = await supabase
    .from("products")
    .select("id, name, product_type, sku, description, specs, project_id")
    .eq("id", productId)
    .single();
  if (!product || product.project_id !== projectId) notFound();

  const { data: { user } } = await supabase.auth.getUser();
  const { data: membership } = await supabase
    .from("project_members")
    .select("role")
    .eq("project_id", projectId)
    .eq("user_id", user!.id)
    .single();
  const canEdit = membership?.role === "owner" || membership?.role === "editor";

  const [{ data: artwork }, { data: mockups }] = await Promise.all([
    supabase
      .from("artwork_files")
      .select("id, product_id, filename, storage_path, mime_type, size_bytes, preview_path, notes, created_at")
      .eq("product_id", productId)
      .order("created_at", { ascending: false }),
    supabase
      .from("mockups")
      .select("id, product_id, name, storage_path, width, height, sort_order")
      .eq("product_id", productId)
      .order("sort_order", { ascending: true }),
  ]);

  const mockupIds = (mockups ?? []).map((m) => m.id);
  const { data: pins } =
    mockupIds.length > 0
      ? await supabase
          .from("mockup_pins")
          .select("id, mockup_id, artwork_file_id, x, y, label, notes, width_mm, height_mm, print_method, pantone")
          .in("mockup_id", mockupIds)
      : { data: [] as MockupPin[] };

  // Signed URLs for artwork downloads + mockup display
  const artworkUrls = await signedUrls(
    supabase,
    "artwork",
    (artwork ?? []).map((a) => a.storage_path),
  );
  const mockupUrls = await signedUrls(
    supabase,
    "mockups",
    (mockups ?? []).map((m) => m.storage_path),
  );

  return (
    <div className="space-y-10">
      <div>
        <div className="mb-2 text-sm text-muted">
          <Link href={`/projects/${projectId}`} className="hover:text-ink">
            ← Project
          </Link>
        </div>
        <div className="flex items-start justify-between">
          <div>
            <div className="text-sm text-muted">
              {product.product_type ?? "—"}
              {product.sku && ` · SKU ${product.sku}`}
            </div>
            <h1 className="text-2xl font-semibold">{product.name}</h1>
            {product.description && (
              <p className="text-sm text-muted mt-2 max-w-2xl">{product.description}</p>
            )}
          </div>
        </div>
      </div>

      <section>
        <h2 className="text-sm font-medium uppercase tracking-wide text-muted mb-3">
          Specs
        </h2>
        <SpecsEditor
          productId={product.id}
          initial={(product.specs as Record<string, unknown>) ?? {}}
          canEdit={canEdit}
        />
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-medium uppercase tracking-wide text-muted">
            Artwork files
          </h2>
        </div>
        {canEdit && (
          <div className="mb-4">
            <FileUploader
              action={uploadArtwork}
              productId={product.id}
              label="Upload artwork"
            />
            <p className="mt-1 text-xs text-muted">
              Upload source files (AI, PSD, PDF) or exported PNG/SVG.
            </p>
          </div>
        )}

        {(!artwork || artwork.length === 0) ? (
          <p className="text-sm text-muted">No artwork uploaded yet.</p>
        ) : (
          <ul className="rounded border border-line bg-white divide-y divide-line">
            {artwork.map((f: ArtworkFile) => (
              <li key={f.id} className="px-4 py-3 flex items-center justify-between text-sm">
                <div>
                  <div className="font-medium">{f.filename}</div>
                  <div className="text-xs text-muted">
                    {f.mime_type ?? "file"}
                    {f.size_bytes ? ` · ${formatSize(f.size_bytes)}` : ""}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <a
                    href={artworkUrls[f.storage_path]}
                    download={f.filename}
                    className="text-brand hover:underline"
                  >
                    Download
                  </a>
                  {canEdit && (
                    <form action={deleteArtwork}>
                      <input type="hidden" name="id" value={f.id} />
                      <button className="text-red-600 hover:underline">Delete</button>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-medium uppercase tracking-wide text-muted">
            Mockups & placement
          </h2>
        </div>
        {canEdit && (
          <div className="mb-6">
            <FileUploader
              action={uploadMockup}
              productId={product.id}
              accept="image/*"
              label="Upload mockup"
              fields={[{ name: "name", placeholder: "View name (Front, Back…)", required: true }]}
            />
          </div>
        )}

        {(!mockups || mockups.length === 0) ? (
          <p className="text-sm text-muted">
            No mockups yet. Upload a mockup image to start placing artwork pins.
          </p>
        ) : (
          <div className="space-y-10">
            {mockups.map((m: Mockup) => {
              const mockupPins = (pins ?? []).filter((p) => p.mockup_id === m.id);
              return (
                <div key={m.id}>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium">{m.name}</h3>
                    {canEdit && (
                      <form action={deleteMockup}>
                        <input type="hidden" name="id" value={m.id} />
                        <button className="text-sm text-red-600 hover:underline">
                          Delete mockup
                        </button>
                      </form>
                    )}
                  </div>
                  <MockupPinEditor
                    mockup={m}
                    mockupUrl={mockupUrls[m.storage_path]}
                    pins={mockupPins}
                    artworkFiles={artwork ?? []}
                    canEdit={canEdit}
                  />
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

async function signedUrls(
  supabase: Awaited<ReturnType<typeof createClient>>,
  bucket: string,
  paths: string[],
): Promise<Record<string, string>> {
  if (paths.length === 0) return {};
  const { data } = await supabase.storage.from(bucket).createSignedUrls(paths, SIGNED_URL_TTL);
  const map: Record<string, string> = {};
  for (const entry of data ?? []) {
    if (entry.path && entry.signedUrl) map[entry.path] = entry.signedUrl;
  }
  return map;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
