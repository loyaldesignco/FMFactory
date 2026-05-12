"use client";

import { useRef, useState, useTransition } from "react";
import type {
  Sample,
  SampleImage,
  SampleReview,
  SampleStatus,
  ReviewDecision,
} from "@/lib/types";
import { submitSample, reviewSample, deleteSample } from "@/lib/actions/samples";

type ReviewerName = { id: string; name: string };

interface Props {
  productId: string;
  samples: Sample[];
  imagesBySample: Record<string, SampleImage[]>;
  reviewsBySample: Record<string, SampleReview[]>;
  imageUrls: Record<string, string>;
  reviewerNames: Record<string, string>;
  submitterNames: Record<string, string>;
  currentUserId: string;
  canReview: boolean;
  canSubmit: boolean;
}

const STATUS_STYLES: Record<SampleStatus, string> = {
  pending: "bg-amber-100 text-amber-900 border-amber-200",
  revision_requested: "bg-orange-100 text-orange-900 border-orange-200",
  rejected: "bg-red-100 text-red-900 border-red-200",
  approved: "bg-emerald-100 text-emerald-900 border-emerald-200",
};

const STATUS_LABEL: Record<SampleStatus, string> = {
  pending: "Pending review",
  revision_requested: "Revision requested",
  rejected: "Rejected",
  approved: "Approved",
};

