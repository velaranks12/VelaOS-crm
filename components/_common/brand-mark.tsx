import { COMPANY_NAME } from "@/lib/seo";
import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
};

export default function BrandMark({ className }: BrandMarkProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "bg-muted h2-style text-foreground flex items-center justify-center rounded-lg shadow-[0px_4px_4px_0px_rgba(15,15,15,0.24),0px_0px_0px_1px_#232323]",
        className,
      )}
    >
      {COMPANY_NAME.slice(0, 1)}
    </span>
  );
}
