import Link from "next/link";
import type { ButtonHTMLAttributes } from "react";

const base =
  "inline-flex items-center justify-center rounded-lg font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

const variants = {
  primary: "bg-ink text-white px-7 py-4 text-base hover:bg-neutral-800",
  small: "bg-ink text-white px-5 py-2.5 text-[15px] hover:bg-neutral-800",
  outline: "border border-stone-300 bg-white text-ink px-7 py-3.5 text-[15px] hover:bg-subtle",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  href?: string;
};

export function Button({ variant = "primary", href, className = "", ...rest }: Props) {
  const cls = `${base} ${variants[variant]} ${className}`;
  if (href) return <Link href={href} className={cls}>{rest.children}</Link>;
  return <button className={cls} {...rest} />;
}
