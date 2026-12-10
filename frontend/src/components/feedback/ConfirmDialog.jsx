import { AlertTriangle, LogOut, Trash2 } from "lucide-react";

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  tone = "danger",
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  const Icon = tone === "neutral" ? LogOut : tone === "danger" ? Trash2 : AlertTriangle;

  return (
    <div className="confirm-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && !loading && onCancel?.()}>
      <section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-description">
        <div className={`confirm-icon confirm-icon-${tone}`}><Icon size={23} /></div>
        <h2 id="confirm-title">{title}</h2>
        <p id="confirm-description">{description}</p>
        <div className="confirm-actions">
          <button type="button" className="button button-secondary" onClick={onCancel} disabled={loading}>{cancelText}</button>
          <button type="button" className={`button ${tone === "neutral" ? "button-primary" : "button-danger"}`} onClick={onConfirm} disabled={loading}>
            {loading ? "Please wait…" : confirmText}
          </button>
        </div>
      </section>
    </div>
  );
}
