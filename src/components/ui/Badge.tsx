import React from "react";

interface BadgeProps {
  children: React.ReactNode;
  className?: string;
}

export function Badge({ children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${className}`}
    >
      {children}
    </span>
  );
}

export function BloodGroupBadge({
  group,
  size = "md",
}: {
  group?: string;
  size?: "sm" | "md";
}) {
  const sizeClass =
    size === "sm" ? "h-7 min-w-[2.1rem] px-2 text-xs" : "h-9 min-w-[2.6rem] px-2.5 text-sm";

  return (
    <span
      className={`inline-flex items-center justify-center rounded-xl border border-red-200 bg-brand-tint font-bold text-brand-deep ${sizeClass}`}
    >
      {group || "—"}
    </span>
  );
}
