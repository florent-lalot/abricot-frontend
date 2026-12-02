import Link from "next/link";

export default function NotFoundContent() {
  return (
    <div className="mx-auto flex max-w-[600px] flex-col items-center gap-4 px-6 py-24 text-center">
      <p className="font-heading text-brand-text text-6xl font-semibold">404</p>
      <h1 className="font-heading text-grey-950 text-2xl font-semibold">
        Page introuvable
      </h1>
      <p className="text-grey-600">
        La page que vous cherchez n&apos;existe pas, ou vous n&apos;y avez pas
        accès.
      </p>
      <Link
        href="/dashboard"
        className="bg-grey-800 hover:bg-grey-950 mt-4 flex h-[50px] items-center rounded-[10px] px-6 text-white transition-colors"
      >
        Retour au tableau de bord
      </Link>
    </div>
  );
}
