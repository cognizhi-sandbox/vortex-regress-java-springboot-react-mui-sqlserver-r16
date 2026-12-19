import { render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { expect, test, vi } from "vitest";

import { AppShell } from "../../../../frontend/src/components/AppShell";

vi.mock("../../../../frontend/src/auth/session", () => ({
  useSignIn: () => ({
    enabled: true,
    isLoading: false,
    isSignedIn: true,
    error: null,
    signIn: () => undefined,
    signOut: () => undefined,
  }),
}));

// case: CGNZ93-C-0003@v1
test("[CGNZ93-C-0003] page content renders inside the shared header, navigation and footer", () => {
  const router = createMemoryRouter([
    {
      element: <AppShell />,
      children: [{ path: "/", element: <h1>Test page</h1> }],
    },
  ]);
  render(<RouterProvider router={router} />);

  const header = screen.getByRole("banner");
  const nav = screen.getByRole("navigation");
  const footer = screen.getByRole("contentinfo");
  const main = screen.getByRole("main");

  expect(header).toBeTruthy();
  expect(nav).toBeTruthy();
  expect(footer).toBeTruthy();

  // The test page is the shell's child: it appears inside the main region, once, and the
  // header, navigation and footer are not part of it.
  expect(within(main).getByRole("heading", { name: "Test page" })).toBeTruthy();
  expect(screen.getAllByRole("heading", { name: "Test page" })).toHaveLength(1);
  expect(main.contains(header)).toBe(false);
  expect(main.contains(nav)).toBe(false);
  expect(main.contains(footer)).toBe(false);

  // Header and navigation come before the content, the footer after it.
  const before = Node.DOCUMENT_POSITION_FOLLOWING;
  expect(header.compareDocumentPosition(main) & before).toBeTruthy();
  expect(nav.compareDocumentPosition(main) & before).toBeTruthy();
  expect(main.compareDocumentPosition(footer) & before).toBeTruthy();
});
