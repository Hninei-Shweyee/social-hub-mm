import Link from "next/link";
import { CheckCircle2, Clock, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ConfirmationPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-md w-full text-center">
        {/* Success icon */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle2 className="h-10 w-10 text-green-600" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-3">Payment Submitted!</h1>
        <p className="text-gray-500 mb-8">
          Thank you for your payment. We&apos;ll verify your transaction and activate your plan.
        </p>

        {/* Info cards */}
        <div className="space-y-3 mb-8">
          <div className="flex items-start gap-3 bg-blue-50 rounded-xl p-4 text-left">
            <Clock className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-blue-900">Verification within 24 hours</div>
              <div className="text-xs text-blue-700 mt-0.5">
                Our team reviews payments manually. Most are approved within a few hours during business hours.
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-purple-50 rounded-xl p-4 text-left">
            <MessageCircle className="h-5 w-5 text-purple-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-purple-900">Telegram notification</div>
              <div className="text-xs text-purple-700 mt-0.5">
                You&apos;ll receive a Telegram message when your plan is activated (if Telegram is connected).
              </div>
            </div>
          </div>
        </div>

        <Link href="/dashboard/billing">
          <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white">
            Back to Dashboard
          </Button>
        </Link>

        <p className="text-xs text-gray-400 mt-4">
          Questions? Contact us at{" "}
          <a href="mailto:hi@socialhub.mm" className="text-indigo-500 hover:underline">
            hi@socialhub.mm
          </a>
        </p>
      </div>
    </div>
  );
}
