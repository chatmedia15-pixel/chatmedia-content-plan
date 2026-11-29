import { useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Edit, Eye, Trash2 } from "lucide-react";
import { BrandDot, Card, Pill, Select } from "@/components/ui";
import { BRANDS, PRODUCTION_STATUSES, statusStyle } from "@/lib/constants";
import { displayStatus, isLate } from "@/lib/content-stats";
import { thisMonthKey, today } from "@/lib/date";
import { brandColor, brandName, cx, fmtDateFull, monthLabel } from "@/lib/format";
import { buildMonthGrid, groupByDate, shiftMonth } from "@/lib/month-grid";
import { useContentItems } from "@/hooks/useContentItems";
import type { ContentItem } from "@/types/content";

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const MAX_CHIPS = 3;

interface MonthViewProps {
  /** Konten tahap kalender (belum tayang) */
  scheduled: ContentItem[];
  scheduledLoading: boolean;
  scheduledError: boolean;
  onDetail: (item: ContentItem) => void;
  onEdit: (item: ContentItem) => void;
  onStatusChange: (item: ContentItem, status: string) => void;
  onPublish: (item: ContentItem) => void;
  onDelete: (item: ContentItem) => void;
  /** Perubahan status yang sedang disimpan */
  savingStatus: { id: string; status: string } | null;
}

