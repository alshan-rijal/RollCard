import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/ActionButton";
import { HeaderShell } from "@/components/layout/HeaderShell";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { NavLink } from "@/components/layout/NavLink";

const links = [
  { href: "/#how", label: "How it works" },
  { href: "/#faq", label: "Questions" },
];

export function SiteHeader() {
  return (
    <HeaderShell>
      <Link
        href="/"
        aria-label="RollCard home"
        className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <Logo />
      </Link>

      <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
        {links.map((l) => (
          <NavLink key={l.href} href={l.href}>
            {l.label}
          </NavLink>
        ))}
        <NavLink href="/login">Log in</NavLink>
        <Button href="/dashboard" variant="small">
          Get started
        </Button>
      </nav>

      <MobileMenu
        links={[...links, { href: "/login", label: "Log in" }]}
        footer={
          <Button href="/dashboard" variant="small" className="mt-1 w-full">
            Get started
          </Button>
        }
      />
    </HeaderShell>
  );
}
