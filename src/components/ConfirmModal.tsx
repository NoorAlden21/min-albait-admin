import { useId } from "react";

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  pending,
  error,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  pending: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const titleId = useId();
  if (!open) return null;

  function close() {
    if (!pending) onCancel();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-text-strong/40" onClick={close} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 w-full max-w-md rounded-card border border-border bg-surface p-5 shadow-lg"
        onKeyDown={(event) => {
          if (event.key === "Escape") close();
        }}
      >
        <h2 id={titleId} className="text-lg font-bold text-text-strong">
          {title}
        </h2>
        <p className="mt-2 text-sm text-text">{message}</p>
        {error ? (
          <p role="alert" className="mt-3 text-sm whitespace-pre-line text-text-strong">
            {error}
          </p>
        ) : null}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            autoFocus
            disabled={pending}
            onClick={close}
            className="rounded-control border border-border bg-surface px-3 py-2 text-sm font-semibold text-text disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={onConfirm}
            className="rounded-control border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 disabled:opacity-60"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
