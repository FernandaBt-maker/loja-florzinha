import { createFileRoute, Link, useNavigate, redirect } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Loader2,
  ArrowLeft,
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  Pencil,
} from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

import planEssential from "@/assets/garden/plan-essential.jpg";
import planSignature from "@/assets/garden/plan-signature.jpg";
import planMaison from "@/assets/garden/plan-maison.jpg";

export type PlanKey = "ATELIÊ" | "ESSÊNCIA" | "JARDINAR";

const PLANS: Record<
  PlanKey,
  { name: string; qty: string; price: string; priceLabel: string; img: string }
> = {
  ATELIÊ: {
    name: "ATELIÊ",
    qty: "1 buquê por mês",
    price: "R$ 189,90",
    priceLabel: "R$ 189,90/mês",
    img: planEssential,
  },
  ESSÊNCIA: {
    name: "ESSÊNCIA",
    qty: "2 buquês por mês",
    price: "R$ 459,90",
    priceLabel: "R$ 459,90/mês",
    img: planSignature,
  },
  JARDINAR: {
    name: "JARDINAR",
    qty: "4 buquês por mês",
    price: "R$ 629,90",
    priceLabel: "R$ 629,90/mês",
    img: planMaison,
  },
};

type Search = { plan?: PlanKey };

export const Route = createFileRoute("/checkout")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const plan =
      typeof s.plan === "string" && s.plan in PLANS
        ? (s.plan as PlanKey)
        : undefined;
    return { plan };
  },
  beforeLoad: async ({ location }) => {
    if (typeof window === "undefined") return;
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      throw redirect({ to: "/login", search: { redirect: location.href } });
    }
  },
  head: () => ({
    meta: [
      { title: "Checkout — Garden House by Bellore" },
      {
        name: "description",
        content:
          "Finalize sua assinatura de flores Garden House com pagamento seguro no cartão de crédito em até 4x.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
});

// ---------- helpers ----------

const onlyDigits = (v: string) => v.replace(/\D/g, "");

const maskPhone = (v: string) => {
  const d = onlyDigits(v).slice(0, 11);
  if (d.length <= 10) {
    return d.replace(/(\d{2})(\d{0,4})(\d{0,4}).*/, (_, a, b, c) =>
      [a && `(${a})`, b && ` ${b}`, c && `-${c}`].filter(Boolean).join(""),
    );
  }
  return d.replace(/(\d{2})(\d{5})(\d{0,4}).*/, "($1) $2-$3");
};

const maskCpf = (v: string) =>
  onlyDigits(v)
    .slice(0, 11)
    .replace(/(\d{3})(\d{0,3})(\d{0,3})(\d{0,2}).*/, (_, a, b, c, d) =>
      [a, b && `.${b}`, c && `.${c}`, d && `-${d}`].filter(Boolean).join(""),
    );

function isValidCpf(cpf: string) {
  const d = onlyDigits(cpf);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const calc = (len: number) => {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += parseInt(d[i], 10) * (len + 1 - i);
    const r = (sum * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return calc(9) === parseInt(d[9], 10) && calc(10) === parseInt(d[10], 10);
}

const isValidEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v.trim());
const isValidPhone = (v: string) => {
  const d = onlyDigits(v);
  return d.length >= 10 && d.length <= 11;
};
const isValidName = (v: string) => v.trim().length >= 3;

type Errors = Partial<Record<"name" | "email" | "phone" | "cpf", string>>;

// ---------- component ----------

function CheckoutPage() {
  const search = Route.useSearch() as Search;
  const planKey = search.plan;
  const navigate = useNavigate();
  const plan = planKey ? PLANS[planKey] : undefined;

  const [step, setStep] = useState<1 | 2>(1);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [cpf, setCpf] = useState("");

  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const [customerId, setCustomerId] = useState<string | null>(null);

  const [savingCustomer, setSavingCustomer] = useState(false);
  const [payingCard, setPayingCard] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        const meta = data.user.user_metadata as { full_name?: string } | null;
        setEmail((cur) => cur || data.user!.email || "");
        setName((cur) => cur || meta?.full_name || "");
      }
    });
  }, []);

  const validateField = (
    field: keyof Errors,
    value: string,
  ): string | undefined => {
    switch (field) {
      case "name":
        if (!value.trim()) return "Informe seu nome completo.";
        if (!isValidName(value)) return "Nome muito curto.";
        return undefined;
      case "email":
        if (!value.trim()) return "Informe seu e-mail.";
        if (!isValidEmail(value)) return "E-mail inválido.";
        return undefined;
      case "phone":
        if (!onlyDigits(value)) return "Informe seu celular com DDD.";
        if (!isValidPhone(value))
          return "Celular inválido. Use o formato (11) 99999-9999.";
        return undefined;
      case "cpf":
        if (!onlyDigits(value)) return "Informe seu CPF.";
        if (onlyDigits(value).length !== 11) return "CPF incompleto.";
        if (!isValidCpf(value)) return "CPF inválido.";
        return undefined;
    }
  };

  const setFieldError = (field: keyof Errors, value: string) => {
    setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
  };

  const validateAll = (): boolean => {
    const next: Errors = {
      name: validateField("name", name),
      email: validateField("email", email),
      phone: validateField("phone", phone),
      cpf: validateField("cpf", cpf),
    };
    setErrors(next);
    setTouched({ name: true, email: true, phone: true, cpf: true });
    return !next.name && !next.email && !next.phone && !next.cpf;
  };

  const step1Valid = useMemo(
    () =>
      isValidName(name) &&
      isValidEmail(email) &&
      isValidPhone(phone) &&
      isValidCpf(cpf),
    [name, email, phone, cpf],
  );

  if (!plan) {
    return (
      <div className="bg-background min-h-screen flex flex-col">
        <SiteHeader />
        <main className="flex-1 mx-auto max-w-xl w-full px-6 py-24 text-center">
          <h1 className="font-serif text-3xl text-sage-deep mb-4">
            Selecione um plano
          </h1>
          <p className="text-muted-foreground mb-8">
            Volte para a página inicial e escolha sua assinatura.
          </p>
          <Link
            to="/"
            className="inline-block bg-sage-deep text-cream px-8 py-3.5 text-[11px] tracking-brand hover:bg-sage transition-colors"
          >
            VER PLANOS
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const handleContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAll()) {
      toast.error("Revise os dados em destaque.", { position: "top-center" });
      return;
    }
    setSavingCustomer(true);
    try {
      const res = await fetch("/api/customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          cellphone: onlyDigits(phone),
          taxId: onlyDigits(cpf),
        }),
      });
      const data = (await res.json()) as {
        customerId?: string;
        error?: string;
      };
      if (!res.ok || !data.customerId) {
        throw new Error(data.error || "Falha ao salvar cliente.");
      }
      setCustomerId(data.customerId);
      setStep(2);
      // Scroll suave até o passo 2 em mobile
      setTimeout(() => {
        document
          .getElementById("step-2")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 50);
    } catch (err) {
      console.error(err);
      toast.error(
        err instanceof Error
          ? err.message
          : "Não foi possível salvar seus dados.",
        { position: "top-center" },
      );
    } finally {
      setSavingCustomer(false);
    }
  };

  const handlePayCard = async () => {
    if (!customerId || !planKey) return;
    setPayingCard(true);
    try {
      const res = await fetch("/api/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: planKey,
          customerId,
          customer: {
            name: name.trim(),
            email: email.trim(),
            cellphone: onlyDigits(phone),
            taxId: onlyDigits(cpf),
          },
        }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Falha ao iniciar pagamento.");
      }
      window.location.href = data.url;
    } catch (err) {
      console.error(err);
      toast.error(
        err instanceof Error
          ? err.message
          : "Não foi possível gerar o pagamento. Tente novamente.",
        { position: "top-center" },
      );
      setPayingCard(false);
    }
  };

  const goBackToStep1 = () => {
    setStep(1);
    setCustomerId(null);
  };

  const inputClass = (hasError: boolean) =>
    `w-full border bg-background px-4 py-3 text-sm focus:outline-none transition-colors ${
      hasError
        ? "border-red-500 focus:border-red-500"
        : "border-border focus:border-sage-deep"
    }`;

  return (
    <div className="bg-background min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 bg-cream">
        <div className="mx-auto max-w-5xl px-6 py-14">
          <button
            type="button"
            onClick={() => navigate({ to: "/", hash: "assinaturas" })}
            className="inline-flex items-center gap-2 text-[11px] tracking-brand text-sage-deep hover:text-bronze mb-8"
          >
            <ArrowLeft className="h-4 w-4" /> VOLTAR AOS PLANOS
          </button>

          <h1 className="font-serif text-4xl text-sage-deep tracking-wide divider-leaf text-center">
            FINALIZAR ASSINATURA
          </h1>

          {/* STEP INDICATOR */}
          <div className="mt-10 flex items-center justify-center gap-3 text-[11px] tracking-brand">
            <span
              className={`inline-flex items-center gap-2 px-3 py-1.5 border ${
                step === 1
                  ? "border-sage-deep text-sage-deep"
                  : "border-border text-muted-foreground"
              }`}
            >
              <span
                className={`h-5 w-5 rounded-full inline-flex items-center justify-center text-[10px] ${
                  step > 1
                    ? "bg-sage-deep text-cream"
                    : step === 1
                      ? "bg-sage-deep text-cream"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {step > 1 ? <CheckCircle2 className="h-3 w-3" /> : "1"}
              </span>
              SEUS DADOS
            </span>
            <span className="h-px w-8 bg-border" />
            <span
              className={`inline-flex items-center gap-2 px-3 py-1.5 border ${
                step === 2
                  ? "border-sage-deep text-sage-deep"
                  : "border-border text-muted-foreground"
              }`}
            >
              <span
                className={`h-5 w-5 rounded-full inline-flex items-center justify-center text-[10px] ${
                  step === 2
                    ? "bg-sage-deep text-cream"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                2
              </span>
              PAGAMENTO
            </span>
          </div>

          <div className="mt-10 grid gap-10 md:grid-cols-[1fr_380px]">
            {/* ===== COLUNA ESQUERDA ===== */}
            <div className="space-y-6">
              {/* STEP 1 */}
              {step === 1 ? (
                <form
                  onSubmit={handleContinue}
                  className="bg-background border border-border p-8 md:p-10 space-y-6"
                  noValidate
                >
                  <div>
                    <p className="text-[11px] tracking-brand text-muted-foreground mb-1">
                      PASSO 1
                    </p>
                    <h2 className="font-serif text-2xl text-sage-deep">
                      Seus dados
                    </h2>
                  </div>

                  {/* NOME */}
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between">
                      <label
                        htmlFor="name"
                        className="text-[11px] tracking-brand text-sage-deep"
                      >
                        NOME COMPLETO
                      </label>
                      {touched.name && errors.name && (
                        <span className="text-[11px] text-red-600">
                          {errors.name}
                        </span>
                      )}
                    </div>
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (touched.name) setFieldError("name", e.target.value);
                      }}
                      onBlur={() => {
                        setTouched((t) => ({ ...t, name: true }));
                        setFieldError("name", name);
                      }}
                      required
                      autoComplete="name"
                      aria-invalid={!!(touched.name && errors.name)}
                      className={inputClass(!!(touched.name && errors.name))}
                    />
                  </div>

                  {/* EMAIL */}
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between">
                      <label
                        htmlFor="email"
                        className="text-[11px] tracking-brand text-sage-deep"
                      >
                        E-MAIL
                      </label>
                      {touched.email && errors.email && (
                        <span className="text-[11px] text-red-600">
                          {errors.email}
                        </span>
                      )}
                    </div>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (touched.email)
                          setFieldError("email", e.target.value);
                      }}
                      onBlur={() => {
                        setTouched((t) => ({ ...t, email: true }));
                        setFieldError("email", email);
                      }}
                      required
                      autoComplete="email"
                      aria-invalid={!!(touched.email && errors.email)}
                      className={inputClass(!!(touched.email && errors.email))}
                    />
                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    {/* CELULAR */}
                    <div className="space-y-1.5">
                      <div className="flex items-baseline justify-between">
                        <label
                          htmlFor="phone"
                          className="text-[11px] tracking-brand text-sage-deep"
                        >
                          CELULAR
                        </label>
                        {touched.phone && errors.phone && (
                          <span className="text-[11px] text-red-600">
                            {errors.phone}
                          </span>
                        )}
                      </div>
                      <input
                        id="phone"
                        type="tel"
                        inputMode="tel"
                        value={phone}
                        onChange={(e) => {
                          const masked = maskPhone(e.target.value);
                          setPhone(masked);
                          if (touched.phone) setFieldError("phone", masked);
                        }}
                        onBlur={() => {
                          setTouched((t) => ({ ...t, phone: true }));
                          setFieldError("phone", phone);
                        }}
                        placeholder="(11) 99999-9999"
                        required
                        autoComplete="tel"
                        aria-invalid={!!(touched.phone && errors.phone)}
                        className={inputClass(
                          !!(touched.phone && errors.phone),
                        )}
                      />
                    </div>
                    {/* CPF */}
                    <div className="space-y-1.5">
                      <div className="flex items-baseline justify-between">
                        <label
                          htmlFor="cpf"
                          className="text-[11px] tracking-brand text-sage-deep"
                        >
                          CPF
                        </label>
                        {touched.cpf && errors.cpf && (
                          <span className="text-[11px] text-red-600">
                            {errors.cpf}
                          </span>
                        )}
                      </div>
                      <input
                        id="cpf"
                        type="text"
                        inputMode="numeric"
                        value={cpf}
                        onChange={(e) => {
                          const masked = maskCpf(e.target.value);
                          setCpf(masked);
                          if (touched.cpf) setFieldError("cpf", masked);
                        }}
                        onBlur={() => {
                          setTouched((t) => ({ ...t, cpf: true }));
                          setFieldError("cpf", cpf);
                        }}
                        placeholder="000.000.000-00"
                        required
                        aria-invalid={!!(touched.cpf && errors.cpf)}
                        className={inputClass(!!(touched.cpf && errors.cpf))}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingCustomer || !step1Valid}
                    className="w-full bg-sage-deep text-cream py-4 text-[11px] tracking-brand hover:bg-sage transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {savingCustomer ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> SALVANDO
                        DADOS...
                      </>
                    ) : (
                      "CONTINUAR PARA PAGAMENTO"
                    )}
                  </button>
                  <p className="text-xs text-muted-foreground text-center inline-flex items-center gap-1.5 justify-center w-full">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Seus dados são processados com segurança pela AbacatePay.
                  </p>
                </form>
              ) : (
                // ===== Resumo do passo 1 (após concluído) =====
                <div className="bg-background border border-border p-6 md:p-7">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        className="h-5 w-5 text-sage-deep mt-0.5"
                        strokeWidth={1.5}
                      />
                      <div>
                        <p className="text-[11px] tracking-brand text-muted-foreground">
                          PASSO 1 — SEUS DADOS
                        </p>
                        <p className="text-sage-deep mt-1 leading-relaxed">
                          <strong>{name}</strong> · {email}
                          <br />
                          <span className="text-muted-foreground">
                            {phone} · CPF {cpf}
                          </span>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={goBackToStep1}
                      className="text-[11px] tracking-brand text-sage-deep hover:text-bronze inline-flex items-center gap-1.5 shrink-0"
                    >
                      <Pencil className="h-3.5 w-3.5" /> EDITAR
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2 — só aparece após concluir o passo 1 */}
              {step === 2 && (
                <div
                  id="step-2"
                  className="bg-background border border-border p-8 md:p-10 space-y-6"
                >
                  <div>
                    <p className="text-[11px] tracking-brand text-muted-foreground mb-1">
                      PASSO 2
                    </p>
                    <h2 className="font-serif text-2xl text-sage-deep">
                      Pagamento
                    </h2>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-3 bg-cream border border-border px-4 py-3">
                      <CreditCard
                        className="h-5 w-5 text-sage-deep"
                        strokeWidth={1.5}
                      />
                      <p className="text-sm text-sage-deep">
                        Pagamento no{" "}
                        <strong>cartão de crédito</strong> em ambiente seguro.
                      </p>
                    </div>
                    <div className="flex items-center gap-3 bg-cream border border-border px-4 py-3">
                      <CreditCard
                        className="h-5 w-5 text-sage-deep"
                        strokeWidth={1.5}
                      />
                      <p className="text-sm text-sage-deep">
                        Cobrança recorrente automática · cancele quando quiser.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handlePayCard}
                    disabled={payingCard || !customerId}
                    className="w-full bg-sage-deep text-cream py-4 text-[11px] tracking-brand hover:bg-sage transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {payingCard ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> GERANDO
                        CHECKOUT...
                      </>
                    ) : (
                      `PAGAR COM CARTÃO • ${plan.price}`
                    )}
                  </button>
                  <p className="text-xs text-muted-foreground text-center inline-flex items-center gap-1.5 justify-center w-full">
                    <ShieldCheck className="h-3.5 w-3.5" /> Pagamento processado
                    com segurança pela AbacatePay.
                  </p>
                </div>
              )}
            </div>

            {/* ===== RESUMO ===== */}
            <aside className="bg-background border border-border p-8 h-fit md:sticky md:top-24">
              <p className="text-[11px] tracking-brand text-muted-foreground">
                RESUMO DO PEDIDO
              </p>
              <h3 className="font-serif text-3xl text-sage-deep mt-1">
                {plan.name}
              </h3>
              <div className="my-3 text-bronze text-xs">✦</div>
              <img
                src={plan.img}
                alt={`Plano ${plan.name}`}
                className="w-full h-48 object-cover rounded-sm mb-5"
              />
              <p className="text-sage-deep text-base">{plan.qty}</p>
              <div className="my-6 h-px bg-border" />
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] tracking-brand text-muted-foreground">
                  TOTAL HOJE
                </span>
                <span className="font-serif text-2xl text-sage-deep">
                  {plan.price}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Pagamento à vista ou em até 4x no cartão.
              </p>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
