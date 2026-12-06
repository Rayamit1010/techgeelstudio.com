/** A successful HTTP status alone is not evidence a lead was stored. */
export function hasAuditLeadReceipt(payload: unknown): payload is { lead_id: number | string; is_test?: unknown; replayed?: unknown } {
  if (!payload || typeof payload !== "object" || !("lead_id" in payload)) return false;
  const id = payload.lead_id;
  if (typeof id === "number") return Number.isSafeInteger(id) && id > 0;
  return typeof id === "string" && /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
}
