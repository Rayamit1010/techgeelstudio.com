"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { trackLeadFormSubmit } from "@/lib/analytics";
import { getAttribution } from "@/lib/attribution";
import { BookCallLink } from "@/lib/booking";
import TurnstileWidget from "@/components/common/TurnstileWidget";
import LeadDetailsStep from "@/components/common/LeadDetailsStep";
import {
  cleanFields, emptyContext, emptyFields, enquiryAnalytics, enquiryMessage, enquiryReceipt, getContext,
  MAX_BRIEF, validateFields, type Context, type EnquiryEvent, type Errors, type Failure, type Field,
} from "./enquiry";
import styles from "./contact.module.css";

const whatsapp = "https://wa.me/919354223369";
const email = "hello@techgeekstudio.com";
const hasTurnstile = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
const fieldLabels: Record<Field, string> = {
  name: "Name", email: "Email address", website: "Website", brief: "Project brief",
};
const id = (key: Field) => `contact-${key}`;

function recordEnquiry(event: EnquiryEvent, context: Context, failure?: Failure) {
  try {
    window.gtag?.("event", event, enquiryAnalytics(context, failure));
  } catch {
    // Analytics failures must not prevent or invalidate a submitted enquiry.
  }
}

function FieldControl({ field, error, required = false, children }: {
  field: Field; error?: string; required?: boolean; children: ReactNode;
}) {
  return (
    <div className={styles.field}>
      <label htmlFor={id(field)}>
        {fieldLabels[field]} <span className={styles.optional}>{required ? "(required)" : "(optional)"}</span>
      </label>
      {children}
      {error && <p className={styles.fieldError} id={`${id(field)}-error`}>{error}</p>}
    </div>
  );
}

