import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import { Icon, type IconName } from "./Icon";
import styles from "./ui.module.scss";

type FieldMeta = {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  layout?: "stacked" | "inline";
  className?: string;
  id?: string;
};
type FieldControl = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  required?: boolean;
};

export function FormField({
  label,
  hint,
  error,
  required,
  layout = "stacked",
  className,
  id: suppliedId,
  children,
}: FieldMeta & { children: (props: FieldControl) => ReactNode }) {
  const generatedId = useId();
  const id = suppliedId ?? generatedId;
  const messageId = `${id}-message`;
  return (
    <div
      className={[
        styles.field,
        layout === "inline" && styles.inlineField,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <label className={styles.fieldLabel} htmlFor={id}>
        {label}
        {required && (
          <span className={styles.required}>
            {layout === "inline" ? "필수입력" : "*"}
          </span>
        )}
      </label>
      <div className={styles.fieldContent}>
        {children({
          id,
          "aria-describedby": error || hint ? messageId : undefined,
          "aria-invalid": error ? true : undefined,
          required,
        })}
        {(error || hint) && (
          <p
            id={messageId}
            className={error ? styles.error : styles.hint}
            aria-live="polite"
          >
            {error || hint}
          </p>
        )}
      </div>
    </div>
  );
}

export type TextInputProps = FieldMeta &
  Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "className"> & {
    icon?: IconName;
  };
export function TextInput({
  label,
  hint,
  error,
  layout,
  className,
  id,
  icon,
  required,
  ...props
}: TextInputProps) {
  return (
    <FormField {...{ label, hint, error, layout, className, id, required }}>
      {(control) => (
        <div
          className={styles.inputShell}
          data-invalid={!!error}
          data-disabled={!!props.disabled}
        >
          {icon && <Icon name={icon} />}
          <input {...props} {...control} className={styles.input} />
        </div>
      )}
    </FormField>
  );
}

export function TextArea({
  label,
  hint,
  error,
  layout,
  className,
  id,
  required,
  ...props
}: FieldMeta & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <FormField {...{ label, hint, error, layout, className, id, required }}>
      {(control) => (
        <textarea
          rows={4}
          {...props}
          {...control}
          className={styles.textarea}
        />
      )}
    </FormField>
  );
}

export function DateField(props: Omit<TextInputProps, "type" | "icon">) {
  return <TextInput {...props} type="date" icon="calendar" />;
}
