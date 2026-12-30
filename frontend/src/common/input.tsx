import type { InputHTMLAttributes } from "react";

export const Input = ({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) => {
  return (
    <input
      {...props}
      className={
        className ??
        "rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white outline-none transition-colors placeholder:text-gray-500 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
      }
    />
  );
};
