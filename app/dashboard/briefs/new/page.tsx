import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import BriefWizard from "@/components/briefs/BriefWizard";

export default async function NewBriefPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return <BriefWizard userId={user.id} />;
}
