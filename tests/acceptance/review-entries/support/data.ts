import { expect, type APIRequestContext } from "@playwright/test";
import { bearer } from "./idp";

/** Record an entry as `sub` through the record-time-entry capability's endpoint. */
export async function addEntry(
  request: APIRequestContext,
  sub: string,
  entry: { date: string; hours: number; note?: string },
  role = "Reader",
) {
  return request.post("/api/time-entries", {
    headers: bearer(sub, role),
    data: { date: entry.date, hours: entry.hours, note: entry.note ?? "acceptance" },
  });
}

export async function addEntryOk(
  request: APIRequestContext,
  sub: string,
  entry: { date: string; hours: number; note?: string },
) {
  const res = await addEntry(request, sub, entry);
  expect(res.status(), await res.text()).toBeLessThan(300);
}

/** The rows of a list response, whether it is a bare array or a page. */
export function rows(body: unknown): Record<string, unknown>[] {
  if (Array.isArray(body)) return body as Record<string, unknown>[];
  const b = body as Record<string, unknown>;
  for (const k of ["content", "items", "entries", "data"]) {
    if (Array.isArray(b[k])) return b[k] as Record<string, unknown>[];
  }
  return [];
}

export const dateOf = (r: Record<string, unknown>) => String(r.entryDate ?? r.date ?? "");
export const hoursOf = (r: Record<string, unknown>) =>
  Number(r.hours ?? r.totalHours ?? r.total_hours ?? r.total);
