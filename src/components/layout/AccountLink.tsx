"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type AccountLinkProps = {
  initials: string;
};

export default function AccountLink({ initials }: AccountLinkProps) {
  const pathname = usePathname();
  const isActive = pathname.startsWith("/account");

  return (
    <Link
      href="/account"
      aria-label="Mon compte"
      aria-current={isActive ? "page" : undefined}
      className={`hover:bg-brand-text focus-visible:bg-brand-text flex h-11 w-11 items-center justify-center rounded-full text-sm transition-colors hover:text-white focus-visible:text-white sm:h-[65px] sm:w-[65px] ${
        isActive ? "bg-brand-text text-white" : "bg-brand-light text-grey-950"
      }`}
    >
      {initials}
    </Link>
  );
}
