import Image from "next/image";
import Link from "next/link";
import MenuLink from "@/components/layout/MenuLink";
import { getCurrentUser, getInitials } from "@/lib/user";

export default async function Menu() {
  const user = await getCurrentUser();

  return (
    <header className="bg-white">
      <div className="flex h-[94px] items-center justify-between px-6 lg:px-[100px]">
        <Link href="/dashboard">
          <Image
            src="/logo.svg"
            alt="Abricot, retour au tableau de bord"
            width={147}
            height={19}
            priority
          />
        </Link>
        <nav aria-label="Navigation principale" className="flex gap-4">
          <MenuLink
            href="/dashboard"
            label="Tableau de bord"
            icon="/icon-dashboard.svg"
          />
          <MenuLink
            href="/projects"
            label="Projets"
            icon="/icon-projects.svg"
          />
        </nav>
        <Link
          href="/account"
          aria-label="Mon compte"
          className="bg-brand-light text-grey-950 hover:bg-brand-text focus-visible:bg-brand-text flex h-[65px] w-[65px] items-center justify-center rounded-full text-sm transition-colors hover:text-white focus-visible:text-white"
        >
          {getInitials(user)}
        </Link>
      </div>
    </header>
  );
}
