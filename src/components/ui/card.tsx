import type { HTMLAttributes } from "react";

type Props = HTMLAttributes<HTMLDivElement> & {
  children: React.ReactNode;
  variant?: "default" | "bordered" | "glass";
};

export function Card({ children, variant = "default", className = "", ...props }: Props) {
  const variants = {
    default: "bg-white shadow-md",
    bordered: "bg-white border border-gray-200",
    glass: "bg-white/80 backdrop-blur-sm border border-white/50 shadow-lg",
  };

  return (
    <div className={`rounded-lg ${variants[variant]} ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`px-6 py-4 border-b border-gray-100 ${className}`} {...props}>{children}</div>;
}

export function CardBody({ children, className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`px-6 py-4 ${className}`} {...props}>{children}</div>;
}

export function CardFooter({ children, className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`px-6 py-4 border-t border-gray-100 ${className}`} {...props}>{children}</div>;
}
