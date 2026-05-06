"use client";

import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PLAN_CONFIG, type PlanType, formatMMK } from "@/types/database";

interface PlanConfirmModalProps {
  plan: PlanType | null;
  onClose: () => void;
}

export default function PlanConfirmModal({ plan, onClose }: PlanConfirmModalProps) {
  const router = useRouter();
  if (!plan || plan === "free") return null;

  const config = PLAN_CONFIG[plan];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Plan badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-sm font-medium mb-5">
          {config.label} Plan
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-1">Confirm your plan</h2>
        <p className="text-gray-500 text-sm mb-6">
          Review what&apos;s included before proceeding to payment.
        </p>

        {/* Price */}
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-5 mb-6">
          <div className="text-3xl font-bold text-gray-900">
            {formatMMK(config.mmk)}
          </div>
          <div className="text-sm text-gray-500 mt-0.5">per month · manual payment</div>
        </div>

        {/* Features */}
        <ul className="space-y-2.5 mb-8">
          {config.features.map((f) => (
            <li key={f} className="flex items-start gap-3">
              <div className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
                <Check className="h-3 w-3 text-green-600" />
              </div>
              <span className="text-sm text-gray-700">{f}</span>
            </li>
          ))}
        </ul>

        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white"
            onClick={() => {
              onClose();
              router.push(`/dashboard/billing/payment?plan=${plan}`);
            }}
          >
            Proceed to Payment
          </Button>
        </div>
      </div>
    </div>
  );
}
