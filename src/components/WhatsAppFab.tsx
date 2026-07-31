import { MessageCircle } from "lucide-react";

export const WHATSAPP_NUMBER = "5511999999999"; // TODO: substituir pelo número real

export function waLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function WhatsAppFab() {
  return (
    <a
      href={waLink("Olá! Gostaria de saber mais sobre as assinaturas da Garden House by Bellore.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-110"
    >
      <MessageCircle className="h-7 w-7" strokeWidth={1.8} />
    </a>
  );
}
