import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type OrderRow = {
  id: string;
  external_id: string;
  plan: string;
  amount_cents: number;
  status: string;
  payment_url: string | null;
  created_at: string;
};

export const getMyOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;
    const { data, error } = await supabase
      .from("orders")
      .select("id, external_id, plan, amount_cents, status, payment_url, created_at")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return { orders: (data ?? []) as OrderRow[] };
  });
