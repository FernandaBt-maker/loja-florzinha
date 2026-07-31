import { useEffect, useState } from "react";
import { Menu, X, User } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

const links = [
  { hash: "assinaturas", label: "ASSINATURAS" },
  { hash: "como-funciona", label: "COMO FUNCIONA" },
  { hash: "sobre", label: "SOBRE NÓS" },
  { hash: "faq", label: "FAQ" },
  { hash: "contato", label: "CONTATO" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setAuthed(!!data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setAuthed(!!session);
    });
    return () => subscription.unsubscribe();
  }, []);

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-sage-deep text-cream text-[11px] tracking-brand py-2 text-center font-sans">
        ✦ ENTREGA PARA BELO HORIZONTE E REGIÃO ✦
      </div>
      <div className="bg-cream/95 backdrop-blur border-b border-border">
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex flex-col items-center leading-none text-center">
            <span className="font-serif text-2xl tracking-[0.18em] text-sage-deep whitespace-nowrap">GARDEN HOUSE</span>
            <span
              className="by-bellore text-bronze leading-none -mt-3 text-4xl"
              style={{ fontFamily: '"Allura", cursive', fontWeight: 400, fontStyle: "normal" }}
            >
              by Bellore
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-[11px] tracking-[0.22em] uppercase text-muted-foreground font-sans font-medium">
            {links.map((l) => (
              <Link key={l.hash} to="/" hash={l.hash} className="hover:text-bronze transition-colors">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-4 text-sage-deep">
            <Link
              to={authed ? "/conta" : "/login"}
              aria-label={authed ? "Minha conta" : "Entrar"}
              className="hover:text-bronze"
            >
              <User className="h-5 w-5" strokeWidth={1.4} />
            </Link>
            <button aria-label="Menu" className="md:hidden hover:text-bronze" onClick={() => setOpen((v) => !v)}>
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {open && (
          <nav className="md:hidden border-t border-border bg-cream px-6 py-4 flex flex-col gap-4 text-[13px] tracking-brand text-sage-deep">
            {links.map((l) => (
              <Link key={l.hash} to="/" hash={l.hash} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            ))}
            <Link to={authed ? "/conta" : "/login"} onClick={() => setOpen(false)}>
              {authed ? "MINHA CONTA" : "ENTRAR"}
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
