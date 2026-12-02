export type WorkingHours = Record<string, unknown> | null;
export interface BusyAppointment {
  booking_date: string;
  booking_time: string;
  employee_id: string | null;
  duration_minutes: number;
}
export interface SlotEmployee {
  id: string;
  name: string;
  working_hours: WorkingHours;
  group_hours?: WorkingHours;
}
export interface SuggestedSlot {
  date: string;
  time: string;
  employeeId: string | null;
  employeeName: string | null;
}

export function workingHours(value: unknown): WorkingHours {
  return value && typeof value === "object" && !Array.isArray(value) ? Object.fromEntries(Object.entries(value)) : null;
}
const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
export function minutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}
function windowFor(hours: WorkingHours, day: string): [number, number] | null {
  const value = hours?.[day];
  if (typeof value !== "string" || !/^\d{2}:\d{2}-\d{2}:\d{2}$/.test(value)) return null;
  const [from, to] = value.split("-").map(minutes);
  return Number.isFinite(from) && to > from ? [from, to] : null;
}

export function availableAppointments(input: {
  date: string; duration: number; businessHours: WorkingHours;
  employees: SlotEmployee[]; bookings: BusyAppointment[];
  from: string; to: string; nowDate: string; nowTime: string;
}): SuggestedSlot[] {
  if (input.date < input.nowDate || input.duration <= 0) return [];
  const day = days[new Date(`${input.date}T12:00:00Z`).getUTCDay()];
  const businessWindow = windowFor(input.businessHours, day);
  if (!businessWindow) return [];
  const staff: (SlotEmployee | null)[] = input.employees.length ? input.employees : [null];
  const slots: SuggestedSlot[] = [];
  for (const employee of staff) {
    const ownHours = employee?.working_hours ?? employee?.group_hours;
    const staffWindow = ownHours ? windowFor(ownHours, day) : businessWindow;
    if (!staffWindow) continue;
    const start = Math.ceil(Math.max(businessWindow[0], staffWindow[0], minutes(input.from)) / 30) * 30;
    const end = Math.min(businessWindow[1], staffWindow[1]);
    for (let time = start; time + input.duration <= end && time <= minutes(input.to); time += 30) {
      if (input.date === input.nowDate && time <= minutes(input.nowTime)) continue;
      const conflict = input.bookings.some(b => b.booking_date === input.date &&
        (!employee || !b.employee_id || b.employee_id === employee.id) &&
        time < minutes(b.booking_time) + b.duration_minutes && time + input.duration > minutes(b.booking_time));
      if (!conflict) slots.push({ date: input.date, time: `${Math.floor(time / 60)}`.padStart(2, "0") + ":" + `${time % 60}`.padStart(2, "0"), employeeId: employee?.id ?? null, employeeName: employee?.name ?? null });
    }
  }
  return slots.sort((a, b) => a.time.localeCompare(b.time));
}

export function cosineSimilarity(a: number[], b: number[]) {
  if (!a.length || a.length !== b.length) return 0;
  let dot = 0, aa = 0, bb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; aa += a[i] ** 2; bb += b[i] ** 2; }
  return aa && bb ? dot / Math.sqrt(aa * bb) : 0;
}