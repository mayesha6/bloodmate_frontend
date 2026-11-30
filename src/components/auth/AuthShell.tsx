import React from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

const HIGHLIGHTS = [
  "Matched by blood group and distance",
  "Nearby donors get an email right away",
  "Phone numbers stay private until a donor accepts",
];

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="flex min-h-[calc(100vh-3rem)] items-center justify-center">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm md:grid-cols-12">
        <div className="flex flex-col justify-between bg-brand-navy p-8 text-white sm:p-10 md:col-span-6">
          <div>
            <Link
              href="/"
              className="inline-block rounded-xl transition hover:opacity-90"
              title="Back to BloodMate Home"
            >
              <BrandLogo variant="light" />
            </Link>
            <h2 className="mt-6 text-2xl font-extrabold leading-snug">
              Find the right donor, nearby, when it matters.
            </h2>
            <ul className="mt-6 space-y-3 text-sm text-slate-300">
              {HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-8 text-xs text-slate-400">
            One account lets you request blood and, whenever ready, donate.
          </p>
        </div>

        <div className="p-6 sm:p-10 md:col-span-6">
          <div className="mb-6">
            <h1 className="text-xl font-extrabold text-brand-navy">{title}</h1>
            <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
