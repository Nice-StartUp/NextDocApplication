import { useState } from "react";
import { Share2 } from "lucide-react";
import { Button } from "../../components/ui/button";
import { WHATSAPP_URL } from "./data";

// Lucide has no WhatsApp brand icon, so this is a simple stand-in
export const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3L3 21z" />
    <path d="M9 9c0 3.5 2.5 6 6 6l1-1.5-2-1-1 1c-1.2-.5-2-1.3-2.5-2.5l1-1-1-2L9 9z" />
  </svg>
);

export function FloatingActions() {
  const [label, setLabel] = useState("Share");
  const share = async () => {
    try {
      if (navigator.share) return await navigator.share({ title: "NxtDoc", url: location.href });
      await navigator.clipboard.writeText(location.href);
      setLabel("Link copied");
      setTimeout(() => setLabel("Share"), 2000);
    } catch { /* user cancelled or clipboard blocked */ }
  };
  return (
    <>
      <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"
        className="fixed bottom-20 left-4 z-30 grid size-[52px] place-items-center rounded-full bg-[#25d366] text-white shadow-[0_4px_24px_rgba(37,211,102,.45)] lg:bottom-[85px] lg:left-5">
        <WhatsAppIcon className="size-7" />
      </a>
      <Button onClick={share} className="fixed bottom-5 right-4 z-30 h-11 rounded-full bg-blue-600 px-[18px] text-[13px] font-bold text-white shadow-[0_4px_24px_rgba(37,99,235,.55)] hover:bg-blue-500 lg:right-6 lg:h-[37px]">
        <Share2 />{label}
      </Button>
    </>
  );
}
