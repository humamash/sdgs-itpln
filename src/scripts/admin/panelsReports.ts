import { shouldUseDarkText } from "../../server/db/contrast";
import type { SdgGoalRecord, SdgReportRecord } from "../../server/db/types";
import {
  createNumberField,
  createSectionCard,
  createSelectField,
  createTextAreaField,
  createTextField,
  el,
  nextFieldId,
} from "./dom";

export interface ReportActions {
  onUpsertReport: (
    report: Omit<SdgReportRecord, "createdAt" | "updatedAt">
  ) => Promise<void>;
  onDeleteReport: (reportId: string, title: string) => Promise<void>;
}

const COVER_PRESETS = [
  { value: "/images/reports/cover-2024.jpg", label: "Sampul Asli SDGs Report 2024 (/images/reports/cover-2024.jpg)" },
  { value: "/images/reports/cover-2023.jpg", label: "Sampul Asli SDGs Report 2023 (/images/reports/cover-2023.jpg)" },
  { value: "/images/reports/cover-2022.jpg", label: "Sampul Asli SDGs Report 2022 (/images/reports/cover-2022.jpg)" },
  { value: "/images/reports/cover-2021.jpg", label: "Sampul Asli SDGs Report 2021 (/images/reports/cover-2021.jpg)" },
  { value: "/images/gedung-itpln.jpg", label: "Gedung Menara ITPLN (/images/gedung-itpln.jpg)" },
];

