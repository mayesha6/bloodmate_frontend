import React from "react";
import { Check, Clock, XCircle } from "lucide-react";
import { RequestStatus } from "@/types";

const STEPS: Array<{ key: RequestStatus; label: string }> = [
  { key: "OPEN", label: "Waiting for donors" },
  { key: "MATCHED", label: "A donor accepted" },
  { key: "FULFILLED", label: "Blood received" },
];

const ORDER: Record<RequestStatus, number> = {
  OPEN: 0,
  MATCHED: 1,
  FULFILLED: 2,
  CANCELLED: -1,
};

export function RequestStatusStepper({ status }: { status: RequestStatus }) {
  if (status === "CANCELLED") {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
        <XCircle className="h-4 w-4" />
        This blood request has been cancelled.
      </div>
    );
  }

  const currentIdx = ORDER[status];

  return (
    <div className="grid grid-cols-3 gap-3">
      {STEPS.map((step, idx) => {
        const done = idx <= currentIdx;
        const active = idx === currentIdx;
        return (
          <div
            key={step.key}
            className={`rounded-xl border p-3 transition ${
              active
                ? "border-brand-red bg-brand-tint"
                : done
                ? "border-emerald-200 bg-emerald-50"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                  active
                    ? "bg-brand-red text-white"
                    : done
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                {done && !active ? (
                  <Check className="h-3.5 w-3.5" />
                ) : active ? (
                  <Clock className="h-3.5 w-3.5" />
                ) : (
                  idx + 1
                )}
              </span>
              <span className="text-xs font-bold text-brand-navy">
                {step.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
