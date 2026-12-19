import { fireEvent, render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { AppShell } from "./AppShell";

const signIn = vi.hoisted(() => ({
  state: {
    enabled: true,
    isLoading: false,
    isSignedIn: false,
    error: null as string | null,
    signIn: vi.fn<() => void>(),
    signOut: vi.fn<() => void>(),
  },
}));
vi.mock("../auth/session", () => ({ useSignIn: () => signIn.state }));

function shell() {
  const router = createMemoryRouter([
    { element: <AppShell />, children: [{ path: "/", element: <p>Home page</p> }] },
  ]);
  return render(<RouterProvider router={router} />);
}

describe("AppShell", () => {
  it("[CGNZ93-C-0003] renders the page inside the header, navigation and footer", () => {
    signIn.state = { ...signIn.state, enabled: true, isSignedIn: false, isLoading: false };
    shell();
    const main = screen.getByRole("main");
    expect(within(main).getByText("Home page")).toBeDefined();
    expect(screen.getByRole("banner")).toBeDefined();
    expect(screen.getByRole("contentinfo")).toBeDefined();
    const nav = screen.getByRole("navigation");
    expect(main.contains(nav)).toBe(false);
    expect(within(nav).getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/");
    expect(within(nav).getByRole("link", { name: "Record a time entry" })).toBeDefined();
    expect(within(nav).getByRole("link", { name: "Review entries" })).toBeDefined();
  });

  it("[CGNZ93-C-0002] marks the current page in the navigation", () => {
    shell();
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBe("page");
  });

  it("offers the provider when there is no session", async () => {
    signIn.state = { ...signIn.state, enabled: true, isSignedIn: false, isLoading: false };
    shell();
    expect(screen.getByText("Home page")).toBeDefined();
    expect(screen.queryByRole("button", { name: "Sign out" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(signIn.state.signIn).toHaveBeenCalled();
  });

  it("offers to leave during a session", async () => {
    signIn.state = { ...signIn.state, enabled: true, isSignedIn: true };
    shell();
    expect(screen.queryByRole("button", { name: "Sign in" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(signIn.state.signOut).toHaveBeenCalled();
  });

  it("offers neither while the answer is read, or with no provider", () => {
    signIn.state = { ...signIn.state, enabled: true, isSignedIn: false, isLoading: true };
    const { unmount } = shell();
    expect(screen.queryByRole("button", { name: "Sign in" })).toBeNull();
    unmount();
    signIn.state = { ...signIn.state, enabled: false, isLoading: false, isSignedIn: true };
    shell();
    expect(screen.queryByRole("button", { name: /Sign (in|out)/ })).toBeNull();
    expect(screen.getByRole("link", { name: "Account" })).toBeDefined();
  });
});
