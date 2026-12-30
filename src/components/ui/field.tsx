import { useId } from "react";
import { CircleAlert } from "lucide-react";
import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  required?: boolean;
};

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
  required?: boolean;
};

function FieldLabel({ label, required }: { label: string; required?: boolean }) {
  return (
    <span className="text-sm font-medium">
      {label}
      {required && <span className="ml-1 text-[#FE7F2D]" aria-hidden="true">*</span>}
      {required && <span className="sr-only"> (required)</span>}
    </span>
  );
}

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <span id={id} className="flex items-start gap-2 text-sm text-black">
      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#FE7F2D]" aria-hidden="true" />
      <span><strong>Error:</strong> {message}</span>
    </span>
  );
}

export function Field({ label, id, error, required, className = "", "aria-describedby": describedBy, ...props }: InputProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;
  return (
    <label htmlFor={fieldId} className="grid gap-2">
      <FieldLabel label={label} required={required} />
      <input
        id={fieldId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={[describedBy, error ? errorId : undefined].filter(Boolean).join(" ") || undefined}
        className={`min-h-11 rounded-lg border border-black/20 px-3 py-2 text-base focus:border-[#1EA0EB] focus:outline-none focus:ring-2 focus:ring-[#1EA0EB]/20 ${error ? "border-[#FE7F2D]" : ""} ${className}`}
        {...props}
      />
      {error && <FieldError id={errorId} message={error} />}
    </label>
  );
}

export function TextareaField({ label, id, error, required, className = "", "aria-describedby": describedBy, ...props }: TextareaProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;
  return (
    <label htmlFor={fieldId} className="grid gap-2">
      <FieldLabel label={label} required={required} />
      <textarea
        id={fieldId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={[describedBy, error ? errorId : undefined].filter(Boolean).join(" ") || undefined}
        className={`min-h-24 rounded-lg border border-black/20 px-3 py-2 text-base focus:border-[#1EA0EB] focus:outline-none focus:ring-2 focus:ring-[#1EA0EB]/20 ${error ? "border-[#FE7F2D]" : ""} ${className}`}
        {...props}
      />
      {error && <FieldError id={errorId} message={error} />}
    </label>
  );
}
