import * as React from "react";
import { cn } from "@/lib/utils";
import type { RarityBadge } from "@/types/bornrare";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-gradient-to-r from-[#8B5CF6] via-[#6366F1] to-[#3B82F6] text-white shadow-lg shadow-purple-500/20 hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0",
      secondary:
        "bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[#8B5CF6]/60 hover:-translate-y-0.5",
      outline:
        "border border-[var(--border-subtle)] bg-transparent text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] hover:border-[#22D3EE]/50",
      ghost:
        "bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]",
      danger:
        "bg-[#DC2626] text-white hover:bg-[#B91C1C]",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-9 px-3.5 text-sm rounded-xl",
      md: "h-11 px-5 text-sm font-medium rounded-xl",
      lg: "h-12 px-7 text-base font-semibold rounded-2xl",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 whitespace-nowrap leading-none transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] disabled:opacity-50 disabled:pointer-events-none",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export function GlassCard({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("glass-card p-6", className)} {...props}>
      {children}
    </div>
  );
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]",
        className
      )}
      {...props}
    />
  );
}

export function RarityBadgePill({
  badge,
  className,
}: {
  badge: RarityBadge | string | null;
  className?: string;
}) {
  if (!badge) return null;
  const styles: Record<string, string> = {
    Legendary: "bg-[#FBBF24]/15 text-[#FBBF24] border-[#FBBF24]/45",
    "Ultra Rare": "bg-[#EC4899]/15 text-[#F472B6] border-[#EC4899]/45",
    Epic: "bg-[#8B5CF6]/15 text-[#A78BFA] border-[#8B5CF6]/45",
    Rare: "bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/45",
    Uncommon: "bg-[#3B82F6]/15 text-[#60A5FA] border-[#3B82F6]/45",
    Common: "bg-slate-500/15 text-slate-300 border-slate-500/40",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold leading-none tracking-wide whitespace-nowrap",
        styles[badge] ?? styles.Common,
        className
      )}
    >
      {badge}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-[var(--border-subtle)]/50",
        className
      )}
    />
  );
}
