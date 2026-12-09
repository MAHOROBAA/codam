import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "./Icon";
import { FormField } from "./Fields";
import styles from "./ui.module.scss";

export type SelectOption = { value: string; label: string; disabled?: boolean };
export function Select({
  label,
  options,
  value,
  onChange,
  placeholder = "옵션을 선택해 주세요",
  disabled,
  required,
  error,
  hint,
  name,
}: {
  label: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  hint?: string;
  name?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const selected = options.find((option) => option.value === value);
  const enabled = options
    .map((option, index) => (option.disabled ? -1 : index))
    .filter((index) => index >= 0);
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  useEffect(() => {
    if (open)
      root.current
        ?.querySelector('[data-active="true"]')
        ?.scrollIntoView({ block: "nearest" });
  }, [open, active]);
  const choose = (index: number) => {
    if (options[index] && !options[index].disabled) {
      onChange(options[index].value);
      setOpen(false);
      button.current?.focus();
    }
  };
  return (
    <FormField {...{ label, required, error, hint }}>
      {(control) => (
        <div
          ref={root}
          className={styles.select}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
          }}
        >
          <select
            aria-hidden="true"
            tabIndex={-1}
            className={styles.visuallyHidden}
            name={name}
            value={value}
            disabled={disabled}
            required={required}
            onChange={(e) => onChange(e.target.value)}
            onInvalid={(e) => {
              e.preventDefault();
              button.current?.focus();
            }}
          >
            <option value="" disabled>
              {placeholder}
            </option>
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
          </select>
          <button
            {...control}
            aria-required={required}
            ref={button}
            type="button"
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded={open && !disabled}
            aria-controls={listId}
            aria-activedescendant={open ? `${listId}-${active}` : undefined}
            disabled={disabled}
            className={styles.selectTrigger}
            data-placeholder={!selected}
            onClick={() => {
              setActive(
                selected ? options.indexOf(selected) : (enabled[0] ?? 0),
              );
              setOpen(!open);
            }}
            onKeyDown={(e) => {
              if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
                e.preventDefault();
                const position = enabled.indexOf(active);
                const next =
                  e.key === "Home"
                    ? enabled[0]
                    : e.key === "End"
                      ? enabled.at(-1)
                      : !open
                        ? selected
                          ? options.indexOf(selected)
                          : enabled[0]
                        : enabled[
                            (position +
                              (e.key === "ArrowDown" ? 1 : -1) +
                              enabled.length) %
                              enabled.length
                          ];
                if (next !== undefined) setActive(next);
                setOpen(true);
              }
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (open) choose(active);
                else {
                  setActive(
                    selected ? options.indexOf(selected) : (enabled[0] ?? 0),
                  );
                  setOpen(true);
                }
              }
              if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                setOpen(false);
              }
              if (e.key === "Tab") setOpen(false);
            }}
          >
            {selected?.label ?? placeholder}
            <span className={open ? styles.rotate : undefined}>
              <Icon name="chevron-down" />
            </span>
          </button>
          {open && !disabled && (
            <ul
              id={listId}
              role="listbox"
              aria-label={label}
              className={styles.selectOptions}
            >
              {options.map((option, index) => (
                <li
                  key={option.value}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={value === option.value}
                  aria-disabled={option.disabled || undefined}
                  data-active={active === index}
                  onPointerMove={() => {
                    if (!option.disabled) setActive(index);
                  }}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(index)}
                >
                  {option.label}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </FormField>
  );
}
