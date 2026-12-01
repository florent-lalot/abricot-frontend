import type { ReactNode } from "react";
import Menu from "@/components/layout/Menu";
import Footer from "@/components/layout/Footer";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Menu />
      <main className="bg-grey-50 flex-1">{children}</main>
      <Footer />
    </>
  );
}
