import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { Link } from "react-router";

import { EmptyFrame } from "../components/StateFrames";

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
      <EmptyFrame
        title="No entries yet"
        message="Record the hours you worked on a date and they'll appear here, newest first, with your hours per day charted."
        action={
          <Button
            component={Link}
            to="/record"
            variant="contained"
            sx={{ mt: 1, textTransform: "none" }}
          >
            Record entry
          </Button>
        }
      />
    </>
  );
}