export function SamplesSection({
  productId,
  samples,
  imagesBySample,
  reviewsBySample,
  imageUrls,
  reviewerNames,
  submitterNames,
  currentUserId,
  canReview,
  canSubmit,
}: Props) {
  return (
    <div className="space-y-6">
      {canSubmit && <SubmitForm productId={productId} />}

      {samples.length === 0 ? (
        <p className="text-sm text-muted">
          {canSubmit
            ? "No samples submitted yet."
            : "The factory hasn't submitted any samples yet."}
        </p>
      ) : (
        <ul className="space-y-6">
          {samples.map((s) => (
            <li key={s.id}>
              <SampleCard
                sample={s}
                images={imagesBySample[s.id] ?? []}
                reviews={reviewsBySample[s.id] ?? []}
                imageUrls={imageUrls}
                reviewerNames={reviewerNames}
                submitterName={submitterNames[s.submitted_by] ?? "Factory"}
                canReview={canReview}
                isOwnSubmission={s.submitted_by === currentUserId}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SubmitForm({ productId }: { productId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  return (
    <form
      ref={formRef}
      action={(fd) =>
        startTransition(async () => {
          setErr(null);
          setDone(false);
          try {
            await submitSample(fd);
            formRef.current?.reset();
            setDone(true);
          } catch (e) {
            setErr(e instanceof Error ? e.message : "Submission failed");
          }
        })
      }
      className="rounded border border-line bg-white p-4 space-y-3"
    >
      <div className="text-sm font-medium">Submit a sample for approval</div>
      <input type="hidden" name="product_id" value={productId} />
      <textarea
        name="factory_notes"
        rows={3}
        placeholder="Notes for the design team (materials used, deviations, questions…)"
        className="w-full rounded border border-line bg-white px-3 py-2 text-sm"
      />
      <input
        type="file"
        name="files"
        accept="image/*"
        multiple
        required
        className="text-sm w-full"
      />
      <p className="text-xs text-muted">Upload one or more photos of the sample.</p>
      <div className="flex items-center gap-3">
        <button
          disabled={pending}
          className="rounded bg-ink text-paper px-3 py-1.5 text-sm font-medium disabled:opacity-50"
        >
          {pending ? "Submitting…" : "Submit sample"}
        </button>
        {done && <span className="text-xs text-muted">Submitted.</span>}
        {err && <span className="text-xs text-red-600">{err}</span>}
      </div>
    </form>
  );
}

function SampleCard({
  sample,
  images,
  reviews,
  imageUrls,
  reviewerNames,
  submitterName,
  canReview,
  isOwnSubmission,
}: {
  sample: Sample;
  images: SampleImage[];
  reviews: SampleReview[];
  imageUrls: Record<string, string>;
  reviewerNames: Record<string, string>;
  submitterName: string;
  canReview: boolean;
  isOwnSubmission: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [err, setErr] = useState<string | null>(null);

  return (
    <div className="rounded border border-line bg-white">
      <div className="px-4 py-3 border-b border-line flex items-center justify-between">
        <div>
          <div className="text-sm font-medium">
            {submitterName} ·{" "}
            <span className="text-muted">{formatDate(sample.created_at)}</span>
          </div>
          {sample.factory_notes && (
            <p className="text-xs text-muted mt-1 whitespace-pre-wrap">
              {sample.factory_notes}
            </p>
          )}
        </div>
        <div
          className={`text-xs rounded border px-2 py-0.5 ${STATUS_STYLES[sample.status]}`}
        >
          {STATUS_LABEL[sample.status]}
        </div>
      </div>

      {images.length > 0 && (
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 p-3">
          {images.map((img) => (
            <li key={img.id} className="rounded border border-line overflow-hidden">
              <a href={imageUrls[img.storage_path]} target="_blank" rel="noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrls[img.storage_path]}
                  alt={img.caption ?? "Sample"}
                  className="block w-full aspect-square object-cover"
                />
              </a>
            </li>
          ))}
        </ul>
      )}

      {reviews.length > 0 && (
        <ul className="px-4 py-3 border-t border-line space-y-2 text-sm">
          {reviews.map((r) => (
            <li key={r.id}>
              <span className="font-medium">
                {reviewerNames[r.reviewer_id] ?? "Designer"}
              </span>{" "}
              <span className="text-muted">·</span>{" "}
              <span className="text-muted">{decisionLabel(r.decision)}</span>{" "}
              <span className="text-muted text-xs">
                · {formatDate(r.created_at)}
              </span>
              {r.comment && (
                <p className="text-muted whitespace-pre-wrap mt-0.5">{r.comment}</p>
              )}
            </li>
          ))}
        </ul>
      )}

      {canReview && (
        <form
          action={(fd) =>
            startTransition(async () => {
              setErr(null);
              try {
                await reviewSample(fd);
              } catch (e) {
                setErr(e instanceof Error ? e.message : "Review failed");
              }
            })
          }
          className="px-4 py-3 border-t border-line space-y-2"
        >
          <input type="hidden" name="sample_id" value={sample.id} />
          <textarea
            name="comment"
            rows={2}
            placeholder="Optional comment"
            className="w-full rounded border border-line bg-white px-3 py-2 text-sm"
          />
          <div className="flex flex-wrap items-center gap-2">
            <DecisionButton decision="approved" pending={pending} variant="primary">
              Approve
            </DecisionButton>
            <DecisionButton decision="revision_requested" pending={pending}>
              Request revision
            </DecisionButton>
            <DecisionButton decision="rejected" pending={pending} variant="danger">
              Reject
            </DecisionButton>
            <DecisionButton decision="comment" pending={pending} variant="ghost">
              Comment only
            </DecisionButton>
            {err && <span className="text-xs text-red-600">{err}</span>}
          </div>
        </form>
      )}

      {isOwnSubmission && sample.status === "pending" && (
        <form
          action={(fd) => startTransition(async () => deleteSample(fd))}
          className="px-4 py-2 border-t border-line text-right"
        >
          <input type="hidden" name="id" value={sample.id} />
          <button className="text-xs text-red-600 hover:underline">
            Withdraw submission
          </button>
        </form>
      )}
    </div>
  );
}

function DecisionButton({
  decision,
  children,
  pending,
  variant = "default",
}: {
  decision: ReviewDecision;
  children: React.ReactNode;
  pending: boolean;
  variant?: "primary" | "default" | "danger" | "ghost";
}) {
  const cls =
    variant === "primary"
      ? "bg-emerald-600 text-white hover:bg-emerald-700"
      : variant === "danger"
        ? "bg-red-600 text-white hover:bg-red-700"
        : variant === "ghost"
          ? "text-muted hover:text-ink"
          : "border border-line bg-white hover:border-ink";
  return (
    <button
      name="decision"
      value={decision}
      disabled={pending}
      className={`rounded px-3 py-1.5 text-xs font-medium disabled:opacity-50 ${cls}`}
    >
      {children}
    </button>
  );
}

function decisionLabel(d: ReviewDecision): string {
  switch (d) {
    case "approved":
      return "approved the sample";
    case "rejected":
      return "rejected the sample";
    case "revision_requested":
      return "requested a revision";
    case "comment":
      return "commented";
  }
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export type _ReviewerName = ReviewerName;
