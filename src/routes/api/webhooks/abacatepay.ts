import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

// Webhook AbacatePay
// URL: https://SEU-DOMINIO/api/webhooks/abacatepay?webhookSecret=VALOR
// Validação: query ?webhookSecret= deve bater com ABACATEPAY_WEBHOOK_SECRET.
// Se a AbacatePay enviar X-Webhook-Signature (HMAC SHA-256), também é validado.

type WebhookBody = {
  event?: string;
  data?: {
    externalId?: string;
    id?: string;
    status?: string;
    payment?: { status?: string };
    metadata?: { externalId?: string };
    [key: string]: unknown;
  };
  [key: string]: unknown;
};

// Mapeia eventos e status da AbacatePay para nosso status interno
const EVENT_STATUS: Record<string, string> = {
  "checkout.completed": "PAID",
  "checkout.refunded": "REFUNDED",
  "checkout.lost": "FAILED",
  "checkout.disputed": "DISPUTED",
};

function safeEqualStr(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

export const Route = createFileRoute("/api/webhooks/abacatepay")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const secret = process.env.ABACATEPAY_WEBHOOK_SECRET;
          if (!secret) {
            console.error("ABACATEPAY_WEBHOOK_SECRET não configurada");
            return new Response("Server misconfigured", { status: 500 });
          }

          const url = new URL(request.url);
          const provided =
            url.searchParams.get("webhookSecret") ||
            url.searchParams.get("secret") ||
            request.headers.get("x-webhook-secret") ||
            "";

          if (!provided || !safeEqualStr(provided, secret)) {
            return new Response("Unauthorized", { status: 401 });
          }

          // Lê o corpo bruto para validar assinatura HMAC, se enviada
          const rawBody = await request.text();
          const signature = request.headers.get("x-webhook-signature");
          if (signature) {
            const expected = createHmac("sha256", secret)
              .update(rawBody)
              .digest("hex");
            const ok =
              signature.length === expected.length &&
              safeEqualStr(signature, expected);
            if (!ok) {
              return new Response("Invalid signature", { status: 401 });
            }
          }

          let body: WebhookBody | null = null;
          try {
            body = rawBody ? (JSON.parse(rawBody) as WebhookBody) : null;
          } catch {
            return new Response("Invalid JSON", { status: 400 });
          }
          if (!body) return Response.json({ ok: true });

          const data = body.data ?? {};
          const externalId =
            data.externalId || data.metadata?.externalId || undefined;

          const eventName = (body.event || "").toLowerCase();
          const mapped = EVENT_STATUS[eventName] || null;

          if (!externalId) {
            console.warn("Webhook AbacatePay sem externalId:", body);
            return Response.json({ ok: true });
          }

          const update: {
            raw_webhook: unknown;
            status?: string;
            abacate_checkout_id?: string;
          } = { raw_webhook: body as unknown };
          if (mapped) update.status = mapped;
          if (data.id) update.abacate_checkout_id = data.id;

          const { error } = await supabaseAdmin
            .from("orders")
            .update(update as never)
            .eq("external_id", externalId);

          if (error) {
            console.error("Falha ao atualizar pedido via webhook:", error);
            return new Response("DB error", { status: 500 });
          }

          return Response.json({ ok: true });
        } catch (e) {
          console.error("Webhook AbacatePay erro:", e);
          return new Response("Server error", { status: 500 });
        }
      },
    },
  },
});
