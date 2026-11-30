"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { apiFetch, ApiError, buildFormDataWithJson } from "@/lib/api";
import { BLOOD_GROUPS, DHAKA_AREAS } from "@/lib/constants";
import { BloodGroup } from "@/types";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { FormField, SelectInput, TextInput } from "@/components/ui/FormPrimitives";
import { AlertBanner } from "@/components/ui/Feedback";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [isDonor, setIsDonor] = useState(true);
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>("O+");
  const [areaName, setAreaName] = useState(DHAKA_AREAS[0].name);
  const [avatar, setAvatar] = useState<File | null>(null);
  const [agreed, setAgreed] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      setError("Please accept the terms to continue.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const area = DHAKA_AREAS.find((a) => a.name === areaName) || DHAKA_AREAS[0];
      const payload = {
        name,
        email,
        password,
        phone: phone || undefined,
        isDonor,
        isAvailable: isDonor,
        bloodGroup: isDonor ? bloodGroup : undefined,
        areaName: area.name,
        lat: area.lat,
        lng: area.lng,
      };

      const formData = buildFormDataWithJson(payload, avatar, "picture");
      const res = await apiFetch<{ otpPreviewCode?: string }>("/user/register", {
        method: "POST",
        body: formData,
      });

      const params = new URLSearchParams({ email });
      if (res.data?.otpPreviewCode) {
        params.set("devOtp", res.data.otpPreviewCode);
      }
      router.push(`/verify-otp?${params.toString()}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Join BloodMate"
      subtitle="One account lets you request blood and, if you like, donate."
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <AlertBanner tone="error" message={error} />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField label="Full name">
            <TextInput
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tanvir Ahmed"
            />
          </FormField>
          <FormField label="Phone" hint="Private until accepted">
            <TextInput
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01711000103"
            />
          </FormField>
        </div>

        <FormField label="Email">
          <TextInput
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </FormField>

        <FormField label="Password" hint="Min 6 characters">
          <TextInput
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </FormField>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-3">
          <label className="flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={isDonor}
              onChange={(e) => setIsDonor(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-red focus:ring-brand-red"
            />
            <div>
              <span className="block text-sm font-semibold text-brand-navy">
                List me as an available donor
              </span>
              <span className="text-xs text-slate-500">
                You can turn this off any time from your profile.
              </span>
            </div>
          </label>

          {isDonor ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField label="Blood group">
                <SelectInput
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                >
                  {BLOOD_GROUPS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </SelectInput>
              </FormField>
              <FormField label="Neighborhood">
                <SelectInput
                  value={areaName}
                  onChange={(e) => setAreaName(e.target.value)}
                >
                  {DHAKA_AREAS.map((a) => (
                    <option key={a.name} value={a.name}>
                      {a.name}
                    </option>
                  ))}
                </SelectInput>
              </FormField>
            </div>
          ) : null}
        </div>

        <FormField label="Profile photo (optional)" hint="Uploaded to Cloudinary">
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => setAvatar(e.target.files?.[0] || null)}
            className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
          />
        </FormField>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-brand-red"
          />
          I agree to the terms and to be contacted about blood requests.
        </label>

        <Button type="submit" loading={loading} className="w-full" size="lg">
          <UserPlus className="h-4 w-4" />
          Create account
        </Button>

        <p className="text-center text-xs text-slate-500">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-brand-deep hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
