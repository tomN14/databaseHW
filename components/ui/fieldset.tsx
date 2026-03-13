"use client";

import { Field as HeadlessField } from "@headlessui/react";
import { type ComponentPropsWithoutRef, type ReactNode } from "react";

export function Field({
  className = "",
  ...props
}: ComponentPropsWithoutRef<typeof HeadlessField>) {
  return <HeadlessField className={`space-y-1 ${className}`} {...props} />;
}

export function Label({
  className = "",
  ...props
}: ComponentPropsWithoutRef<"label">) {
  return (
    <label
      className={`block text-sm font-medium text-zinc-300 ${className}`}
      {...props}
    />
  );
}

export function Description({
  className = "",
  ...props
}: { className?: string; children?: ReactNode }) {
  return <p className={`text-sm text-zinc-500 ${className}`} {...props} />;
}
