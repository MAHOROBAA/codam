import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, IconButton } from "./Button";
import { FormField } from "./Fields";
import styles from "./ui.module.scss";

export function FileUpload({
  label,
  value,
  onChange,
  accept = ".pdf,application/pdf",
  maxBytes,
  disabled,
  hint,
}: {
  label: string;
  value: File | null;
  onChange: (file: File) => void;
  accept?: string;
  maxBytes: number;
  disabled?: boolean;
  hint?: string;
}) {
  const [error, setError] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  return (
    <FormField {...{ label, hint, error }}>
      {(control) => (
        <div className={styles.uploadRow}>
          <span className={styles.fileName} title={value?.name}>
            {value?.name ?? "파일을 업로드해 주세요"}
          </span>
          <input
            {...control}
            ref={ref}
            type="file"
            accept={accept}
            disabled={disabled}
            className={styles.visuallyHidden}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              const matches = accept
                .split(",")
                .map((s) => s.trim().toLowerCase())
                .some((rule) =>
                  rule.startsWith(".")
                    ? file.name.toLowerCase().endsWith(rule)
                    : rule.endsWith("/*")
                      ? file.type.startsWith(rule.slice(0, -1))
                      : file.type === rule,
                );
              if (!matches) {
                setError("지원하지 않는 파일 형식이에요.");
                return;
              }
              if (file.size > maxBytes) {
                setError(
                  `파일은 ${Math.round(maxBytes / 1024 / 1024)}MB까지 선택할 수 있어요.`,
                );
                return;
              }
              setError("");
              onChange(file);
            }}
          />
          <Button
            variant="other"
            shape="pill"
            disabled={disabled}
            onClick={() => ref.current?.click()}
          >
            업로드
          </Button>
        </div>
      )}
    </FormField>
  );
}

export function PhotoSelectItem({
  src,
  label,
  selected,
  onSelect,
  onRemove,
  disabled,
}: {
  src: string;
  label: string;
  selected?: boolean;
  onSelect: () => void;
  onRemove?: () => void;
  disabled?: boolean;
}) {
  return (
    <div className={styles.photoItem}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={!!selected}
        disabled={disabled}
        className={styles.photoSelect}
        onClick={onSelect}
      >
        <img src={src} alt="" />
      </button>
      {onRemove && (
        <IconButton
          icon="close"
          label={`${label} 삭제`}
          disabled={disabled}
          className={styles.photoRemove}
          onClick={onRemove}
        />
      )}
    </div>
  );
}

function FilePhoto({
  file,
  index,
  selected,
  onSelect,
  onRemove,
  disabled,
}: {
  file: File;
  index: number;
  selected: boolean;
  onSelect: () => void;
  onRemove: () => void;
  disabled?: boolean;
}) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return url ? (
    <PhotoSelectItem
      src={url}
      label={`사진 ${index + 1}${selected ? " (대표사진)" : ""}`}
      {...{ selected, onSelect, onRemove, disabled }}
    />
  ) : null;
}

export function PhotoUpload({
  label = "사진",
  value,
  onChange,
  selectedIndex,
  onSelect,
  maxFiles,
  maxBytes,
  disabled,
  hint,
}: {
  label?: string;
  value: File[];
  onChange: (files: File[]) => void;
  selectedIndex?: number;
  onSelect?: (index: number) => void;
  maxFiles: number;
  maxBytes: number;
  disabled?: boolean;
  hint?: ReactNode;
}) {
  const [error, setError] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div>
      <FormField label={label} error={error}>
        {(control) => (
          <>
            <input
              {...control}
              ref={ref}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={disabled}
              className={styles.visuallyHidden}
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                e.target.value = "";
                if (!files.length) return;
                if (files.length + value.length > maxFiles) {
                  setError(`사진은 최대 ${maxFiles}장까지 선택할 수 있어요.`);
                  return;
                }
                if (
                  files.some(
                    (file) =>
                      !["image/jpeg", "image/png", "image/webp"].includes(
                        file.type,
                      ),
                  )
                ) {
                  setError("JPG, PNG, WebP 사진을 선택해 주세요.");
                  return;
                }
                if (files.some((file) => file.size > maxBytes)) {
                  setError(
                    `사진 한 장은 ${Math.round(maxBytes / 1024 / 1024)}MB까지 선택할 수 있어요.`,
                  );
                  return;
                }
                setError("");
                onChange([...value, ...files]);
              }}
            />
            <Button
              variant="secondary"
              icon="add-image"
              disabled={disabled || value.length >= maxFiles}
              onClick={() => ref.current?.click()}
            >
              사진 업로드
            </Button>
          </>
        )}
      </FormField>
      {hint && <p className={styles.hint}>{hint}</p>}
      <div className={styles.photos}>
        {value.map((file, index) => (
          <FilePhoto
            key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
            {...{ file, index, disabled }}
            selected={selectedIndex === index}
            onSelect={() => onSelect?.(index)}
            onRemove={() => {
              onChange(value.filter((_, i) => i !== index));
              setError("");
              if (selectedIndex !== undefined && onSelect)
                onSelect(
                  index === selectedIndex
                    ? 0
                    : index < selectedIndex
                      ? selectedIndex - 1
                      : selectedIndex,
                );
            }}
          />
        ))}
      </div>
    </div>
  );
}
