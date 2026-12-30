import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

function Textarea({
  className,
  rows = 3,
  ...props
}: ComponentProps<"textarea">) {
  return (
    <textarea
      rows={rows}
      data-slot="textarea"
      className={cn(
        "border-line-strong bg-secondary text-foreground ease-power3-out placeholder:text-subtle focus-visible:border-ring flex w-full min-w-0 resize-y rounded-lg border px-3 py-2.5 text-[14px] leading-[1.5] transition-[border-color] duration-150 outline-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
