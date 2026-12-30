import type { HTMLAttributes, ReactNode } from "react";
import { AlertCircle, AlertTriangle, CheckCircle, Info, X } from "lucide-react";

type Props = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  variant?: "success" | "error" | "warning" | "info";
  dismissible?: boolean;
  onDismiss?: () => void;
};

export function Alert({ children, variant = "info", dismissible = false, onDismiss, className = "", ...props }: Props) {
  const variants = {
    success: {
      bg: "bg-[#007E21]/10",
      border: "border-[#007E21]/30",
      text: "text-[#007E21]",
      icon: CheckCircle,
    },
    error: {
      bg: "bg-[#FE7F2D]/10",
      border: "border-[#FE7F2D]/40",
      text: "text-black",
      icon: AlertCircle,
    },
    warning: {
      bg: "bg-[#FE7F2D]/10",
      border: "border-[#FE7F2D]/40",
      text: "text-black",
      icon: AlertTriangle,
    },
    info: {
      bg: "bg-[#1EA0EB]/10",
      border: "border-[#1EA0EB]/30",
      text: "text-[#1EA0EB]",
      icon: Info,
    },
  };

  const { bg, border, text, icon: Icon } = variants[variant];

  return (
    <div role={variant === "error" || variant === "warning" ? "alert" : "status"} className={`flex items-start gap-3 rounded-lg border p-4 ${bg} ${border} ${text} ${className}`} {...props}>
      <Icon className="h-5 w-5 flex-shrink-0 mt-0.5" />
      <div className="flex-1">
        {(variant === "error" || variant === "warning") && (
          <strong className="mr-1">{variant === "error" ? "Error:" : "Warning:"}</strong>
        )}
        {children}
      </div>
      {dismissible && (
        <button
          type="button"
          onClick={onDismiss}
          className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1EA0EB] opacity-60 hover:opacity-100 transition-opacity"
          aria-label="Dismiss message"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
