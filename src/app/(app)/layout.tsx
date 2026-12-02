import type { ReactNode } from "react";
import Menu from "@/components/layout/Menu";
import Footer from "@/components/layout/Footer";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#contenu"
        className="focus:bg-grey-950 sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:px-4 focus:py-2 focus:text-white"
      >
        Aller au contenu principal
      </a>
      <Menu />
      <main id="contenu" className="bg-grey-50 flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
