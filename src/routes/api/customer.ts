import { createFileRoute } from "@tanstack/react-router";

const API = "https://api.abacatepay.com/v2";

type CreateCustomerBody = {
  name?: string;
  email?: string;
  cellphone?: string;
  taxId?: string;
  zipCode?: string;
};

type AbacateCustomerResponse = {
  data?: {
    id?: string;
    email?: string;
    name?: string;
    cellphone?: string;
    taxId?: string;
  };
  error?: string | null;
};

export const Route = createFileRoute("/api/customer")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as CreateCustomerBody;

          const email = body.email?.trim();
          const name = body.name?.trim();
          const cellphone = body.cellphone?.trim();
          const taxId = body.taxId?.trim();

          if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
            return Response.json(
              { error: "E-mail inválido" },
              { status: 400 },
            );
          }
          if (!name || name.length < 3) {
            return Response.json(
              { error: "Nome inválido" },
              { status: 400 },
            );
          }
          if (!cellphone || cellphone.replace(/\D/g, "").length < 10) {
            return Response.json(
              { error: "Celular inválido" },
              { status: 400 },
            );
          }
          if (!taxId || taxId.replace(/\D/g, "").length !== 11) {
            return Response.json(
              { error: "CPF inválido" },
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

          const res = await fetch(`${API}/customers/create`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              email,
              name,
              cellphone,
              taxId,
              ...(body.zipCode ? { zipCode: body.zipCode } : {}),
            }),
          });

          const raw = (await res
            .json()
            .catch(() => null)) as AbacateCustomerResponse | null;

          if (!res.ok || !raw?.data?.id) {
            console.error(
              "AbacatePay /customers/create falhou:",
              res.status,
              raw,
            );
            return Response.json(
              {
                error:
                  raw?.error ||
                  "Não foi possível cadastrar o cliente. Verifique os dados.",
              },
              { status: 502 },
            );
          }

          return Response.json({
            customerId: raw.data.id,
            customer: raw.data,
          });
        } catch (e) {
          console.error("/api/customer falhou:", e);
          return Response.json(
            { error: "Erro inesperado. Tente novamente." },
            { status: 500 },
          );
        }
      },
    },
  },
});
