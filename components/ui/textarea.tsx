"use client";

import { type ComponentPropsWithoutRef, forwardRef } from "react";

const textareaClasses =
  "block w-full rounded-lg border border-zinc-600 bg-zinc-800/50 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 data-[invalid]:border-red-500 min-h-[80px]";

export const Textarea = forwardRef<HTMLTextAreaElement, ComponentPropsWithoutRef<"textarea">>(
  function Textarea({ className = "", ...props }, ref) {
    return (
      <textarea
        ref={ref}
        className={`${textareaClasses} ${className}`}
        {...props}
      />
    );
  }
);
