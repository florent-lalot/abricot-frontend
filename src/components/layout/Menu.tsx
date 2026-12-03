import Image from "next/image";
import Link from "next/link";
import AccountLink from "@/components/layout/AccountLink";
import MenuLink from "@/components/layout/MenuLink";
import { getInitials } from "@/lib/initials";
import { getCurrentUser } from "@/lib/user";

export default async function Menu() {
  const user = await getCurrentUser();

  return (
    <header className="bg-white">
      <div className="flex h-[94px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-[100px]">
        <Link href="/dashboard">
          <Image
            src="/logo.svg"
            alt="Abricot, retour au tableau de bord"
            width={147}
            height={19}
            priority
            className="h-auto w-[96px] sm:w-[147px]"
          />
        </Link>
        <nav aria-label="Navigation principale" className="flex gap-2 sm:gap-4">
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
        <AccountLink initials={getInitials(user)} />
      </div>
    </header>
  );
}
