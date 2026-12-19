import { render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { LandingPage } from "./LandingPage";

describe("LandingPage", () => {
  it("[CGNZ93-C-0001] introduces the product and links to every primary area", () => {
    const router = createMemoryRouter([{ path: "/", element: <LandingPage /> }]);
    render(<RouterProvider router={router} />);
    expect(screen.getByRole("heading", { level: 1 })).toBeDefined();
    const record = screen.getByRole("link", { name: /record a time entry/i });
    const review = screen.getByRole("link", { name: /review entries/i });
    expect(record.getAttribute("href")).toBe("/record");
    expect(review.getAttribute("href")).toBe("/review");
    expect(within(record).getByText(/log the hours/i)).toBeDefined();
  });
});
