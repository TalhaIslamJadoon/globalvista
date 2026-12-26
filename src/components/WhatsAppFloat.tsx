"use client";
import { usePathname } from "next/navigation";

export function WhatsAppFloat() {
  const pathname = usePathname();
  const page = pathname === "/" ? "the homepage" : pathname.replace(/^\//, "").replace(/-/g, " ");
  const text = encodeURIComponent(
    `Assalam-o-Alaikum, I am viewing ${page} on GlobalVista and want guidance about studying/working abroad.`
  );
  return (
    <a href={`https://wa.me/923099201051?text=${text}`} target="_blank" rel="noopener noreferrer"
      aria-label="Chat on WhatsApp for guidance"
      className="fixed bottom-5 right-5 z-40 flex min-h-[52px] items-center gap-2 rounded-full bg-success px-5 py-3 font-semibold text-white shadow-hover transition hover:brightness-110">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.2Z"/>
      </svg>
      <span className="hidden sm:inline">WhatsApp guidance</span>
    </a>
  );
}
