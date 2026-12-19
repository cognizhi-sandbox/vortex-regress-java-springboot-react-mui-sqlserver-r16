---
ticket: CGNZ93-T-0002
mockups: [CGNZ93-MCK-1, CGNZ93-MCK-2, CGNZ93-MCK-3, CGNZ93-MCK-4, CGNZ93-MCK-5, CGNZ93-MCK-6, CGNZ93-MCK-7, CGNZ93-MCK-8]
---
# Design check

Tokens changed to match the mockups: `body1` font size 14px (was 16px). Colours, font and radius already matched.
Built screens measured on the dev app (throwaway database, sign-in disabled), 1440 and 390.

Differences left, common to all six (reason):
- "Dana Whitfield", "DW", "Admin", "Sign out" missing, "Account" only in built: sample user data in the mockup; this environment has sign-in disabled and the shell shows Account / Sign in / Sign out controls instead.
- "Good morning, Dana" vs "Welcome to Time entries": the brief requires a landing page with no personal data.
- Admin tools card on the landing page not built: the brief says admin-only controls belong to Review entries and get no landing entry.
- Mobile: the avatar account button and sheet are replaced by text Account/Sign out buttons in the header; page height and positions follow from it (mobile mockups MCK-2, MCK-4, MCK-6 disagree with this by a few pixels of spacing).
- "Loading your entries…" (MCK-3, MCK-4): the mockup shows the shared loading state as sample; /record is a placeholder showing EmptyFrame, and LoadingFrame is built and unit-tested.
- Active nav item differs on MCK-3/4: the mockup shows /review active while measured at /record; the highlight works per route.
- Remaining box/position offsets of 1-16px (brand block, landing card copy width, empty frame text width): not closed.

## CGNZ93-MCK-1 · Landing page (/, 1440)
![mockup](design-check/CGNZ93-MCK-1-mockup.png) ![built](design-check/CGNZ93-MCK-1-built.png) ![diff](design-check/CGNZ93-MCK-1-diff.png)
Measured: 2.7% of pixels differ, 29 differences (first run: 38). Differences left: see common list.

## CGNZ93-MCK-2 · Landing page (/, 390)
![mockup](design-check/CGNZ93-MCK-2-mockup.png) ![built](design-check/CGNZ93-MCK-2-built.png) ![diff](design-check/CGNZ93-MCK-2-diff.png)
Measured: 15.4% of pixels differ, 38 differences. Differences left: see common list; the mobile landing copy for the area cards is shorter in the mockup ("Log the hours you worked on a date, with a short note."), ours uses the desktop copy.

## CGNZ93-MCK-3 · Site shell (/record, 1440)
![mockup](design-check/CGNZ93-MCK-3-mockup.png) ![built](design-check/CGNZ93-MCK-3-built.png) ![diff](design-check/CGNZ93-MCK-3-diff.png)
Measured: 1.8% of pixels differ, 17 differences. Differences left: see common list.

## CGNZ93-MCK-4 · Site shell (/record, 390)
![mockup](design-check/CGNZ93-MCK-4-mockup.png) ![built](design-check/CGNZ93-MCK-4-built.png) ![diff](design-check/CGNZ93-MCK-4-diff.png)
Measured: 4.7% of pixels differ, 21 differences. Differences left: see common list; the footer shows both lines here.

## CGNZ93-MCK-5 · Empty state (/review, 1440)
![mockup](design-check/CGNZ93-MCK-5-mockup.png) ![built](design-check/CGNZ93-MCK-5-built.png) ![diff](design-check/CGNZ93-MCK-5-diff.png)
Measured: 1.3% of pixels differ, 14 differences. Differences left: see common list.

## CGNZ93-MCK-6 · Empty state (/review, 390)
![mockup](design-check/CGNZ93-MCK-6-mockup.png) ![built](design-check/CGNZ93-MCK-6-built.png) ![diff](design-check/CGNZ93-MCK-6-diff.png)
Measured: 10.4% of pixels differ, 20 differences. Differences left: see common list.

## CGNZ93-MCK-7 · Error state (ErrorFrame shown on /review, temporarily, 1440)
![mockup](design-check/CGNZ93-MCK-7-mockup.png) ![built](design-check/CGNZ93-MCK-7-built.png) ![diff](design-check/CGNZ93-MCK-7-diff.png)
Measured: 1.5% of pixels differ, 17 differences (first run: 18, "TRY AGAIN" fixed by the button token `textTransform: none`).
Differences left: common list above; title "We couldn't load this page" vs "We couldn't load your entries" (the fixed ErrorFrame contract has no title, so it is generic); the request ID line is not built (ErrorFrame({message?, onRetry}) carries none and no request ID exists yet).

## CGNZ93-MCK-8 · Error state (390)
![mockup](design-check/CGNZ93-MCK-8-mockup.png) ![built](design-check/CGNZ93-MCK-8-built.png) ![diff](design-check/CGNZ93-MCK-8-diff.png)
Measured: 10.8% of pixels differ, 22 differences. Differences left: as MCK-7 and the mobile list above.

Tokens also changed: `button` textTransform none. The error frame was measured by rendering it on /review temporarily; that change is not committed.
