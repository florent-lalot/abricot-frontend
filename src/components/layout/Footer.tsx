import Image from "next/image";

export default function Footer() {
  return (
    <footer className="bg-white">
      <div className="flex h-[68px] items-center justify-between px-[30px]">
        <Image
          src="/logo.svg"
          alt="Abricot"
          width={101}
          height={13}
          className="brightness-0"
        />
        <p className="text-grey-950 text-sm">
          Abricot {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
}
