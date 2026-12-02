# Agent capability and dashboard audit

Date: 2026-10-26

## Scope

This review covers the registered agent fleet, the least-privilege registry in `backend/config/agents.php`, the dashboard agent directory, and the dashboard API response used to render it. It is a static implementation review; production credentials and authenticated dashboard workflows were not exercised locally.

## Findings

- The registry is organized into 13 departments and includes the implemented specialist and manager classes rather than speculative agents.
- Permission metadata is now exposed by the dashboard API as `capabilities`, together with the configured autonomy level and a derived health state (`healthy`, `attention`, or `disabled`). This keeps the dashboard’s operational view tied to the same registry the backend uses.
- The dashboard now supports text search across agent name, key, description, and department; health filtering; an explicit result count; and a resettable empty state.
- Agent cards are keyboard-operable and expose pressed state and labels for assistive technology. Run and enable controls have explicit accessible names.
- Autonomy and capability-count badges make the safety boundary visible without requiring a user to open each agent’s configuration panel.

## Safety observations

- Outbound, publishing, and money-related agents are represented as approval-gated autonomy `B` entries in the registry. The dashboard displays that level but does not grant new permissions.
- Disabled agents remain visible and filterable, which avoids silently hiding dormant workflows from operators.
- Health is derived from enablement and the latest recorded run status. A passing status means “no recorded failure,” not proof that an external integration is reachable; the existing health monitor remains the source for deeper liveness checks.

## Validation and follow-up

- Frontend TypeScript compilation and production build are required before merge.
- Backend PHP syntax is checked locally. PHPUnit requires the repository’s Composer dependencies, which are not installed in this workspace; CI must run the complete backend suite after `composer install`.
- Authenticated browser testing should cover search, each health filter, keyboard selection, toggle/run controls, and a failed-agent fixture before the next operational release.
- Future hardening: add a CI registry consistency check that compares every concrete `app/Agents/*Agent.php` implementation with department and permission metadata, then fails on an unclassified agent.
