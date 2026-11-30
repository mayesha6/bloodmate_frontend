import React from "react";
import { Droplet } from "lucide-react";

export function BrandLogo({ variant = "dark" }: { variant?: "dark" | "light" }) {
  const titleColor = variant === "light" ? "text-white" : "text-brand-navy";
  const subtitleColor = variant === "light" ? "text-slate-300" : "text-slate-500";

  return (
    <div className="inline-flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-red text-white shadow-sm">
        <Droplet className="h-5 w-5 fill-current" />
      </span>
      <div className="leading-tight">
        <span className={`block text-base font-extrabold tracking-tight ${titleColor}`}>
          BloodMate
        </span>
        <span className={`block text-[11px] font-medium ${subtitleColor}`}>
          Every Drop Matters
        </span>
      </div>
    </div>
  );
}
