import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { CalendarHeart, Heart, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { WhatsAppFab } from "@/components/WhatsAppFab";

import hero from "@/assets/garden/hero.jpg";
import manifesto from "@/assets/garden/manifesto.jpg";
import gallery1 from "@/assets/garden/g1.jpg";
import gallery2 from "@/assets/garden/g2.jpg";
import gallery3 from "@/assets/garden/g3.jpg";
import gallery4 from "@/assets/garden/g4.jpg";
import iconBouquet from "@/assets/garden/icon-bouquet.png";
import iconPaper from "@/assets/garden/icon-paper.png";
import iconCard from "@/assets/garden/icon-card.png";
import iconCare from "@/assets/garden/icon-care.png";
import iconBox from "@/assets/garden/icon-box.png";
import planEssential from "@/assets/garden/plan-essential.jpg";
import planSignature from "@/assets/garden/plan-signature.jpg";
import planMaison from "@/assets/garden/plan-maison.jpg";
import type { PlanKey } from "./checkout";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Garden House by Bellore — Assinatura de flores frescas" },
      { name: "description", content: "Assinaturas florais autorais entregues na sua casa todos os meses. Buquês frescos, sazonais e exclusivos da Garden House by Bellore." },
      { property: "og:title", content: "Garden House by Bellore — Assinatura de flores" },
      { property: "og:description", content: "Flores frescas na sua casa, todos os meses." },
    ],
  }),
  component: Home,
});

const plans: {
  name: PlanKey;
  qty: string;
  desc: string;
  price: string;
  img: string;
  highlight?: boolean;
}[] = [
  {
    name: "ATELIÊ",
    qty: "1 buquê por mês",
    desc: "Perfeito para quem quer manter a casa florida.",
    price: "R$ 189,90/mês",
    img: planEssential,
  },
  {
    name: "ESSÊNCIA",
    qty: "2 buquês por mês",
    desc: "Mais frequência, mais sensação de renovação.",
    price: "R$ 459,90/mês",
    img: planSignature,
    highlight: true,
  },
  {
    name: "JARDINAR",
    qty: "4 buquês por mês",
    desc: "Uma experiência floral completa para quem vive a beleza diariamente.",
    price: "R$ 629,90/mês",
    img: planMaison,
  },
];

