import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Redefinir senha — Garden House by Bellore" },
      { name: "description", content: "Defina uma nova senha para sua conta Garden House." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPage,
});

function ResetPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast.error("As senhas não coincidem.", { position: "top-center" });
      return;
    }
    if (password.length < 6) {
      toast.error("A senha precisa ter pelo menos 6 caracteres.", { position: "top-center" });
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      toast.success("Senha atualizada com sucesso!", { position: "top-center" });
      navigate({ to: "/conta" });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Não foi possível atualizar a senha.",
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
            NOVA SENHA
          </h1>

          <div className="mt-10 bg-background border border-border p-8 space-y-5">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <label htmlFor="password" className="text-[11px] tracking-brand text-sage-deep">NOVA SENHA</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  className="w-full border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:border-sage-deep"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="confirm" className="text-[11px] tracking-brand text-sage-deep">CONFIRMAR SENHA</label>
                <input
                  id="confirm"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  className="w-full border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:border-sage-deep"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full bg-sage-deep text-cream px-4 py-3.5 text-[11px] tracking-brand hover:bg-sage transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                SALVAR NOVA SENHA
              </button>
            </form>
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
