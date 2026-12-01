"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
};

export default function Modal({ open, onClose, title, children }: ModalProps) {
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
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto w-full max-w-[598px] rounded-xl bg-white p-0 backdrop:bg-black/45"
    >
      {open && (
        <div className="relative p-6 sm:p-[73px]">
          <h2
            id={titleId}
            className="font-heading mb-10 text-2xl font-semibold"
          >
            {title}
          </h2>
          {children}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="text-grey-600 hover:bg-grey-100 absolute top-6 right-6 flex h-8 w-8 items-center justify-center rounded-full transition-colors"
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
