import type { AnchorHTMLAttributes, ReactNode } from "react";
import styles from "./ui.module.scss";

export function SidebarNav({
  label = "주 메뉴",
  children,
}: {
  label?: string;
  children: ReactNode;
}) {
  return (
    <nav aria-label={label} className={styles.sidebarNav}>
      {children}
    </nav>
  );
}
export function SidebarNavItem({
  active,
  className,
  children,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { active?: boolean }) {
  return (
    <a
      {...props}
      aria-current={active ? "page" : undefined}
      className={[styles.navItem, className].filter(Boolean).join(" ")}
    >
      {children}
    </a>
  );
}
export function EmptyState({
  title = "검색 결과가 없습니다.",
  description,
  action,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className={styles.emptyState} role="status">
      <p>{title}</p>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}
