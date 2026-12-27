import { useCallback, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { ToastContext } from "./useToast";

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = "info", duration = 4000) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
      return id;
    },
    [removeToast]
  );

  const toast = {
    success: (msg, dur) => addToast(msg, "success", dur),
    error: (msg, dur) => addToast(msg, "error", dur),
    info: (msg, dur) => addToast(msg, "info", dur),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-24 right-5 z-[1200] flex w-full max-w-sm flex-col gap-2.5 sm:bottom-6 sm:left-6 sm:right-auto"
      >
        {toasts.map((t) => {
          const isSuccess = t.type === "success";
          const isError = t.type === "error";
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-[0_14px_34px_rgba(15,23,42,0.22)] backdrop-blur-md transition-all ${
                isSuccess
                  ? "border-emerald-200 bg-white/95 text-emerald-700 dark:border-emerald-900/60 dark:bg-[#0f172a]/95 dark:text-emerald-300"
                  : isError
                    ? "border-red-200 bg-white/95 text-red-700 dark:border-red-900/60 dark:bg-[#1e1212]/95 dark:text-red-300"
                    : "border-[var(--border)] bg-[var(--surface)]/95 text-[var(--heading)]"
              }`}
            >
              <span className="mt-0.5 shrink-0">
                {isSuccess ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                ) : isError ? (
                  <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                ) : (
                  <Info className="h-5 w-5 text-[#1d4ed8] dark:text-[#06b6d4]" />
                )}
              </span>
              <p className="m-0 flex-1 text-sm font-medium leading-5">{t.message}</p>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                className="rounded-lg p-1 opacity-60 transition hover:opacity-100"
                aria-label="Close notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
