import type { ContentItem } from "@/types/content";
import { toDateInput } from "./format";

/**
 * Susun satu bulan menjadi deretan hari, mulai Senin.
 * null = kotak kosong sebelum tanggal 1 atau sesudah akhir bulan.
 * @param monthKey format "YYYY-MM"
 */
export function buildMonthGrid(monthKey: string): (string | null)[] {
  const [year, month] = monthKey.split("-").map(Number);
  // Tanggal 0 di bulan berikutnya = hari terakhir bulan ini.
  const dayCount = new Date(year, month, 0).getDate();
  // getDay(): Minggu = 0. Digeser supaya Senin = 0.
  const leading = (new Date(year, month - 1, 1).getDay() + 6) % 7;

  const cells: (string | null)[] = Array(leading).fill(null);
  for (let day = 1; day <= dayCount; day++) {
    cells.push(`${monthKey}-${String(day).padStart(2, "0")}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

/** Geser "YYYY-MM" sebanyak n bulan (boleh negatif). */
export function shiftMonth(monthKey: string, n: number): string {
  const [year, month] = monthKey.split("-").map(Number);
  return toDateInput(new Date(year, month - 1 + n, 1)).slice(0, 7);
}

/** Tanggal di kalender: hari tayang jika sudah tayang, selain itu jadwalnya. */
export function calendarDate(
  item: Pick<ContentItem, "workflow_stage" | "published_at" | "planned_date">,
): string | null {
  if (item.workflow_stage === "published" && item.published_at) {
    return toDateInput(new Date(item.published_at));
  }
  return item.planned_date;
}

/** Kelompokkan konten per tanggal. */
export function groupByDate(items: ContentItem[]): Map<string, ContentItem[]> {
  const out = new Map<string, ContentItem[]>();
  for (const item of items) {
    const date = calendarDate(item);
    if (!date) continue;
    const list = out.get(date);
    if (list) list.push(item);
    else out.set(date, [item]);
  }
  return out;
}
