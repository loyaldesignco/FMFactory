import { createProduct } from "./actions";

export default async function NewProductPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-semibold mb-6">Add product</h1>
      <form action={createProduct} className="space-y-4">
        <input type="hidden" name="project_id" value={projectId} />
        <label className="block">
          <span className="block text-sm mb-1">Product name</span>
          <input
            name="name"
            required
            className="w-full rounded border border-line bg-white px-3 py-2"
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="block text-sm mb-1">Type</span>
            <input
              name="product_type"
              placeholder="T-shirt, mug, hoodie…"
              className="w-full rounded border border-line bg-white px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="block text-sm mb-1">SKU</span>
            <input
              name="sku"
              className="w-full rounded border border-line bg-white px-3 py-2"
            />
          </label>
        </div>
        <label className="block">
          <span className="block text-sm mb-1">Description</span>
          <textarea
            name="description"
            rows={3}
            className="w-full rounded border border-line bg-white px-3 py-2"
          />
        </label>
        <button className="rounded bg-ink text-paper px-4 py-2 font-medium hover:opacity-90">
          Create product
        </button>
      </form>
    </div>
  );
}
