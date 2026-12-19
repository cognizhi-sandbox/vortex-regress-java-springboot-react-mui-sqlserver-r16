import Typography from "@mui/material/Typography";

import { EmptyFrame } from "../components/StateFrames";

/** Placeholder until the review-entries capability replaces this body. */
export function ReviewPage() {
  return (
    <>
      <Typography variant="h1" sx={{ fontSize: "1.5rem", lineHeight: 1.3, mb: 3 }}>
        Review entries
      </Typography>
      <EmptyFrame
        title="No entries yet"
        message="Record the hours you worked on a date and they'll appear here, newest first."
      />
    </>
  );
}