function Home() {
  const navigate = useNavigate();

  const handleSubscribe = (planName: PlanKey) => {
    navigate({ to: "/checkout", search: { plan: planName } });
  };

  return (
    <div id="top" className="bg-background min-h-screen">
      <SiteHeader />

      {/* HERO */}
      <section className="relative">
        <div className="relative">
          <img
            src={hero}
            alt="Buquê Garden House em caixa sage"
            className="h-[68vh] min-h-[520px] w-full object-cover"
          />
          {/* Mobile-only readability overlay */}
          <div className="absolute inset-0 md:hidden bg-gradient-to-b from-cream/70 via-cream/40 to-transparent backdrop-blur-[2px]" />
          <div className="absolute inset-0 flex items-center">
            <div className="mx-auto max-w-7xl w-full px-6">
              <div className="max-w-xl">
                <h1 className="font-serif text-5xl md:text-6xl text-[oklch(0.28_0.04_130)] md:text-sage-deep leading-[1.05]">
                  Flores frescas<br />na sua casa,<br />todos os meses.
                </h1>
                <div className="my-6 flex items-center gap-2">
                  <span className="h-px w-12 bg-bronze/70" />
                  <span className="text-bronze text-xs">✦</span>
                </div>
                <p className="text-sage-deep md:text-sage-deep/80 text-base max-w-md font-medium md:font-normal">
                  Assinaturas florais criadas para transformar a rotina em experiência.
                </p>
                <a
                  href="#assinaturas"
                  className="inline-block mt-8 bg-sage-deep text-cream px-8 py-3.5 text-[11px] tracking-brand hover:bg-sage transition-colors"
                >
                  ESCOLHER MEU PLANO
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section id="como-funciona" className="pt-8 pb-8 bg-background">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <h2 className="font-serif text-3xl text-sage-deep tracking-wide divider-leaf">COMO FUNCIONA</h2>
          <div className="mt-8 grid md:grid-cols-3 md:divide-x md:divide-border/60">
            {[
              { Icon: CalendarHeart, img: null, title: "1. ESCOLHA SEU PLANO", text: "Escolha entre 1, 2 ou 4 buquês por mês." },
              { Icon: null, img: iconBouquet, title: "2. RECEBA FLORES FRESCAS", text: "Buquês autorais, frescos e sazonais, entregues na sua casa." },
              { Icon: Heart, img: null, title: "3. VIVA A EXPERIÊNCIA GARDEN HOUSE", text: "Mais beleza, mais bem-estar e momentos que florescem." },
            ].map(({ Icon, img, title, text }) => (
              <div key={title} className="flex flex-col items-center px-8 py-6">
                <div className="h-20 w-20 rounded-full bg-cream border border-border/60 flex items-center justify-center mb-8">
                  {img ? (
                    <img src={img} alt="" className="h-14 w-14 object-contain" />
                  ) : Icon ? (
                    <Icon className="h-7 w-7 text-sage-deep" strokeWidth={1.4} />
                  ) : null}
                </div>
                <h3 className="text-[12px] tracking-brand font-sans text-sage-deep mb-4">{title}</h3>
                <p className="text-sm text-muted-foreground max-w-[16rem] leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PLANOS */}
      <section id="assinaturas" className="pt-8 pb-16 bg-cream">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-serif text-3xl text-sage-deep tracking-wide divider-leaf text-center">NOSSOS PLANOS</h2>
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {plans.map((p) => (
              <div
                key={p.name}
                className={`relative bg-background border ${p.highlight ? "border-sage-deep shadow-lg md:-mt-4 md:mb-[-1rem]" : "border-border"} px-8 pt-12 pb-8 flex flex-col items-center text-center`}
              >
                {p.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-bronze text-cream text-[10px] tracking-brand px-4 py-1.5">
                    MAIS ESCOLHIDO
                  </span>
                )}
                <p className="text-[11px] tracking-brand text-muted-foreground">PLANO</p>
                <h3 className="font-serif text-3xl text-sage-deep mt-1">{p.name}</h3>
                <div className="my-3 text-bronze text-xs">✦</div>
                <p className="text-sage-deep text-base mb-3">{p.qty}</p>
                <p className="text-sm text-muted-foreground max-w-[16rem]">{p.desc}</p>
                <div className="my-6 flex-1 flex items-center w-full">
                  <img src={p.img} alt={`Buquê plano ${p.name}`} loading="lazy" className="w-full h-56 object-cover rounded-sm" />
                </div>
                <p className="font-serif text-2xl text-sage-deep mb-5">{p.price}</p>
                <button
                  type="button"
                  onClick={() => handleSubscribe(p.name)}
                  className="w-full bg-sage-deep text-cream py-3 text-[11px] tracking-brand hover:bg-sage transition-colors"
                >
                  ASSINAR AGORA
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MANIFESTO + GALERIA */}
      <section id="sobre" className="bg-background">
        <div className="grid md:grid-cols-2">
          <div className="bg-sage-deep text-cream p-12 md:p-20 flex flex-col justify-center">
            <h2 className="font-serif text-4xl md:text-5xl leading-[1.1]">
              Flores mudam<br />ambientes.<br />Mas também<br />mudam sensações.
            </h2>
            <div className="my-8 h-px w-16 bg-cream/40" />
            <p className="text-cream/80 max-w-md leading-relaxed">
              Na Garden House by Bellore, acreditamos no poder das flores para transformar
              energia, despertar emoções e tornar o dia a dia mais leve e especial.
            </p>
            <a href="#assinaturas" className="mt-10 text-[11px] tracking-brand inline-flex items-center gap-3 hover:gap-4 transition-all">
              CONHEÇA SEU PLANO <ArrowRight className="h-4 w-4" />
            </a>
          </div>
          <img src={manifesto} alt="Composição floral em ambiente" className="h-full w-full object-cover min-h-[400px]" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4">
          {[gallery1, gallery2, gallery3, gallery4].map((src, i) => (
            <img key={i} src={src} alt="" className="aspect-square w-full object-cover" />
          ))}
        </div>
      </section>

      {/* O QUE VEM NA ENTREGA */}
      <section className="pt-24 pb-12 bg-cream">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <h2 className="font-serif text-3xl text-sage-deep tracking-wide divider-leaf">O QUE VEM NA SUA ENTREGA</h2>
          <div className="mt-16 grid gap-10 md:grid-cols-5">
            {[
              { src: iconBouquet, t: "BUQUÊ AUTORAL", d: "Fresquinho e exclusivo, feito com flores selecionadas." },
              { src: iconPaper, t: "PAPEL PERSONALIZADO", d: "Embalagem elegante, com identidade exclusiva Garden House." },
              { src: iconCard, t: "CARTÃO DA MARCA", d: "Uma mensagem especial para tornar o momento ainda mais único." },
              { src: iconCare, t: "CUIDADOS FLORAIS", d: "Dicas para manter suas flores lindas por muito mais tempo." },
              { src: iconBox, t: "EMBALAGEM EXCLUSIVA", d: "Pensada para proteger e encantar em cada detalhe." },
            ].map(({ src, t, d }) => (
              <div key={t} className="flex flex-col items-center">
                <img src={src} alt={t} loading="lazy" width={512} height={512} className="h-20 w-20 object-contain mb-4" />
                <p className="text-[11px] tracking-brand text-sage-deep mb-3">{t}</p>
                <p className="text-sm text-muted-foreground max-w-[12rem]">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="pt-12 pb-24 bg-background">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="font-serif text-3xl text-sage-deep tracking-wide divider-leaf text-center">PERGUNTAS FREQUENTES</h2>
          <div className="mt-12 space-y-4">
            {[
              { q: "Como funciona a assinatura?", a: "Você escolhe o plano, finaliza pelo WhatsApp e recebe seus buquês frescos mensalmente." },
              { q: "Posso pausar ou cancelar?", a: "Sim, você pode pausar ou cancelar a qualquer momento entrando em contato." },
              { q: "Para onde vocês entregam?", a: "Entregamos para Belo Horizonte e região. Confirme prazos pelo nosso WhatsApp." },
              { q: "Como funciona o frete?", a: "Frete grátis dentro de Belo Horizonte e região metropolitana para planos a partir do plano JARDINAR." },
              { q: "Posso presentear alguém?", a: "Sim! Inclua o cartão da marca com uma mensagem personalizada." },
            ].map((f) => (
              <details key={f.q} className="group border border-border bg-cream/40 px-6 py-4">
                <summary className="cursor-pointer list-none flex justify-between items-center text-sage-deep">
                  <span className="font-serif text-lg">{f.q}</span>
                  <span className="text-bronze text-xl group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-3 text-sm text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}
