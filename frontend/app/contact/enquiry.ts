import { LEAD_SERVICES, SERVICE_CTAS } from "../../lib/cta";

import { isWorkProjectSlug, workProjects } from "../../lib/work-proof";

const PLANS = ["Starter", "Growth", "Scale"];
export const MAX_BRIEF = 3000;
export type Fields = { name: string; email: string; website: string; brief: string };
export type Field = keyof Fields;
export type Errors = Partial<Record<Field, string>>;
export type Context = { service: string; project: string; projectLabel: string; plan: string };
export const emptyContext: Context = { service: "", project: "", projectLabel: "", plan: "" };
export const emptyFields: Fields = { name: "", email: "", website: "", brief: "" };

export function getContext(search: string): Context {
  const params = new URLSearchParams(search);
  const service = params.get("service") || "";
  const plan = params.get("plan") || "";
  const rawProject = params.get("project") || "";
  const projectLabel = isWorkProjectSlug(rawProject)
    ? workProjects.find((project) => project.slug === rawProject)?.name || ""
    : "";
  return {
    service: (LEAD_SERVICES as readonly string[]).includes(service)
      ? service
      : Object.hasOwn(SERVICE_CTAS, service) ? SERVICE_CTAS[service].service : "",
    project: projectLabel ? rawProject : "",
    projectLabel,
    plan: PLANS.includes(plan) ? plan : "",
  };
}

export function cleanFields(fields: Fields): Fields {
  const website = fields.website.trim();
  return {
    name: fields.name.trim(),
    email: fields.email.trim(),
    website: website && !/^[a-z][a-z\d+.-]*:/i.test(website) ? `https://${website}` : website,
    brief: fields.brief.trim(),
  };
}

export function validateFields(fields: Fields): Errors {
  const errors: Errors = {};
  if (!fields.name || fields.name.length > 255) errors.name = "Enter your name (up to 255 characters).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email) || fields.email.length > 255) {
    errors.email = "Enter an email address we can reply to.";
  }
  if (fields.website) {
    try {
      const url = new URL(fields.website);
      if (!["http:", "https:"].includes(url.protocol) || !url.hostname.includes(".")
          || url.username || url.password || fields.website.length > 500 || /\s/.test(fields.website)) {
        throw new Error("Invalid website");
      }
    } catch {
      errors.website = "Enter a public website URL, such as example.com, or leave it empty.";
    }
  }
  if (fields.brief.length > MAX_BRIEF) errors.brief = "Use 3,000 characters or fewer.";
  return errors;
}

export function enquiryMessage(fields: Fields, context: Context) {
  // Keep the address in the message for existing lead consumers and save it
  // separately so the CRM's typed website field is also populated.
  return [
    fields.website ? `Website: ${fields.website}` : "",
    fields.brief ? `Project brief: ${fields.brief}` : "",
    context.plan ? `Plan of interest: ${context.plan}` : "",
    context.projectLabel ? `Project reference: ${context.projectLabel}` : "",
  ].filter(Boolean).join("\n") || null;
}

export type EnquiryEvent = "project_enquiry_view" | "project_enquiry_start" | "project_enquiry_success" | "project_enquiry_error";
export type Failure = "validation" | "network" | "server" | "verification" | "rate_limit";

export function enquiryAnalytics(context: Context, failure?: Failure) {
  // Override the automatic page location for this event: query parameters may
  // include data supplied by users or ad platforms. Never send form fields.
  return {
    page_location: "https://techgeekstudio.com/contact/",
    page_referrer: "",
    form: "contact_page",
    ...(context.service ? { originating_service: context.service } : {}),
    ...(context.project ? { originating_project: context.project } : {}),
    ...(failure ? { reason: failure } : {}),
  };
}

export function enquiryReceipt(body: unknown): { id: number; token: string } | null {
  if (!body || typeof body !== "object") return null;
  const { lead_id, details_token } = body as { lead_id?: unknown; details_token?: unknown };
  return typeof lead_id === "number" && Number.isSafeInteger(lead_id) && lead_id > 0
    ? { id: lead_id, token: typeof details_token === "string" ? details_token : "" }
    : null;
}
