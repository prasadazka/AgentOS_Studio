"use client";

import Button from "@/components/ui/Button";
import s from "./run.module.css";

/** "expired": nobody decided before the approval step timed out. */
export type ApprovalState = "waiting" | "approved" | "rejected" | "expired";

/**
 * What a person is being asked to approve: the question, the facts behind it,
 * then the decision. Reject shows only when `onReject` is given, which is only
 * in the app, where a real person really rejects.
 */
export default function ApprovalCard({
  question,
  facts,
  prompt,
  meta,
  state = "waiting",
  decidedAt,
  busy,
  onApprove,
  onReject,
  approveRef,
  children,
  className,
}: {
  question: string;
  facts?: string[];
  /** The approval step's own instructions, as written in the workflow. */
  prompt?: string;
  /** e.g. "Step 5 of 7". */
  meta?: string;
  state?: ApprovalState;
  /** Time of the decision, shown once made. */
  decidedAt?: string;
  /** Which decision is being sent, while it is sent. */
  busy?: "approve" | "reject" | null;
  onApprove?: () => void;
  onReject?: () => void;
  approveRef?: React.Ref<HTMLButtonElement>;
  /** Extra content under the facts, e.g. what the previous step produced, or a comment box. */
  children?: React.ReactNode;
  className?: string;
}) {
  const heading =
    state === "approved"
      ? `Approved${decidedAt ? ` at ${decidedAt}` : ""}`
      : state === "rejected"
        ? `Rejected${decidedAt ? ` at ${decidedAt}` : ""}`
        : state === "expired"
          ? "Timed out"
          : "Waiting for you";

  return (
    <section className={`${s.approval} ${className ?? ""}`} data-state={state} aria-label="Approval request">
      <div className={s.askHead}>
        <span className={s.askState} role="status">
          {heading}
        </span>
        {meta && <span className={s.eyebrow}>{meta}</span>}
      </div>
      <div className={s.askBody}>
        <h3 className={s.askTitle}>{question}</h3>
        {prompt && <p className={s.askPrompt}>{prompt}</p>}
        {facts && facts.length > 0 && (
          <ul className={s.facts}>
            {facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        )}
        {children}
      </div>
      {state === "waiting" && onApprove ? (
        <div className={s.askActions}>
          {onReject && (
            <Button
              variant="secondary"
              onClick={onReject}
              loading={busy === "reject"}
              disabled={!!busy && busy !== "reject"}
            >
              Reject
            </Button>
          )}
          <Button
            ref={approveRef}
            variant="approve"
            onClick={onApprove}
            loading={busy === "approve"}
            disabled={!!busy && busy !== "approve"}
          >
            Approve
          </Button>
        </div>
      ) : state === "expired" ? (
        <p className={s.askDone}>No decision came within the time allowed, so the run stopped here.</p>
      ) : state !== "waiting" ? (
        <p className={s.askDone}>The decision is saved with the run.</p>
      ) : null}
    </section>
  );
}
