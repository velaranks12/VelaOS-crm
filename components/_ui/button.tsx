import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-semibold leading-none outline-none select-none transition-[background-color,color,box-shadow] duration-150 ease-power3-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.35)] hover:bg-primary-hover",
        secondary:
          "bg-secondary text-secondary-foreground shadow-[inset_0px_0px_0px_1px_var(--line-strong)] hover:bg-muted",
        muted:
          "bg-muted text-foreground shadow-[inset_0px_0px_0px_1px_var(--line-strong)] hover:bg-accent",
        subtle:
          "bg-transparent text-foreground shadow-[inset_0px_0px_0px_1px_var(--line-strong)] hover:bg-muted",
        ghost: "text-subtle hover:bg-hover hover:text-foreground",
        nav: "w-full font-medium justify-start rounded-lg text-sidebar-foreground hover:text-foreground data-[active=true]:bg-sidebar-primary data-[active=true]:text-foreground ",
        item: "w-full items-start justify-start gap-3 rounded-lg text-left font-normal whitespace-normal text-foreground hover:bg-hover",
        link: "rounded-none text-foreground underline decoration-from-font underline-offset-2 hover:text-soft",
      },
      size: {
        sm: "h-8 px-3 text-[13px] leading-none",
        md: "h-10 px-4 text-[14px] leading-none",
        icon: "size-9 p-0",
        "icon-sm": "size-8 p-0",
        none: "p-0",
      },
    },
    defaultVariants: {
      variant: "secondary",
      size: "sm",
    },
  },
);

type ButtonProps = VariantProps<typeof buttonVariants> &
  ComponentProps<"button"> & {
    href?: ComponentProps<typeof Link>["href"];
  };

export default function Button({
  variant,
  size,
  className,
  href,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className);

  if (href) {
    return (
      <Link
        href={href}
        className={classes}
        {...(props as Omit<ComponentProps<typeof Link>, "href" | "className">)}
      >
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
