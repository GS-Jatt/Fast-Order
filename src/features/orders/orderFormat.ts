import { format, isToday } from "date-fns";

/** "Today, 7:42 PM" or "3 Dec 2026, 7:42 PM". */
export function formatPlacedAt(iso: string): string {
  const date = new Date(iso);
  return isToday(date)
    ? `Today, ${format(date, "h:mm a")}`
    : format(date, "d MMM yyyy, h:mm a");
}

/** The first 8 characters of the order's UUID, as people read them out. */
export function shortOrderId(id: string): string {
  return id.slice(0, 8).toUpperCase();
}
