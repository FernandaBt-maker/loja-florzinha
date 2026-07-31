import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Loader2, LogOut, Package, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getMyOrders, type OrderRow } from "@/lib/orders.functions";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const Route = createFileRoute("/_authenticated/conta")({
  head: () => ({
    meta: [
      { title: "Minha conta — Garden House by Bellore" },
      { name: "description", content: "Acompanhe suas assinaturas e pedidos Garden House." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountPage,
});

const PLAN_LABEL: Record<string, string> = {
  ATELIÊ: "Ateliê",
  ESSÊNCIA: "Essência",
  JARDINAR: "Jardinar",
};

const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  PAID: { label: "Pago", cls: "text-emerald-700 bg-emerald-50 border-emerald-200" },
  PENDING: { label: "Aguardando pagamento", cls: "text-amber-700 bg-amber-50 border-amber-200" },
  FAILED: { label: "Falhou", cls: "text-red-700 bg-red-50 border-red-200" },
  CANCELLED: { label: "Cancelado", cls: "text-muted-foreground bg-muted border-border" },
};

function fmtBRL(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

function AccountPage() {
  const navigate = useNavigate();
  const [greeting, setGreeting] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const u = data.user;
      const name =
        (u?.user_metadata?.full_name as string | undefined)?.trim() ||
        (u?.user_metadata?.name as string | undefined)?.trim() ||
        u?.email ||
        null;
      const first = name?.split(" ")[0] ?? null;
      setGreeting(first);
    });
  }, []);

  const fetchOrders = useServerFn(getMyOrders);
  const { data, isLoading, error } = useQuery({
    queryKey: ["my-orders"],
    queryFn: () => fetchOrders(),
  });

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Você saiu da sua conta.", { position: "top-center" });
    navigate({ to: "/" });
  };

  const orders: OrderRow[] = data?.orders ?? [];

  return (
    <div className="bg-background min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 bg-cream">
        <div className="mx-auto max-w-4xl px-6 py-14">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <p className="text-[11px] tracking-brand text-muted-foreground">MINHA CONTA</p>
              <h1 className="font-serif text-3xl text-sage-deep mt-1">Olá{greeting ? `, ${greeting}` : ""}</h1>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 text-[11px] tracking-brand text-sage-deep hover:text-bronze border border-border px-3 py-2"
            >
              <LogOut className="h-3.5 w-3.5" /> SAIR
            </button>
          </div>

          <h2 className="font-serif text-xl text-sage-deep mt-12 mb-4">Seus pedidos</h2>

          {isLoading ? (
            <div className="flex items-center gap-2 text-muted-foreground py-12 justify-center">
              <Loader2 className="h-4 w-4 animate-spin" /> Carregando…
            </div>
          ) : error ? (
            <div className="bg-background border border-border p-8 text-center text-sm text-muted-foreground">
              Não foi possível carregar seus pedidos. Tente recarregar a página.
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-background border border-border p-10 text-center">
              <Package className="h-8 w-8 mx-auto text-sage-deep mb-3" strokeWidth={1.4} />
              <p className="text-sm text-muted-foreground mb-6">Você ainda não tem pedidos.</p>
              <Link
                to="/"
                hash="assinaturas"
                className="inline-block bg-sage-deep text-cream px-6 py-3 text-[11px] tracking-brand hover:bg-sage transition-colors"
              >
                VER PLANOS
              </Link>
            </div>
          ) : (
            <div className="bg-background border border-border divide-y divide-border">
              {orders.map((o) => {
                const status = STATUS_LABEL[o.status] ?? { label: o.status, cls: "text-muted-foreground bg-muted border-border" };
                return (
                  <div key={o.id} className="p-5 flex flex-wrap items-center gap-4 justify-between">
                    <div className="min-w-0">
                      <div className="font-serif text-lg text-sage-deep">
                        Plano {PLAN_LABEL[o.plan] ?? o.plan}
                      </div>
                      <div className="text-[12px] text-muted-foreground mt-0.5">
                        {fmtDate(o.created_at)} · #{o.external_id.slice(-8)}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`text-[10px] tracking-brand px-2 py-1 border ${status.cls}`}>
                        {status.label.toUpperCase()}
                      </span>
                      <span className="font-serif text-lg text-sage-deep">{fmtBRL(o.amount_cents)}</span>
                      {o.status === "PENDING" && o.payment_url && (
                        <a
                          href={o.payment_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-[11px] tracking-brand text-sage-deep hover:text-bronze border border-sage-deep px-3 py-2"
                        >
                          PAGAR <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
