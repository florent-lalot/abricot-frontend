import NotFoundContent from "@/components/ui/NotFoundContent";

export const metadata = { title: "Page introuvable – Abricot" };

export default function NotFound() {
  return (
    <main className="bg-grey-50 flex flex-1 items-center justify-center">
      <NotFoundContent />
    </main>
  );
}
