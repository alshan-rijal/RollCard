type Props = {
  name: string;
  roll: string;
  blood: string;
  variant: "dark" | "yellow";
  className?: string;
};

export function IdCard({ name, roll, blood, variant, className = "" }: Props) {
  const dark = variant === "dark";
  return (
    <div className={`w-[230px] overflow-hidden rounded-2xl border border-line bg-white shadow-[0_8px_24px_rgba(17,17,17,0.08)] ${className}`}>
      <div className={`px-4 pb-5 pt-4 text-center ${dark ? "bg-ink text-white" : "bg-brand text-ink"}`}>
        <div className="text-base font-bold">{name}</div>
        <span className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${dark ? "bg-brand text-ink" : "bg-ink text-brand"}`}>
          Roll {roll}
        </span>
        <div className="text-center text-xs leading-relaxed text-muted-foreground">
          Class 5 · Section A<br />Blood group: {blood}<br />Contact: 98XXXXXXXX
        </div>
      </div>
    </div>
  );
}