export default function ContactClient() {
  const [fields, setFields] = useState(emptyFields);
  const [context, setContext] = useState(emptyContext);
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [receipt, setReceipt] = useState<{ id: number; token: string } | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsFinished, setDetailsFinished] = useState(false);
  const [errorFocus, setErrorFocus] = useState(0);
  const [token, setToken] = useState("");
  const [challengeKey, setChallengeKey] = useState(0);
  const sentRef = useRef(false);
  const busy = useRef(false);
  const viewed = useRef(false);
  const started = useRef(false);
  const successRef = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const origin = getContext(window.location.search);
    // Static markup remains identical during hydration. Only known route values
    // are applied once the client has the URL.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setContext(origin);
    if (!viewed.current) {
      viewed.current = true;
      recordEnquiry("project_enquiry_view", origin);
    }
  }, []);

  useEffect(() => {
    if (receipt) successRef.current?.focus();
  }, [receipt]);

  useEffect(() => {
    if (errorFocus) errorRef.current?.focus();
  }, [errorFocus]);

  function start() {
    if (started.current) return;
    started.current = true;
    recordEnquiry("project_enquiry_start", getContext(window.location.search));
  }

  function update(field: Field, value: string) {
    start();
    setFields((old) => ({ ...old, [field]: value }));
    if (errors[field]) setErrors((old) => Object.fromEntries(Object.entries(old).filter(([key]) => key !== field)));
    if (error) setError("");
  }

  const invalid = (field: Field) => ({
    "aria-invalid": errors[field] ? (true as const) : undefined,
    "aria-describedby": [field === "website" ? "contact-website-help" : "", errors[field] ? `${id(field)}-error` : ""]
      .filter(Boolean).join(" ") || undefined,
  });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || sentRef.current) return;
    start();
    const values = cleanFields(fields);
    const validation = validateFields(values);
    setErrors(validation);
    setError("");
    const origin = getContext(window.location.search);

    const fail = (reason: Failure, message: string) => {
      setError(message);
      setErrorFocus((old) => old + 1);
      recordEnquiry("project_enquiry_error", origin, reason);
    };

    if (Object.keys(validation).length) {
      setErrorFocus((old) => old + 1);
      recordEnquiry("project_enquiry_error", origin, "validation");
      return;
    }
    if (hasTurnstile && !token) {
      fail("verification", "Complete the security check and try again.");
      return;
    }

    // State updates are asynchronous; the ref prevents double requests even
    // when Enter or a repeat tap occurs before the button becomes disabled.
    busy.current = true;
    setSending(true);
    const request = new AbortController();
    const timeout = window.setTimeout(() => request.abort(), 20000);
    try {
      // Private storage can be blocked in some browsers. Continue without
      // optional attribution rather than losing the actual enquiry.
      let attribution: ReturnType<typeof getAttribution> = {};
      try { attribution = getAttribution(); } catch { /* optional */ }

      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || ""}/api/leads`, {
        method: "POST",
        signal: request.signal,
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          ...attribution,
          source_type: "contact_form",
          turnstile_token: token,
          name: values.name,
          email: values.email,
          website: values.website || null,
          service_interest: origin.service || "Not sure yet",
          message: enquiryMessage(values, origin),
        }),
      });
      const body = await res.json().catch(() => null);
      if (res.status === 422) {
        const serverErrors: Errors = {};
        const reported = body?.errors;
        if (reported?.name) serverErrors.name = "Check your name and try again.";
        if (reported?.email) serverErrors.email = "Check your email address and try again.";
        if (reported?.website) serverErrors.website = "Check the website address and try again.";
        if (reported?.message) serverErrors.brief = "Check the project brief and try again.";
        if (Object.keys(serverErrors).length > 0) {
          setErrors(serverErrors);
          setErrorFocus((old) => old + 1);
          recordEnquiry("project_enquiry_error", origin, "validation");
        } else {
          fail("verification", "We couldn’t complete the submission. Try the security check again or email us.");
        }
        return;
      }
      if (res.status === 429) {
        fail("rate_limit", "Please wait a minute before trying again.");
        return;
      }
      const accepted = res.ok ? enquiryReceipt(body) : null;
      if (!accepted) {
        fail("server", "We couldn’t confirm receipt. Your details are still here. Try again or email us.");
        return;
      }

      sentRef.current = true;
      setReceipt(accepted);
      recordEnquiry("project_enquiry_success", origin);
      // Preserve the existing marketing conversion, once, only after the API
      // returns the saved lead. Never supply name, email, URL, or brief.
      try {
        trackLeadFormSubmit("contact_page", origin.service || undefined);
      } catch {
        // Already accepted by the server; a tracking failure is not a form error.
      }
    } catch {
      fail("network", "We couldn’t confirm receipt. Check your connection, then try again or email us.");
    } finally {
      window.clearTimeout(timeout);
      if (!sentRef.current && hasTurnstile) {
        setToken("");
        setChallengeKey((key) => key + 1);
      }
      busy.current = false;
      setSending(false);
    }
  }

  const errorFields = (Object.keys(errors) as Field[]).filter((field) => errors[field]);
  return (
    <section className={styles.contact} aria-labelledby="contact-title">
      <div className={styles.grid}>
        <div className={styles.intro}>
          <p className={styles.eyebrow}>Project enquiries</p>
          <h1 id="contact-title">Tell us what you’re working on.</h1>
          <p>Share what you want to build or improve. A member of the studio will review your enquiry and reply by email to discuss the next step.</p>
        </div>

        <section id="enquiry" className={styles.panel} aria-labelledby="enquiry-title" data-track-location="project-enquiry">
          {receipt ? (
            <div>
              <h2 id="enquiry-title" ref={successRef} tabIndex={-1}>Your enquiry is in.</h2>
              <p role="status">The studio will reply to the email address you provided.</p>
              {receipt.token && !detailsFinished && (detailsOpen ? (
                <LeadDetailsStep leadId={receipt.id} token={receipt.token} idPrefix="contact-details" onDone={() => setDetailsFinished(true)} />
              ) : (
                <button type="button" className={styles.secondary} onClick={() => setDetailsOpen(true)}>Add more details (optional)</button>
              ))}
            </div>
          ) : (
            <form onSubmit={submit} noValidate onFocus={start} aria-busy={sending}>
              <h2 id="enquiry-title">Discuss your project</h2>
              {(context.service || context.plan || context.projectLabel) && (
                <p className={styles.context}>Starting from: {[context.service, context.plan && `${context.plan} plan`, context.projectLabel].filter(Boolean).join(" · ")}</p>
              )}
              {(error || errorFields.length > 0) && (
                <div ref={errorRef} tabIndex={-1} className={styles.summary} role="alert">
                  {error && <p>{error}</p>}
                  {errorFields.length > 0 && (
                    <>
                      <p>Check the following fields:</p>
                      <ul>{errorFields.map((field) => (
                        <li key={field}><a href={`#${id(field)}`} onClick={(e) => { e.preventDefault(); document.getElementById(id(field))?.focus(); }}>{fieldLabels[field]}: {errors[field]}</a></li>
                      ))}</ul>
                    </>
                  )}
                </div>
              )}
              <div className={styles.fields}>
                <FieldControl field="name" error={errors.name} required>
                  <input id={id("name")} name="name" autoComplete="name" maxLength={255} value={fields.name} onChange={(e) => update("name", e.target.value)} required {...invalid("name")} />
                </FieldControl>
                <FieldControl field="email" error={errors.email} required>
                  <input id={id("email")} name="email" type="email" autoComplete="email" maxLength={255} value={fields.email} onChange={(e) => update("email", e.target.value)} required {...invalid("email")} />
                </FieldControl>
                <FieldControl field="website" error={errors.website}>
                  <input id={id("website")} name="website" inputMode="url" autoComplete="url" maxLength={500} value={fields.website} onChange={(e) => update("website", e.target.value)} {...invalid("website")} />
                  <p className={styles.hint} id="contact-website-help">Leave this blank if you don’t have a site yet.</p>
                </FieldControl>
                <FieldControl field="brief" error={errors.brief}>
                  <textarea id={id("brief")} name="brief" rows={4} maxLength={MAX_BRIEF} value={fields.brief} onChange={(e) => update("brief", e.target.value)} {...invalid("brief")} />
                </FieldControl>
              </div>
              <TurnstileWidget key={challengeKey} onToken={setToken} />
              <button type="submit" className={styles.submit} disabled={sending}>{sending ? "Sending…" : "Send enquiry"}</button>
              <p className={styles.hint}>We use your details to respond to this enquiry.</p>
            </form>
          )}
        </section>

        <aside className={styles.alternatives} aria-label="Other ways to contact TechGeekStudio" data-track-location="contact-alternative">
          <h2>Other ways to reach us</h2>
          <ul>
            <li><a href={`mailto:${email}`}>{email}</a></li>
            <li><a href={whatsapp} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a></li>
            <li><a href="tel:+919354223369">Call +91 93542 23369</a></li>
          </ul>
          <div className={styles.secondaryLinks}>
            <BookCallLink className={styles.secondary}>Book a call</BookCallLink>
            <Link href="/free-website-audit/" className={styles.secondary}>Run the instant audit</Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
