"use client";

import { useState } from "react";
import { Check, Clock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import PlanConfirmModal from "@/components/billing/PlanConfirmModal";
import { PLAN_CONFIG, formatMMK, type PlanType, type Profile, type Subscription, type PaymentMethod } from "@/types/database";

interface BillingClientProps {
  profile: Profile | null;
  activeSubscription: Subscription | null;
  paymentMethods: PaymentMethod[];
}

const PLANS: PlanType[] = ["starter", "growth", "pro"];

export default function BillingClient({ profile, activeSubscription, paymentMethods }: BillingClientProps) {
  const [selectedPlan, setSelectedPlan] = useState<PlanType | null>(null);
  const currentPlan: PlanType = profile?.plan ?? "free";
  const generationsUsed = profile?.generations_used ?? 0;
  const planConfig = PLAN_CONFIG[currentPlan];
  const usagePercent = planConfig.limit === Infinity
    ? 0
    : Math.min(100, Math.round((generationsUsed / planConfig.limit) * 100));

  const expiresAt = activeSubscription?.expires_at
    ? new Date(activeSubscription.expires_at)
    : null;
  const daysLeft = expiresAt
    ? Math.ceil((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Billing &amp; Plans</h1>
        <p className="text-gray-500 mt-1">Manage your subscription and payments.</p>
      </div>

      {/* Current plan card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-lg font-semibold text-gray-900">
                {PLAN_CONFIG[currentPlan].label} Plan
              </h2>
              <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
                activeSubscription
                  ? "bg-green-100 text-green-700"
                  : currentPlan === "free"
                  ? "bg-gray-100 text-gray-600"
                  : "bg-amber-100 text-amber-700"
              }`}>
                {activeSubscription ? "Active" : currentPlan === "free" ? "Trial" : "Expired"}
              </span>
            </div>

            {/* Expiry */}
            {expiresAt && (
              <div className="flex items-center gap-1.5 text-sm text-gray-500 mb-4">
                <Clock className="h-3.5 w-3.5" />
                {daysLeft && daysLeft > 0
                  ? `Expires in ${daysLeft} day${daysLeft === 1 ? "" : "s"} (${expiresAt.toLocaleDateString("en-GB")})`
                  : "Expired"}
              </div>
            )}

            {/* Usage bar */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">AI Generations used</span>
                <span className="font-medium text-gray-900">
                  {generationsUsed} / {planConfig.limit === Infinity ? "∞" : planConfig.limit}
                </span>
              </div>
              <Progress value={usagePercent} className="h-2" />
              {usagePercent >= 90 && planConfig.limit !== Infinity && (
                <p className="text-xs text-amber-600 flex items-center gap-1 mt-1.5">
                  <AlertCircle className="h-3 w-3" />
                  You&apos;re almost at your limit. Upgrade to continue.
                </p>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 flex-shrink-0">
            {currentPlan !== "free" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedPlan(currentPlan)}
                className="text-sm"
              >
                Renew
              </Button>
            )}
            {currentPlan !== "pro" && (
              <Button
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm"
                onClick={() => {
                  const next = currentPlan === "free" ? "starter" : currentPlan === "starter" ? "growth" : "pro";
                  setSelectedPlan(next as PlanType);
                }}
              >
                Upgrade Plan
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Plan comparison */}
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-1">Available Plans</h2>
        <p className="text-sm text-gray-500">All prices in Myanmar Kyat (MMK). Pay monthly via bank transfer or mobile wallet.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PLANS.map((plan) => {
          const config = PLAN_CONFIG[plan];
          const isCurrent = plan === currentPlan;
          const isPopular = plan === "growth";

          return (
            <div
              key={plan}
              className={`relative bg-white rounded-2xl border p-6 flex flex-col transition-shadow ${
                isPopular
                  ? "border-2 border-indigo-600 shadow-lg shadow-indigo-100"
                  : "border-gray-200 shadow-sm hover:shadow-md"
              }`}
            >
              {isPopular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="bg-indigo-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="mb-4">
                <h3 className="text-lg font-bold text-gray-900 mb-1">{config.label}</h3>
                <div className="text-3xl font-bold text-gray-900">
                  {formatMMK(config.mmk)}
                </div>
                <div className="text-sm text-gray-400">per month</div>
              </div>

              <ul className="space-y-2.5 mb-6 flex-1">
                {config.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-indigo-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-600">{f}</span>
                  </li>
                ))}
              </ul>

              {isCurrent ? (
                <Button variant="outline" disabled className="w-full text-sm">
                  Current Plan
                </Button>
              ) : (
                <Button
                  className={`w-full text-sm ${
                    isPopular
                      ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                      : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                  variant={isPopular ? "default" : "outline"}
                  onClick={() => setSelectedPlan(plan)}
                >
                  {PLANS.indexOf(plan) > PLANS.indexOf(currentPlan as PlanType) ? "Upgrade" : "Subscribe"}
                </Button>
              )}
            </div>
          );
        })}
      </div>

      {/* Payment methods note */}
      {paymentMethods.length > 0 && (
        <div className="mt-8 p-4 bg-blue-50 rounded-xl border border-blue-100">
          <p className="text-sm text-blue-800 font-medium mb-1">Accepted payment methods</p>
          <p className="text-sm text-blue-700">
            {paymentMethods.map((m) => m.name).join(" · ")}
          </p>
        </div>
      )}

      {/* Confirmation modal */}
      {selectedPlan && (
        <PlanConfirmModal
          plan={selectedPlan}
          onClose={() => setSelectedPlan(null)}
        />
      )}
    </div>
  );
}
