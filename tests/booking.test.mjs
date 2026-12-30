import { test } from "node:test";
import assert from "node:assert/strict";
import {
  availableSlots,
  saveAppointment,
  readAppointments,
} from "../src/booking.ts";

const now = new Date("2030-01-07T08:00:00");
test("a service must finish by 19:00", () => {
  assert.ok(availableSlots("2030-01-07", 30, [], now).includes("18:30"));
  assert.ok(!availableSlots("2030-01-07", 75, [], now).includes("18:00"));
});
test("sample bookings and their overlapping times are unavailable", () => {
  const slots = availableSlots("2030-01-07", 45, [], now);
  assert.ok(!slots.includes("10:00"));
  assert.ok(!slots.includes("10:30"));
  assert.ok(!slots.includes("11:00"));
  assert.ok(slots.includes("11:30"));
});
test("adjacent appointments are allowed and reserved appointments block overlaps", () => {
  const slots = availableSlots(
    "2030-01-07",
    30,
    [{ date: "2030-01-07", time: "09:00", serviceId: "signature" }],
    now,
  );
  assert.ok(!slots.includes("09:00"));
  assert.ok(!slots.includes("09:30"));
  assert.ok(slots.includes("10:00"));
});
test("closed days, past dates, invalid dates and elapsed times have no slots", () => {
  assert.deepEqual(availableSlots("2030-01-06", 30, [], now), []);
  assert.deepEqual(availableSlots("2030-01-13", 30, [], now), []);
  assert.deepEqual(availableSlots("2030-02-31", 30, [], now), []);
  assert.ok(
    !availableSlots(
      "2030-01-07",
      30,
      [],
      new Date("2030-01-07T12:01:00"),
    ).includes("12:00"),
  );
});
test("saving revalidates availability and prevents a duplicate reservation", async () => {
  let stored = "[]";
  globalThis.localStorage = {
    getItem: () => stored,
    setItem: (_key, value) => {
      stored = value;
    },
  };
  const appointment = {
    date: "2099-01-05",
    time: "09:00",
    serviceId: "signature",
  };
  await saveAppointment(appointment);
  assert.equal(readAppointments().length, 1);
  await assert.rejects(saveAppointment(appointment), /no longer available/);
  delete globalThis.localStorage;
});
test("malformed storage and storage denial surface recoverable errors", () => {
  globalThis.localStorage = { getItem: () => "{broken" };
  assert.throws(readAppointments, /storage is unavailable/);
  globalThis.localStorage = { getItem: () => '[{"date":"nonsense"}]' };
  assert.throws(readAppointments, /invalid data/);
  globalThis.localStorage = {
    getItem: () => {
      throw new Error("denied");
    },
  };
  assert.throws(readAppointments, /storage is unavailable/);
  delete globalThis.localStorage;
});
