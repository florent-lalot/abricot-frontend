import Image from "next/image";
import type { ReactNode } from "react";

type AuthShellProps = {
  title: string;
  image: string;
  footer: ReactNode;
  children: ReactNode;
};

export default function AuthShell({
  title,
  image,
  footer,
  children,
}: AuthShellProps) {
  return (
    <main className="flex min-h-screen">
      <div className="bg-grey-50 flex w-full flex-col justify-between px-6 py-12 lg:w-[39%] lg:px-[100px] lg:py-[88px]">
        <Image
          src="/logo.svg"
          alt="Abricot"
          width={147}
          height={19}
          priority
          className="self-center"
        />

        <div className="mx-auto w-full max-w-[282px] py-12">
          <h1 className="font-heading text-brand-dark mb-8 text-center text-4xl font-semibold">
            {title}
          </h1>
          {children}
        </div>

        <div className="text-center text-sm">{footer}</div>
      </div>

      <div className="relative hidden flex-1 lg:block">
        <Image
          src={image}
          alt=""
          fill
          sizes="61vw"
          className="object-cover"
          priority
        />
      </div>
    </main>
  );
}
