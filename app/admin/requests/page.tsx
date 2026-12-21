"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Loader2, MessageCircle, Paperclip, Phone, RefreshCw, Search, X } from "lucide-react";
import {
  REQUEST_STATUSES,
  REQUEST_STATUS_LABELS,
  getRequest,
  listRequests,
  updateRequest,
  whatsappLink,
  type AdminRequestDetail,
  type AdminRequestListItem,
  type RequestStatus,
} from "@/lib/api/adminRequests";

/**
 * Saree requests inbox: every quick / custom order from the website, newest first.
 * Open one to see the full design, call or WhatsApp the customer, move it through the
 * order stages (the customer sees the same stage on the "Track your order" page) and keep notes.
 */

const STATUS_TONE: Record<RequestStatus, string> = {
  NEW: "bg-amber-100 text-amber-800",
  CONTACTED: "bg-sky-100 text-sky-800",
  DESIGN_REVIEW: "bg-violet-100 text-violet-800",
  QUOTED: "bg-indigo-100 text-indigo-800",
  CONFIRMED: "bg-emerald-100 text-emerald-800",
  IN_PRODUCTION: "bg-rose-100 text-rose-800",
  READY: "bg-teal-100 text-teal-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-stone-200 text-stone-600",
};

const fmtDate = (s: string | null) => (s ? new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
const human = (s: string | null | undefined) => (s ? s.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : "—");

export default function AdminRequestsPage() {
  const [items, setItems] = useState<AdminRequestListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listRequests({ page, status, search: search.trim() });
      setItems(res.items);
      setTotal(res.total);
      setPages(res.total_pages || 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load requests");
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-heritage-brown-950">Saree requests</h1>
          <p className="text-sm text-heritage-brown-600">Quick orders and custom designs sent from the website · {total} total</p>
        </div>
        <button onClick={load} className="inline-flex items-center gap-2 rounded-lg border border-heritage-brown-200 bg-white px-3 py-2 text-sm">
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {["", ...REQUEST_STATUSES].map((s) => (
          <button
            key={s || "all"}
            onClick={() => {
              setStatus(s);
              setPage(1);
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold border ${
              status === s ? "bg-heritage-brown-950 text-ivory-50 border-heritage-brown-950" : "bg-white border-heritage-brown-200 text-heritage-brown-700"
            }`}
          >
            {s ? REQUEST_STATUS_LABELS[s as RequestStatus] : "All"}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          load();
        }}
        className="relative max-w-md"
      >
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-heritage-brown-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, phone or reference…"
          className="w-full rounded-lg border border-heritage-brown-200 bg-white py-2.5 pl-9 pr-3 text-sm"
        />
      </form>

      {error && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-heritage-brown-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-ivory-100 text-left text-xs uppercase tracking-wide text-heritage-brown-600">
            <tr>
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Saree</th>
              <th className="px-4 py-3">Needed by</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Received</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-heritage-brown-500">
                  <Loader2 className="inline w-5 h-5 animate-spin" />
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-heritage-brown-500">
                  No requests yet.
                </td>
              </tr>
            ) : (
              items.map((r) => (
                <tr key={r.id} onClick={() => setOpenId(r.id)} className="cursor-pointer border-t border-heritage-brown-100 hover:bg-ivory-50">
                  <td className="px-4 py-3 font-mono text-xs">{r.reference_code}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-heritage-brown-950">{r.contact_name}</p>
                    <p className="text-xs text-heritage-brown-600">
                      {r.phone}
                      {r.city ? ` · ${r.city}` : ""} · {human(r.segment)}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    {human(r.saree_type)} × {r.quantity}
                    {r.attachment_count > 0 && (
                      <span className="ml-2 inline-flex items-center gap-0.5 text-xs text-heritage-brown-500">
                        <Paperclip className="w-3 h-3" /> {r.attachment_count}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">{fmtDate(r.needed_by)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_TONE[r.status]}`}>{REQUEST_STATUS_LABELS[r.status]}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-heritage-brown-600">{fmtDate(r.created_at)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="flex items-center gap-3 text-sm">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">
            Previous
          </button>
          <span>
            Page {page} of {pages}
          </span>
          <button disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">
            Next
          </button>
        </div>
      )}

      {openId && (
        <RequestDrawer
          id={openId}
          onClose={() => setOpenId(null)}
          onSaved={(d) => setItems((list) => list.map((x) => (x.id === d.id ? { ...x, status: d.status } : x)))}
        />
      )}
    </div>
  );
}

function RequestDrawer({ id, onClose, onSaved }: { id: string; onClose: () => void; onSaved: (d: AdminRequestDetail) => void }) {
  const [d, setD] = useState<AdminRequestDetail | null>(null);
  const [status, setStatus] = useState<RequestStatus>("NEW");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    getRequest(id)
      .then((r) => {
        setD(r);
        setStatus(r.status);
        setNotes(r.internal_notes ?? "");
      })
      .catch((e) => setMsg(e instanceof Error ? e.message : "Could not load"));
  }, [id]);

  const save = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const r = await updateRequest(id, { status, internal_notes: notes });
      setD(r);
      onSaved(r);
      setMsg("Saved");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const Row = ({ k, v }: { k: string; v: React.ReactNode }) => (
    <div className="flex justify-between gap-4 border-b border-heritage-brown-100 py-2 text-sm">
      <span className="text-heritage-brown-600">{k}</span>
      <span className="text-right font-medium text-heritage-brown-950">{v || "—"}</span>
    </div>
  );
  const Swatch = ({ c }: { c: string }) => (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-block h-4 w-4 rounded-full border border-black/10" style={{ background: c }} /> {c}
    </span>
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <aside onClick={(e) => e.stopPropagation()} className="h-full w-full max-w-xl overflow-y-auto bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-mono text-xs text-heritage-brown-500">{d?.reference_code}</p>
            <h2 className="text-xl font-bold text-heritage-brown-950">{d?.contact_name ?? "Loading…"}</h2>
            {d?.business_name && <p className="text-sm text-heritage-brown-600">{d.business_name}</p>}
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-full p-2 hover:bg-ivory-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {d && (
          <>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`tel:${d.phone}`} className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold">
                <Phone className="w-4 h-4" /> Call {d.phone}
              </a>
              <a
                href={whatsappLink(d.phone, `Vanakkam ${d.contact_name}, this is PVS Silks about your saree request ${d.reference_code}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-green-600 px-4 py-2 text-sm font-semibold text-white"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
            </div>

            <h3 className="mt-6 text-xs font-semibold uppercase tracking-wide text-heritage-brown-500">Saree</h3>
            <Row k="Type" v={human(d.saree_type)} />
            <Row k="Quantity" v={d.quantity} />
            <Row k="Occasion" v={human(d.occasion)} />
            <Row
              k="Needed by"
              v={
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="w-4 h-4" /> {fmtDate(d.needed_by)}
                </span>
              }
            />
            <Row k="Body colour" v={<Swatch c={d.body_colour} />} />
            <Row k="Border colour" v={<Swatch c={d.border_colour} />} />
            <Row k="Pallu colour" v={<Swatch c={d.pallu_colour} />} />
            <Row k="Silk" v={`${human(d.silk_type)}${d.silk_percentage ? ` · ${d.silk_percentage}%` : ""}`} />
            <Row k="Zari" v={human(d.zari_type)} />
            {d.design_options &&
              Object.entries(d.design_options).map(([k, v]) => <Row key={k} k={human(k)} v={v.startsWith("#") ? <Swatch c={v} /> : human(v)} />)}
            {d.design_notes && (
              <p className="mt-3 whitespace-pre-wrap rounded-lg bg-ivory-50 p-3 text-sm text-heritage-brown-900">{d.design_notes}</p>
            )}
            {d.attachments.length > 0 && (
              <p className="mt-3 text-sm text-heritage-brown-600">
                <Paperclip className="inline w-4 h-4" /> {d.attachments.map((a) => a.filename).join(", ")}
              </p>
            )}

            <h3 className="mt-6 text-xs font-semibold uppercase tracking-wide text-heritage-brown-500">Customer</h3>
            <Row k="Who" v={human(d.segment)} />
            <Row k="City" v={d.city} />
            <Row k="Email" v={d.email} />
            <Row k="Prefers" v={human(d.preferred_contact)} />
            <Row k="Received" v={fmtDate(d.created_at)} />

            <h3 className="mt-6 text-xs font-semibold uppercase tracking-wide text-heritage-brown-500">Stage (customer sees this on “Track your order”)</h3>
            <select value={status} onChange={(e) => setStatus(e.target.value as RequestStatus)} className="mt-2 w-full rounded-lg border border-heritage-brown-200 p-2.5 text-sm">
              {REQUEST_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {REQUEST_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
            <label className="mt-4 block text-xs font-semibold uppercase tracking-wide text-heritage-brown-500" htmlFor="notes">
              Internal notes (only staff see this)
            </label>
            <textarea id="notes" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-2 w-full rounded-lg border border-heritage-brown-200 p-2.5 text-sm" />
            <div className="mt-4 flex items-center gap-3">
              <button onClick={save} disabled={saving} className="rounded-lg bg-silk-red-700 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
                {saving ? "Saving…" : "Save"}
              </button>
              {msg && <span className="text-sm text-heritage-brown-600">{msg}</span>}
            </div>
          </>
        )}
        {!d && msg && <p className="mt-6 text-sm text-red-700">{msg}</p>}
      </aside>
    </div>
  );
}
