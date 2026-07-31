import { createFileRoute } from "@tanstack/react-router";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const API = "https://api.abacatepay.com/v2";

type PlanKey = "ATELIÊ" | "ESSÊNCIA" | "JARDINAR";

const PLANS: Record<
  PlanKey,
  { productId: string; name: string; priceCents: number }
> = {
  ATELIÊ: {
    productId: "prod_hnf6DamFnuE1kaqcRwqnMgGC",
    name: "Assinatura Ateliê",
    priceCents: 18990,
  },
  ESSÊNCIA: {
    productId: "prod_ZrBAH2hnNMCT3gbUBL2aE5Yx",
    name: "Assinatura Essência",
    priceCents: 45990,
  },
  JARDINAR: {
    productId: "prod_2TQAw2tN4RaaCs2FHQf4FAfs",
    name: "Assinatura Jardinar",
    priceCents: 62990,
  },
};

type SubscriptionBody = {
  plan?: PlanKey | string;
  customerId?: string;
  customer?: {
    name?: string;
    email?: string;
    cellphone?: string;
    taxId?: string;
  };
};

type AbacateSubscriptionResponse = {
  data?: { id?: string; url?: string };
  error?: string | null;
};

export const Route = createFileRoute("/api/subscription")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as SubscriptionBody;
          const planKey = body.plan as PlanKey | undefined;
          const plan = planKey ? PLANS[planKey] : undefined;
          if (!plan || !planKey) {
            return Response.json(
              { error: "Plano inválido" },
              { status: 400 },
            );
          }

          const customerId = body.customerId?.trim();
          if (!customerId) {
            return Response.json(
              { error: "customerId é obrigatório" },
              { status: 400 },
            );
          }

          const apiKey = process.env.ABACATEPAY_API_KEY;
          if (!apiKey) {
            console.error("ABACATEPAY_API_KEY não configurada");
            return Response.json(
              { error: "Configuração de pagamento ausente" },
              { status: 500 },
            );
          }

          const externalId = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
          const origin = new URL(request.url).origin;

          // Best-effort: salva pedido como PENDING. Se Supabase admin não estiver
          // configurado, segue o fluxo de pagamento mesmo assim.
          try {
            const c = body.customer || {};
            await supabaseAdmin.from("orders").insert({
              external_id: externalId,
              plan: planKey,
              amount_cents: plan.priceCents,
              customer_name: c.name ?? "—",
              customer_email: c.email ?? "—",
              customer_phone: c.cellphone ?? null,
              customer_tax_id: c.taxId ?? null,
              status: "PENDING",
            });
          } catch (e) {
            console.warn(
              "Não foi possível salvar o pedido no Supabase (seguindo sem persistência):",
              e,
            );
          }

          const payload = {
            items: [{ id: plan.productId, quantity: 1 }],
            customerId,
            externalId,
            methods: ["CARD"],
            returnUrl: `${origin}/checkout?plan=${encodeURIComponent(planKey)}`,
            completionUrl: `${origin}/sucesso?order=${externalId}`,
            metadata: { plan: planKey },
          };

          const res = await fetch(`${API}/subscriptions/create`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify(payload),
          });

          const raw = (await res
            .json()
            .catch(() => null)) as AbacateSubscriptionResponse | null;
          const data = raw?.data;

          if (!res.ok || !data?.url) {
            console.error(
              "AbacatePay /subscriptions/create falhou:",
              res.status,
              raw,
            );
            try {
              await supabaseAdmin
                .from("orders")
                .update({ status: "FAILED" })
                .eq("external_id", externalId);
            } catch {
              /* noop */
            }
            return Response.json(
              {
                error:
                  raw?.error ||
                  "Não conseguimos iniciar o pagamento. Tente novamente.",
              },
              { status: 502 },
            );
          }

          try {
            await supabaseAdmin
              .from("orders")
              .update({
                abacate_checkout_id: data.id ?? null,
                payment_url: data.url,
              })
              .eq("external_id", externalId);
          } catch {
            /* noop */
          }

          return Response.json({ url: data.url, externalId });
        } catch (e) {
          console.error("/api/subscription falhou:", e);
          return Response.json(
            {
              error: "Não conseguimos iniciar o pagamento. Tente novamente.",
            },
            { status: 500 },
          );
        }
      },
    },
  },
});
