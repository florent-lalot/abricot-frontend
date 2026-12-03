"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  variant?: "default" | "ai";
  children: ReactNode;
};

export default function Modal({
  open,
  onClose,
  title,
  variant = "default",
  children,
}: ModalProps) {
  const isAi = variant === "ai";
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      // Le titre n'existe que lorsque la fenêtre est ouverte : sinon la référence ARIA serait cassée.
      aria-labelledby={open ? titleId : undefined}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={`m-auto w-full rounded-xl bg-white p-0 backdrop:bg-black/45 ${
        isAi ? "max-w-[500px]" : "max-w-[598px]"
      }`}
    >
      {open && (
        <div
          className={`relative ${
            isAi
              ? "px-6 pt-14 pb-10 sm:px-[45px] sm:pt-[60px] sm:pb-[45px]"
              : "p-6 sm:p-[73px]"
          }`}
        >
          <h2
            id={titleId}
            className={`font-heading flex items-center gap-2 ${
              isAi ? "mb-8 text-xl font-medium" : "mb-10 text-2xl font-semibold"
            }`}
          >
            {title}
          </h2>
          {children}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className={`text-grey-600 hover:bg-grey-100 absolute flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
              isAi ? "top-6 right-6 sm:top-8 sm:right-8" : "top-6 right-6"
            }`}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M1 1l12 12M13 1L1 13" />
            </svg>
          </button>
        </div>
      )}
    </dialog>
  );
}
