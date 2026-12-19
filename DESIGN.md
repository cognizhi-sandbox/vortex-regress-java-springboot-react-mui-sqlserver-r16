# Design

The frontend uses MUI for every component. Its look comes from one file, `design/tokens.mui.json`:
the palette, type and shape that `frontend/src/theme.ts` turns into the MUI theme. A design system
changes the look by replacing that file, not the components.

- Never write a colour, a font size or a radius in a component: use the theme (`color="primary"`,
  `variant="h2"`, `sx={{ borderRadius: 1 }}`).
- Lists of records use MUI X Data Grid; charts use MUI X Charts.
- Forms use React Hook Form with a Zod schema.

## Page frame and states

- Every page sits in one frame: a header, a 240px left navigation rail (current page highlighted, a link back to the landing page always present) and a footer. At narrow widths the rail collapses behind a menu button. Source of truth: `design/DESIGN-GUIDE.md`.
- Pages never draw their own chrome; they render inside the frame.
- Shared state frames are reused by every page: an empty frame that says what to do next, an error frame with a **Try again** button, and a loading indicator (`frontend/src/components/StateFrames.tsx`).
