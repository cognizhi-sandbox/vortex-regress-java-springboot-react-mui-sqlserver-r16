# PLAN — CGNZ93-T-0002 Bootstrap, landing page and shared site shell

Change: `cgnz93-i-0001-bootstrap-landing-page-and`. Read its design.md (D-SHELL-1..5) first.

## Objective
Frontend only. One shell (header, left rail, footer), one landing page, shared empty/error/loading frames.

## Steps
1. Boilerplate (tasks 1.1-1.2): keep tooling. Rewrite e2e/home.spec.ts to assert the landing page (it currently expects the Hello page).
2. Shell (3.1-3.2): rework `AppShell` from the top AppBar to header + permanent 240px left rail (Landing, Record a time entry, Review entries; NavLink highlights current) + footer. Keep Account, Sign in, Sign out. Mobile (390): rail collapses to a temporary Drawer behind a menu button, per MCK-4. Design guide wins over the old top bar (spec discrepancy 1).
3. Landing (2.1-2.2): add `pages/LandingPage.tsx` at `/` linking to `/record` and `/review`; delete HomePage and its test (it fetched a sample user, which the landing page must not: no personal data). Add placeholder `RecordPage`/`ReviewPage` at `/record` and `/review` rendering EmptyFrame so links work; later capabilities replace the bodies.
4. Frames (4.1-4.3): `components/StateFrames.tsx` with EmptyFrame, ErrorFrame (button "Try again" calling onRetry), LoadingFrame (CircularProgress with aria-label). Theme tokens only.
5. Tests: Vitest for AppShell landmarks (banner, navigation, contentinfo, main) with page content inside main (C-0003), frames (C-0004, C-0005), landing links (C-0001); Playwright e2e/shell.spec.ts: landing links and nav with Home link on /, /record, /review (C-0001, C-0002).

## File/module ownership
See the ticket description. No other file may change; no backend, schema or dependency change.

## Design reference
Mockups in artifacts/CGNZ93-S-0001/design/ (see MANIFEST.md): landing `/`, shell `/record`, empty `/review`, error state of any page; 1440 and 390 viewports. Render the route beside the mockup.

## Definition of Done
AC-1 to AC-5 of the ticket; app builds, unit suite and e2e suite green; CI already runs on vortex/** pushes and PRs, so no CI change.
