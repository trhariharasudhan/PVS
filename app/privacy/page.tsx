import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { getWhatsAppLink } from "@/config/site";
import { getI18n } from "@/i18n/server";

export function generateMetadata(): Metadata {
  const { t } = getI18n();
  return { title: t.meta.privacy.title, description: t.meta.privacy.description, alternates: { canonical: "/privacy" } };
}

export default function PrivacyPage() {
  const { t } = getI18n();
  const p = t.privacy;
  return (
    <div className="bg-ivory-50">
      <section className="bg-weave">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20 pb-10">
          <p className="text-xs font-semibold tracking-[0.3em] uppercase text-silk-red-700">{p.eyebrow}</p>
          <h1 className="mt-4 font-serif text-4xl sm:text-5xl font-medium leading-[1.05] text-heritage-brown-950 text-balance">{p.title}</h1>
          <p className="mt-6 text-lg text-heritage-brown-700 leading-relaxed">{p.intro}</p>
        </div>
      </section>
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {p.sections.map((s) => (
          <div key={s.h}>
            <h2 className="font-serif text-2xl text-heritage-brown-950">{s.h}</h2>
            <p className="mt-2 text-heritage-brown-700 leading-relaxed">{s.p}</p>
          </div>
        ))}
        <a
          href={getWhatsAppLink("Hi PVS, about my details on your website:")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-heritage-brown-950 px-5 py-3 text-sm font-semibold text-ivory-50 hover:bg-heritage-brown-800"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" /> WhatsApp
        </a>
        <p className="text-sm text-heritage-brown-500">{p.updated}</p>
      </section>
    </div>
  );
}
