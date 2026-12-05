#!/usr/bin/env bash
# Provider-neutral CI entrypoints. Only run in a disposable, credential-free checkout.
set -euo pipefail
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"
case "${1:-}" in
  social-install) cd social-autopilot; npm ci ;;
  social-test) cd social-autopilot; npm test ;;
  social-health) cd social-autopilot; npm run health ;;
  marketing-preview-test)
    base="${RUNNER_TEMP:-${AGENT_TEMPDIRECTORY:-${TMPDIR:-/tmp}}}"
    isolated="$(mktemp -d "$base/tgs-marketing-ci.XXXXXXXX")"
    trap 'rm -rf -- "$isolated"' EXIT
    preview="$root/integrations/marketing-preview"
    python3 -m venv "$isolated/core"
    python3 -m venv "$isolated/crawl"
    "$isolated/core/bin/python" -m pip install --disable-pip-version-check -r "$preview/requirements.lock"
    "$isolated/crawl/bin/python" -m pip install --disable-pip-version-check -r "$preview/requirements-crawl4ai.lock"
    npm ci --ignore-scripts --prefix "$preview"
    "$isolated/core/bin/python" -B -m unittest discover -s "$preview" -v
    "$isolated/crawl/bin/python" -c 'import importlib.util, sys; sys.exit(importlib.util.find_spec("crawl4ai") is None)'
    "$isolated/crawl/bin/python" -B -m unittest discover -s "$preview" -p 'test_research_capabilities.py' -v
    ;;
  frontend-install) cd frontend; npm ci ;;
  frontend-test) cd frontend; node --experimental-strip-types --test scripts/content-text.test.mjs scripts/lead-route.test.mjs scripts/meta-measurement.test.mjs scripts/meta-pixel-binding.test.mjs scripts/attribution-touch.test.mjs scripts/mailbox-connection.test.mjs scripts/mailbox-recovery.test.mjs scripts/production-smoke.test.mjs scripts/seo-regressions.test.mjs ;;
  frontend-typecheck) cd frontend; npx tsc --noEmit ;;
  frontend-lint) cd frontend; npx eslint app/about/AboutClient.tsx app/blog/BlogClient.tsx app/blog/[slug]/BlogPostClient.tsx app/contact/ContactClient.tsx app/page.tsx app/portfolio/PortfolioClient.tsx app/portfolio/[slug]/PortfolioDetailClient.tsx app/portfolio/page.tsx app/pricing/PricingClient.tsx app/pricing/page.tsx app/terms/page.tsx components/chatbot/ChatWidget.tsx components/common/ExitIntentPopup.tsx components/common/MetaMeasurement.tsx components/dashboard/MetaPilotPanel.tsx lib/meta-measurement.ts lib/meta-pixel-binding.ts lib/attribution-touch.ts lib/attribution.ts components/sections/BlogPreview.tsx components/sections/CtaBanner.tsx components/sections/HeroSection.tsx components/sections/MidPageCta.tsx components/sections/NewsletterSection.tsx components/sections/PricingTeaser.tsx components/sections/StatsSection.tsx components/sections/TermsAtGlance.tsx components/sections/TrustedBySection.tsx components/sections/WhyUsSection.tsx lib/business-terms.ts lib/content-text.ts lib/faq-data.ts app/dashboard/automation/page.tsx app/dashboard/leads/page.tsx app/dashboard/leads/[id]/LeadDetailClient.tsx lib/lead-route.ts app/dashboard/email-accounts/page.tsx app/dashboard/mailbox/page.tsx scripts/mailbox-connection.test.mjs scripts/mailbox-recovery.test.mjs ;;
  frontend-build)
    cd frontend
    # Keep the offline fixture origin available to the export assertions too.
    export NEXT_EXPORT=true NEXT_PUBLIC_BACKEND_URL=http://localhost:8000 NEXT_PUBLIC_SITE_URL=http://localhost:3001
    npm run build && node scripts/check-technology-pages.mjs && node scripts/check-public-page-ux.mjs && node scripts/check-public-forms.mjs
    ;;
  backend-guard) python3 -m unittest discover -s tests_deploy -v ;;
  backend-lint) cd backend; php -l ../scripts/release_guard.php ;;
  backend-install) cd backend; composer install --prefer-dist --no-progress --no-interaction ;;
  backend-env) cd backend; [[ ! -e .env && ! -L .env ]] || { echo "Refusing to overwrite .env" >&2; exit 1; }; cp .env.example .env ;;
  backend-key) cd backend; php artisan key:generate ;;
  backend-migrate) cd backend; DB_CONNECTION=sqlite php artisan migrate --force ;;
  backend-test) cd backend; DB_CONNECTION=sqlite php artisan test --log-junit junit.xml ;;
  backend-baseline) cd backend; php tests/baseline-check.php junit.xml tests/known-failures.txt ;;
  *) echo "Unknown CI phase; refusing to run" >&2; exit 64 ;;
esac


