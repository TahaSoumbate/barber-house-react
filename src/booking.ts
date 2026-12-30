export const services = [
  {
    id: "signature",
    name: "The Signature Cut",
    duration: 45,
    price: 150,
    icon: "scissors",
    description:
      "A tailored haircut, precise finish and styling that works beyond the chair.",
  },
  {
    id: "beard",
    name: "The Beard Ritual",
    duration: 30,
    price: 100,
    icon: "razor",
    description:
      "Careful shaping, clean edges and a warm towel for a well-kept beard.",
  },
  {
    id: "shave",
    name: "The Classic Shave",
    duration: 30,
    price: 120,
    icon: "clipper",
    description:
      "Slow things down with a traditional close shave and a soothing finish.",
  },
  {
    id: "full",
    name: "The Full Gentleman",
    duration: 75,
    price: 250,
    icon: "spark",
    description:
      "The complete experience. A signature haircut, beard care and the finishing touches.",
  },
];
export type Appointment = { date: string; time: string; serviceId: string };
const STORAGE_KEY = "barber-house-demo-v1";
export function todayISO(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}
const minutes = (time: string) =>
  Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
function isAppointment(item: unknown): item is Appointment {
  if (typeof item !== "object" || item === null) return false;
  const value = item as Record<string, unknown>;
  return (
    typeof value.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.date) &&
    typeof value.time === "string" &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(value.time) &&
    services.some((service) => service.id === value.serviceId)
  );
}
export function readAppointments(): Appointment[] {
  let raw: unknown;
  try {
    raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  } catch {
    throw new Error(
      "Demo storage is unavailable. Allow browser storage or clear this site’s demo data, then try again.",
    );
  }
  if (!Array.isArray(raw) || !raw.every(isAppointment))
    throw new Error(
      "Demo storage contains invalid data. Clear this site’s demo data, then try again.",
    );
  return raw;
}
export function availableSlots(
  date: string,
  duration: number,
  reservations: Appointment[] = [],
  now = new Date(),
): string[] {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    date < todayISO(now) ||
    !Number.isFinite(duration) ||
    duration <= 0
  )
    return [];
  const day = new Date(`${date}T12:00:00`);
  if (
    Number.isNaN(day.getTime()) ||
    todayISO(day) !== date ||
    day.getDay() === 0
  )
    return [];
  const occupied = [
    { start: 630, duration: 45 },
    { start: 900, duration: 60 },
    ...reservations
      .filter((item) => item.date === date)
      .map((item) => ({
        start: minutes(item.time),
        duration:
          services.find((service) => service.id === item.serviceId)?.duration ??
          45,
      })),
  ];
  const result: string[] = [];
  for (let start = 540; start + duration <= 1140; start += 30) {
    if (
      date === todayISO(now) &&
      start <= now.getHours() * 60 + now.getMinutes()
    )
      continue;
    if (
      occupied.some(
        (item) =>
          start < item.start + item.duration && start + duration > item.start,
      )
    )
      continue;
    result.push(
      `${String(Math.floor(start / 60)).padStart(2, "0")}:${String(start % 60).padStart(2, "0")}`,
    );
  }
  return result;
}
export async function getAvailability(
  date: string,
  duration: number,
): Promise<string[]> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return availableSlots(date, duration, readAppointments());
}
export async function saveAppointment(
  appointment: Appointment,
): Promise<Appointment> {
  const service = services.find((item) => item.id === appointment.serviceId);
  if (!service) throw new Error("Please choose a valid service.");
  const saved = readAppointments();
  if (
    !availableSlots(appointment.date, service.duration, saved).includes(
      appointment.time,
    )
  )
    throw new Error(
      "That time is no longer available. Please choose another time.",
    );
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...saved, appointment]));
  } catch {
    throw new Error(
      "Your browser could not save this demo. Allow site storage and try again.",
    );
  }
  return appointment;
}
