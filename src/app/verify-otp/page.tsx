"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, RefreshCw } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { FormField, TextInput } from "@/components/ui/FormPrimitives";
import { AlertBanner } from "@/components/ui/Feedback";

function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [otp, setOtp] = useState(searchParams.get("devOtp") || "");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(
    searchParams.get("devOtp")
      ? `Dev preview OTP pre-filled: ${searchParams.get("devOtp")}`
      : null
  );

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await apiFetch("/otp/verify-signup-otp", {
        method: "POST",
        body: JSON.stringify({ email, otp }),
      });
      router.push("/login");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      setError("Enter your email address first.");
      return;
    }
    setResending(true);
    setError(null);
    try {
      const res = await apiFetch<{ devOtp?: string }>("/otp/resend-otp", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setInfo(
        res.data?.devOtp
          ? `New OTP sent (dev preview: ${res.data.devOtp})`
          : "A fresh 6-digit OTP has been sent to your email."
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not resend OTP");
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthShell
      title="Verify your email"
      subtitle="Enter the 6-digit OTP stored in Redis (valid for 2 minutes)."
    >
      <form onSubmit={handleVerify} className="space-y-4">
        <AlertBanner tone="error" message={error} />
        <AlertBanner tone="info" message={info} />

        <FormField label="Email">
          <TextInput
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </FormField>

        <FormField label="6-Digit OTP">
          <TextInput
            required
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="123456"
            className="text-center text-lg font-bold tracking-[0.35em]"
          />
        </FormField>

        <Button type="submit" loading={loading} className="w-full" size="lg">
          <CheckCircle2 className="h-4 w-4" />
          Verify & Continue
        </Button>

        <div className="flex items-center justify-between pt-2 text-xs">
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="inline-flex items-center gap-1 font-semibold text-brand-deep hover:underline disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {resending ? "Sending..." : "Resend OTP"}
          </button>
          <Link href="/login" className="text-slate-500 hover:underline">
            Back to Sign in
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-slate-500">Loading...</div>}>
      <VerifyOtpForm />
    </Suspense>
  );
}
