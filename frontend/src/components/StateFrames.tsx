import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Paper from "@mui/material/Paper";
import SvgIcon from "@mui/material/SvgIcon";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

function Frame({
  tone,
  icon,
  title,
  message,
  children,
  ...rest
}: {
  tone: "primary" | "error";
  icon: ReactNode;
  title: string;
  message: string;
  children?: ReactNode;
  role?: string;
  "data-testid"?: string;
}) {
  return (
    <Paper
      variant="outlined"
      {...rest}
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        gap: 1.5,
        px: 3,
        py: 8,
      }}
    >
      <Box
        sx={{
          width: 56,
          height: 56,
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          bgcolor: `${tone}.light`,
          color: `${tone}.main`,
        }}
      >
        <SvgIcon
          sx={{ width: 28, height: 28 }}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {icon}
        </SvgIcon>
      </Box>
      <Typography variant="h2" sx={{ fontSize: "1.125rem" }}>
        {title}
      </Typography>
      <Typography color="text.secondary" sx={{ maxWidth: 440 }}>
        {message}
      </Typography>
      {children}
    </Paper>
  );
}

/** A page with nothing to show: a title, a sentence and an optional next step. */
export function EmptyFrame({
  title,
  message,
  action,
}: {
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <Frame
      tone="primary"
      data-testid="empty-frame"
      icon={
        <>
          <path d="M3 13l3-8h12l3 8v6H3z" />
          <path d="M3 13h5l1 3h6l1-3h5" />
        </>
      }
      title={title}
      message={message}
    >
      {action}
    </Frame>
  );
}

/** A page that failed to load, with a "Try again" control. */
export function ErrorFrame({ message, onRetry }: { message?: string; onRetry: () => void }) {
  return (
    <Frame
      tone="error"
      role="alert"
      data-testid="error-frame"
      icon={
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7.5v5.5M12 16.5h.01" />
        </>
      }
      title="We couldn't load this page"
      message={message ?? "Something went wrong on our side. Try again in a moment."}
    >
      <Button variant="contained" onClick={onRetry} sx={{ mt: 1 }}>
        Try again
      </Button>
    </Frame>
  );
}

/** A page still loading. */
export function LoadingFrame({ label = "Loading…" }: { label?: string }) {
  return (
    <Paper
      variant="outlined"
      role="status"
      aria-live="polite"
      aria-busy="true"
      sx={{ display: "flex", alignItems: "center", gap: 1.25, px: 2, py: 1.5 }}
    >
      <CircularProgress size={16} aria-hidden="true" />
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
    </Paper>
  );
}
