import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import SvgIcon from "@mui/material/SvgIcon";
import Typography from "@mui/material/Typography";
import { NavLink, Outlet } from "react-router";

import { useSignIn } from "../auth/session";

const APP_NAME = "Time entries";

const NAV_ITEMS = [
  {
    to: "/",
    label: "Home",
    short: "Home",
    end: true,
    icon: (
      <>
        <path d="M3 11l9-7 9 7" />
        <path d="M5 10v10h14V10" />
        <path d="M10 20v-6h4v6" />
      </>
    ),
  },
  {
    to: "/record",
    label: "Record a time entry",
    short: "Record",
    end: false,
    icon: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M8 9h8M8 13h5" />
        <path d="M15 16l1.5 1.5L20 14" />
      </>
    ),
  },
  {
    to: "/review",
    label: "Review entries",
    short: "Review",
    end: false,
    icon: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M3 9h18M9 9v11" />
      </>
    ),
  },
];

const strokeIcon = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/**
 * The frame every page sits in: header, global navigation (a 240px left rail, a bottom bar on a
 * phone), the account controls, the page content and the footer.
 */
export function AppShell() {
  const signIn = useSignIn();
  const appName = APP_NAME;
  return (
    <Box
      sx={(theme) => ({
        minHeight: "100vh",
        display: "grid",
        bgcolor: "background.default",
        gridTemplateColumns: "1fr auto",
        gridTemplateRows: "56px 1fr 64px",
        gridTemplateAreas: '"header account" "content content" "nav nav"',
        [theme.breakpoints.up("md")]: {
          gridTemplateColumns: "240px 1fr",
          gridTemplateRows: "64px auto 1fr",
          gridTemplateAreas: '"header content" "nav content" "account content"',
        },
      })}
    >
      <Box
        component="header"
        sx={(theme) => ({
          gridArea: "header",
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          px: 2,
          bgcolor: "background.paper",
          borderBottom: 1,
          borderColor: "divider",
          [theme.breakpoints.up("md")]: { px: 2.5, borderRight: 1 },
        })}
      >
        <Box
          component={NavLink}
          to="/"
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            color: "text.primary",
            textDecoration: "none",
            fontWeight: 700,
            fontSize: "1rem",
          }}
        >
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: 1,
              bgcolor: "primary.main",
              color: "primary.contrastText",
              display: "grid",
              placeItems: "center",
            }}
          >
            <SvgIcon sx={{ width: 16, height: 16 }} viewBox="0 0 24 24" {...strokeIcon}>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </SvgIcon>
          </Box>
          {appName}
        </Box>
      </Box>

      <Box
        component="nav"
        aria-label="Main navigation"
        sx={(theme) => ({
          gridArea: "nav",
          bgcolor: "background.paper",
          borderTop: 1,
          borderColor: "divider",
          display: "flex",
          justifyContent: "space-around",
          alignItems: "stretch",
          position: "sticky",
          bottom: 0,
          [theme.breakpoints.up("md")]: {
            position: "static",
            borderTop: 0,
            borderRight: 1,
            flexDirection: "column",
            justifyContent: "flex-start",
            alignItems: "stretch",
            px: 1.5,
            pt: 2,
          },
        })}
      >
        <Typography
          variant="caption"
          sx={{
            display: { xs: "none", md: "block" },
            fontWeight: 600,
            color: "text.secondary",
            px: 1,
            pb: 0.75,
          }}
        >
          Workspace
        </Typography>
        {NAV_ITEMS.map((item) => (
          <Box
            key={item.to}
            component={NavLink}
            to={item.to}
            end={item.end}
            aria-label={item.label}
            sx={(theme) => ({
              display: "flex",
              flex: 1,
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 0.25,
              fontSize: "0.75rem",
              fontWeight: 500,
              color: "text.secondary",
              textDecoration: "none",
              "&:hover": { bgcolor: "action.hover", color: "text.primary" },
              "&.active": { color: "primary.dark", fontWeight: 600 },
              [theme.breakpoints.up("md")]: {
                flex: "none",
                flexDirection: "row",
                justifyContent: "flex-start",
                gap: 1.5,
                height: 40,
                px: 1.5,
                mb: 0.25,
                borderRadius: 1,
                fontSize: "0.875rem",
                "&.active": { bgcolor: "primary.light", color: "primary.dark", fontWeight: 600 },
              },
            })}
          >
            <SvgIcon sx={{ width: 20, height: 20 }} viewBox="0 0 24 24" {...strokeIcon}>
              {item.icon}
            </SvgIcon>
            <Box component="span" sx={{ display: { xs: "inline", md: "none" } }} aria-hidden="true">
              {item.short}
            </Box>
            <Box component="span" sx={{ display: { xs: "none", md: "inline" } }} aria-hidden="true">
              {item.label}
            </Box>
          </Box>
        ))}
      </Box>

      <Box
        sx={(theme) => ({
          gridArea: "account",
          display: "flex",
          alignItems: "center",
          gap: 0.5,
          px: 1,
          bgcolor: "background.paper",
          borderBottom: 1,
          borderColor: "divider",
          [theme.breakpoints.up("md")]: {
            borderBottom: 0,
            borderTop: 1,
            borderRight: 1,
            alignSelf: "end",
            flexWrap: "wrap",
            p: 1.5,
          },
        })}
      >
        <Button
          component={NavLink}
          to="/account"
          size="small"
          color="inherit"
          sx={{ textTransform: "none" }}
        >
          Account
        </Button>
        {signIn.enabled && signIn.isSignedIn && (
          <Button
            size="small"
            color="inherit"
            sx={{ textTransform: "none" }}
            onClick={signIn.signOut}
          >
            Sign out
          </Button>
        )}
        {signIn.enabled && !signIn.isSignedIn && !signIn.isLoading && (
          <Button
            size="small"
            variant="contained"
            sx={{ textTransform: "none" }}
            onClick={signIn.signIn}
          >
            Sign in
          </Button>
        )}
      </Box>

      <Box
        sx={{
          gridArea: "content",
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          px: { xs: 2, md: 4 },
          pt: 3,
        }}
      >
        <Box component="main" sx={{ flex: 1, width: "100%", maxWidth: 1104, mx: "auto" }}>
          <Outlet />
        </Box>
        <Box
          component="footer"
          sx={{
            width: "100%",
            maxWidth: 1104,
            mx: "auto",
            mt: 4,
            pt: 2,
            pb: 2.5,
            borderTop: 1,
            borderColor: "divider",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: 1,
            color: "text.secondary",
            fontSize: "0.75rem",
          }}
        >
          <span>{appName} · Signed in with Microsoft Entra ID</span>
          <span>{appName} is for recording and reviewing hours worked.</span>
        </Box>
      </Box>
    </Box>
  );
}
