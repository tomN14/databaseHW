"use client";

import {
  Dialog as HeadlessDialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle as HeadlessDialogTitle,
  Description as HeadlessDescription,
} from "@headlessui/react";
import { type ComponentPropsWithoutRef } from "react";

const sizeClasses: Record<string, string> = {
  xs: "max-w-xs",
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  "2xl": "max-w-2xl",
  "3xl": "max-w-3xl",
  "4xl": "max-w-4xl",
  "5xl": "max-w-5xl",
};

type DialogProps = ComponentPropsWithoutRef<typeof HeadlessDialog> & {
  size?: keyof typeof sizeClasses;
};

export function Dialog({
  open,
  onClose,
  size = "lg",
  children,
  transition = true,
  ...props
}: DialogProps) {
  return (
    <HeadlessDialog
      open={open}
      onClose={() => onClose(false)}
      transition={transition}
      {...props}
    >
      <DialogBackdrop
        transition={transition}
        className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-sm data-[closed]:opacity-0 data-[enter]:ease-out data-[leave]:ease-in data-[enter]:duration-200 data-[leave]:duration-150 data-[enter]:data-[closed]:duration-100 data-[leave]:data-[closed]:duration-100"
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <DialogPanel
          transition={transition}
          className={`w-full rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-xl ${sizeClasses[size]} data-[closed]:scale-95 data-[closed]:opacity-0 data-[enter]:ease-out data-[leave]:ease-in data-[enter]:duration-200 data-[leave]:duration-150`}
        >
          {children}
        </DialogPanel>
      </div>
    </HeadlessDialog>
  );
}

export function DialogTitle({
  className = "",
  ...props
}: ComponentPropsWithoutRef<typeof HeadlessDialogTitle>) {
  return (
    <HeadlessDialogTitle
      className={`text-lg font-semibold text-zinc-50 ${className}`}
      {...props}
    />
  );
}

export function DialogDescription({
  className = "",
  ...props
}: ComponentPropsWithoutRef<typeof HeadlessDescription>) {
  return (
    <HeadlessDescription
      className={`mt-1 text-sm text-zinc-400 ${className}`}
      {...props}
    />
  );
}

export function DialogBody({
  className = "",
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return <div className={`mt-4 ${className}`} {...props} />;
}

export function DialogActions({
  className = "",
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      className={`mt-6 flex flex-wrap justify-end gap-2 ${className}`}
      {...props}
    />
  );
}
