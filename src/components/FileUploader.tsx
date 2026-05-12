"use client";

import { useRef, useState, useTransition } from "react";

interface Props {
  action: (formData: FormData) => Promise<void>;
  productId: string;
  label: string;
  accept?: string;
  fields?: { name: string; placeholder: string; required?: boolean }[];
}

export function FileUploader({ action, productId, label, accept, fields = [] }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  const [err, setErr] = useState<string | null>(null);

  return (
    <form
      ref={formRef}
      action={(fd) =>
        startTransition(async () => {
          setErr(null);
          try {
            await action(fd);
            formRef.current?.reset();
          } catch (e) {
            setErr(e instanceof Error ? e.message : "Upload failed");
          }
        })
      }
      className="flex flex-wrap items-end gap-2"
    >
      <input type="hidden" name="product_id" value={productId} />
      {fields.map((f) => (
        <input
          key={f.name}
          name={f.name}
          placeholder={f.placeholder}
          required={f.required}
          className="rounded border border-line bg-white px-2 py-1.5 text-sm"
        />
      ))}
      <input
        type="file"
        name="file"
        accept={accept}
        required
        className="text-sm"
      />
      <button
        disabled={pending}
        className="rounded bg-ink text-paper px-3 py-1.5 text-sm font-medium disabled:opacity-50"
      >
        {pending ? "Uploading…" : label}
      </button>
      {err && <span className="text-xs text-red-600">{err}</span>}
    </form>
  );
}
