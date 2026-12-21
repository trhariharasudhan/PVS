import { apiClient } from "./client";

/** Custom saree requests and contact messages, for the admin inbox (staff-only endpoints). */

export const REQUEST_STATUSES = [
  "NEW",
  "CONTACTED",
  "DESIGN_REVIEW",
  "QUOTED",
  "CONFIRMED",
  "IN_PRODUCTION",
  "READY",
  "DELIVERED",
  "CANCELLED",
] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  DESIGN_REVIEW: "Design review",
  QUOTED: "Quoted",
  CONFIRMED: "Confirmed (advance paid)",
  IN_PRODUCTION: "On the loom",
  READY: "Ready for dispatch",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export interface AdminRequestListItem {
  id: string;
  reference_code: string;
  segment: string;
  contact_name: string;
  phone: string;
  city: string | null;
  saree_type: string;
  quantity: number;
  needed_by: string | null;
  status: RequestStatus;
  attachment_count: number;
  created_at: string;
}

export interface AdminRequestDetail extends AdminRequestListItem {
  email: string | null;
  business_name: string | null;
  preferred_contact: string;
  occasion: string | null;
  body_colour: string;
  border_colour: string;
  pallu_colour: string;
  silk_type: string;
  silk_percentage: number | null;
  zari_type: string;
  border_style: string | null;
  design_notes: string | null;
  design_options: Record<string, string> | null;
  attachments: { index: number; filename: string; content_type: string; size: number }[];
  internal_notes: string | null;
  updated_at: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  total_pages: number;
}

export function listRequests(params: { page?: number; status?: string; search?: string } = {}) {
  return apiClient<Paginated<AdminRequestListItem>>("admin/custom-orders", {
    params: { page: params.page ?? 1, limit: 20, status: params.status || undefined, search: params.search || undefined },
  });
}

export function getRequest(id: string) {
  return apiClient<AdminRequestDetail>(`admin/custom-orders/${id}`);
}

export function updateRequest(id: string, payload: { status?: RequestStatus; internal_notes?: string }) {
  return apiClient<AdminRequestDetail>(`admin/custom-orders/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
}

export type MessageStatus = "NEW" | "REPLIED" | "CLOSED";
export interface AdminMessage {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  subject: string;
  message: string;
  language: string | null;
  status: MessageStatus;
  internal_notes: string | null;
  created_at: string;
}

export function listMessages(status?: MessageStatus) {
  return apiClient<AdminMessage[]>("admin/contact-messages", { params: { status, limit: 100 } });
}

export function updateMessage(id: string, payload: { status?: MessageStatus; internal_notes?: string }) {
  return apiClient<AdminMessage>(`admin/contact-messages/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
}

/** wa.me link for an Indian number typed in any common format. */
export function whatsappLink(phone: string, text = "") {
  let d = phone.replace(/\D/g, "");
  if (d.length === 10) d = `91${d}`;
  if (d.startsWith("0")) d = `91${d.slice(1)}`;
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
