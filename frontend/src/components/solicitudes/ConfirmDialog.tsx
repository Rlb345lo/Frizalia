import { useEffect, useRef } from "react";
import { AlertCircle, CheckCircle2, ClipboardCheck, X } from "lucide-react";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmVariant?: "primary" | "danger" | "success" | "warning";
  loading?: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

const estilos = {
  primary: {
    icono: "bg-frizalia-soft-pink text-pink-700",
    boton: "bg-frizalia-yellow text-frizalia-text hover:brightness-95",
  },
  warning: {
    icono: "bg-amber-100 text-amber-700",
    boton: "bg-frizalia-yellow text-frizalia-text hover:brightness-95",
  },
  success: {
    icono: "bg-emerald-100 text-emerald-700",
    boton: "bg-emerald-600 text-white hover:bg-emerald-700",
  },
  danger: {
    icono: "bg-red-100 text-red-700",
    boton: "bg-red-600 text-white hover:bg-red-700",
  },
};

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  confirmVariant = "primary",
  loading = false,
  error = "",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const estilo = estilos[confirmVariant];

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const Icono =
    confirmVariant === "danger"
      ? AlertCircle
      : confirmVariant === "success"
        ? CheckCircle2
        : ClipboardCheck;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirmacion-titulo"
      aria-describedby="confirmacion-mensaje"
      onCancel={(event) => {
        event.preventDefault();

        if (!loading) onCancel();
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-frizalia-soft-pink bg-white p-0 text-frizalia-text shadow-xl backdrop:bg-black/40 backdrop:backdrop-blur-[2px]"
    >
      <div className="p-6">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${estilo.icono}`}
          >
            <Icono size={24} />
          </div>

          <div className="flex-1">
            <h2
              id="confirmacion-titulo"
              className="text-xl font-bold"
            >
              {title}
            </h2>

            <p className="mt-1 text-sm text-frizalia-muted">
              Confirmación de Frizalia
            </p>
          </div>

          <button
            type="button"
            aria-label="Cerrar confirmación"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg p-2 text-frizalia-muted transition hover:bg-frizalia-soft-pink disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 rounded-xl bg-frizalia-cream p-4">
          <p
            id="confirmacion-mensaje"
            className="text-sm leading-relaxed"
          >
            {message}
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-xl border border-frizalia-soft-pink bg-white px-4 py-2.5 text-sm font-medium transition hover:bg-frizalia-cream disabled:opacity-50"
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${estilo.boton}`}
          >
            {loading ? "Procesando..." : confirmText}
          </button>
        </div>
      </div>
    </dialog>
  );
}