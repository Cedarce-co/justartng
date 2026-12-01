import { STATUS, type SaleStatus } from "@/lib/art";

/** "On sale", "Reserved" or "Sold", with a coloured dot. */
export function StatusBadge({ status, className = "" }: { status: SaleStatus; className?: string }) {
  const meta = STATUS[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase leading-none tracking-[0.12em] backdrop-blur-md ${meta.chip} ${className}`}
    >
      <span className={`size-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

/** The collection a painting belongs to, e.g. "Hues That Heal 1.0", in the logo's colours. */
export function CollectionBadge({ name, className = "" }: { name: string; className?: string }) {
  const first = name.endsWith("1.0");
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase leading-none tracking-[0.12em] backdrop-blur-md ${
        first ? "border-[#38bdf8]/50 bg-[#04203a]/85 text-[#9bdcfb]" : "border-white/25 bg-black/60 text-white/90"
      } ${className}`}
    >
      {name}
    </span>
  );
}
