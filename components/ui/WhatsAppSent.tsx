"use client";

import { MessageCircle } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

/** Shown after a form handed its details to WhatsApp (used while online forms are not connected). */
export function WhatsAppSent({ href, dark = true }: { href: string; dark?: boolean }) {
  const { t } = useI18n();
  return (
    <div role="status" className={`rounded-3xl p-8 text-center ${dark ? "bg-heritage-brown-950 text-ivory-50" : "bg-white border border-heritage-brown-100"}`}>
      <div className="mx-auto h-14 w-14 rounded-full bg-[#25D366] text-white flex items-center justify-center">
        <MessageCircle className="w-7 h-7" aria-hidden="true" />
      </div>
      <p className="mt-5 font-serif text-2xl sm:text-3xl">{t.common.waSentTitle}</p>
      <p className={`mt-3 max-w-md mx-auto text-sm leading-relaxed ${dark ? "text-ivory-300" : "text-heritage-brown-700"}`}>{t.common.waSentBody}</p>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1ebe5a] text-white px-6 py-3 text-sm font-semibold"
      >
        <MessageCircle className="w-4 h-4" aria-hidden="true" /> {t.common.waOpenAgain}
      </a>
    </div>
  );
}

/** Opens WhatsApp in a new tab. Must be called directly inside the click/submit handler (before any await) so it is not blocked. */
export function openWhatsApp(href: string) {
  // No "noopener" feature here: with it window.open always returns null and we could not detect a block.
  const w = window.open(href, "_blank");
  if (w) w.opener = null;
  else window.location.href = href; // popup blocked (some in-app browsers): go there directly
}
