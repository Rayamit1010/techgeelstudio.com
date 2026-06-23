# A/B Testing — how it works

Lightweight, flag-based experiments for the static site. No external service.

## Add an experiment (2 ways)

**Hook** (when the variant changes text/props):
```tsx
import { useExperiment } from "@/components/common/Experiment";
import { trackExperimentClick } from "@/lib/analytics";

const v = useExperiment("pricing_cta", ["control", "v1"]);   // first = control
const label = v === "v1" ? "Start free" : "Get started";
// fire a conversion when they act:
<button onClick={() => trackExperimentClick("pricing_cta", v)}>{label}</button>
```

**Component** (when variants are whole blocks):
```tsx
import { Experiment } from "@/components/common/Experiment";
<Experiment name="hero_layout" variants={{ control: <HeroA/>, v1: <HeroB/> }} />
```

## How assignment works
- Each visitor gets a stable id in `localStorage` (`tgs_vid`).
- Variant = `hash(visitorId + experimentName) % variants.length` → **sticky** per visitor, **even** split.
- SSR + first client paint always render `variants[0]` (the control), then the real variant swaps in on mount — so there is **no hydration mismatch** and the control is what's in the static HTML (good for SEO/no-JS).

## Reading results (the "admin readout")
Everything goes to **GA4** — no separate dashboard to maintain:
- Exposure: `experiment_view` with params `{ experiment, variant }` (fires once per session).
- Conversion: whatever you wire `trackExperimentClick(name, variant)` to (default event `cta_click`).

In GA4 → Explore, build a free-form report with dimension **`variant`** (custom event param) and compare `experiment_view` count vs the conversion count per variant. Register `experiment` and `variant` as custom dimensions in GA4 Admin once so they're selectable.

## QA / preview a variant
Append `?exp_<name>=<variant>` to any URL, e.g.
`/?exp_hero_primary_cta=v1` forces the `v1` hero CTA for you.

## Live experiments
- `hero_primary_cta` — homepage hero primary button: `control` = "Get Free Audit", `v1` = "Claim My Free Audit".
- `pricing_cta` — pricing plan CTAs: `control` = "Get Started →", `v1` = "Start Free Consultation →".
- `cta_banner_cta` — global CTA-banner submit button (on most pages): `control` = "Get My Growth Audit →", `v1` = "Book My Free Strategy Call →". Conversion event: `lead_submit`.
