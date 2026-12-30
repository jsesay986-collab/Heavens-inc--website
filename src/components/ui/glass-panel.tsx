import type { HTMLAttributes } from "react";

type Props = HTMLAttributes<HTMLDivElement> & {
  children: React.ReactNode;
};

export function GlassPanel({ children, className = "", ...props }: Props) {
  return (
    <div
      className={`bg-white/80 backdrop-blur-sm border border-white/50 shadow-lg ${className}`}
      style={{
        background: "rgba(255, 255, 255, 0.8)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
      }}
      {...props}
    >
      {children}
    </div>
  );
}
