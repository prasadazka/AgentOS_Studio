"use client";

import { cloneElement, forwardRef, useId } from "react";
import { AlertCircle, Search } from "lucide-react";
import s from "./ui.module.css";

/**
 * A labelled form field. It wires the label, hint and error to the control
 * (htmlFor, aria-describedby, aria-invalid), so pass a single control as the
 * child and leave its id to the field.
 */
export function Field({
  label,
  hint,
  error,
  optional,
  children,
  className,
}: {
  label: string;
  hint?: React.ReactNode;
  /** Says what went wrong and what to do next. Shown with an icon, never colour alone. */
  error?: React.ReactNode;
  optional?: boolean;
  children: React.ReactElement;
  className?: string;
}) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  const controlId: string = children.props.id ?? id;
  const control = cloneElement(children, {
    id: controlId,
    "aria-describedby": describedBy,
    "aria-invalid": error ? true : children.props["aria-invalid"],
  });

  return (
    <div className={`${s.field} ${className ?? ""}`}>
      <label className={s.label} htmlFor={controlId}>
        {label}
        {optional && <span className={s.optional}>Optional</span>}
      </label>
      {control}
      {hint && !error && (
        <p id={hintId} className={s.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={s.error}>
          <AlertCircle strokeWidth={1.5} aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  mono?: boolean;
  /** An icon inside the left edge, such as a search glass. */
  start?: React.ReactNode;
  /** A control inside the right edge, such as a show-password button. */
  end?: React.ReactNode;
  /** Class for the wrapper when `start` or `end` is used. */
  wrapClassName?: string;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { mono, start, end, className, wrapClassName, ...props },
  ref
) {
  const input = (
    <input
      ref={ref}
      className={`${s.input} ${mono ? s.mono : ""} ${className ?? ""}`}
      {...props}
    />
  );
  if (!end && !start) return input;
  return (
    <div className={`${s.inputWrap} ${start ? s.hasStart : ""} ${wrapClassName ?? ""}`}>
      {start && <span className={s.inputStart}>{start}</span>}
      {input}
      {end && <div className={s.inputEnd}>{end}</div>}
    </div>
  );
});

/** A search box: a labelled input with a glass icon. */
export function SearchInput({
  label,
  className,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & { label: string }) {
  return (
    <Input
      type="search"
      aria-label={label}
      start={<Search strokeWidth={1.5} aria-hidden="true" />}
      wrapClassName={className}
      {...props}
    />
  );
}

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & { mono?: boolean }
>(function Textarea({ mono, className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={`${s.input} ${s.textarea} ${mono ? s.mono : ""} ${className ?? ""}`}
      {...props}
    />
  );
});

export const Select = forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, children, ...props }, ref) {
    return (
      <select ref={ref} className={`${s.input} ${s.select} ${className ?? ""}`} {...props}>
        {children}
      </select>
    );
  }
);

export function Checkbox({
  label,
  className,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & { label: React.ReactNode }) {
  return (
    <label className={`${s.check} ${className ?? ""}`}>
      <input type="checkbox" {...props} />
      <span>{label}</span>
    </label>
  );
}

/** An on/off switch. */
export function Toggle({
  label,
  checked,
  onChange,
  disabled,
  ...props
}: {
  label: React.ReactNode;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange">) {
  const id = useId();
  return (
    <span className={s.toggleRow}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        className={s.toggle}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        {...props}
      />
      <label htmlFor={id}>{label}</label>
    </span>
  );
}
