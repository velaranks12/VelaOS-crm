import { useVela } from "@/stores/vela-store";
import { initials } from "@/lib/vela/format";
import { cn } from "@/lib/utils";

export function Initials({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "border-line-strong bg-muted text-soft inline-flex size-7 shrink-0 items-center justify-center rounded-full border text-[11px] leading-none font-semibold",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

export default function PersonChip({
  id,
  className,
}: {
  id: string;
  className?: string;
}) {
  const person = useVela((state) =>
    state.data.people.find((item) => item.id === id),
  );
  if (!person) return <span className="text-subtle">No one yet</span>;
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-2", className)}>
      <Initials name={person.name} />
      <span className="truncate">{person.name}</span>
    </span>
  );
}
