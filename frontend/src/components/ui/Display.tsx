import { AlertCircle } from "lucide-react";
import s from "./ui.module.css";

/* ---------------- status pill ---------------- */

export type Status = "running" | "waiting" | "done" | "rejected" | "skipped";

const STATUS_LABEL: Record<Status, string> = {
  running: "Running",
  waiting: "Waiting for approval",
  done: "Done",
  rejected: "Rejected",
  skipped: "Not run",
};

/** A run or step state: a dot and a label, never colour alone. */
export function StatusPill({
  status,
  children,
  size = "md",
  className,
}: {
  status: Status;
  /** Overrides the default label, e.g. "4.1s" or "Approved 14:02". */
  children?: React.ReactNode;
  size?: "md" | "lg";
  className?: string;
}) {
  return (
    <span
      data-status={status}
      className={`${s.pill} ${size === "lg" ? s.pillLg : ""} ${className ?? ""}`}
    >
      {children ?? STATUS_LABEL[status]}
    </span>
  );
}

/* ---------------- badge ---------------- */

/** A small tag or count. Not for statuses: use StatusPill for those. */
export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "outline" | "ink";
  className?: string;
}) {
  const t = tone === "outline" ? s.badgeOutline : tone === "ink" ? s.badgeInk : "";
  return <span className={`${s.badge} ${t} ${className ?? ""}`}>{children}</span>;
}

/* ---------------- card ---------------- */

export function Card({
  title,
  description,
  actions,
  footer,
  children,
  className,
  bodyClassName,
}: {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={`${s.card} ${className ?? ""}`}>
      {(title || actions) && (
        <div className={s.cardHead}>
          <div className="min-w-0">
            {title && <h3 className={s.cardTitle}>{title}</h3>}
            {description && <p className={s.cardDesc}>{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children && <div className={`${s.cardBody} ${bodyClassName ?? ""}`}>{children}</div>}
      {footer && <div className={s.cardFoot}>{footer}</div>}
    </section>
  );
}

/* ---------------- page header ---------------- */

/** The top of every app page: title, one line on what it's for, and its actions. */
export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  eyebrow?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={`${s.ph} ${className ?? ""}`}>
      <div className={s.phText}>
        {eyebrow && <span className={s.eyebrow}>{eyebrow}</span>}
        <h1 className={s.phTitle}>{title}</h1>
        {description && <p className={s.phDesc}>{description}</p>}
      </div>
      {actions && <div className={s.phActions}>{actions}</div>}
    </header>
  );
}

/* ---------------- empty state ---------------- */

/** One plain sentence on what this area is for, and one primary action. */
export function EmptyState({
  title,
  children,
  action,
  className,
}: {
  title?: React.ReactNode;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`${s.empty} ${className ?? ""}`}>
      {title && <p className={s.emptyTitle}>{title}</p>}
      <p className={s.emptyText}>{children}</p>
      {action}
    </div>
  );
}

/* ---------------- skeleton ---------------- */

/** A loading placeholder in --sunken. Never a spinner on a full page. */
export function Skeleton({
  width = "100%",
  height = 14,
  radius,
  className,
}: {
  width?: number | string;
  height?: number | string;
  radius?: number | string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`${s.skeleton} ${className ?? ""}`}
      style={{ width, height, borderRadius: radius }}
    />
  );
}

/* ---------------- table ---------------- */

/**
 * A table in a scrollable frame. `label` names it for screen readers.
 * `stack` turns each row into a stacked block on phones (give cells a
 * `data-label`), so a list never scrolls sideways.
 */
export function Table({
  label,
  children,
  className,
  stack,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
  /** true: stacks on phones. "tablet": stacks below 1024px, for wide tables. */
  stack?: boolean | "tablet";
}) {
  const stackCls = stack === "tablet" ? `${s.stack} ${s.stackLg}` : stack ? s.stack : "";
  return (
    <div className={`${s.tableWrap} ${className ?? ""}`} role="region" aria-label={label} tabIndex={0}>
      <table className={`${s.table} ${stackCls}`}>{children}</table>
    </div>
  );
}

/** The page's content column, with the app's gutters. */
export function PageBody({
  children,
  wide,
  className,
}: {
  children: React.ReactNode;
  wide?: boolean;
  className?: string;
}) {
  return <div className={`${s.pageBody} ${wide ? s.pageWide : ""} ${className ?? ""}`}>{children}</div>;
}

const DEFAULT_ERROR = "The server didn\u2019t answer. Check that it\u2019s running, then try again.";

/** When something failed to load: what happened, and a way to try again. */
export function ErrorState({
  title,
  children,
  action,
  className,
}: {
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`${s.empty} ${s.errorState} ${className ?? ""}`} role="alert">
      <p className={s.emptyTitle}>
        <AlertCircle strokeWidth={1.5} aria-hidden="true" />
        {title}
      </p>
      <p className={s.emptyText}>{children ?? DEFAULT_ERROR}</p>
      {action}
    </div>
  );
}

/** Class names for table cell content: a row link, a muted second line, an actions group. */
export const cellClass = {
  link: s.rowLink,
  sub: s.cellSub,
  actions: s.cellActions,
  full: s.cellFull,
  tight: s.tight,
};

export function Th({
  children,
  numeric,
  className,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }) {
  return (
    <th scope="col" className={`${numeric ? s.num : ""} ${className ?? ""}`} {...props}>
      {children}
    </th>
  );
}

export function Td({
  children,
  numeric,
  mono,
  muted,
  className,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement> & {
  numeric?: boolean;
  mono?: boolean;
  muted?: boolean;
}) {
  const cls = [numeric ? s.num : "", mono ? s.cellMono : "", muted ? s.cellMute : "", className ?? ""]
    .filter(Boolean)
    .join(" ");
  return (
    <td className={cls} {...props}>
      {children}
    </td>
  );
}

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={`${s.eyebrow} ${className ?? ""}`}>{children}</span>;
}
