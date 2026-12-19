import { test, expect } from "@playwright/test";

// Contract test for notification.v1: POST /v1/notifications.
// Calls the stub at VORTEX_STUB_URL_NOTIFICATION_V1, which checks each request against the contract.
const base = process.env.VORTEX_STUB_URL_NOTIFICATION_V1;

test.describe("notification.v1 POST /v1/notifications", () => {
  test.skip(!base, "VORTEX_STUB_URL_NOTIFICATION_V1 is not set");

  test("202 accepts a notification with all fields and returns an id", async ({ request }) => {
    const res = await request.post(`${base}/v1/notifications`, {
      data: { event: "time_entry_saved", subject: "user-1", entryId: "42" },
    });
    expect(res.status()).toBe(202);
    const body = await res.json();
    expect(typeof body.id).toBe("string");
  });

  test("202 accepts a notification with only the required fields", async ({ request }) => {
    const res = await request.post(`${base}/v1/notifications`, {
      data: { event: "time_entry_saved", subject: "user-1" },
    });
    expect(res.status()).toBe(202);
    const body = await res.json();
    expect(typeof body.id).toBe("string");
  });
});
