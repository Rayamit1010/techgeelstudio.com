# GA4 enquiry measurement

- Primary GA4 enquiry: `generate_lead` only. A contact or tool form must receive a new, valid non-test CRM receipt. A replay does not count again. A browser's module instance deduplicates repeated receipt IDs. Receipt IDs and tokens, CRM details, contact data, and free-text company names are not sent by the lead event helper.
- The `form_submit` diagnostic is retained for continuity. Do not use it (enhanced measurement may also send it), an intent event, chatbot self-qualification, an ad CTA click, or `begin_checkout` as a verified enquiry.
- GA4 event parameter `lead_offer`: `us_owner_lead_audit`, `us_maintenance_pipeline_audit` or `us_scoped_quote`. This is offer intent, not verified location. An ordinary strategy request or unknown topic does not acquire an offer label.
- Campaign attribution continues to be stored with the CRM record via the existing first-touch/latest campaign fields. Do not send raw click IDs or form details as custom analytics dimensions. Do not use campaign tags on internal links.
- The CRM remains the source for received and sales-qualified leads. GA4 can undercount when a visitor blocks the tag, analytics cannot load, or a successful response reaches the browser only as an idempotent replay. Two genuine CRM records are distinct; browser deduplication does not merge them. The older conversational capture path, newsletter, WhatsApp and manual CRM intake are not measured by the website form receipt helper. Browser events do not send a second Meta Lead.

## Property setup and acceptance (not performed by deploying code)

For TechGeekStudio's GA4 property, check that `generate_lead` is the only primary enquiry key event and that there is no GTM/GA4 derived event sending it again. Register `lead_offer` as an event-scoped dimension for subsequent events. Confirm this on a preview or separate QA property with simulated receipts; do not pollute production sales or trigger outreach. Confirm new production events using naturally arriving public traffic only, reconcile aggregate GA4 and CRM counts, and document expected differences. Ads stay paused.

## Monthly split

Pull traffic acquisition (session channel and source/medium), landing page, device and country for each complete calendar month in the GA4 property's time zone. Capture sessions, engaged sessions, engagement rate, and `generate_lead` only, using the offer split once available. Report views of the not-found template by pathname and referring route separately; verify confirmed broken links before repairs. Use the CRM for non-test total/qualified counts per offer and compare only equivalent date ranges. Label small cohorts and rows with no data (not zero), and use a post-release date segment to avoid mixing reporting definitions.
