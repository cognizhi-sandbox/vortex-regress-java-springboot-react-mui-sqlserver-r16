import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { EmptyFrame, ErrorFrame, LoadingFrame } from "./StateFrames";

describe("StateFrames", () => {
  it("[CGNZ93-C-0004] renders the shared empty frame with its title, message and action", () => {
    render(
      <EmptyFrame
        title="No entries yet"
        message="Record some hours."
        action={<button>Go</button>}
      />,
    );
    expect(screen.getByTestId("empty-frame")).toBeDefined();
    expect(screen.getByRole("heading", { name: "No entries yet" })).toBeDefined();
    expect(screen.getByText("Record some hours.")).toBeDefined();
    expect(screen.getByRole("button", { name: "Go" })).toBeDefined();
  });

  it("[CGNZ93-C-0005] renders the shared error frame and retries on Try again", () => {
    const onRetry = vi.fn<() => void>();
    render(<ErrorFrame onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("[CGNZ93-C-0005] shows a custom error message", () => {
    render(<ErrorFrame message="Boom happened" onRetry={() => undefined} />);
    expect(screen.getByText("Boom happened")).toBeDefined();
  });

  it("[CGNZ93-C-0004] renders a loading frame with a label", () => {
    render(<LoadingFrame label="Loading your entries" />);
    expect(screen.getByRole("status")).toBeDefined();
    expect(screen.getByText("Loading your entries")).toBeDefined();
  });
});
