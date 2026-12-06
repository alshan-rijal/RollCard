import Link from "next/link";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="border-b border-line bg-white">
      <ol className="mx-auto flex h-11 max-w-[1120px] items-center gap-2 overflow-x-auto px-4 text-sm md:px-8">
        {items.map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex shrink-0 items-center gap-2">
            {i > 0 && (
              <span aria-hidden className="text-line">
                /
              </span>
            )}
            {item.href ? (
              <Link href={item.href} className="text-muted transition-colors hover:text-ink">
                {item.label}
              </Link>
            ) : (
              <span className="text-ink">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
