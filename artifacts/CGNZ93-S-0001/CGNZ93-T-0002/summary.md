# Summary — CGNZ93-T-0002

Frontend only. AppShell is now header + 240px left rail (bottom bar at 390px) + footer; LandingPage at `/`; placeholder `/record` and `/review`; shared `EmptyFrame`, `ErrorFrame` ("Try again"), `LoadingFrame` in `components/StateFrames.tsx`. HomePage (sample user fetch) removed. Token change: `body1` 14px.

Files: `App.tsx`, `components/AppShell.tsx`, `components/StateFrames.tsx`, `pages/{LandingPage,RecordPage,ReviewPage}.tsx` and tests, `e2e/home.spec.ts`, `e2e/shell.spec.ts`, `design/tokens.mui.json`.

AC coverage: landing links (LandingPage test, e2e); navigation with Home on every page (AppShell test, e2e/shell); shell landmarks (AppShell test C-0003); empty frame and error frame with retry (StateFrames tests).

Deviations: mobile uses a bottom nav as MCK-4 shows, not the PLAN's drawer. C-0005's locked e2e test is deferred to CGNZ93-I-0003 (needs the Review page's data load). Design differences are listed in design-check.md.

Verification: `npm run typecheck`, `npm run lint`, `npm test` (48 passed), `npm run format:check`, `npm run test:e2e` (5 passed).

CODE-REVIEW: self-review — sub-agent not run; checked the diff against the ACs and mockups, fixed the app-name source (constant instead of document.title) and button casing.
