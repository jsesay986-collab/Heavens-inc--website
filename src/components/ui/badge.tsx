import type { HTMLAttributes } from "react";
import { AlertTriangle, CircleAlert } from "lucide-react";

type Props = HTMLAttributes<HTMLSpanElement> & {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "error" | "info";
};

export function Badge({ children, variant = "default", className = "", ...props }: Props) {
  const variants = {
    default: "bg-gray-100 text-gray-700",
    success: "bg-[#007E21]/10 text-[#007E21]",
    warning: "bg-[#FE7F2D]/15 text-black",
    error: "bg-[#FE7F2D]/15 text-black",
    info: "bg-[#1EA0EB]/10 text-[#1EA0EB]",
  };
  const StatusIcon = variant === "warning" ? AlertTriangle : variant === "error" ? CircleAlert : null;
  const statusLabel = variant === "warning" ? "Warning:" : variant === "error" ? "Error:" : null;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${variants[variant]} ${className}`} {...props}>
      {StatusIcon && <StatusIcon className="h-4 w-4 shrink-0" aria-hidden="true" />}
      {statusLabel && <span>{statusLabel}</span>}
      {children}
    </span>
  );
}
