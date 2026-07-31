import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Mail } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

type Search = { order?: string };

export const Route = createFileRoute("/sucesso")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    order: typeof s.order === "string" ? s.order : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Pagamento iniciado — Garden House by Bellore" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SuccessPage,
});

function SuccessPage() {
  const { order } = Route.useSearch();

  return (
    <div className="bg-background min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 bg-cream">
        <div className="mx-auto max-w-xl px-6 py-24 text-center">
          <CheckCircle2 className="h-16 w-16 text-sage-deep mx-auto mb-6" strokeWidth={1.2} />
          <h1 className="font-serif text-4xl text-sage-deep mb-4">Pagamento iniciado</h1>
          <p className="text-muted-foreground mb-8 leading-relaxed">
            Recebemos sua solicitação de assinatura Garden House. Você receberá um e-mail
            de confirmação assim que o pagamento no cartão for aprovado pela nossa
            processadora.
          </p>

          {order && (
            <div className="bg-background border border-border p-6 text-left mb-8">
              <p className="text-[11px] tracking-brand text-muted-foreground mb-1">
                NÚMERO DO PEDIDO
              </p>
              <p className="font-mono text-sm text-sage-deep break-all">{order}</p>
            </div>
          )}

          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground mb-10">
            <Mail className="h-4 w-4" />
            Guarde o número do pedido para qualquer atendimento.
          </div>

          <Link
            to="/"
            className="inline-block bg-sage-deep text-cream px-8 py-3.5 text-[11px] tracking-brand hover:bg-sage transition-colors"
          >
            VOLTAR PARA O INÍCIO
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
