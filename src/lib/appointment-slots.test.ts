/// <reference types="bun" />
import { test, expect } from "bun:test";
import { availableAppointments, cosineSimilarity } from "../../supabase/functions/_shared/appointment-slots";
const input = { date: "2026-12-03", duration: 60, businessHours: { thursday: "09:00-17:00" }, employees: [], bookings: [], from: "09:00", to: "17:00", nowDate: "2026-12-02", nowTime: "19:00" };
test("recommendations exclude any overlapping appointment and respect full service duration", () => {
  const result = availableAppointments({ ...input, bookings: [{ booking_date: input.date, booking_time: "10:15", duration_minutes: 45, employee_id: null }] });
  expect(result.map(s => s.time)).not.toContain("09:30");
  expect(result.map(s => s.time)).not.toContain("10:00");
  expect(result.map(s => s.time)).toContain("11:00");
  expect(result.at(-1)?.time).toBe("16:00");
});
test("employee and group working hours constrain recommendations", () => {
  const employees = [{ id: "a", name: "A", working_hours: null, group_hours: { thursday: "12:00-14:00" } }];
  expect(availableAppointments({ ...input, employees }).map(s => s.time)).toEqual(["12:00", "12:30", "13:00"]);
});
test("employee conflicts do not block other employees but unassigned appointments block all", () => {
  const employees = ["a", "b"].map(id => ({ id, name: id, working_hours: null }));
  const bookings = [{ booking_date: input.date, booking_time: "09:00", duration_minutes: 60, employee_id: "a" }];
  expect(availableAppointments({ ...input, employees, bookings, to: "09:00" }).map(s => s.employeeId)).toEqual(["b"]);
  expect(availableAppointments({ ...input, employees, bookings: [{ ...bookings[0], employee_id: null }], to: "09:00" })).toEqual([]);
});
test("closed days and past Zagreb appointments are never recommended", () => {
  expect(availableAppointments({ ...input, businessHours: { thursday: "closed" } })).toEqual([]);
  expect(availableAppointments({ ...input, nowDate: input.date, nowTime: "16:00" })).toEqual([]);
});
test("semantic ranking uses cosine similarity", () => {
  expect(cosineSimilarity([1, 0], [1, 0])).toBe(1);
  expect(cosineSimilarity([1, 0], [0, 1])).toBe(0);
});