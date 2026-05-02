import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from "lucide-react";

export type ToastType = "success" | "error" | "info" | "warning";

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  message: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ToastContextType {
  showToast: (toast: Omit<ToastMessage, "id">) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return context;
};

/**
 * Toast Provider - Manages global toast state
 */
export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    const newToast: ToastMessage = {
      ...toast,
      id,
      duration: toast.duration ?? 3000,
    };

    setToasts((prev) => [...prev, newToast]);

    // Auto-dismiss if duration is set
    if (newToast.duration && newToast.duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, newToast.duration);
    }
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, removeToast }}>
      {children}
      <ToastStack toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
};

/**
 * Toast Stack - Renders multiple toasts
 */
interface ToastStackProps {
  toasts: ToastMessage[];
  onRemove: (id: string) => void;
}

const ToastStack: React.FC<ToastStackProps> = ({ toasts, onRemove }) => {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          onRemove={() => onRemove(toast.id)}
        />
      ))}
    </div>
  );
};

/**
 * Individual Toast Item
 */
interface ToastItemProps {
  toast: ToastMessage;
  onRemove: () => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, onRemove }) => {
  const getStyles = () => {
    switch (toast.type) {
      case "success":
        return {
          bg: "bg-green-50 border-green-200",
          icon: <CheckCircle className="w-5 h-5 text-green-600" />,
          title: "text-green-900",
          message: "text-green-700",
        };
      case "error":
        return {
          bg: "bg-red-50 border-red-200",
          icon: <AlertCircle className="w-5 h-5 text-red-600" />,
          title: "text-red-900",
          message: "text-red-700",
        };
      case "warning":
        return {
          bg: "bg-yellow-50 border-yellow-200",
          icon: <AlertTriangle className="w-5 h-5 text-yellow-600" />,
          title: "text-yellow-900",
          message: "text-yellow-700",
        };
      case "info":
      default:
        return {
          bg: "bg-blue-50 border-blue-200",
          icon: <Info className="w-5 h-5 text-blue-600" />,
          title: "text-blue-900",
          message: "text-blue-700",
        };
    }
  };

  const styles = getStyles();

  return (
    <div
      className={`
        ${styles.bg}
        border rounded-lg shadow-lg p-4 max-w-sm w-full
        pointer-events-auto animate-in fade-in slide-in-from-right-4 duration-300
      `}
    >
      <div className="flex gap-3">
        <div className="flex-shrink-0 mt-0.5">{styles.icon}</div>

        <div className="flex-1">
          <h3 className={`font-semibold text-sm ${styles.title}`}>
            {toast.title}
          </h3>
          <p className={`text-sm mt-1 ${styles.message}`}>
            {toast.message}
          </p>

          {toast.action && (
            <button
              onClick={() => {
                toast.action?.onClick();
                onRemove();
              }}
              className={`
                text-sm font-medium mt-2 underline
                ${toast.type === "success" && "text-green-600 hover:text-green-700"}
                ${toast.type === "error" && "text-red-600 hover:text-red-700"}
                ${toast.type === "warning" && "text-yellow-600 hover:text-yellow-700"}
                ${toast.type === "info" && "text-blue-600 hover:text-blue-700"}
              `}
            >
              {toast.action.label}
            </button>
          )}
        </div>

        <button
          onClick={onRemove}
          className={`
            flex-shrink-0 mt-0.5 transition-colors
            ${toast.type === "success" && "text-green-400 hover:text-green-600"}
            ${toast.type === "error" && "text-red-400 hover:text-red-600"}
            ${toast.type === "warning" && "text-yellow-400 hover:text-yellow-600"}
            ${toast.type === "info" && "text-blue-400 hover:text-blue-600"}
          `}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
