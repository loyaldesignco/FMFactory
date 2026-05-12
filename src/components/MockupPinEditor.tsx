"use client";

import { useState, useTransition } from "react";
import type {
  ArtworkFile,
  Mockup,
  MockupPin,
  PinColor,
  PinReference,
} from "@/lib/types";
import {
  savePin,
  deletePin,
  approvePin,
  type PinPayload,
} from "@/lib/actions/pins";
import { PinReferences } from "./PinReferences";

interface Props {
  mockup: Mockup;
  mockupUrl: string;
  pins: MockupPin[];
  artworkFiles: ArtworkFile[];
  artworkUrls: Record<string, string>;
  references: PinReference[];
  referenceUrls: Record<string, string>;
  canEdit: boolean;
}

interface DraftPin extends Omit<MockupPin, "id"> {
  id: string | null;
}

export function MockupPinEditor({
  mockup,
  mockupUrl,
  pins,
  artworkFiles,
  artworkUrls,
  references,
  referenceUrls,
  canEdit,
}: Props) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftPin | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canEdit) return;
    if (draft || activeId) return;
    const target = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - target.left) / target.width;
    const y = (e.clientY - target.top) / target.height;
    setDraft({
      id: null,
      mockup_id: mockup.id,
      artwork_file_id: null,
      x,
      y,
      label: "",
      notes: "",
      width_mm: null,
      height_mm: null,
      print_method: null,
      pantone: null,
      finish: null,
      substrate: null,
      placement_anchor: null,
      placement_offset_mm: null,
      colors: [],
      approved_at: null,
      approved_by: null,
    });
  };

  const activePin = activeId
    ? pins.find((p) => p.id === activeId) ?? null
    : null;
  const editing: DraftPin | null =
    draft ?? (activePin ? { ...activePin } : null);

  const save = (payload: DraftPin) => {
    startTransition(async () => {
      setError(null);
      try {
        const submit: PinPayload = {
          id: payload.id ?? undefined,
          mockup_id: payload.mockup_id,
          artwork_file_id: payload.artwork_file_id,
          x: payload.x,
          y: payload.y,
          label: payload.label,
          notes: payload.notes,
          width_mm: payload.width_mm,
          height_mm: payload.height_mm,
          print_method: payload.print_method,
          pantone: payload.pantone,
          finish: payload.finish,
          substrate: payload.substrate,
          placement_anchor: payload.placement_anchor,
          placement_offset_mm: payload.placement_offset_mm,
          colors: payload.colors,
        };
        await savePin(submit);
        setDraft(null);
        setActiveId(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Save failed");
      }
    });
  };

  const remove = (id: string) => {
    startTransition(async () => {
      await deletePin(id, mockup.id);
      setDraft(null);
      setActiveId(null);
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
      <div
        className="relative bg-white border border-line rounded overflow-hidden select-none"
        style={{ cursor: canEdit && !editing ? "crosshair" : "default" }}
        onClick={handleImageClick}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={mockupUrl} alt={mockup.name} className="block w-full h-auto" />
        {pins.map((pin, idx) => (
          <PinDot
            key={pin.id}
            x={pin.x}
            y={pin.y}
            label={pin.label || String(idx + 1)}
            active={activeId === pin.id}
            approved={Boolean(pin.approved_at)}
            onClick={(e) => {
              e.stopPropagation();
              setActiveId(pin.id);
              setDraft(null);
            }}
          />
        ))}
        {draft && (
          <PinDot x={draft.x} y={draft.y} label={"+"} active draft />
        )}
      </div>

      <aside className="space-y-4">
        {editing ? (
          <PinForm
            pin={editing}
            artworkFiles={artworkFiles}
            artworkUrls={artworkUrls}
            mockupId={mockup.id}
            pending={pending}
            error={error}
            canEdit={canEdit}
            onChange={(next) => {
              if (draft) setDraft({ ...draft, ...next });
              else if (activePin) setDraft({ ...activePin, ...next });
            }}
            onSave={() => editing && save(editing)}
            onCancel={() => {
              setDraft(null);
              setActiveId(null);
              setError(null);
            }}
            onDelete={
              editing.id ? () => editing.id && remove(editing.id) : undefined
            }
          >
            {editing.id && (
              <PinReferences
                pinId={editing.id}
                references={references.filter((r) => r.pin_id === editing.id)}
                referenceUrls={referenceUrls}
                canEdit={canEdit}
              />
            )}
          </PinForm>
        ) : (
          <div className="rounded border border-line bg-white p-4 text-sm text-muted">
            {canEdit
              ? "Click anywhere on the mockup to drop a pin, or click an existing pin to edit it."
              : "Click a pin to see placement details."}
          </div>
        )}

        <PinList
          pins={pins}
          artworkFiles={artworkFiles}
          activeId={activeId}
          onSelect={(id) => {
            setActiveId(id);
            setDraft(null);
          }}
        />
      </aside>
    </div>
  );
}

function PinDot({
  x,
  y,
  label,
  active,
  draft,
  approved,
  onClick,
}: {
  x: number;
  y: number;
  label: string;
  active?: boolean;
  draft?: boolean;
  approved?: boolean;
  onClick?: (e: React.MouseEvent) => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 text-xs font-semibold text-white flex items-center justify-center shadow"
      style={{
        left: `${x * 100}%`,
        top: `${y * 100}%`,
        width: 28,
        height: 28,
        background: draft ? "#22c55e" : active ? "#dc2626" : "#2b6cb0",
        borderColor: approved ? "#16a34a" : "white",
        boxShadow: approved ? "0 0 0 2px white, 0 0 0 4px #16a34a" : undefined,
      }}
    >
      {label}
    </button>
  );
}

function PinForm({
  pin,
  artworkFiles,
  artworkUrls,
  mockupId,
  pending,
  error,
  canEdit,
  onChange,
  onSave,
  onCancel,
  onDelete,
  children,
}: {
  pin: DraftPin;
  artworkFiles: ArtworkFile[];
  artworkUrls: Record<string, string>;
  mockupId: string;
  pending: boolean;
  error: string | null;
  canEdit: boolean;
  onChange: (next: Partial<DraftPin>) => void;
  onSave: () => void;
  onCancel: () => void;
  onDelete?: () => void;
  children?: React.ReactNode;
}) {
  const linkedFile = pin.artwork_file_id
    ? artworkFiles.find((f) => f.id === pin.artwork_file_id) ?? null
    : null;
  const isApproved = Boolean(pin.approved_at);

  return (
    <div className="rounded border border-line bg-white p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium">
          {pin.id ? "Pin details" : "New pin"}
        </div>
        {pin.id && (
          <span
            className={`text-xs rounded px-2 py-0.5 border ${
              isApproved
                ? "bg-emerald-100 text-emerald-900 border-emerald-200"
                : "bg-paper text-muted border-line"
            }`}
          >
            {isApproved ? "Approved" : "Draft"}
          </span>
        )}
      </div>

      <Field label="Label">
        <input
          disabled={!canEdit}
          value={pin.label ?? ""}
          onChange={(e) => onChange({ label: e.target.value })}
          placeholder="e.g. Chest logo"
          className="w-full rounded border border-line bg-white px-2 py-1.5 text-sm"
        />
      </Field>

      <Field label="Artwork file">
        <select
          disabled={!canEdit}
          value={pin.artwork_file_id ?? ""}
          onChange={(e) =>
            onChange({ artwork_file_id: e.target.value || null })
          }
          className="w-full rounded border border-line bg-white px-2 py-1.5 text-sm"
        >
          <option value="">— None —</option>
          {artworkFiles.map((f) => (
            <option key={f.id} value={f.id}>
              {f.filename}
            </option>
          ))}
        </select>
        {linkedFile && (
          <ArtworkPreview file={linkedFile} url={artworkUrls[linkedFile.storage_path]} />
        )}
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Width (mm)">
          <input
            disabled={!canEdit}
            type="number"
            step="0.1"
            value={pin.width_mm ?? ""}
            onChange={(e) =>
              onChange({
                width_mm: e.target.value === "" ? null : Number(e.target.value),
              })
            }
            className="w-full rounded border border-line bg-white px-2 py-1.5 text-sm"
          />
        </Field>
        <Field label="Height (mm)">
          <input
            disabled={!canEdit}
            type="number"
            step="0.1"
            value={pin.height_mm ?? ""}
            onChange={(e) =>
              onChange({
                height_mm: e.target.value === "" ? null : Number(e.target.value),
              })
            }
            className="w-full rounded border border-line bg-white px-2 py-1.5 text-sm"
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Print method">
          <input
            disabled={!canEdit}
            value={pin.print_method ?? ""}
            onChange={(e) => onChange({ print_method: e.target.value || null })}
            placeholder="Screen, DTG, embroidery…"
            className="w-full rounded border border-line bg-white px-2 py-1.5 text-sm"
          />
        </Field>
        <Field label="Finish">
          <input
            disabled={!canEdit}
            value={pin.finish ?? ""}
            onChange={(e) => onChange({ finish: e.target.value || null })}
            placeholder="Matte, gloss, raised…"
            className="w-full rounded border border-line bg-white px-2 py-1.5 text-sm"
          />
        </Field>
      </div>

      <Field label="Substrate">
        <input
          disabled={!canEdit}
          value={pin.substrate ?? ""}
          onChange={(e) => onChange({ substrate: e.target.value || null })}
          placeholder="100% cotton, ceramic, kraft paper…"
          className="w-full rounded border border-line bg-white px-2 py-1.5 text-sm"
        />
      </Field>

      <Field label="Placement">
        <div className="grid grid-cols-[1fr_120px] gap-2">
          <input
            disabled={!canEdit}
            value={pin.placement_anchor ?? ""}
            onChange={(e) =>
              onChange({ placement_anchor: e.target.value || null })
            }
            placeholder="From neckline, centered…"
            className="rounded border border-line bg-white px-2 py-1.5 text-sm"
          />
          <input
            disabled={!canEdit}
            type="number"
            step="0.1"
            value={pin.placement_offset_mm ?? ""}
            onChange={(e) =>
              onChange({
                placement_offset_mm:
                  e.target.value === "" ? null : Number(e.target.value),
              })
            }
            placeholder="Offset (mm)"
            className="rounded border border-line bg-white px-2 py-1.5 text-sm"
          />
        </div>
      </Field>

      <ColorsEditor
        colors={pin.colors ?? []}
        canEdit={canEdit}
        onChange={(colors) => onChange({ colors })}
      />

      <Field label="Notes">
        <textarea
          disabled={!canEdit}
          rows={3}
          value={pin.notes ?? ""}
          onChange={(e) => onChange({ notes: e.target.value })}
          className="w-full rounded border border-line bg-white px-2 py-1.5 text-sm"
        />
      </Field>

      {pin.id && canEdit && (
        <form
          action={approvePin}
          className="flex items-center gap-2 pt-1 border-t border-line"
        >
          <input type="hidden" name="id" value={pin.id} />
          <input type="hidden" name="mockup_id" value={mockupId} />
          <input type="hidden" name="approve" value={isApproved ? "0" : "1"} />
          <button
            className={`rounded px-3 py-1.5 text-xs font-medium ${
              isApproved
                ? "border border-line bg-white hover:border-ink"
                : "bg-emerald-600 text-white hover:bg-emerald-700"
            }`}
          >
            {isApproved ? "Mark as draft" : "Approve placement"}
          </button>
        </form>
      )}

      {error && <p className="text-xs text-red-600">{error}</p>}

      {canEdit ? (
        <div className="flex items-center justify-between pt-1">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onSave}
              disabled={pending}
              className="rounded bg-ink text-paper px-3 py-1.5 text-sm font-medium disabled:opacity-50"
            >
              {pending ? "Saving…" : "Save pin"}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="rounded border border-line bg-white px-3 py-1.5 text-sm hover:border-ink"
            >
              Cancel
            </button>
          </div>
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="text-sm text-red-600 hover:underline"
            >
              Delete
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={onCancel}
          className="text-sm text-muted hover:text-ink"
        >
          Close
        </button>
      )}

      {children && (
        <div className="pt-3 border-t border-line">{children}</div>
      )}
    </div>
  );
}

function PinList({
  pins,
  artworkFiles,
  activeId,
  onSelect,
}: {
  pins: MockupPin[];
  artworkFiles: ArtworkFile[];
  activeId: string | null;
  onSelect: (id: string) => void;
}) {
  if (pins.length === 0) return null;
  return (
    <div className="rounded border border-line bg-white">
      <div className="px-3 py-2 text-xs font-medium uppercase tracking-wide text-muted border-b border-line">
        Pins ({pins.length})
      </div>
      <ul className="divide-y divide-line">
        {pins.map((p, idx) => {
          const file = artworkFiles.find((f) => f.id === p.artwork_file_id);
          return (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => onSelect(p.id)}
                className={`w-full text-left px-3 py-2 text-sm hover:bg-paper ${
                  activeId === p.id ? "bg-paper" : ""
                }`}
              >
                <div className="font-medium">
                  {p.label || `Pin ${idx + 1}`}
                </div>
                <div className="text-xs text-muted">
                  {file?.filename ?? "no artwork"}
                  {p.width_mm && p.height_mm
                    ? ` · ${p.width_mm}×${p.height_mm}mm`
                    : ""}
                  {p.print_method ? ` · ${p.print_method}` : ""}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs text-muted mb-1">{label}</span>
      {children}
    </label>
  );
}

function ArtworkPreview({ file, url }: { file: ArtworkFile; url?: string }) {
  if (!url) return null;
  const isImage = (file.mime_type ?? "").startsWith("image/");
  return (
    <div className="mt-2 flex items-center gap-3 rounded border border-line bg-paper p-2">
      {isImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={file.filename}
          className="h-12 w-12 rounded object-cover border border-line bg-white"
        />
      ) : (
        <div className="h-12 w-12 rounded border border-line bg-white flex items-center justify-center text-xs text-muted">
          {(file.mime_type?.split("/")[1] ?? "file").toUpperCase().slice(0, 4)}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="text-sm truncate">{file.filename}</div>
        <div className="text-xs text-muted">
          {file.mime_type ?? "file"}
          {file.size_bytes ? ` · ${formatSize(file.size_bytes)}` : ""}
        </div>
      </div>
      <a
        href={url}
        download={file.filename}
        className="text-xs text-brand hover:underline"
      >
        Download
      </a>
    </div>
  );
}

function ColorsEditor({
  colors,
  canEdit,
  onChange,
}: {
  colors: PinColor[];
  canEdit: boolean;
  onChange: (next: PinColor[]) => void;
}) {
  const update = (idx: number, patch: Partial<PinColor>) => {
    onChange(colors.map((c, i) => (i === idx ? { ...c, ...patch } : c)));
  };
  const remove = (idx: number) => {
    onChange(colors.filter((_, i) => i !== idx));
  };
  const add = () => {
    onChange([...colors, { name: "", pantone: "", hex: "" }]);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-muted">Colors</span>
        {canEdit && (
          <button
            type="button"
            onClick={add}
            className="text-xs text-brand hover:underline"
          >
            + Add color
          </button>
        )}
      </div>
      {colors.length === 0 ? (
        <p className="text-xs text-muted">No colors specified.</p>
      ) : (
        <ul className="space-y-1.5">
          {colors.map((c, i) => (
            <li
              key={i}
              className="grid grid-cols-[28px_1fr_1fr_28px] items-center gap-2"
            >
              <input
                disabled={!canEdit}
                type="color"
                value={isHex(c.hex) ? c.hex : "#000000"}
                onChange={(e) => update(i, { hex: e.target.value })}
                className="h-7 w-7 rounded border border-line cursor-pointer disabled:cursor-default"
                title={c.hex || ""}
              />
              <input
                disabled={!canEdit}
                value={c.name ?? ""}
                onChange={(e) => update(i, { name: e.target.value })}
                placeholder="Name"
                className="rounded border border-line bg-white px-2 py-1.5 text-sm"
              />
              <input
                disabled={!canEdit}
                value={c.pantone ?? ""}
                onChange={(e) => update(i, { pantone: e.target.value })}
                placeholder="Pantone"
                className="rounded border border-line bg-white px-2 py-1.5 text-sm"
              />
              {canEdit ? (
                <button
                  type="button"
                  onClick={() => remove(i)}
                  className="text-red-600 text-sm"
                  aria-label="Remove color"
                >
                  ×
                </button>
              ) : (
                <span />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function isHex(v: string | undefined): v is string {
  return !!v && /^#[0-9a-fA-F]{6}$/.test(v);
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
