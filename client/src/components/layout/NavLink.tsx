"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Props = {
  href: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
};

export function NavLink({ href, children, className = "", onClick }: Props) {
  const pathname = usePathname();
  const active = pathname === href;

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`text-[15px] font-medium transition-colors ${
        active
          ? "text-ink underline decoration-brand decoration-2 underline-offset-8"
          : "text-muted hover:text-ink"
      } ${className}`}
    >
      {children}
    </Link>
  );
}
