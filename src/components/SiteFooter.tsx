import { Instagram } from "lucide-react";

export function SiteFooter() {
  return (
    <footer id="contato" className="bg-sage-deep text-cream font-sans">
      <div className="mx-auto max-w-5xl px-6 py-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6 text-center md:text-left">
        <div>
          <p className="text-[11px] tracking-brand mb-2 opacity-80">ATENDIMENTO</p>
          <p className="text-sm opacity-90">
            (11) 99999-9999 · contato@gardenhouse.com.br
          </p>
          <p className="text-xs opacity-70 mt-1">Ter a Sex: 9h às 19h</p>
        </div>

        <div className="md:text-right">
          <p className="text-[11px] tracking-brand mb-2 opacity-80">INSTAGRAM</p>
          <a
            href="https://instagram.com/gardenhouseclub"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm opacity-90 hover:opacity-100"
          >
            <Instagram className="h-4 w-4" strokeWidth={1.4} />
            @gardenhouseclub
          </a>
        </div>
      </div>

      <div className="border-t border-cream/15 py-4 text-center text-[11px] tracking-brand opacity-70">
        © 2026 GARDEN HOUSE BY BELLORE · TODOS OS DIREITOS RESERVADOS
      </div>
    </footer>
  );
}
