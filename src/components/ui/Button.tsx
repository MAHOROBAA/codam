import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Icon, type IconName } from "./Icon";
import styles from "./ui.module.scss";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "other" | "danger";
  shape?: "rounded" | "pill";
  icon?: IconName;
  children: ReactNode;
};

export function Button({
  variant = "primary",
  shape = "rounded",
  icon,
  children,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={[
        styles.button,
        styles[variant],
        shape === "pill" && styles.pill,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}

export function IconButton({
  icon,
  label,
  className,
  type = "button",
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "aria-label"> & {
  icon: IconName;
  label: string;
}) {
  return (
    <button
      {...props}
      type={type}
      aria-label={label}
      className={[styles.iconButton, className].filter(Boolean).join(" ")}
    >
      <Icon name={icon} />
    </button>
  );
}
