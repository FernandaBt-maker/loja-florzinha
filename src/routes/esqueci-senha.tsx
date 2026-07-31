import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const Route = createFileRoute("/esqueci-senha")({
  head: () => ({
    meta: [
      { title: "Recuperar senha — Garden House by Bellore" },
      { name: "description", content: "Recupere o acesso à sua conta Garden House." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ForgotPage,
});

function ForgotPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setSent(true);
      toast.success("E-mail de recuperação enviado!", { position: "top-center" });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Não foi possível enviar o e-mail.",
        { position: "top-center" },
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-background min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 bg-cream">
        <div className="mx-auto max-w-md px-6 py-16">
          <h1 className="font-serif text-3xl text-sage-deep tracking-wide divider-leaf text-center">
            RECUPERAR SENHA
          </h1>

          <div className="mt-10 bg-background border border-border p-8 space-y-5">
            {sent ? (
              <p className="text-sm text-sage-deep text-center">
                Enviamos um link para <strong>{email}</strong>. Verifique sua caixa de entrada e clique no link para criar uma nova senha.
              </p>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <p className="text-sm text-muted-foreground">
                  Informe o e-mail da sua conta. Enviaremos um link para você redefinir sua senha.
                </p>
                <div className="space-y-1.5">
                  <label htmlFor="email" className="text-[11px] tracking-brand text-sage-deep">E-MAIL</label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    className="w-full border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:border-sage-deep"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full bg-sage-deep text-cream px-4 py-3.5 text-[11px] tracking-brand hover:bg-sage transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  ENVIAR LINK DE RECUPERAÇÃO
                </button>
              </form>
            )}
          </div>

          <p className="text-center mt-6 text-[12px]">
            <Link to="/login" className="text-muted-foreground hover:text-sage-deep">← Voltar para entrar</Link>
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
