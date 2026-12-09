import type { CSSProperties } from "react";
import styles from "./ui.module.scss";

const assets = import.meta.glob<string>("../../assets/icons/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
});

export const iconNames = [
  "plus",
  "minus",
  "back",
  "chevron-down",
  "settings",
  "reset",
  "close",
  "search",
  "calendar",
  "add-record",
  "open-book",
  "close-book",
  "timeline-middle",
  "timeline-start",
  "add-photo",
  "add-image",
  "checkbox-on",
  "checkbox-off",
] as const;
export type IconName = (typeof iconNames)[number];

export function Icon({
  name,
  size = 24,
  label,
  className,
}: {
  name: IconName;
  size?: 24 | 30 | 36;
  label?: string;
  className?: string;
}) {
  const file = name === "add-image" ? "add-image-accent" : name;
  if (name === "checkbox-on")
    return (
      <span
        className={className}
        style={{ display: "inline-flex", width: size, height: size }}
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
      >
        <img
          src={assets["../../assets/icons/checkbox-on.svg"]}
          alt=""
          width="24"
          height="24"
          style={{
            transform: `scale(${size / 24})`,
            transformOrigin: "top left",
          }}
        />
      </span>
    );
  const style = {
    "--icon-url": `url("${assets[`../../assets/icons/${file}.svg`]}")`,
    width: size,
    height: size,
  } as CSSProperties;
  return (
    <span
      className={[styles.icon, className].filter(Boolean).join(" ")}
      style={style}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
