import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
  size?: "sm" | "md" | "lg";
};

const variantClasses = {
  primary:
    "border border-emerald-400/40 bg-emerald-500 text-gray-950 hover:border-emerald-300 hover:bg-emerald-400",
  secondary:
    "border border-gray-700 bg-gray-800 text-gray-200 hover:border-gray-600 hover:bg-gray-700",
};

const sizeClasses = {
  sm: "rounded-md px-3 py-2 text-sm",
  md: "rounded-lg px-4 py-3 text-sm",
  lg: "rounded-xl px-5 py-3",
};

export const Button = ({
  children,
  className = "",
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) => (
  <button
    className={`inline-flex items-center justify-center gap-2 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900 disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    {...props}
  >
    {children}
  </button>
);
