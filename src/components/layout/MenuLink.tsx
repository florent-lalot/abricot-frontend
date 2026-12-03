"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

type MenuLinkProps = {
  href: string;
  label: string;
  icon: string;
};

export default function MenuLink({ href, label, icon }: MenuLinkProps) {
  const pathname = usePathname();
  const isActive = pathname.startsWith(href);

  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={`group hover:bg-grey-950 flex h-12 items-center justify-center gap-3 rounded-[10px] px-4 text-base transition-colors hover:text-white sm:h-16 sm:min-w-[140px] lg:h-[78px] lg:min-w-[248px] ${
        isActive ? "bg-grey-950 text-white" : "text-brand-text"
      }`}
    >
      <Image
        src={icon}
        alt=""
        width={24}
        height={24}
        className={`h-6 w-6 shrink-0 group-hover:brightness-0 group-hover:invert ${
          isActive ? "brightness-0 invert" : ""
        }`}
      />
      <span className="sr-only sm:not-sr-only">{label}</span>
    </Link>
  );
}
