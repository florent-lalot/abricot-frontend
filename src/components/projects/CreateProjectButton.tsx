"use client";

import { useState } from "react";
import CreateProjectForm from "@/components/projects/CreateProjectForm";
import Modal from "@/components/ui/Modal";

export default function CreateProjectButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="bg-grey-800 hover:bg-grey-950 h-[50px] rounded-[10px] px-6 whitespace-nowrap text-white transition-colors"
      >
        + Créer un projet
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Créer un projet">
        <CreateProjectForm onSuccess={() => setOpen(false)} />
      </Modal>
    </>
  );
}
