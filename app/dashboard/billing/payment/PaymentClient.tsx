"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Upload, ImageIcon, CheckCircle2, ChevronLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { PLAN_CONFIG, formatMMK, type PlanType, type PaymentMethod } from "@/types/database";

interface PaymentClientProps {
  plan: PlanType;
  userId: string;
  userEmail: string;
  paymentMethods: PaymentMethod[];
}

export default function PaymentClient({ plan, userId, userEmail, paymentMethods }: PaymentClientProps) {
  const router = useRouter();
  const config = PLAN_CONFIG[plan];
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/png", "image/jpeg", "image/jpg"].includes(file.type)) {
      setError("Only PNG, JPG, JPEG files are allowed.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File must be under 5MB.");
      return;
    }

    setError(null);
    setUploadPreview(URL.createObjectURL(file));
    setUploading(true);

    const supabase = createClient();
    const ext = file.name.split(".").pop();
    const path = `${userId}/${Date.now()}.${ext}`;

    const { data, error: uploadError } = await supabase.storage
      .from("payment-proofs")
      .upload(path, file, { upsert: true });

    setUploading(false);
    if (uploadError) {
      setError("Upload failed: " + uploadError.message);
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from("payment-proofs")
      .getPublicUrl(data.path);

    setUploadedUrl(publicUrl);
  }

  async function handleSubmit() {
    if (!selectedMethod || !uploadedUrl) return;
    setSubmitting(true);
    setError(null);

    const supabase = createClient();

    // Insert manual_payment record
    const { data: payment, error: paymentError } = await supabase
      .from("manual_payments")
      .insert({
        user_id: userId,
        plan,
        amount_mmk: config.mmk,
        payment_method_id: selectedMethod.id,
        screenshot_url: uploadedUrl,
        status: "pending",
      })
      .select()
      .single();

    if (paymentError || !payment) {
      setError("Failed to submit payment: " + (paymentError?.message ?? "Unknown error"));
      setSubmitting(false);
      return;
    }

    // Insert subscription record with pending status
    await supabase.from("subscriptions").insert({
      user_id: userId,
      plan,
      status: "pending",
      payment_id: payment.id,
    });

    // Notify admin
    await fetch("/api/notify-admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        paymentId: payment.id,
        plan: config.label,
        amount: config.mmk,
        paymentMethod: selectedMethod.name,
        userEmail,
      }),
    });

    router.push("/dashboard/billing/confirmation");
  }

  const isSCB = selectedMethod?.name?.toLowerCase().includes("scb") ||
    selectedMethod?.name?.toLowerCase().includes("promptpay");

  return (
    <div className="p-8 max-w-2xl mx-auto">
      {/* Header */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
        Back
      </button>

      <h1 className="text-2xl font-bold text-gray-900 mb-1">Complete Payment</h1>
      <p className="text-gray-500 text-sm mb-6">
        for{" "}
        <span className="font-semibold text-indigo-600">{config.label} Plan</span>
      </p>

      {/* Amount banner */}
      <div className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-2xl p-6 mb-8">
        <div className="text-sm opacity-80 mb-1">{config.label} Plan · Monthly</div>
        <div className="text-4xl font-bold">{formatMMK(config.mmk)}</div>
      </div>

      {/* Step 1 — Select payment method */}
      <div className="mb-8">
        <h2 className="text-base font-semibold text-gray-900 mb-4">
          <span className="text-indigo-600 mr-2">01</span>Select Payment Method
        </h2>
        <div className="flex flex-wrap gap-3">
          {paymentMethods.map((method) => (
            <button
              key={method.id}
              onClick={() => setSelectedMethod(method)}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 w-28 h-24 transition-all ${
                selectedMethod?.id === method.id
                  ? "border-indigo-600 bg-indigo-50 shadow-md"
                  : "border-gray-200 bg-white hover:border-indigo-300 hover:bg-gray-50"
              }`}
            >
              {method.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={method.logo_url} alt={method.name} className="h-8 object-contain mb-1.5" />
              ) : (
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xs font-bold mb-1.5 ${
                  method.name.toLowerCase().includes("kbz") ? "bg-blue-600 text-white" :
                  method.name.toLowerCase().includes("wave") ? "bg-orange-500 text-white" :
                  method.name.toLowerCase().includes("aya") ? "bg-red-600 text-white" :
                  "bg-purple-600 text-white"
                }`}>
                  {method.name.split(" ")[0].slice(0, 3).toUpperCase()}
                </div>
              )}
              <span className="text-xs font-medium text-gray-700 text-center leading-tight">
                {method.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Step 2 — Payment details (shown after selecting a method) */}
      {selectedMethod && (
        <div className="mb-8 animate-in fade-in slide-in-from-top-2 duration-200">
          <h2 className="text-base font-semibold text-gray-900 mb-4">
            <span className="text-indigo-600 mr-2">02</span>Payment Details
          </h2>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            {/* Account info */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <div className="text-xs text-gray-400 mb-1">Account Name</div>
                <div className="text-sm font-semibold text-gray-900">{selectedMethod.account_name}</div>
              </div>
              <div>
                <div className="text-xs text-gray-400 mb-1">Account Number</div>
                <div className="text-sm font-semibold text-gray-900 font-mono">{selectedMethod.account_number}</div>
              </div>
            </div>

            {/* QR Code section */}
            <div className="border-t border-gray-100 pt-6 text-center">
              {/* SCB-specific header */}
              {isSCB && (
                <div className="flex items-center justify-center gap-3 mb-4">
                  <div className="bg-purple-700 text-white text-xs font-bold px-2 py-1 rounded">SCB</div>
                  <div className="text-xs font-semibold text-gray-600 border border-gray-300 px-2 py-1 rounded">
                    THAI QR PAYMENT
                  </div>
                  <div className="text-xs font-semibold text-blue-600 border border-blue-200 px-2 py-1 rounded">
                    PromptPay
                  </div>
                </div>
              )}

              <p className="text-xs text-gray-400 mb-3">Scan QR Code to pay</p>

              {/* QR Code image */}
              <div className="flex justify-center mb-3">
                {selectedMethod.qr_code_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selectedMethod.qr_code_url}
                    alt="QR Code"
                    className="w-44 h-44 object-contain border border-gray-200 rounded-xl p-2"
                  />
                ) : (
                  <div className="w-44 h-44 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-300">
                    <ImageIcon className="h-10 w-10 mb-2" />
                    <span className="text-xs">QR code not set</span>
                  </div>
                )}
              </div>

              {isSCB && (
                <div className="text-xs text-gray-500 mt-1">
                  <div className="font-semibold text-gray-700">PAY TO PROMPTPAY</div>
                  <div className="font-mono text-gray-400">xxx-xxx-7903</div>
                </div>
              )}

              {selectedMethod.instructions && (
                <p className="text-xs text-gray-500 mt-3 text-left bg-gray-50 rounded-lg p-3">
                  {selectedMethod.instructions}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Step 3 — Upload proof */}
      {selectedMethod && (
        <div className="mb-8 animate-in fade-in slide-in-from-top-2 duration-200">
          <h2 className="text-base font-semibold text-gray-900 mb-4">
            <span className="text-indigo-600 mr-2">03</span>Upload Payment Proof
          </h2>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/jpg"
            onChange={handleFileChange}
            className="hidden"
          />

          {uploadPreview ? (
            <div className="relative rounded-2xl overflow-hidden border border-gray-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={uploadPreview} alt="Payment proof preview" className="w-full max-h-64 object-contain bg-gray-50" />
              {uploading && (
                <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                  <Loader2 className="h-6 w-6 text-indigo-600 animate-spin" />
                </div>
              )}
              {uploadedUrl && !uploading && (
                <div className="absolute top-3 right-3 bg-green-500 text-white rounded-full p-1">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
              )}
              <button
                onClick={() => { setUploadPreview(null); setUploadedUrl(null); }}
                className="absolute bottom-3 right-3 text-xs bg-white border border-gray-200 px-3 py-1.5 rounded-lg shadow-sm hover:bg-gray-50"
              >
                Change
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full border-2 border-dashed border-gray-300 rounded-2xl p-10 flex flex-col items-center justify-center text-gray-400 hover:border-indigo-400 hover:bg-indigo-50/30 transition-colors"
            >
              <Upload className="h-8 w-8 mb-3 text-gray-300" />
              <span className="text-sm font-medium text-gray-600">Click to upload</span>
              <span className="text-xs mt-1">PNG, JPG, JPEG (Max 5MB)</span>
            </button>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-3">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => router.back()}
          disabled={submitting}
        >
          Cancel
        </Button>
        <Button
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white"
          onClick={handleSubmit}
          disabled={!selectedMethod || !uploadedUrl || submitting || uploading}
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Submitting...
            </>
          ) : (
            "Submit Order"
          )}
        </Button>
      </div>
    </div>
  );
}
