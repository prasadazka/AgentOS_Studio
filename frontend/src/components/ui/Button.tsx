"use client";

import Link from "next/link";
import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import s from "./ui.module.css";

export type ButtonVariant = "primary" | "approve" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

interface Common {
  /** primary: ink. approve: amber, only for a person's decision. danger: needs a confirmation. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner and blocks clicks while an action runs. */
  loading?: boolean;
  /** Icon before the label (16px lucide icon). */
  icon?: React.ReactNode;
  /** Icon-only button: pass the accessible name as `aria-label`. */
  iconOnly?: boolean;
  block?: boolean;
  className?: string;
  children?: React.ReactNode;
}

type ButtonProps = Common & React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
type LinkProps = Common &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: string; disabled?: boolean };

export function buttonClass({
  variant = "primary",
  size = "md",
  iconOnly,
  block,
  className,
}: Pick<Common, "variant" | "size" | "iconOnly" | "block" | "className">) {
  return [
    s.btn,
    s[variant],
    size === "sm" ? s.sm : size === "lg" ? s.lg : "",
    iconOnly ? s.iconOnly : "",
    block ? s.block : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * The one button. Labels are Geist Mono uppercase. Pass `href` for a link that
 * looks like a button.
 */
const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps | LinkProps>(
  function Button(props, ref) {
    const { variant, size, loading, icon, iconOnly, block, className, children, ...rest } = props;
    const cls = buttonClass({ variant, size, iconOnly, block, className });
    const inner = (
      <>
        {loading ? <Loader2 className={s.spin} strokeWidth={1.5} aria-hidden="true" /> : icon}
        {children}
      </>
    );

    if ("href" in rest && rest.href !== undefined) {
      const { href, disabled, ...anchor } = rest as LinkProps;
      if (disabled) {
        return (
          <a
            ref={ref as React.Ref<HTMLAnchorElement>}
            className={cls}
            aria-disabled="true"
            role="link"
            {...anchor}
          >
            {inner}
          </a>
        );
      }
      const external = /^(mailto:|https?:)/.test(href);
      return external ? (
        <a ref={ref as React.Ref<HTMLAnchorElement>} className={cls} href={href} {...anchor}>
          {inner}
        </a>
      ) : (
        <Link ref={ref as React.Ref<HTMLAnchorElement>} className={cls} href={href} {...anchor}>
          {inner}
        </Link>
      );
    }

    const { type = "button", disabled, onClick, ...button } = rest as ButtonProps;
    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type={type}
        className={cls}
        disabled={disabled}
        aria-busy={loading || undefined}
        onClick={loading ? (e) => e.preventDefault() : onClick}
        {...button}
      >
        {inner}
      </button>
    );
  }
);

export default Button;
