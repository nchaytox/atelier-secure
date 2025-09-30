const baseUrl = process.env.API_BASE_URL ?? "http://localhost:3000";

async function main() {
  console.log(`Running smoke tests against ${baseUrl}`);

  await assertOk(`${baseUrl}/healthz`, "Health check");
  await assertOk(`${baseUrl}/workshops`, "List workshops");

  const accessToken = process.env.TEST_ACCESS_TOKEN;
  if (!accessToken) {
    console.warn("Skipping booking smoke test (set TEST_ACCESS_TOKEN to enable)");
    return;
  }

  const headers = {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json",
  };

  const workshopsResponse = await fetch(`${baseUrl}/workshops`, { headers });
  const workshopsBody = await workshopsResponse.json();
  const workshopId = workshopsBody.data?.[0]?.id;
  if (!workshopId) {
    throw new Error("No workshops available for booking test");
  }

  const timeslotsResponse = await fetch(
    `${baseUrl}/timeslots?workshop_id=${workshopId}`,
    { headers },
  );
  const timeslotsBody = await timeslotsResponse.json();
  const timeslotId = timeslotsBody.data?.[0]?.id;
  if (!timeslotId) {
    throw new Error("No timeslots available for booking test");
  }

  const bookingResponse = await fetch(`${baseUrl}/bookings`, {
    method: "POST",
    headers,
    body: JSON.stringify({ timeslot_id: timeslotId }),
  });
  if (!bookingResponse.ok) {
    throw new Error(`Booking creation failed with status ${bookingResponse.status}`);
  }
  const { data: booking } = await bookingResponse.json();
  console.log(`Created booking ${booking.id}`);

  const cancelResponse = await fetch(`${baseUrl}/bookings/${booking.id}/cancel`, {
    method: "POST",
    headers,
  });
  if (!cancelResponse.ok) {
    throw new Error(`Booking cancellation failed with status ${cancelResponse.status}`);
  }

  console.log("Smoke test OK");
}

async function assertOk(url: string, label: string) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${label} failed with status ${response.status}`);
  }
  console.log(`${label} ✓`);
}

main().catch((error) => {
  console.error("Smoke test failed", error);
  process.exit(1);
});
