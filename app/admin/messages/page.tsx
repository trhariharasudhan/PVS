"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Mail, MessageCircle, Phone, RefreshCw } from "lucide-react";
import { listMessages, updateMessage, whatsappLink, type AdminMessage, type MessageStatus } from "@/lib/api/adminRequests";

/** Contact-page messages: read, reply by WhatsApp / call / email, mark replied or closed. */

const TONE: Record<MessageStatus, string> = {
  NEW: "bg-amber-100 text-amber-800",
  REPLIED: "bg-emerald-100 text-emerald-800",
  CLOSED: "bg-stone-200 text-stone-600",
};

export default function AdminMessagesPage() {
  const [items, setItems] = useState<AdminMessage[]>([]);
  const [filter, setFilter] = useState<MessageStatus | "">("NEW");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listMessages(filter || undefined));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load messages");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (m: AdminMessage, status: MessageStatus) => {
    try {
      const r = await updateMessage(m.id, { status });
      setItems((l) => (filter && filter !== status ? l.filter((x) => x.id !== m.id) : l.map((x) => (x.id === r.id ? r : x))));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-heritage-brown-950">Messages</h1>
          <p className="text-sm text-heritage-brown-600">From the Contact page</p>
        </div>
        <button onClick={load} className="inline-flex items-center gap-2 rounded-lg border border-heritage-brown-200 bg-white px-3 py-2 text-sm">
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>
      <div className="flex gap-2">
        {(["NEW", "REPLIED", "CLOSED", ""] as const).map((s) => (
          <button
            key={s || "all"}
            onClick={() => setFilter(s)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold border ${
              filter === s ? "bg-heritage-brown-950 text-ivory-50 border-heritage-brown-950" : "bg-white border-heritage-brown-200 text-heritage-brown-700"
            }`}
          >
            {s ? s.charAt(0) + s.slice(1).toLowerCase() : "All"}
          </button>
        ))}
      </div>
      {error && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {loading ? (
        <Loader2 className="w-5 h-5 animate-spin text-heritage-brown-500" />
      ) : items.length === 0 ? (
        <p className="text-sm text-heritage-brown-500">No messages here.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((m) => (
            <li key={m.id} className="rounded-xl border border-heritage-brown-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-heritage-brown-950">
                    {m.name} <span className="font-normal text-heritage-brown-500">· {m.subject}</span>
                  </p>
                  <p className="text-xs text-heritage-brown-500">{new Date(m.created_at).toLocaleString("en-IN")}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${TONE[m.status]}`}>{m.status}</span>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm text-heritage-brown-900">{m.message}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                <a href={whatsappLink(m.phone, `Vanakkam ${m.name}, PVS Silks here — replying to your message.`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-green-600 px-3 py-1.5 font-semibold text-white">
                  <MessageCircle className="w-4 h-4" /> WhatsApp
                </a>
                <a href={`tel:${m.phone}`} className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5">
                  <Phone className="w-4 h-4" /> {m.phone}
                </a>
                {m.email && (
                  <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5">
                    <Mail className="w-4 h-4" /> Email
                  </a>
                )}
                <span className="flex-1" />
                {m.status !== "REPLIED" && (
                  <button onClick={() => setStatus(m, "REPLIED")} className="rounded-full border px-3 py-1.5">
                    Mark replied
                  </button>
                )}
                {m.status !== "CLOSED" && (
                  <button onClick={() => setStatus(m, "CLOSED")} className="rounded-full border px-3 py-1.5">
                    Close
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
