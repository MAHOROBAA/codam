import {
  useId,
  useRef,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Icon } from "./Icon";
import { IconButton } from "./Button";
import styles from "./ui.module.scss";

type CheckProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "children"
> & { label: string };
export function Checkbox({ label, className, ...props }: CheckProps) {
  return (
    <label className={[styles.checkLabel, className].filter(Boolean).join(" ")}>
      <span className={styles.checkControl}>
        <input {...props} type="checkbox" className={styles.checkInput} />
        <span className={styles.unchecked}>
          <Icon name="checkbox-off" />
        </span>
        <span className={styles.checked}>
          <Icon name="checkbox-on" />
        </span>
      </span>
      <span>{label}</span>
    </label>
  );
}

export function Toggle({ label, className, ...props }: CheckProps) {
  return (
    <label className={[styles.checkLabel, className].filter(Boolean).join(" ")}>
      <span>{label}</span>
      <span className={styles.switchControl}>
        <input
          {...props}
          type="checkbox"
          role="switch"
          className={styles.checkInput}
        />
        <span className={styles.switchTrack} />
      </span>
    </label>
  );
}

export function Tag({
  children,
  selected = false,
  disabled,
  onClick,
  onRemove,
}: {
  children: string;
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
}) {
  const className = [styles.tag, selected && styles.selectedTag]
    .filter(Boolean)
    .join(" ");
  if (onRemove)
    return (
      <span className={className}>
        {children}
        <IconButton
          icon="close"
          label={`${children} 삭제`}
          disabled={disabled}
          onClick={onRemove}
        />
      </span>
    );
  if (onClick)
    return (
      <button
        type="button"
        className={className}
        aria-pressed={selected}
        disabled={disabled}
        onClick={onClick}
      >
        {children}
      </button>
    );
  return <span className={className}>{children}</span>;
}

export function TagInput({
  label,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
}) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const tag = draft.trim();
    if (tag && !value.includes(tag)) onChange([...value, tag]);
    setDraft("");
  };
  return (
    <div className={styles.tagInput} role="group" aria-label={label}>
      {value.map((tag) => (
        <Tag
          key={tag}
          selected
          disabled={disabled}
          onRemove={() => onChange(value.filter((v) => v !== tag))}
        >
          {tag}
        </Tag>
      ))}
      <span className={styles.tagEntry}>
        <input
          aria-label={`${label} 직접입력`}
          placeholder="직접입력"
          value={draft}
          disabled={disabled}
          maxLength={30}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              add();
            }
          }}
        />
        <IconButton
          icon="plus"
          label={`${label} 추가`}
          disabled={disabled || !draft.trim()}
          onClick={add}
        />
      </span>
    </div>
  );
}

export type TabItem = {
  value: string;
  label: string;
  content: ReactNode;
  disabled?: boolean;
};
export function Tabs({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: TabItem[];
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const navigate = (event: KeyboardEvent, index: number) => {
    const enabled = items
      .map((item, i) => (!item.disabled ? i : -1))
      .filter((i) => i >= 0);
    const position = enabled.indexOf(index);
    const next =
      event.key === "Home"
        ? enabled[0]
        : event.key === "End"
          ? enabled.at(-1)
          : event.key === "ArrowRight"
            ? enabled[(position + 1) % enabled.length]
            : event.key === "ArrowLeft"
              ? enabled[(position - 1 + enabled.length) % enabled.length]
              : undefined;
    if (next !== undefined) {
      event.preventDefault();
      onChange(items[next].value);
      refs.current[next]?.focus();
    }
  };
  return (
    <div>
      <div className={styles.tabs} role="tablist" aria-label={label}>
        {items.map((item, i) => (
          <button
            key={item.value}
            ref={(node) => {
              refs.current[i] = node;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-controls={`${id}-panel-${i}`}
            aria-selected={value === item.value}
            tabIndex={value === item.value ? 0 : -1}
            disabled={item.disabled}
            onClick={() => onChange(item.value)}
            onKeyDown={(e) => navigate(e, i)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item, i) => (
        <div
          key={item.value}
          role="tabpanel"
          id={`${id}-panel-${i}`}
          aria-labelledby={`${id}-tab-${i}`}
          hidden={value !== item.value}
          tabIndex={0}
          className={styles.tabPanel}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