export function renderReportsPanel(
  container: HTMLElement,
  opts: {
    reports: SdgReportRecord[];
    sdgGoals: SdgGoalRecord[];
    actions: ReportActions;
  }
): void {
  let editingItem: Omit<SdgReportRecord, "createdAt" | "updatedAt"> | null = null;
  let formError = "";

  const startNewReport = () => {
    const maxYear = opts.reports.reduce((acc, r) => Math.max(acc, r.year), 2024);
    const nextYear = maxYear + 1;
    editingItem = {
      id: `report-${Date.now()}`,
      slug: String(nextYear),
      year: nextYear,
      title: `SDGs Report ITPLN ${nextYear}`,
      subtitle: "",
      theme: `Laporan Tahunan ${nextYear}`,
      summary: "",
      content: "",
      highlights: [],
      publishedDate: `${nextYear}-12-15`,
      author: "SDGs Center Institut Teknologi PLN",
      coverImage: "/images/gedung-itpln.jpg",
      documentUrl: "",
      sdgNumbers: [1, 4, 6, 7, 13, 17],
      sortOrder: opts.reports.length + 1,
    };
    formError = "";
    rerender();
  };

  const startEditReport = (item: SdgReportRecord) => {
    editingItem = {
      id: item.id,
      slug: item.slug,
      year: item.year,
      title: item.title,
      subtitle: item.subtitle,
      theme: item.theme,
      summary: item.summary,
      content: item.content,
      highlights: [...(item.highlights || [])],
      publishedDate: item.publishedDate,
      author: item.author,
      coverImage: item.coverImage || "/images/gedung-itpln.jpg",
      documentUrl: item.documentUrl || "",
      pageCount: item.pageCount,
      fileSizeLabel: item.fileSizeLabel,
      chapters: item.chapters ? item.chapters.map((c) => ({ ...c })) : [],
      sdgNumbers: [...(item.sdgNumbers || [])],
      sortOrder: item.sortOrder,
    };
    formError = "";
    rerender();
  };

  const rerender = () => {
    container.replaceChildren();

    const headerActions = el("div", "flex flex-wrap items-center gap-2 shrink-0");
    const openReportsLink = el(
      "a",
      "min-h-[42px] inline-flex items-center px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 transition-colors",
      "Lihat Halaman /reports"
    );
    openReportsLink.href = "/reports";
    openReportsLink.target = "_blank";
    openReportsLink.rel = "noopener noreferrer";

    const addBtn = el(
      "button",
      "min-h-[42px] px-4 py-2 rounded-lg bg-[#00274D] hover:bg-[#003B73] text-white text-xs font-bold",
      "+ Tambah Laporan Baru"
    );
    addBtn.type = "button";
    addBtn.addEventListener("click", startNewReport);

    headerActions.append(openReportsLink, addBtn);

    const card = createSectionCard(
      "Kelola Laporan Tahunan SDGs (Reports)",
      "Tambahkan, sunting isi, ganti sampul, sematkan PDF opsional, atau hapus laporan SDGs. Setiap laporan otomatis tampil di menu dropdown Reports dan membuka halaman /reports/[slug] secara real-time.",
      headerActions
    );

    if (editingItem) {
      const draft = editingItem;
      const editorBox = el(
        "div",
        "p-4 sm:p-5 rounded-xl border-2 border-[#00274D]/25 bg-slate-50 space-y-4"
      );

      const eHead = el(
        "div",
        "flex items-center justify-between gap-2 pb-3 border-b border-slate-200"
      );
      eHead.appendChild(
        el(
          "h3",
          "text-sm font-black text-[#00274D]",
          opts.reports.some((r) => r.id === draft.id)
            ? `Edit Laporan: ${draft.title}`
            : "Tambah Laporan SDGs Baru"
        )
      );
      const cancelBtn = el(
        "button",
        "min-h-[38px] px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700",
        "Batal"
      );
      cancelBtn.type = "button";
      cancelBtn.addEventListener("click", () => {
        editingItem = null;
        formError = "";
        rerender();
      });
      eHead.appendChild(cancelBtn);

      const errBox = el(
        "div",
        "p-3 rounded-lg border border-red-300 bg-red-50 text-xs font-semibold text-red-800",
        formError
      );
      errBox.setAttribute("role", "alert");
      errBox.hidden = !formError;

      const row1 = el("div", "grid grid-cols-1 sm:grid-cols-3 gap-3");
      row1.append(
        createNumberField({
          label: "Tahun Laporan",
          value: draft.year,
          min: 2000,
          max: 2100,
          onChange: (v) => {
            draft.year = v;
          },
        }),
        createTextField({
          label: "Slug URL (/reports/...)",
          value: draft.slug,
          required: true,
          placeholder: "Contoh: 2025",
          onChange: (v) => (draft.slug = v),
        }),
        createTextField({
          label: "Tema / Edisi Laporan",
          value: draft.theme,
          placeholder: "Contoh: Volume 2: Net Zero Roadmap",
          onChange: (v) => (draft.theme = v),
        })
      );

      const row2 = el("div", "grid grid-cols-1 sm:grid-cols-2 gap-3");
      row2.append(
        createTextField({
          label: "Judul Laporan (Tampil di Menu Dropdown & Header)",
          value: draft.title,
          required: true,
          placeholder: "Contoh: SDGs Report ITPLN 2025",
          onChange: (v) => (draft.title = v),
        }),
        createTextField({
          label: "Subjudul Laporan",
          value: draft.subtitle,
          placeholder: "Contoh: Laporan Tahunan Implementasi 17 SDGs ITPLN",
          onChange: (v) => (draft.subtitle = v),
        })
      );

      const dateId = nextFieldId("report-date");
      const dateWrap = el("div", "space-y-1.5");
      const dateLbl = el(
        "label",
        "block text-xs font-bold text-slate-800",
        "Tanggal Publikasi"
      );
      dateLbl.htmlFor = dateId;
      const dateInput = el(
        "input",
        "w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:border-[#00274D] focus:outline-none"
      );
      dateInput.type = "date";
      dateInput.id = dateId;
      dateInput.value = draft.publishedDate;
      dateInput.addEventListener("input", () => {
        draft.publishedDate = dateInput.value;
      });
      dateWrap.append(dateLbl, dateInput);

      const row3 = el("div", "grid grid-cols-1 sm:grid-cols-3 gap-3");
      row3.append(
        dateWrap,
        createTextField({
          label: "Tim Penyusun / Unit",
          value: draft.author,
          onChange: (v) => (draft.author = v),
        }),
        createSelectField({
          label: "Pilih Foto Sampul Laporan",
          value: COVER_PRESETS.some((p) => p.value === draft.coverImage)
            ? draft.coverImage
            : COVER_PRESETS[0].value,
          options: COVER_PRESETS,
          onChange: (v) => {
            draft.coverImage = v;
            rerender();
          },
        })
      );

      const row4 = el("div", "grid grid-cols-1 sm:grid-cols-2 gap-3");
      row4.append(
        createTextField({
          label: "Path Gambar Sampul Kustom",
          value: draft.coverImage,
          placeholder: "/images/gedung-itpln.jpg",
          onChange: (v) => (draft.coverImage = v),
        }),
        createTextField({
          label: "Path / URL Dokumen PDF Lokal (Opsional)",
          value: draft.documentUrl || "",
          type: "text",
          placeholder: "/documents/reports/sdgs-report-itpln-2023.pdf",
          onChange: (v) => (draft.documentUrl = v),
        })
      );

      const row5 = el("div", "grid grid-cols-1 sm:grid-cols-2 gap-3");
      row5.append(
        createNumberField({
          label: "Jumlah Halaman PDF (Opsional)",
          value: draft.pageCount || 0,
          min: 0,
          max: 5000,
          onChange: (v) => {
            draft.pageCount = v > 0 ? v : undefined;
          },
        }),
        createTextField({
          label: "Ukuran Berkas (Opsional)",
          value: draft.fileSizeLabel || "",
          placeholder: "Contoh: 34.0 MB",
          onChange: (v) => {
            draft.fileSizeLabel = v.trim() || undefined;
          },
        })
      );

      const sdgBox = el(
        "div",
        "p-3.5 rounded-xl border border-slate-200 bg-white space-y-2.5"
      );
      sdgBox.appendChild(
        el(
          "span",
          "block text-xs font-bold text-slate-800",
          "Cakupan Tujuan SDGs pada Laporan Ini:"
        )
      );
      const sdgChecks = el(
        "div",
        "grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-9 gap-1.5"
      );
      opts.sdgGoals.forEach((goal) => {
        const isChecked = draft.sdgNumbers.includes(goal.number);
        const dark = shouldUseDarkText(goal.colorHex);
        const chipBtn = el(
          "button",
          `min-h-[38px] px-2 py-1 rounded-md text-xs font-black border transition-all ${
            isChecked
              ? dark
                ? "text-[#0F172A] ring-2 ring-[#00274D]"
                : "text-white ring-2 ring-[#00274D]"
              : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
          }`
        );
        chipBtn.type = "button";
        chipBtn.setAttribute("aria-pressed", String(isChecked));
        chipBtn.title = `SDG ${goal.number}: ${goal.nameId}`;
        if (isChecked) chipBtn.style.backgroundColor = goal.colorHex;
        chipBtn.textContent = `SDG ${String(goal.number).padStart(2, "0")}`;
        chipBtn.addEventListener("click", () => {
          if (draft.sdgNumbers.includes(goal.number)) {
            draft.sdgNumbers = draft.sdgNumbers.filter((n) => n !== goal.number);
          } else {
            draft.sdgNumbers = [...draft.sdgNumbers, goal.number].sort(
              (a, b) => a - b
            );
          }
          rerender();
        });
        sdgChecks.appendChild(chipBtn);
      });
      sdgBox.appendChild(sdgChecks);

      const saveBtn = el(
        "button",
        "min-h-[44px] px-5 py-2.5 rounded-lg bg-[#00274D] hover:bg-[#003B73] text-white text-xs font-bold",
        "Simpan & Sinkronkan Laporan"
      );
      saveBtn.type = "button";
      saveBtn.addEventListener("click", async () => {
        if (!draft.title.trim() || !draft.summary.trim()) {
          formError = "Judul laporan dan ringkasan eksekutif wajib diisi.";
          rerender();
          return;
        }
        saveBtn.disabled = true;
        saveBtn.textContent = "Menyimpan & menyinkronkan...";
        try {
          await opts.actions.onUpsertReport(draft);
          editingItem = null;
          formError = "";
        } catch (err) {
          formError =
            err instanceof Error ? err.message : "Gagal menyimpan laporan.";
          saveBtn.disabled = false;
          saveBtn.textContent = "Simpan & Sinkronkan Laporan";
          rerender();
        }
      });

      editorBox.append(
        eHead,
        errBox,
        row1,
        row2,
        row3,
        row4,
        row5,
        createTextAreaField({
          label: "Ringkasan Eksekutif Laporan",
          value: draft.summary,
          rows: 2,
          placeholder: "Ringkasan singkat isi laporan tahunan...",
          onChange: (v) => (draft.summary = v),
        }),
        createTextAreaField({
          label: "Sorotan Capaian Utama (1 poin per baris)",
          value: (draft.highlights || []).join("\n"),
          rows: 3,
          placeholder: "Tulis 1 sorotan penting di setiap baris...",
          onChange: (v) => {
            draft.highlights = v
              .split(/\r?\n/)
              .map((line) => line.trim())
              .filter(Boolean);
          },
        }),
        createTextAreaField({
          label: "Daftar Bab PDF Interaktif (Opsional, format: Judul Bab | Halaman | Nomor SDG)",
          value: (draft.chapters || [])
            .map((c) => `${c.title} | ${c.page}${c.sdgNumber ? ` | ${c.sdgNumber}` : ""}`)
            .join("\n"),
          rows: 4,
          placeholder: "Sambutan Rektor | 3\nSDG 1: Menghapus Kemiskinan | 11 | 1",
          onChange: (v) => {
            draft.chapters = v
              .split(/\r?\n/)
              .map((line) => {
                const parts = line.split("|").map((p) => p.trim());
                const chTitle = parts[0] || "";
                const chPage = Number(parts[1] || "");
                const chSdg = Number(parts[2] || "");
                if (!chTitle || !Number.isInteger(chPage) || chPage < 1) return null;
                return {
                  title: chTitle,
                  page: chPage,
                  ...(Number.isInteger(chSdg) && chSdg >= 1 && chSdg <= 17
                    ? { sdgNumber: chSdg }
                    : {}),
                };
              })
              .filter(
                (c): c is { title: string; page: number; sdgNumber?: number } =>
                  c !== null
              );
          },
        }),
        createTextAreaField({
          label: "Uraian Lengkap Isi Laporan (Pisahkan paragraf dengan baris kosong)",
          value: draft.content,
          rows: 6,
          placeholder: "Tulis uraian lengkap laporan SDGs tahun ini...",
          onChange: (v) => (draft.content = v),
        }),
        sdgBox,
        el("div", "pt-1 flex justify-end")
      );
      (editorBox.lastElementChild as HTMLElement).appendChild(saveBtn);
      card.body.appendChild(editorBox);
    }

    const listWrap = el("div", "space-y-3");
    if (opts.reports.length === 0) {
      listWrap.appendChild(
        el(
          "div",
          "p-6 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 text-center text-xs sm:text-sm text-slate-600",
          "Belum ada laporan SDGs. Klik '+ Tambah Laporan Baru' untuk membuat edisi laporan."
        )
      );
    } else {
      opts.reports.forEach((report) => {
        const row = el(
          "div",
          "p-4 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-300 transition-colors"
        );
        const left = el("div", "min-w-0 flex-1 space-y-1.5");
        const metaRow = el("div", "flex flex-wrap items-center gap-1.5 text-[11px]");
        metaRow.append(
          el(
            "span",
            "px-2 py-0.5 rounded bg-[#00274D] text-white font-black tabular-nums",
            String(report.year)
          ),
          el(
            "span",
            "px-2 py-0.5 rounded bg-sky-50 text-[#005580] font-bold font-mono",
            `/reports/${report.slug}`
          ),
          el(
            "span",
            "px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold",
            `${(report.sdgNumbers || []).length} SDGs`
          )
        );
        if (report.documentUrl) {
          metaRow.appendChild(
            el(
              "span",
              "px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold",
              "PDF Tersedia"
            )
          );
        }

        left.append(
          metaRow,
          el("h4", "text-sm font-black text-slate-900", report.title),
          el("p", "text-xs text-slate-600 line-clamp-2", report.summary)
        );

        const right = el("div", "flex flex-wrap items-center gap-2 shrink-0");
        const viewLink = el(
          "a",
          "min-h-[38px] inline-flex items-center px-3 py-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-xs font-bold text-[#005580]",
          "Buka"
        );
        viewLink.href = `/reports/${report.slug}`;
        viewLink.target = "_blank";
        viewLink.rel = "noopener noreferrer";

        const editBtn = el(
          "button",
          "min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-800",
          "Edit"
        );
        editBtn.type = "button";
        editBtn.addEventListener("click", () => startEditReport(report));

        const delBtn = el(
          "button",
          "min-h-[38px] px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-bold text-red-800",
          "Hapus"
        );
        delBtn.type = "button";
        delBtn.addEventListener("click", async () => {
          delBtn.disabled = true;
          delBtn.textContent = "Menghapus...";
          await opts.actions.onDeleteReport(report.id, report.title);
        });

        right.append(viewLink, editBtn, delBtn);
        row.append(left, right);
        listWrap.appendChild(row);
      });
    }

    card.body.appendChild(listWrap);
    container.appendChild(card.card);
  };

  rerender();
}
