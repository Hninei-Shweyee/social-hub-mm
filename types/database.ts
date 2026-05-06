export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export type PlanType = "free" | "starter" | "growth" | "pro";
export type PaymentStatus = "pending" | "approved" | "rejected";
export type SubscriptionStatus = "active" | "expired" | "pending" | "rejected";
export type IntegrationService = "canva" | "google" | "telegram" | "facebook";

// ── Explicit row shapes ───────────────────────────────────────────────────────

interface ProfileRow {
  id: string;
  email: string | null;
  full_name: string | null;
  business_name: string | null;
  avatar_url: string | null;
  plan: PlanType;
  generations_used: number;
  generations_reset_date: string | null;
  telegram_chat_id: string | null;
  created_at: string;
}

interface PaymentMethodRow {
  id: string;
  name: string;
  account_name: string;
  account_number: string;
  qr_code_url: string | null;
  logo_url: string | null;
  instructions: string | null;
  is_active: boolean;
  sort_order: number;
}

interface ManualPaymentRow {
  id: string;
  user_id: string;
  plan: PlanType;
  amount_mmk: number;
  payment_method_id: string;
  screenshot_url: string | null;
  status: PaymentStatus;
  rejection_reason: string | null;
  approved_by: string | null;
  approved_at: string | null;
  notes: string | null;
  created_at: string;
}

interface SubscriptionRow {
  id: string;
  user_id: string;
  plan: PlanType;
  status: SubscriptionStatus;
  started_at: string | null;
  expires_at: string | null;
  payment_id: string | null;
  created_at: string;
}

interface BriefRow {
  id: string;
  user_id: string;
  business_name: string | null;
  industry: string | null;
  objective: string | null;
  product_type: string | null;
  product_features: string | null;
  product_benefits: string | null;
  why_buy: string | null;
  usp: string | null;
  competitors: string[] | null;
  customer_pain_points: string | null;
  brand_tone: string | null;
  primary_color: string | null;
  secondary_color: string | null;
  brand_story: string | null;
  buyer_persona: Json | null;
  cta: string | null;
  logo_url: string | null;
  product_photos: string[] | null;
  created_at: string;
  updated_at: string;
}

interface GeneratedContentRow {
  id: string;
  brief_id: string | null;
  user_id: string;
  content_type: string | null;
  content_data: Json | null;
  status: string;
  created_at: string;
}

interface IntegrationRow {
  id: string;
  user_id: string;
  service: IntegrationService;
  access_token: string | null;
  refresh_token: string | null;
  metadata: Json | null;
  connected_at: string;
}

// ── Database definition ───────────────────────────────────────────────────────

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: Partial<ProfileRow> & Pick<ProfileRow, "id">;
        Update: Partial<ProfileRow>;
      };
      payment_methods: {
        Row: PaymentMethodRow;
        Insert: Omit<PaymentMethodRow, "id"> & { id?: string };
        Update: Partial<PaymentMethodRow>;
      };
      manual_payments: {
        Row: ManualPaymentRow;
        Insert: Omit<ManualPaymentRow, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<ManualPaymentRow>;
      };
      subscriptions: {
        Row: SubscriptionRow;
        Insert: Omit<SubscriptionRow, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<SubscriptionRow>;
      };
      briefs: {
        Row: BriefRow;
        Insert: Omit<BriefRow, "id" | "created_at" | "updated_at"> & { id?: string };
        Update: Partial<BriefRow>;
      };
      generated_content: {
        Row: GeneratedContentRow;
        Insert: Omit<GeneratedContentRow, "id" | "created_at"> & { id?: string };
        Update: Partial<GeneratedContentRow>;
      };
      integrations: {
        Row: IntegrationRow;
        Insert: Omit<IntegrationRow, "id" | "connected_at"> & { id?: string };
        Update: Partial<IntegrationRow>;
      };
    };
  };
}

// ── Convenience types ─────────────────────────────────────────────────────────

export type Profile = ProfileRow;
export type PaymentMethod = PaymentMethodRow;
export type ManualPayment = ManualPaymentRow;
export type Subscription = SubscriptionRow;
export type Brief = BriefRow;
export type GeneratedContent = GeneratedContentRow;
export type Integration = IntegrationRow;

// ── Plan configuration ────────────────────────────────────────────────────────

export const PLAN_CONFIG: Record<PlanType, { label: string; mmk: number; limit: number; features: string[] }> = {
  free: {
    label: "Free",
    mmk: 0,
    limit: 3,
    features: ["3 trial generations", "Basic content types"],
  },
  starter: {
    label: "Starter",
    mmk: 20000,
    limit: 20,
    features: [
      "20 AI generations per month",
      "All 7 content types",
      "Canva & Telegram integration",
      "Email support",
    ],
  },
  growth: {
    label: "Growth",
    mmk: 55000,
    limit: 100,
    features: [
      "100 AI generations per month",
      "Everything in Starter",
      "Google Sheets integration",
      "Facebook Analytics",
      "Priority support",
    ],
  },
  pro: {
    label: "Pro",
    mmk: 99000,
    limit: Infinity,
    features: [
      "Unlimited generations",
      "Everything in Growth",
      "Facebook Inbox + AI replies",
      "Admin priority support",
      "Early access to new features",
    ],
  },
};

export function formatMMK(amount: number): string {
  return amount.toLocaleString("en-US") + " MMK";
}
