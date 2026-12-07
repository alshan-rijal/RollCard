import Link from "next/link";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="border-b bg-background">
      <ol className="mx-auto flex h-11 w-full max-w-6xl items-center gap-2 overflow-x-auto px-4 text-sm md:px-6">
        {items.map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex shrink-0 items-center gap-2">
            {i > 0 && (
              <span aria-hidden className="text-muted-foreground/50">
                /
              </span>
            )}
            {item.href ? (
              <Link href={item.href} className="text-muted-foreground transition-colors hover:text-foreground">
                {item.label}
              </Link>
            ) : (
              <span className="text-foreground">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
