import Link from "next/link";
import { forwardRef, type ButtonHTMLAttributes, type AnchorHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { Magnetic } from "@/components/animations/Magnetic";

type Variant = "primary" | "secondary" | "ghost" | "gold";
type Size = "sm" | "md" | "lg";

/* Dark-theme world: the site ground is ink, so "primary" is a bone plate
   that flips gold on hover; "secondary" is a hairline bone outline. */
const variantStyles: Record<Variant, string> = {
  primary:
    "bg-bone text-obsidian border border-bone hover:bg-gold hover:border-gold",
  secondary:
    "bg-transparent text-bone border border-bone/30 hover:border-bone hover:bg-bone hover:text-obsidian",
  ghost:
    "bg-transparent text-bone/80 border border-transparent hover:text-gold",
  gold:
    "bg-gold text-obsidian border border-gold hover:bg-gold-light hover:border-gold-light",
};

const sizeStyles: Record<Size, string> = {
  sm: "px-5 py-2.5 text-[0.6875rem]",
  md: "px-7 py-3.5 text-[0.75rem]",
  lg: "px-9 py-4 text-[0.75rem]",
};

const baseStyles =
  "btn-lux inline-flex items-center justify-center gap-2 font-body uppercase tracking-[0.16em] font-medium leading-none transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0";

type ButtonProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> & {
    type?: "button" | "submit" | "reset";
  };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = "primary", size = "md", className, children, type = "button", ...props },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

type LinkButtonProps = {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
  external?: boolean;
  /** Pointer-attracted hover — reserve for primary CTAs. */
  magnetic?: boolean;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">;

export function LinkButton({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  external = false,
  magnetic = false,
  ...props
}: LinkButtonProps) {
  const classes = cn(baseStyles, variantStyles[variant], sizeStyles[size], className);

  const anchor =
    external || href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:") ? (
      <a
        href={href}
        className={classes}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        {...props}
      >
        {children}
      </a>
    ) : (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );

  return magnetic ? <Magnetic>{anchor}</Magnetic> : anchor;
}
