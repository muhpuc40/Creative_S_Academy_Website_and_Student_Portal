"use client";

import { WhatsAppIcon } from "@/components/ui/Icons";
import { trackEvent } from "@/lib/pixel";

/** "01712-345678" or "+8801712345678" -> "8801712345678" (wa.me needs the country code). */
function toWhatsAppNumber(raw: string | null): string | null {
  if (!raw) return null;
  let digits = raw.replace(/\D/g, "");
  if (/^01\d{9}$/.test(digits)) digits = `88${digits}`; // Bangladesh local format
  return digits.length >= 10 ? digits : null;
}

/** Floating WhatsApp support button (bottom-right). Hidden when no number is set in the API. */
export function WhatsAppButton({ number, message }: { number: string | null; message: string | null }) {
  const phone = toWhatsAppNumber(number);
  if (!phone) return null;

  const href = `https://wa.me/${phone}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      onClick={() => trackEvent("Contact", { method: "whatsapp" })}
      className="group fixed right-4 z-40 flex items-center gap-2 rounded-full bg-whatsapp p-3.5 text-white shadow-lg shadow-black/20 transition hover:scale-105 sm:right-6"
      style={{ bottom: "calc(1.25rem + var(--sticky-bar-h, 0px))" }}
    >
      <WhatsAppIcon />
      <span className="hidden pr-1 text-sm font-semibold sm:group-hover:inline">Need help?</span>
    </a>
  );
}
