"use client";

import { cloneElement, useId, useState } from "react";
import s from "./ui.module.css";

/**
 * A short hint on hover or keyboard focus. Escape hides it. The trigger must be
 * focusable (a button or link); the hint is wired with aria-describedby.
 */
export default function Tooltip({
  content,
  children,
  placement = "top",
}: {
  content: string;
  children: React.ReactElement;
  placement?: "top" | "bottom";
}) {
  const id = useId();
  const [open, setOpen] = useState(false);

  const trigger = cloneElement(children, {
    "aria-describedby": open ? id : undefined,
  });

  return (
    <span
      className={s.tipWrap}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      {trigger}
      {open && (
        <span role="tooltip" id={id} className={`${s.tip} ${placement === "bottom" ? s.tipBelow : ""}`}>
          {content}
        </span>
      )}
    </span>
  );
}
