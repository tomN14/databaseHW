"use client";

import { type ButtonHTMLAttributes, forwardRef } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  plain?: boolean;
  outline?: boolean;
  color?: "zinc" | "indigo" | "emerald" | "red";
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 disabled:opacity-50";

const solidZinc =
  "bg-zinc-700 text-zinc-100 hover:bg-zinc-600 focus-visible:ring-zinc-500";
const solidIndigo =
  "bg-indigo-600 text-white hover:bg-indigo-500 focus-visible:ring-indigo-500";
const solidEmerald =
  "bg-emerald-600 text-white hover:bg-emerald-500 focus-visible:ring-emerald-500";
const solidRed =
  "bg-red-600 text-white hover:bg-red-500 focus-visible:ring-red-500";

const outlineZinc =
  "border border-zinc-600 bg-transparent text-zinc-200 hover:bg-zinc-800 focus-visible:ring-zinc-500";
const outlineIndigo =
  "border border-indigo-500/50 bg-transparent text-indigo-400 hover:bg-indigo-500/10 focus-visible:ring-indigo-500";
const outlineRed =
  "border border-red-500/50 bg-transparent text-red-400 hover:bg-red-500/10 focus-visible:ring-red-500";

const plainZinc = "text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:ring-zinc-500";

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { plain, outline, color = "zinc", className = "", children, ...props },
    ref
  ) {
    let style = solidZinc;
    if (plain) style = plainZinc;
    else if (outline) {
      if (color === "indigo") style = outlineIndigo;
      else if (color === "red") style = outlineRed;
      else style = outlineZinc;
    } else {
      if (color === "indigo") style = solidIndigo;
      else if (color === "emerald") style = solidEmerald;
      else if (color === "red") style = solidRed;
    }
    return (
      <button
        ref={ref}
        type="button"
        className={`${base} ${style} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);
