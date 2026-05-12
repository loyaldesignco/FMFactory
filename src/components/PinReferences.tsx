"use client";

import { useRef, useState, useTransition } from "react";
import type { PinReference } from "@/lib/types";
import { uploadPinReference, deletePinReference } from "@/lib/actions/references";

const TECHNIQUES = [
  "embroidery",
  "woven_label",
  "puff_print",
  "screen_print",
  "dtg",
  "sublimation",
  "heat_transfer",
  "debossing",
  "foil",
];

interface Props {
  pinId: string;
  references: PinReference[];
  referenceUrls: Record<string, string>;
  canEdit: boolean;
}

export function PinReferences({ pinId, references, referenceUrls, canEdit }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  const [err, setErr] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      <div className="text-xs uppercase tracking-wide text-muted">
        Reference images
      </div>

      {references.length === 0 && !canEdit && (
        <p className="text-xs text-muted">No references attached.</p>
      )}

      {references.length > 0 && (
        <ul className="grid grid-cols-2 gap-2">
          {references.map((ref) => (
            <li key={ref.id} className="rounded border border-line bg-white overflow-hidden">
              <a href={referenceUrls[ref.storage_path]} target="_blank" rel="noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={referenceUrls[ref.storage_path]}
                  alt={ref.caption ?? ref.technique ?? "reference"}
                  className="block w-full aspect-square object-cover"
                />
              </a>
              <div className="px-2 py-1.5 text-xs">
                {ref.technique && (
                  <div className="font-medium">{labelFor(ref.technique)}</div>
                )}
                {ref.caption && <div className="text-muted">{ref.caption}</div>}
                {canEdit && (
                  <form
                    action={(fd) =>
                      startTransition(async () => {
                        await deletePinReference(fd);
                      })
                    }
                    className="mt-1"
                  >
                    <input type="hidden" name="id" value={ref.id} />
                    <button className="text-red-600 hover:underline">Remove</button>
                  </form>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {canEdit && (
        <form
          ref={formRef}
          action={(fd) =>
            startTransition(async () => {
              setErr(null);
              try {
                await uploadPinReference(fd);
                formRef.current?.reset();
              } catch (e) {
                setErr(e instanceof Error ? e.message : "Upload failed");
              }
            })
          }
          className="space-y-2 rounded border border-dashed border-line p-3"
        >
          <input type="hidden" name="pin_id" value={pinId} />
          <div className="grid grid-cols-2 gap-2">
            <select
              name="technique"
              defaultValue=""
              className="rounded border border-line bg-white px-2 py-1.5 text-sm"
            >
              <option value="">Technique…</option>
              {TECHNIQUES.map((t) => (
                <option key={t} value={t}>
                  {labelFor(t)}
                </option>
              ))}
            </select>
            <input
              name="caption"
              placeholder="Caption (optional)"
              className="rounded border border-line bg-white px-2 py-1.5 text-sm"
            />
          </div>
          <input type="file" name="file" accept="image/*" required className="text-sm w-full" />
          <button
            disabled={pending}
            className="rounded bg-ink text-paper px-3 py-1.5 text-xs font-medium disabled:opacity-50"
          >
            {pending ? "Uploading…" : "Add reference"}
          </button>
          {err && <p className="text-xs text-red-600">{err}</p>}
        </form>
      )}
    </div>
  );
}

function labelFor(t: string): string {
  return t.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
