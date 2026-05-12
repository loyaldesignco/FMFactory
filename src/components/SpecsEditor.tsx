"use client";

import { useState, useTransition } from "react";
import { updateProductSpecs } from "@/lib/actions/products";

export function SpecsEditor({
  productId,
  initial,
  canEdit,
}: {
  productId: string;
  initial: Record<string, unknown>;
  canEdit: boolean;
}) {
  const [value, setValue] = useState(() => JSON.stringify(initial, null, 2));
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (!canEdit) {
    const entries = Object.entries(initial);
    if (entries.length === 0) {
      return <p className="text-sm text-muted">No specs recorded.</p>;
    }
    return (
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
        {entries.map(([k, v]) => (
          <div key={k} className="flex gap-2">
            <dt className="text-muted">{k}:</dt>
            <dd className="font-medium">{String(v)}</dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <form
      action={(fd) =>
        startTransition(async () => {
          setErr(null);
          setSaved(false);
          try {
            JSON.parse(fd.get("specs") as string);
          } catch {
            setErr("Specs must be valid JSON, e.g. {\"substrate\": \"100% cotton\"}");
            return;
          }
          await updateProductSpecs(fd);
          setSaved(true);
        })
      }
      className="space-y-2"
    >
      <input type="hidden" name="product_id" value={productId} />
      <textarea
        name="specs"
        rows={8}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        spellCheck={false}
        className="w-full rounded border border-line bg-white px-3 py-2 text-sm font-mono"
        placeholder='{ "substrate": "100% cotton", "weight_gsm": 180 }'
      />
      <div className="flex items-center gap-3 text-sm">
        <button
          disabled={pending}
          className="rounded bg-ink text-paper px-3 py-1.5 font-medium disabled:opacity-50"
        >
          {pending ? "Saving…" : "Save specs"}
        </button>
        {saved && <span className="text-muted">Saved.</span>}
        {err && <span className="text-red-600">{err}</span>}
      </div>
    </form>
  );
}
