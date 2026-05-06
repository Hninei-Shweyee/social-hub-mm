"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function DeleteBriefButton({ briefId }: { briefId: string }) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm("Delete this brief? This cannot be undone.")) return;
    setLoading(true);
    await supabase.from("briefs").delete().eq("id", briefId);
    setLoading(false);
    router.refresh();
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="p-2 rounded-lg text-[#555] hover:text-red-400 hover:bg-red-400/10 transition-all disabled:opacity-50"
      title="Delete"
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
    </button>
  );
}
