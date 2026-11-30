"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Droplet,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
  UserCircle2,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Find Donors", show: true },
    { href: "/requests/new", label: "Emergency Request", show: true },
    { href: "/profile", label: "My Profile", show: Boolean(user) },
    { href: "/admin", label: "Admin", show: isAdmin },
  ].filter((item) => item.show);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-red text-white shadow-sm">
            <Droplet className="h-5 w-5 fill-current" />
          </span>
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-brand-navy">
              BloodMate
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Every Drop Matters
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-brand-tint text-brand-deep"
                    : "text-slate-600 hover:bg-slate-100 hover:text-brand-navy"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link href="/requests/new">
            <Button size="sm" variant="primary">
              <PlusCircle className="h-4 w-4" />
              Create Request
            </Button>
          </Link>

          {user ? (
            <div className="flex items-center gap-2 pl-1">
              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-brand-navy hover:bg-slate-50"
              >
                {isAdmin ? (
                  <ShieldCheck className="h-4 w-4 text-brand-red" />
                ) : (
                  <UserCircle2 className="h-4 w-4 text-slate-500" />
                )}
                <span>{user.name.split(" ")[0]}</span>
                {user.bloodGroup ? (
                  <span className="rounded-md bg-brand-tint px-1.5 py-0.5 text-[11px] font-bold text-brand-deep">
                    {user.bloodGroup}
                  </span>
                ) : null}
              </Link>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleLogout}
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button size="sm" variant="outline">
                  Sign in
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm" variant="secondary">
                  Join
                </Button>
              </Link>
            </div>
          )}
        </div>

        <button
          type="button"
          className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1.5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2 border-t border-slate-100 pt-2">
              {user ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  onClick={handleLogout}
                >
                  Sign out ({user.name.split(" ")[0]})
                </Button>
              ) : (
                <>
                  <Link href="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button size="sm" variant="outline" className="w-full">
                      Sign in
                    </Button>
                  </Link>
                  <Link href="/register" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button size="sm" variant="primary" className="w-full">
                      Create account
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
