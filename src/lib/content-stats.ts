import type { ContentItem } from "@/types/content";
import { isOverdue } from "./format";

/**
 * Konten "terlewat" = jadwalnya sudah lewat dan BELUM tayang.
 * Status "Siap Publikasi" tetap terlewat, karena siap belum berarti tayang.
 */
export function isLate(
  item: Pick<ContentItem, "planned_date" | "workflow_stage">,
): boolean {
  return item.workflow_stage !== "published" && isOverdue(item.planned_date);
}

/**
 * Status untuk laporan. Saat dipublikasi, production_status di database
 * dibiarkan (mis. tetap "Siap Publikasi"), jadi tahapnya yang dipakai.
 */
export function displayStatus(
  item: Pick<ContentItem, "production_status" | "workflow_stage">,
): string {
  return item.workflow_stage === "published"
    ? "Dipublikasi"
    : item.production_status;
}
