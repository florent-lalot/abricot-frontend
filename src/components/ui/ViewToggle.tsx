import Link from "next/link";
import type { ReactNode } from "react";

export { CalendarIcon, ListIcon } from "@/components/ui/icons";

export type ViewToggleItem = {
  href: string;
  label: string;
  icon: ReactNode;
  active: boolean;
};

export default function ViewToggle({
  items,
  label,
}: {
  items: ViewToggleItem[];
  label: string;
}) {
  return (
    <nav aria-label={label}>
      <ul className="flex items-center gap-3">
        {items.map((item) => (
          <li key={item.label}>
            <Link
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`text-brand-text flex h-10 items-center gap-2 rounded-lg px-4 text-xs transition-colors ${
                item.active ? "bg-brand-light" : "hover:bg-brand-light bg-white"
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
