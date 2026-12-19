import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { Link } from "react-router";

const AREAS = [
  {
    to: "/record",
    title: "Record a time entry",
    text: "Log the hours you worked on a date, with a short note. You can record more than one entry for the same day.",
    facts: ["Date", "Hours, up to 24", "Note"],
    go: "Record entry",
    tone: "primary",
  },
  {
    to: "/review",
    title: "Review entries",
    text: "See your entries newest first in a sortable table, with total hours per day charted and public holidays marked.",
    facts: ["Sortable table", "Hours per day", "Public holidays"],
    go: "Review entries",
    tone: "secondary",
  },
] as const;

/** The root route: what the product is for, and a way into each primary area. */
export function LandingPage() {
  return (
    <>
      <Box
        sx={{
          mb: 3,
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 3,
        }}
      >
        <Box>
          <Typography variant="h1" sx={{ fontSize: "1.5rem", lineHeight: 1.3 }}>
            Welcome to Time entries
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Record the hours you work and review them day by day.
          </Typography>
        </Box>
        <Button
          component={Link}
          to="/record"
          variant="contained"
          sx={{ textTransform: "none", flex: "none" }}
        >
          Record entry
        </Button>
      </Box>
      <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" } }}>
        {AREAS.map((area) => (
          <Paper
            key={area.to}
            variant="outlined"
            component={Link}
            to={area.to}
            sx={{
              p: 3,
              display: "flex",
              flexDirection: "column",
              gap: 1.5,
              color: "inherit",
              textDecoration: "none",
              "&:hover": { boxShadow: "0 4px 14px rgba(28,36,48,.08)" },
            }}
          >
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 1.25,
                bgcolor: `${area.tone}.light`,
                color: `${area.tone}.main`,
              }}
              aria-hidden="true"
            />
            <div>
              <Typography variant="h2" sx={{ fontSize: "1.125rem" }}>
                {area.title}
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                {area.text}
              </Typography>
            </div>
            <Typography variant="caption" color="text.secondary">
              {area.facts.join(" · ")}
            </Typography>
            <Typography sx={{ mt: "auto", pt: 1, color: "primary.main", fontWeight: 600 }}>
              {area.go} →
            </Typography>
          </Paper>
        ))}
      </Box>
    </>
  );
}
