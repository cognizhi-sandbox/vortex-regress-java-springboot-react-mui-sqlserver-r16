import Typography from "@mui/material/Typography";

import { EmptyFrame } from "../components/StateFrames";

/** Placeholder until the record-time-entry capability replaces this body. */
export function RecordPage() {
  return (
    <>
      <Typography variant="h1" sx={{ fontSize: "1.5rem", lineHeight: 1.3, mb: 3 }}>
        Record a time entry
      </Typography>
      <EmptyFrame
        title="Nothing to record yet"
        message="Recording time entries is not available yet."
      />
    </>
  );
}
