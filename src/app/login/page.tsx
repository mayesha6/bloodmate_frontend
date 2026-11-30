"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn } from "lucide-react";
import { API_BASE_URL, apiFetch, ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { UserProfile } from "@/types";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { FormField, TextInput } from "@/components/ui/FormPrimitives";
import { AlertBanner } from "@/components/ui/Feedback";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setSessionUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(searchParams.get("error"));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await apiFetch<{
        user: UserProfile;
        accessToken: string;
      }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      setSessionUser(res.data.user, res.data.accessToken);
      router.push(
        res.data.user.role === "ADMIN" || res.data.user.role === "SUPER_ADMIN"
          ? "/admin"
          : "/"
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Sign in failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to request blood or manage your donor profile."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AlertBanner tone="error" message={error} />

        <FormField label="Email">
          <TextInput
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </FormField>

        <FormField label="Password">
          <TextInput
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </FormField>

        <div className="flex items-center justify-between text-xs">
          <Link
            href="/forgot-password"
            className="font-semibold text-brand-deep hover:underline"
          >
            Forgot password?
          </Link>
          <Link href="/verify-otp" className="text-slate-500 hover:underline">
            Verify account OTP
          </Link>
        </div>

        <Button type="submit" loading={loading} className="w-full" size="lg">
          <LogIn className="h-4 w-4" />
          Sign in
        </Button>

        <div className="relative py-2">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-slate-400">Or continue with</span>
          </div>
        </div>

        <a
          href={`${API_BASE_URL}/auth/google?redirect=/`}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Continue with Google
        </a>

        <p className="pt-2 text-center text-xs text-slate-500">
          New to BloodMate?{" "}
          <Link href="/register" className="font-bold text-brand-deep hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-slate-500">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
