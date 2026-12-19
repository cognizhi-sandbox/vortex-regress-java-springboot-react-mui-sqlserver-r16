import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { Link } from "react-router";

import { ErrorFrame } from "../components/StateFrames";

/** Placeholder until the review-entries capability replaces this body. */
export function ReviewPage() {
  return (
    <>
      <Typography variant="h1" sx={{ fontSize: "1.5rem", lineHeight: 1.3 }}>
        Review entries
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
        Your entries, newest first, with total hours per day.
      </Typography>
      <ErrorFrame onRetry={() => undefined} message="Something went wrong on our side. Your saved entries are safe — try again in a moment." />
    </>
  );
}
