"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, Mail, ShieldCheck } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { FormField, TextInput } from "@/components/ui/FormPrimitives";
import { AlertBanner } from "@/components/ui/Feedback";

type Step = "EMAIL" | "OTP" | "RESET";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("EMAIL");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInfo(null);
    try {
      const res = await apiFetch<{ devOtp?: string } | null>(
        "/auth/forgot-password",
        {
          method: "POST",
          body: JSON.stringify({ email }),
        }
      );
      if (res.data?.devOtp) {
        setOtp(res.data.devOtp);
        setInfo(`Dev preview OTP: ${res.data.devOtp}`);
      } else {
        setInfo("A 6-digit password reset OTP has been sent to your email.");
      }
      setStep("OTP");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send reset OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ resetToken: string }>(
        "/otp/verify-reset-password",
        {
          method: "POST",
          body: JSON.stringify({ email, otp }),
        }
      );
      setResetToken(res.data.resetToken);
      setInfo("OTP verified. Set your new strong password below.");
      setStep("RESET");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await apiFetch("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
          email,
          resetToken,
          newPassword,
          confirmPassword,
        }),
      });
      router.push("/login");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Password reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Verify your identity with a Redis-backed one-time OTP."
    >
      <div className="space-y-4">
        <AlertBanner tone="error" message={error} />
        <AlertBanner tone="info" message={info} />

        {step === "EMAIL" ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <FormField label="Account email">
              <TextInput
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </FormField>
            <Button type="submit" loading={loading} className="w-full" size="lg">
              <Mail className="h-4 w-4" />
              Send Reset OTP
            </Button>
          </form>
        ) : null}

        {step === "OTP" ? (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <FormField label={`Enter OTP sent to ${email}`}>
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
              <ShieldCheck className="h-4 w-4" />
              Verify Reset Code
            </Button>
          </form>
        ) : null}

        {step === "RESET" ? (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <FormField
              label="New password"
              hint="8+ chars, upper, lower, number, symbol"
            >
              <TextInput
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="StrongPass@123"
              />
            </FormField>
            <FormField label="Confirm new password">
              <TextInput
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="StrongPass@123"
              />
            </FormField>
            <Button type="submit" loading={loading} className="w-full" size="lg">
              <KeyRound className="h-4 w-4" />
              Update Password
            </Button>
          </form>
        ) : null}

        <p className="pt-2 text-center text-xs text-slate-500">
          Remembered your password?{" "}
          <Link href="/login" className="font-bold text-brand-deep hover:underline">
            Back to Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
