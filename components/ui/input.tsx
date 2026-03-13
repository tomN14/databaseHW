"use client";

import { type ComponentPropsWithoutRef, forwardRef } from "react";

const inputClasses =
  "block w-full rounded-lg border border-zinc-600 bg-zinc-800/50 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 data-[invalid]:border-red-500 data-[invalid]:ring-red-500 data-[hover]:border-zinc-500";

export const Input = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<"input">>(
  function Input({ className = "", ...props }, ref) {
    return (
      <input
        ref={ref}
        className={`${inputClasses} ${className}`}
        {...props}
      />
    );
  }
);
