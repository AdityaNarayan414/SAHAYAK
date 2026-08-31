# Comprehensive Button & Navigation Audit for SAHAYAK

## Goal Description

Perform a **complete, systematic audit** of every interactive element (buttons, links, cards, navigation items, icons, tabs, dropdowns, modals, forms, etc.) across the entire SAHAYAK application for **Student**, **Staff**, and **Admin** roles. Identify and report all broken, non‑functional, incorrect, or unauthorized interactions without modifying any source code.

## User Review Required

- **Test credentials** for each role (Student, Staff, Admin) to be used during the audit.
- Confirmation of the **base URL** for the running application (default `http://localhost:3000`).
- Whether the audit may use **automated browser tooling** (e.g., Playwright/Playwright‑test) or must be performed manually.
- Any **environment constraints** (e.g., ports already in use, required Docker containers, API keys) that need to be addressed before starting.
- Any **rate limits** or API quotas (e.g., Gemini API) that we need to be mindful of during the audit.
- Whether **mobile‑view testing** is required and which screen sizes should be covered.

> [!IMPORTANT]
> The audit will **not modify** any code. It will only read the UI, invoke APIs, and capture logs.

## Open Questions

1. Do you have pre‑created users for each role, or should the plan include steps to **seed test accounts**?
2. Should the audit run against the **local development environment** (Docker + `npm run dev`) or an already‑deployed instance?
3. Is it acceptable to use **Playwright** for scripted UI interactions, or would you prefer manual exploration via the `browser_subagent` tool?
4. Are there any **rate limits** or API quotas (e.g., Gemini API) that we need to be mindful of during the audit?
5. Do you want the audit to include **mobile‑view testing** (responsive breakpoints), and if so, which screen sizes should be covered?

## Proposed Approach

| Component | Action |
|---|---|
| `backend` | Ensure the PostgreSQL container (`sahayak-db`) is running and the database is seeded with test data. No code changes needed. |
| `frontend` | Start the Next.js dev server (`npm run dev`) on port 3000 (or configured `NEXT_PUBLIC_API_URL`). |
| Test Setup | Create a temporary **audit user script** (`scripts/audit-setup.ts`) to seed test users if they do not exist. |
| UI Automation | Add a **Playwright test suite** under `e2e/` that:
- Logs in as each role using the provided credentials.
- Iterates over every sidebar item, header element, and page component.
- Clicks each interactive element, captures navigation results, HTTP responses, and console errors.
- Records outcomes in a structured JSON report.
|
| Reporting | After test execution, a Node script will transform the JSON report into the markdown format required by the user (sections for Critical, High, Medium, Low, etc.). |
| Artifacts | The final report will be saved as `audit_report.md` in the workspace root and linked for the user. |

**No source files are modified**; only new scripts and test files are added in the `scripts/` and `e2e/` directories.

---

## Verification Plan

1. **Start Services** – Verify `docker ps` shows the PostgreSQL container, then run `npm run dev` for both backend (`npm run start:dev` in `backend`) and frontend.
2. **Run Setup Script** – Execute `node scripts/audit-setup.ts` and confirm test users exist (check via Prisma query).
3. **Execute Playwright Suite** – `npx playwright test` should complete without unhandled exceptions. Capture the generated JSON.
4. **Generate Report** – Run `node scripts/generate-audit-report.js` to produce `audit_report.md`.
5. **Manual Spot‑Check** – Open a few failing interactions in the browser to confirm the recorded errors match actual UI behavior.

If any step fails, the plan will be updated and the user will be prompted for clarification.

---

**Next Step:** Await your approval and clarification on the open questions before proceeding with the audit implementation.
