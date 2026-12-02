export interface SpecialistService {
  color: string; badge: string; title: string; titleHighlight: string; metaTitle: string; description: string; subtitle: string;
  heroStats: { value: string; label: string }[]; services: { title: string; desc: string }[];
  process: { step: string; title: string; desc: string }[]; longForm: { heading: string; body: string[] }[]; faq: { q: string; a: string }[];
}
export type SpecialistSlug = "conversion-tracking" | "google-shopping" | "website-maintenance";
export const SPECIALIST_SERVICES: Record<SpecialistSlug, SpecialistService> = {
  "conversion-tracking": {
    "color": "#2563EB",
    "badge": "Measurement & Attribution",
    "title": "Conversion Tracking",
    "titleHighlight": "You Can Check.",
    "metaTitle": "Conversion Tracking & GA4 Setup Services India",
    "description": "GA4, Google Tag Manager, Google Ads conversions and ecommerce purchase tracking, with a measurement plan, event testing and documented handover.",
    "subtitle": "Know which campaigns bring enquiries and sales. We review your tags, agree what counts as a conversion and scope a setup or repair for your website, ads and CRM.",
    "heroStats": [
      {
        "value": "Plan",
        "label": "Meaningful Events"
      },
      {
        "value": "Test",
        "label": "Event Quality"
      },
      {
        "value": "Own",
        "label": "Your Accounts"
      }
    ],
    "services": [
      {
        "title": "GA4 & Google Tag Manager Setup",
        "desc": "Define events, key events and account access, with a documented container and naming plan your team can maintain."
      },
      {
        "title": "Google Ads Conversion Tracking",
        "desc": "Connect agreed lead and purchase actions to Google Ads; separate bidding conversions from diagnostic engagement events."
      },
      {
        "title": "Enhanced Conversions",
        "desc": "Review supported enhanced-conversion options, consent requirements and customer-data handling before agreeing implementation."
      },
      {
        "title": "Meta Pixel & Conversions API",
        "desc": "Scope browser and server events with matching event IDs and a deduplication test. Platform and integration compatibility are checked first."
      },
      {
        "title": "Ecommerce Purchase Validation",
        "desc": "Check transaction IDs, values, currencies and repeat order events so a refreshed confirmation page does not inflate reported orders."
      },
      {
        "title": "Offline & CRM Conversion Feedback",
        "desc": "Assess how qualified and won outcomes can return from your CRM to ad platforms, including identifiers, permissions and failure handling."
      },
      {
        "title": "Calls & WhatsApp Measurement",
        "desc": "Measure call and WhatsApp clicks separately from conversations or qualified leads; connected outcomes need additional integrations."
      },
      {
        "title": "Testing & Handover",
        "desc": "Document test cases, access ownership, consent behavior, known limitations and an optional maintenance scope."
      }
    ],
    "process": [
      {
        "step": "01",
        "title": "Review",
        "desc": "Inspect existing tags, platforms, consent setup and the business actions you need to measure."
      },
      {
        "step": "02",
        "title": "Agree the Plan",
        "desc": "Write an event specification, scope, access requirements and acceptance tests before implementation."
      },
      {
        "step": "03",
        "title": "Build & Validate",
        "desc": "Configure the approved integrations, test example actions and inspect duplicate and missing events."
      },
      {
        "step": "04",
        "title": "Handover",
        "desc": "Deliver the event map, test results and monitoring responsibilities in accounts your business controls."
      }
    ],
    "longForm": [
      {
        "heading": "What you receive from a tracking project",
        "body": [
          "A measurement plan connects each important business action to a clearly named event and an owner. It records which events are used for bidding and which are only diagnostic. A WhatsApp button click is evidence of a click, not proof that someone started a conversation or became a customer.",
          "The proposed scope includes an existing-setup review, configuration changes, event tests and a handover record. Access is granted through account invitations where supported. Work begins after compatibility, permissions and data-handling requirements are agreed."
        ]
      },
      {
        "heading": "One-time setup or repair, with optional monitoring",
        "body": [
          "Setup, repair and ongoing checks are different jobs. We quote the required work after reviewing your site platform, channels, consent configuration and CRM. Third-party subscriptions, server hosting and consent-management tools are separate where required.",
          "Before handover, the test log should cover a successful action, an incomplete action and a repeated action. For purchases, values, currency and transaction IDs are checked. For Meta browser/server implementations, the same event must not be recorded twice."
        ]
      },
      {
        "heading": "What the numbers can and cannot tell you",
        "body": [
          "GA4 and advertising reports need not match exactly: attribution, counting settings, consent, dates and reporting delays can differ. The objective is an explained measurement system with tested business events, rather than a promise that every dashboard will show the same total.",
          "A measurement repair does not guarantee lower acquisition costs or a particular return. It improves the evidence available for campaign decisions. Your sales team still needs to record whether enquiries were qualified and whether they became customers."
        ]
      }
    ],
    "faq": [
      {
        "q": "Do you offer GA4 setup without managing our ads?",
        "a": "Yes. We can scope a one-time setup or repair independently of campaign management. Existing account ownership and access are reviewed before a quote is agreed."
      },
      {
        "q": "Why do GA4 and Google Ads conversions differ?",
        "a": "They can use different attribution, counting settings, dates, consent signals and processing schedules. We inspect those settings and test the underlying events before treating a discrepancy as an error."
      },
      {
        "q": "Why are Meta conversions counted twice?",
        "a": "One possible cause is that browser and server copies of the same action lack matching event IDs. Repeated triggers are another cause. We test the actual integration rather than assume every discrepancy is deduplication."
      },
      {
        "q": "Can you track WhatsApp leads and phone calls?",
        "a": "We can measure supported click events. Actual conversations, answered calls and qualified outcomes require compatible call, messaging or CRM integrations and are scoped separately."
      },
      {
        "q": "How much does conversion tracking setup cost?",
        "a": "A quote follows a review of the website, platforms, event requirements and consent setup. One-time implementation, external tools and optional ongoing checks are itemised separately."
      },
      {
        "q": "What do you need before starting?",
        "a": "Your website URL, a list of meaningful business actions and access invitations to the relevant analytics, tag, advertising and CRM accounts. Do not send passwords in a contact form."
      }
    ]
  },
  "google-shopping": {
    "color": "#4338CA",
    "badge": "Ecommerce Paid Acquisition",
    "title": "Shopping Campaigns",
    "titleHighlight": "Built Around Your Store.",
    "metaTitle": "Google Shopping & Performance Max Management India",
    "description": "Google Shopping and Performance Max management: Merchant Center setup, feed optimization, disapproval diagnosis and purchase tracking for ecommerce stores.",
    "subtitle": "Start with your catalogue, margins and purchase tracking. We review Merchant Center and campaign readiness before recommending Standard Shopping, Performance Max or a scoped combination.",
    "heroStats": [
      {
        "value": "Feed",
        "label": "Catalogue Quality"
      },
      {
        "value": "Sales",
        "label": "Purchase Signals"
      },
      {
        "value": "Margin",
        "label": "Commercial Context"
      }
    ],
    "services": [
      {
        "title": "Merchant Center Setup",
        "desc": "Review business details, shipping, returns, website consistency and product-data requirements for your store."
      },
      {
        "title": "Product Feed Optimization",
        "desc": "Improve product titles, attributes, identifiers and variant structure against the actual catalogue and buyer intent."
      },
      {
        "title": "Disapproval Diagnosis",
        "desc": "Investigate item or account issues, fix supported causes and document review steps. Reinstatement cannot be guaranteed."
      },
      {
        "title": "Standard Shopping",
        "desc": "Plan a product-led campaign structure when its available controls fit the store, budget and learning objectives."
      },
      {
        "title": "Performance Max",
        "desc": "Scope product and asset groups, campaign goals and creative requirements after the feed and measurement baseline are reviewed."
      },
      {
        "title": "Purchase Tracking",
        "desc": "Validate purchase values, currencies and transaction IDs before using reported revenue to make budget decisions."
      },
      {
        "title": "Product & Margin Segmentation",
        "desc": "Review product economics, availability and fulfilment limits so a revenue-only view does not hide poor profitability."
      },
      {
        "title": "Reporting & Iteration",
        "desc": "Agree spend, sales, return definitions and a review cadence. Advertising spend stays separate from management fees."
      }
    ],
    "process": [
      {
        "step": "01",
        "title": "Readiness Review",
        "desc": "Check store policies, catalogue health, Merchant Center status and purchase measurement."
      },
      {
        "step": "02",
        "title": "Scope & Repair",
        "desc": "Agree feed work, tracking changes, campaign structure and any policy remediation before launch."
      },
      {
        "step": "03",
        "title": "Build & Check",
        "desc": "Prepare agreed campaigns and verify product eligibility, destination pages and event quality."
      },
      {
        "step": "04",
        "title": "Review & Improve",
        "desc": "Review product performance, availability, search demand and commercial outcomes using agreed definitions."
      }
    ],
    "longForm": [
      {
        "heading": "A feed and measurement review comes before budget expansion",
        "body": [
          "Shopping ads depend on accurate product information. Titles, prices, availability, identifiers and shipping details need to agree with the landing page and the actual store. A campaign rebuild cannot compensate for an inaccurate catalogue or an unusable checkout.",
          "We separate feed work, measurement work and campaign management in the scope. If the store is not ready, the first deliverable is a prioritised fix list. Ad spend is paid to Google separately and no traffic or return multiple is promised."
        ]
      },
      {
        "heading": "Standard Shopping and Performance Max serve different planning needs",
        "body": [
          "Campaign selection depends on catalogue size, conversion data, available creative, budget and your need for control. We explain the proposed mix and what will be measured before it launches, rather than label one campaign type the answer for every store.",
          "Your existing Shopping versus Performance Max article can support the decision, while this page owns the commercial management offer. Organic product visibility and category optimization remain part of ecommerce SEO, not a substitute for paid campaign management."
        ]
      },
      {
        "heading": "Pricing, evidence and account ownership",
        "body": [
          "The published Google Shopping setup offer starts at ₹20,000 one-time. Its deliverables are confirmed before work begins; substantial feed repairs, tracking projects, ongoing management and paid tools are quoted separately. Ad spend is excluded.",
          "Reports should identify the time period, spend, attributed revenue and any limitations such as returns or cancellations. A portfolio storefront demonstrates website work; it does not by itself establish campaign ROAS. Your business retains ownership of its store and advertising accounts."
        ]
      }
    ],
    "faq": [
      {
        "q": "Do you manage Google Shopping and Performance Max?",
        "a": "Both can be scoped after a review of the catalogue, feed, purchase tracking and goals. Standard Shopping is a distinct campaign option; it is not simply another name for Performance Max."
      },
      {
        "q": "Why are products disapproved in Merchant Center?",
        "a": "Possible causes include inconsistent prices or availability, missing attributes and website or policy issues. We investigate the specific diagnostics; account approval and review outcomes remain controlled by Google."
      },
      {
        "q": "Can you fix a product feed without taking over advertising?",
        "a": "Yes. Feed review and supported repairs can be quoted as a separate project, with clear boundaries around platform access, catalogue changes and ongoing monitoring."
      },
      {
        "q": "How much does Google Shopping management cost?",
        "a": "Published Shopping setup starts at ₹20,000 one-time. Ongoing management, substantial feed repairs, tracking and third-party tools are quoted after review. Ad spend is paid separately to Google."
      },
      {
        "q": "Do you guarantee a ROAS target?",
        "a": "No. Returns depend on margins, demand, pricing, fulfilment, tracking and competition. We agree targets and reporting definitions and explain observed outcomes without guaranteeing a return."
      },
      {
        "q": "What should I share for a store review?",
        "a": "Share the store URL, platform, catalogue size and current goals. We arrange account invitations for Merchant Center and Google Ads where needed; never place passwords in an enquiry."
      }
    ]
  },
  "website-maintenance": {
    "color": "#2563EB",
    "badge": "Website Care & Support",
    "title": "Keep Your Website",
    "titleHighlight": "Ready for Customers.",
    "metaTitle": "Website Maintenance Services & WordPress Care Plans India",
    "description": "Website maintenance for WordPress, WooCommerce and supported Next.js sites: update testing, backups, restore checks, monitoring and scoped support.",
    "subtitle": "Protect the website your business already depends on. We review its platform, hosting and integrations, then agree a care plan with clear responsibilities, exclusions and response targets.",
    "heroStats": [
      {
        "value": "Review",
        "label": "Existing Setup"
      },
      {
        "value": "Test",
        "label": "Before Updates"
      },
      {
        "value": "Restore",
        "label": "Recovery Plan"
      }
    ],
    "services": [
      {
        "title": "Website Takeover Review",
        "desc": "Inspect platform versions, hosting, source access and existing issues before accepting responsibility for an inherited site."
      },
      {
        "title": "WordPress Updates",
        "desc": "Scope core, plugin and theme updates, compatibility checks and a staging or backup plan before production changes."
      },
      {
        "title": "WooCommerce Care",
        "desc": "Check agreed product, cart, checkout, payment and shipping flows after relevant updates; never use real customer payments for a test without approval."
      },
      {
        "title": "Next.js Maintenance",
        "desc": "Assess supported dependency, build and deployment updates against repository access and the hosting environment."
      },
      {
        "title": "Backups & Restore Checks",
        "desc": "Agree backup location, retention, access and an actual restore test. A backup file alone is not proof of recoverability."
      },
      {
        "title": "Monitoring & Incident Triage",
        "desc": "Define what is monitored, how alerts are handled and when escalation is needed. Response coverage is agreed in the plan."
      },
      {
        "title": "Small Website Changes",
        "desc": "Specify any included content edits or small fixes, together with time limits and a separate quote process for larger work."
      },
      {
        "title": "Handover & Ownership",
        "desc": "Document access, change records, recovery steps and exclusions; your business keeps ownership of its domain, hosting and source."
      }
    ],
    "process": [
      {
        "step": "01",
        "title": "Assess",
        "desc": "Review access, platform health, business-critical flows and known issues."
      },
      {
        "step": "02",
        "title": "Agree Coverage",
        "desc": "Document supported components, change allowance, response targets and exclusions."
      },
      {
        "step": "03",
        "title": "Protect & Maintain",
        "desc": "Establish recovery steps, apply scoped updates and test the agreed customer journeys."
      },
      {
        "step": "04",
        "title": "Report",
        "desc": "Record changes, test outcomes, incidents and work that needs separate approval."
      }
    ],
    "longForm": [
      {
        "heading": "Can we maintain a website we did not build?",
        "body": [
          "Often, yes, after a takeover review. We need to understand the platform, custom code, hosting, licences and integrations before agreeing a maintenance scope. Existing malware, unsupported components or missing source access may require separate remediation first.",
          "WordPress and WooCommerce care focuses on updates and customer journeys. Supported Next.js work also depends on repository access, deployment ownership and the ability to reproduce a build. We do not accept every legacy platform without checking it."
        ]
      },
      {
        "heading": "What a maintenance plan should state",
        "body": [
          "A useful plan names the components covered, update process, backup retention, monitoring and response coverage. It should also identify who can approve a production change and how a failed update is rolled back. Response targets are agreed for the purchased plan; this page does not promise round-the-clock support.",
          "A website repair, redesign or new integration can exceed routine care. We quote those separately. Hosting, paid plugin or theme licences, third-party services and emergency remediation are excluded unless explicitly included in the agreed scope."
        ]
      },
      {
        "heading": "Price and recovery are agreed before work starts",
        "body": [
          "Monthly care and one-time support are quoted after the review. The quote distinguishes recurring maintenance, an initial cleanup and any paid infrastructure. There is no invented starting price or automatic subscription hidden in an enquiry.",
          "Acceptance includes a recorded update test and recovery procedure for the agreed environment. Test checkout and lead forms safely, confirm who owns the backup, and record what happens if access is lost. Maintenance reduces avoidable problems; it cannot guarantee that a site will never fail."
        ]
      }
    ],
    "faq": [
      {
        "q": "Can you maintain a website you did not build?",
        "a": "Often, after reviewing its source, platform, hosting and integrations. We identify unsupported components and existing problems before agreeing to a care plan."
      },
      {
        "q": "What is included in WordPress maintenance?",
        "a": "The agreed scope can include core, plugin and theme updates, compatibility checks, backups, restore testing, monitoring and a defined allowance for small changes. Exact coverage is recorded in your quote."
      },
      {
        "q": "Do you support WooCommerce and Next.js?",
        "a": "We review both. WooCommerce requires checkout and integration testing; Next.js requires reproducible builds, repository access and a supported deployment environment. Acceptance follows the takeover review."
      },
      {
        "q": "How much does website maintenance cost?",
        "a": "It depends on the platform, integrations, update workload and response coverage. Monthly care, initial remediation, hosting, licences and emergency work are itemised separately after review."
      },
      {
        "q": "Do you provide 24/7 support?",
        "a": "Only the coverage explicitly agreed in a plan applies. We confirm support hours, acknowledgement targets, escalation and emergency charges before work begins."
      },
      {
        "q": "Will I retain control of my website?",
        "a": "Yes. Your business keeps ownership of its domain, hosting and source. Access, backups, change records and a handover process are documented in the scope."
      }
    ]
  }
};