export function MonthView({
  scheduled,
  scheduledLoading,
  scheduledError,
  onDetail,
  onEdit,
  onStatusChange,
  onPublish,
  onDelete,
  savingStatus,
}: MonthViewProps) {
  const [month, setMonth] = useState(thisMonthKey);
  const [selected, setSelected] = useState<string | null>(today);
  const [brand, setBrand] = useState("all");

  const publishedQuery = useContentItems({ workflow_stage: "published" });

  const visible = useMemo(
    () =>
      [...scheduled, ...(publishedQuery.data ?? [])].filter(
        (it) => brand === "all" || it.brand_id === brand,
      ),
    [scheduled, publishedQuery.data, brand],
  );
  const byDate = useMemo(() => groupByDate(visible), [visible]);
  const cells = useMemo(() => buildMonthGrid(month), [month]);

  const todayKey = today();
  const undated = visible.filter(
    (it) => it.workflow_stage === "calendar" && !it.planned_date,
  ).length;
  const selectedItems = selected ? (byDate.get(selected) ?? []) : [];

  function goTo(nextMonth: string) {
    setMonth(nextMonth);
    // Pilihan hari dari bulan lain dilepas supaya daftar di bawah tidak membingungkan.
    setSelected(nextMonth === todayKey.slice(0, 7) ? todayKey : null);
  }

  if (scheduledLoading || publishedQuery.isLoading) {
    return <Card className="p-12 text-center text-sm text-sub">Memuat…</Card>;
  }
  if (scheduledError || publishedQuery.isError) {
    return (
      <Card className="p-12 text-center text-sm text-danger">
        Gagal memuat konten. Muat ulang halaman untuk mencoba lagi.
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="p-3 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <button
              onClick={() => goTo(shiftMonth(month, -1))}
              aria-label="Bulan sebelumnya"
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-line text-sub transition hover:bg-slate-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h2
              aria-live="polite"
              className="min-w-36 text-center text-sm font-semibold text-ink sm:text-base"
            >
              {monthLabel(month)}
            </h2>
            <button
              onClick={() => goTo(shiftMonth(month, 1))}
              aria-label="Bulan berikutnya"
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-line text-sub transition hover:bg-slate-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => goTo(todayKey.slice(0, 7))}
              className="h-11 rounded-lg px-3 text-xs font-medium text-primary hover:bg-primary-light"
            >
              Hari ini
            </button>
          </div>
          <Select
            value={brand}
            onChange={setBrand}
            options={[
              { value: "all", label: "Semua Brand" },
              ...BRANDS.map((b) => ({ value: b.id, label: b.name })),
            ]}
          />
        </div>

        <div className="grid grid-cols-7 gap-1">
          {WEEKDAYS.map((d) => (
            <div
              key={d}
              className="pb-1 text-center text-[11px] font-semibold text-sub"
            >
              {d}
            </div>
          ))}
          {cells.map((date, i) => {
            if (!date) return <div key={`kosong-${i}`} />;
            const dayItems = byDate.get(date) ?? [];
            const lateCount = dayItems.filter(isLate).length;
            const isSelected = date === selected;
            return (
              <button
                key={date}
                onClick={() => setSelected(date)}
                aria-pressed={isSelected}
                aria-current={date === todayKey ? "date" : undefined}
                aria-label={`${fmtDateFull(date)}, ${dayItems.length} konten${
                  lateCount > 0 ? `, ${lateCount} terlewat` : ""
                }`}
                className={cx(
                  "flex min-h-14 min-w-0 flex-col gap-1 rounded-lg border p-1 text-left transition hover:bg-slate-50 md:min-h-28 md:p-1.5",
                  isSelected ? "border-primary bg-primary-light" : "border-line",
                )}
              >
                <span
                  className={cx(
                    "flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold",
                    date === todayKey ? "bg-primary text-white" : "text-ink",
                  )}
                >
                  {Number(date.slice(8))}
                </span>

                {/* HP: titik warna brand. Layar lebar: judul konten. */}
                <span className="flex flex-wrap gap-0.5 md:hidden">
                  {dayItems.slice(0, 4).map((it) => (
                    <span
                      key={it.id}
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: isLate(it)
                          ? "#DC2626"
                          : brandColor(it.brand_id),
                      }}
                    />
                  ))}
                </span>
                <span className="hidden w-full flex-col gap-1 md:flex">
                  {dayItems.slice(0, MAX_CHIPS).map((it) => (
                    <span
                      key={it.id}
                      title={it.title}
                      className={cx(
                        "block truncate rounded border-l-[3px] px-1 py-0.5 text-[10px] font-medium text-ink",
                        isLate(it) ? "bg-danger-bg" : "bg-slate-100",
                        it.workflow_stage === "published" && "opacity-70",
                      )}
                      style={{ borderLeftColor: brandColor(it.brand_id) }}
                    >
                      {it.workflow_stage === "published" ? "✓ " : ""}
                      {it.title}
                    </span>
                  ))}
                  {dayItems.length > MAX_CHIPS && (
                    <span className="text-[10px] text-sub">
                      +{dayItems.length - MAX_CHIPS} lagi
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-sub">
          {BRANDS.map((b) => (
            <span key={b.id} className="flex items-center gap-1.5">
              <BrandDot id={b.id} />
              {b.name}
            </span>
          ))}
          <span className="text-danger">Merah = terlewat</span>
          <span className="hidden md:inline">✓ = sudah tayang</span>
        </div>
        {undated > 0 && (
          <p className="mt-2 text-xs text-warn">
            {undated} konten belum punya tanggal. Atur lewat tampilan Kartu.
          </p>
        )}
      </Card>

      <Card className="p-4 sm:p-5">
        <h3 className="mb-3 text-sm font-semibold text-ink">
          {selected ? fmtDateFull(selected) : "Pilih tanggal"}
        </h3>
        {selectedItems.length === 0 ? (
          <p className="text-sm text-sub">
            {selected
              ? "Tidak ada konten di tanggal ini."
              : "Klik salah satu tanggal untuk melihat kontennya."}
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {selectedItems.map((it) => (
              <li
                key={it.id}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-line p-3"
              >
                <div className="min-w-0 flex-1 basis-48">
                  <div className="break-words text-sm font-medium text-ink">
                    {it.title}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-sub">
                    <BrandDot id={it.brand_id} size={6} />
                    {brandName(it.brand_id)} · {it.platform}
                    {it.format ? ` · ${it.format}` : ""}
                  </div>
                </div>
                {isLate(it) && <Pill tone="bad">Terlewat</Pill>}
                {it.workflow_stage === "calendar" ? (
                  <StatusSelect
                    item={it}
                    saving={savingStatus}
                    onChange={onStatusChange}
                  />
                ) : (
                  <Pill tone="good">{displayStatus(it)}</Pill>
                )}
                <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap">
                  <button
                    onClick={() => onDetail(it)}
                    className="flex h-11 items-center justify-center gap-1 rounded-lg border border-line px-3 text-xs font-medium text-ai transition hover:bg-ai-bg"
                  >
                    <Eye className="h-3 w-3" />
                    Detail
                  </button>
                  {it.workflow_stage === "calendar" && (
                    <>
                      <button
                        onClick={() => onEdit(it)}
                        className="flex h-11 items-center justify-center gap-1 rounded-lg border border-line px-3 text-xs font-medium text-primary transition hover:bg-primary-light"
                      >
                        <Edit className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        onClick={() => onDelete(it)}
                        className="flex h-11 items-center justify-center gap-1 rounded-lg border border-danger-bg px-3 text-xs font-medium text-danger transition hover:bg-danger-bg"
                      >
                        <Trash2 className="h-3 w-3" />
                        Hapus
                      </button>
                      <button
                        onClick={() => onPublish(it)}
                        className="flex h-11 items-center justify-center gap-1 rounded-lg bg-success px-3 text-xs font-medium text-white transition hover:opacity-90"
                      >
                        <Check className="h-3 w-3" />
                        Publish
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function StatusSelect({
  item,
  saving,
  onChange,
}: {
  item: ContentItem;
  saving: MonthViewProps["savingStatus"];
  onChange: MonthViewProps["onStatusChange"];
}) {
  // Selagi menyimpan, tampilkan pilihan baru supaya tidak "memantul" ke status lama.
  const value = saving?.id === item.id ? saving.status : item.production_status;
  const style = statusStyle(value);
  return (
    <select
      value={value}
      onChange={(e) => onChange(item, e.target.value)}
      disabled={saving !== null}
      aria-label={`Status ${item.title}`}
      className="h-11 cursor-pointer rounded-lg border border-line px-2 text-xs font-semibold disabled:cursor-wait disabled:opacity-60"
      style={{ color: style.fg, backgroundColor: style.bg }}
    >
      {PRODUCTION_STATUSES.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
}
