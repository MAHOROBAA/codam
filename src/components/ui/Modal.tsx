import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button, IconButton } from "./Button";
import styles from "./ui.module.scss";

let locks = 0;
let originalOverflow = "";
export type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "small" | "large";
  role?: "dialog" | "alertdialog";
  descriptionId?: string;
  closeOnBackdrop?: boolean;
  showCloseButton?: boolean;
};
export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = "small",
  role = "dialog",
  descriptionId,
  closeOnBackdrop = false,
  showCloseButton = true,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    const previous =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    dialog.showModal();
    if (locks++ === 0) {
      originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    return () => {
      dialog.close();
      if (--locks === 0) document.body.style.overflow = originalOverflow;
      if (previous?.isConnected) previous.focus();
    };
  }, [open]);
  return createPortal(
    <dialog
      ref={ref}
      role={role}
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className={styles.modal}
      data-size={size}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        if (e.key !== "Tab" || e.defaultPrevented) return;
        const controls = Array.from(
          e.currentTarget.querySelectorAll<HTMLElement>(
            "button, a[href], input, select, textarea, [tabindex]",
          ),
        ).filter(
          (node) =>
            node.tabIndex >= 0 &&
            !node.matches(":disabled") &&
            node.getClientRects().length > 0,
        );
        const first = controls[0];
        const last = controls.at(-1);
        if (!first) {
          e.preventDefault();
          e.currentTarget.focus();
          return;
        }
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === e.currentTarget)
        ) {
          e.preventDefault();
          last?.focus();
        }
        if (
          !e.shiftKey &&
          (document.activeElement === last ||
            document.activeElement === e.currentTarget)
        ) {
          e.preventDefault();
          first.focus();
        }
      }}
      onClick={(e) => {
        if (closeOnBackdrop && e.target === e.currentTarget) {
          const rect = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
          )
            onClose();
        }
      }}
    >
      {open && (
        <>
          <header className={styles.modalHeader}>
            <h2 id={titleId}>{title}</h2>
            {showCloseButton && (
              <IconButton icon="close" label="닫기" onClick={onClose} />
            )}
          </header>
          <div className={styles.modalBody}>{children}</div>
          {footer && <footer className={styles.modalFooter}>{footer}</footer>}
        </>
      )}
    </dialog>,
    document.body,
  );
}

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  heading?: string;
  children: ReactNode;
  confirmLabel?: string;
  onConfirm?: () => void;
  busy?: boolean;
};
export function ConfirmDialog({
  open,
  onClose,
  title,
  heading,
  children,
  confirmLabel = "확인",
  onConfirm,
  busy,
  danger = false,
  cancelLabel = "취소",
}: DialogProps & { danger?: boolean; cancelLabel?: string }) {
  const descriptionId = useId();
  return (
    <Modal
      {...{ open, title }}
      onClose={() => {
        if (!busy) onClose();
      }}
      role="alertdialog"
      descriptionId={descriptionId}
      showCloseButton={false}
      footer={
        <>
          <Button variant="secondary" disabled={busy} onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button
            variant={danger ? "danger" : "primary"}
            disabled={busy}
            onClick={onConfirm ?? onClose}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className={styles.dialogMessage}>
        {heading && <h3>{heading}</h3>}
        <div id={descriptionId}>{children}</div>
      </div>
    </Modal>
  );
}

export function AlertDialog({
  open,
  onClose,
  title,
  heading,
  children,
  confirmLabel = "확인",
}: DialogProps) {
  const descriptionId = useId();
  return (
    <Modal
      {...{ open, onClose, title }}
      role="alertdialog"
      descriptionId={descriptionId}
      showCloseButton={false}
      footer={<Button onClick={onClose}>{confirmLabel}</Button>}
    >
      <div className={styles.dialogMessage}>
        {heading && <h3>{heading}</h3>}
        <div id={descriptionId}>{children}</div>
      </div>
    </Modal>
  );
}
