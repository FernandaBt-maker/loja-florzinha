import { createFileRoute, Link, useNavigate, redirect } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

type Search = { redirect?: string };

export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    redirect: typeof s.redirect === "string" ? s.redirect : undefined,
  }),
  beforeLoad: async ({ search }) => {
    if (typeof window === "undefined") return;
    const { data } = await supabase.auth.getSession();
    if (data.session) {
      throw redirect({ to: search.redirect ?? "/conta" });
    }
  },
  head: () => ({
    meta: [
      { title: "Entrar — Garden House by Bellore" },
      { name: "description", content: "Acesse sua conta Garden House para acompanhar seus pedidos e assinaturas." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const search = Route.useSearch() as Search;
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const goAfterAuth = () => navigate({ to: search.redirect ?? "/conta" });

  const getErrorMessage = (err: unknown, isSignup: boolean): string => {
    if (!(err instanceof Error)) return "Não foi possível autenticar.";
    const msg = err.message.toLowerCase();
    if (isSignup) {
      if (msg.includes("user already registered") || msg.includes("already registered")) {
        return "Este e-mail já está cadastrado. Tente entrar na sua conta.";
      }
      if (msg.includes("weak")) {
        return "Senha fraca. Use letras maiúsculas, minúsculas, números e símbolos.";
      }
      if (msg.includes("pwned") || msg.includes("hibp")) {
        return "Senha muito comum ou vazada. Escolha uma senha diferente.";
      }
    }
    if (msg.includes("invalid login")) return "E-mail ou senha incorretos.";
    return err.message;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/conta`,
            data: { full_name: name.trim() },
          },
        });
        if (error) throw error;
        toast.success("Conta criada! Verifique seu e-mail para confirmar.", { position: "top-center" });
        const { data } = await supabase.auth.getSession();
        if (data.session) goAfterAuth();
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        goAfterAuth();
      }
    } catch (err) {
      toast.error(getErrorMessage(err, mode === "signup"), { position: "top-center" });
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
            {mode === "login" ? "ENTRAR" : "CRIAR CONTA"}
          </h1>

          <div className="mt-10 bg-background border border-border p-8 space-y-5">


            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {mode === "signup" && (
                <div className="space-y-1.5">
                  <label htmlFor="name" className="text-[11px] tracking-brand text-sage-deep">NOME COMPLETO</label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoComplete="name"
                    className="w-full border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:border-sage-deep"
                  />
                </div>
              )}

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

              <div className="space-y-1.5">
                <label htmlFor="password" className="text-[11px] tracking-brand text-sage-deep">SENHA</label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    className="w-full border border-border bg-background px-4 py-3 pr-12 text-sm focus:outline-none focus:border-sage-deep"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-sage-deep hover:text-bronze"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full bg-sage-deep text-cream px-4 py-3.5 text-[11px] tracking-brand hover:bg-sage transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === "login" ? "ENTRAR" : "CRIAR CONTA"}
              </button>
            </form>

            {mode === "login" && (
              <p className="text-center text-[12px]">
                <Link to="/esqueci-senha" className="text-sage-deep hover:text-bronze underline underline-offset-2">
                  Esqueci minha senha
                </Link>
              </p>
            )}


            <p className="text-center text-[12px] text-muted-foreground">
              {mode === "login" ? (
                <>
                  Ainda não tem conta?{" "}
                  <button type="button" onClick={() => setMode("signup")} className="text-sage-deep hover:text-bronze underline underline-offset-2">
                    Criar conta
                  </button>
                </>
              ) : (
                <>
                  Já tem conta?{" "}
                  <button type="button" onClick={() => setMode("login")} className="text-sage-deep hover:text-bronze underline underline-offset-2">
                    Entrar
                  </button>
                </>
              )}
            </p>
          </div>

          <p className="text-center mt-6 text-[12px]">
            <Link to="/" className="text-muted-foreground hover:text-sage-deep">← Voltar para o site</Link>
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
