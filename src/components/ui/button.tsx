import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "success" | "link";
  size?: "sm" | "md" | "lg";
};

export function Button({ variant = "primary", size = "md", className = "", children, ...props }: Props) {
  const variants = {
    primary: "bg-[#FE7F2D] text-black hover:bg-[#f57220]",
    secondary: "border border-[#1EA0EB] bg-transparent text-[#1EA0EB] hover:bg-[#1EA0EB]/10",
    success: "bg-[#007E21] text-white hover:bg-[#006a1c]",
    link: "text-[#1EA0EB] hover:underline",
  };

  const sizes = {
    sm: "min-h-11 px-4 py-2 text-sm",
    md: "min-h-11 px-5 py-3 text-sm",
    lg: "min-h-14 px-6 py-4 text-base",
  };

  return (
    <button className={`inline-flex min-h-11 items-center justify-center rounded-lg font-semibold transition-colors motion-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1EA0EB] disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
}
