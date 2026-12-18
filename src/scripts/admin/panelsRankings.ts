import { shouldUseDarkText } from "../../server/db/contrast";
import type {
  NewsArticleRecord,
  RankingsSectionRecord,
  SdgGoalRecord,
} from "../../server/db/types";
import {
  createColorField,
  createNumberField,
  createReorderAndDeleteBar,
  createSectionCard,
  createSelectField,
  createTextAreaField,
  createTextField,
  el,
  moveArrayItem,
} from "./dom";
import { renderNewsManagerWidget, type NewsActions } from "./panelsNews";

export interface RankingsPanelContext {
  rankings: RankingsSectionRecord;
  sdgGoals: SdgGoalRecord[];
  news: NewsArticleRecord[];
  newsActions: NewsActions;
  onDirty: () => void;
}

export function renderRankingsPanel(
  container: HTMLElement,
  ctx: RankingsPanelContext
): () => RankingsSectionRecord {
  const draft = structuredClone(ctx.rankings);
  let expandedOverallIdx: number | null = 0;
  let expandedSdgIdx: number | null = 0;

  const markDirty = () => {
    ctx.onDirty();
    refreshLivePreview();
  };

  const previewStrip = el(
    "div",
    "bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-xs"
  );

  function refreshLivePreview() {
    previewStrip.replaceChildren();
    const head = el("div", "flex items-center justify-between gap-2 pb-3 border-b border-slate-200");
    head.append(
      el("span", "text-xs font-extrabold uppercase tracking-wider text-slate-600", "Pratinjau Langsung Peringkat Publik"),
      el("span", "text-[11px] font-semibold text-slate-500", "Berubah otomatis saat Anda mengedit angka atau warna")
    );

    const overallRow = el("div", "grid grid-cols-1 sm:grid-cols-3 gap-3");
    draft.overallRanks.forEach((rank) => {
      const dark = shouldUseDarkText(rank.bgColor);
      const box = el("div", "p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-3");
      const circle = el(
        "div",
        `w-14 h-14 rounded-full border-4 flex flex-col items-center justify-center shrink-0 ${
          dark ? "text-[#0F172A]" : "text-white"
        }`
      );
      circle.style.backgroundColor = rank.bgColor;
      circle.style.borderColor = rank.borderColor;
      circle.append(
        el("span", "text-base font-black tabular-nums leading-none", `#${rank.targetNumber}`)
      );
      const info = el("div", "min-w-0");
      info.append(
        el("span", "block text-[11px] font-extrabold text-slate-900 truncate", rank.title),
        el("span", "block text-[10px] text-slate-600 truncate", `${rank.scope} • ${rank.label}`)
      );
      box.append(circle, info);
      overallRow.appendChild(box);
    });

    const sdgRow = el("div", "grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1");
    draft.sdgRanks.forEach((sdg) => {
      const dark = shouldUseDarkText(sdg.bgColor);
      const box = el("div", "p-3 rounded-xl border border-slate-200 bg-white flex items-center gap-3");
      const badge = el(
        "div",
        `w-12 h-12 rounded-xl flex flex-col items-center justify-center shrink-0 ${
          dark ? "text-[#0F172A]" : "text-white"
        }`
      );
      badge.style.backgroundColor = sdg.bgColor;
      badge.append(
        el("span", "text-sm font-black tabular-nums leading-none", `#${sdg.targetNumber}`),
        el("span", "text-[9px] font-bold opacity-90", sdg.subtext)
      );
      const info = el("div", "min-w-0");
      info.append(
        el("span", "block text-[11px] font-extrabold text-slate-900 truncate", sdg.title),
        el("span", "block text-[10px] text-slate-600 truncate", sdg.label)
      );
      box.append(badge, info);
      sdgRow.appendChild(box);
    });

    previewStrip.append(head, overallRow, sdgRow);
  }

  const rerender = () => {
    container.replaceChildren();
    refreshLivePreview();

    // 1. Overall Institutional Ranks
    const addOverallBtn = el(
      "button",
      "min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#00274D]",
      "+ Tambah Peringkat Institusi"
    );
    addOverallBtn.type = "button";
    addOverallBtn.addEventListener("click", () => {
      draft.overallRanks.push({
        id: `rank-${Date.now()}`,
        title: "PERINGKAT BARU",
        targetNumber: 1,
        scope: "GLOBAL",
        label: "THE IMPACT RATINGS 2026",
        bgColor: "#00274D",
        borderColor: "#00A3E0",
        sortOrder: draft.overallRanks.length + 1,
      });
      expandedOverallIdx = draft.overallRanks.length - 1;
      markDirty();
      rerender();
    });

    const overallCard = createSectionCard(
      "Peringkat Institusi Utama",
      "Klik Edit pada kartu peringkat untuk mengubah angka, cakupan, atau warnanya.",
      addOverallBtn
    );

    const overallList = el("div", "space-y-3");
    draft.overallRanks.forEach((rank, idx) => {
      const isOpen = expandedOverallIdx === idx;
      const row = el("div", "rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden");

      const summary = el("div", "px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-white");
      const left = el("div", "flex items-center gap-3 min-w-0");
      const chip = el(
        "span",
        `px-2.5 py-1 rounded-md text-xs font-black tabular-nums ${
          shouldUseDarkText(rank.bgColor) ? "text-[#0F172A]" : "text-white"
        }`,
        `#${rank.targetNumber}`
      );
      chip.style.backgroundColor = rank.bgColor;
      const titleWrap = el("div", "min-w-0");
      const titleText = el("h3", "text-xs sm:text-sm font-black text-slate-900 truncate", rank.title);
      const subText = el("p", "text-[11px] text-slate-600 truncate", `${rank.scope} • ${rank.label}`);
      titleWrap.append(titleText, subText);
      left.append(chip, titleWrap);

      const toggleBtn = el(
        "button",
        "min-h-[38px] px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-800",
        isOpen ? "Tutup" : "Edit"
      );
      toggleBtn.type = "button";
      toggleBtn.addEventListener("click", () => {
        expandedOverallIdx = isOpen ? null : idx;
        rerender();
      });

      const right = el("div", "flex items-center gap-1.5 flex-wrap");
      right.append(
        toggleBtn,
        createReorderAndDeleteBar({
          index: idx,
          total: draft.overallRanks.length,
          minItems: 1,
          itemLabel: rank.title,
          onMoveUp: () => {
            moveArrayItem(draft.overallRanks, idx, idx - 1);
            expandedOverallIdx = idx - 1;
            markDirty();
            rerender();
          },
          onMoveDown: () => {
            moveArrayItem(draft.overallRanks, idx, idx + 1);
            expandedOverallIdx = idx + 1;
            markDirty();
            rerender();
          },
          onDelete: () => {
            draft.overallRanks.splice(idx, 1);
            expandedOverallIdx = null;
            markDirty();
            rerender();
          },
        })
      );

      summary.append(left, right);
      row.appendChild(summary);

      if (isOpen) {
        const body = el("div", "p-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4");
        body.append(
          createTextField({
            label: "Judul Kartu",
            value: rank.title,
            onChange: (v) => {
              rank.title = v;
              titleText.textContent = v;
              markDirty();
            },
          }),
          createNumberField({
            label: "Angka Peringkat (#)",
            value: rank.targetNumber,
            min: 1,
            onChange: (v) => {
              rank.targetNumber = v;
              chip.textContent = `#${v}`;
              markDirty();
            },
          }),
          createTextField({
            label: "Cakupan (Scope)",
            value: rank.scope,
            onChange: (v) => {
              rank.scope = v;
              subText.textContent = `${rank.scope} • ${rank.label}`;
              markDirty();
            },
          }),
          createTextField({
            label: "Label Tahun / Sumber",
            value: rank.label,
            onChange: (v) => {
              rank.label = v;
              subText.textContent = `${rank.scope} • ${rank.label}`;
              markDirty();
            },
          }),
          createColorField({
            label: "Warna Lingkaran",
            value: rank.bgColor,
            onChange: (hex) => {
              rank.bgColor = hex;
              chip.style.backgroundColor = hex;
              markDirty();
            },
          }),
          createColorField({
            label: "Warna Ring Tepi",
            value: rank.borderColor,
            onChange: (hex) => {
              rank.borderColor = hex;
              markDirty();
            },
          })
        );
        row.appendChild(body);
      }

      overallList.appendChild(row);
    });
    overallCard.body.appendChild(overallList);

    // 2. SDG Unggulan Ranks
    const addSdgRankBtn = el(
      "button",
      "min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#00274D]",
      "+ Tambah SDG Unggulan"
    );
    addSdgRankBtn.type = "button";
    addSdgRankBtn.addEventListener("click", () => {
      const g13 = ctx.sdgGoals.find((g) => g.number === 13) || ctx.sdgGoals[0];
      draft.sdgRanks.push({
        id: `sdg-rank-${Date.now()}`,
        sdgNumber: g13.number,
        title: `SDG ${g13.number}: ${g13.name.toUpperCase()}`,
        targetNumber: 20,
        scope: "GLOBAL",
        subtext: `SDG ${g13.number}`,
        label: g13.nameId,
        bgColor: g13.colorHex,
        sortOrder: draft.sdgRanks.length + 1,
      });
      expandedSdgIdx = draft.sdgRanks.length - 1;
      markDirty();
      rerender();
    });

    const sdgCard = createSectionCard(
      "Peringkat SDG Unggulan Kampus",
      "Kelola peringkat per tujuan SDG yang tampil sebagai kartu tautan langsung ke detail SDG.",
      addSdgRankBtn
    );

    if (draft.sdgRanks.length === 0) {
      sdgCard.body.appendChild(
        el(
          "div",
          "p-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-600",
          "Belum ada SDG unggulan. Klik Tambah SDG Unggulan untuk menambahkan."
        )
      );
    } else {
      const sdgList = el("div", "space-y-3");
      draft.sdgRanks.forEach((sdg, idx) => {
        const isOpen = expandedSdgIdx === idx;
        const row = el("div", "rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden");

        const summary = el("div", "px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-white");
        const left = el("div", "flex items-center gap-3 min-w-0");
        const chip = el(
          "span",
          `px-2.5 py-1 rounded-md text-xs font-black tabular-nums ${
            shouldUseDarkText(sdg.bgColor) ? "text-[#0F172A]" : "text-white"
          }`,
          `#${sdg.targetNumber}`
        );
        chip.style.backgroundColor = sdg.bgColor;
        const titleWrap = el("div", "min-w-0");
        const titleEl = el("h3", "text-xs sm:text-sm font-black text-slate-900 truncate", sdg.title);
        const subEl = el("p", "text-[11px] text-slate-600 truncate", `${sdg.subtext} • ${sdg.label}`);
        titleWrap.append(titleEl, subEl);
        left.append(chip, titleWrap);

        const toggleBtn = el(
          "button",
          "min-h-[38px] px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-800",
          isOpen ? "Tutup" : "Edit"
        );
        toggleBtn.type = "button";
        toggleBtn.addEventListener("click", () => {
          expandedSdgIdx = isOpen ? null : idx;
          rerender();
        });

        const right = el("div", "flex items-center gap-1.5 flex-wrap");
        right.append(
          toggleBtn,
          createReorderAndDeleteBar({
            index: idx,
            total: draft.sdgRanks.length,
            minItems: 0,
            itemLabel: sdg.title,
            onMoveUp: () => {
              moveArrayItem(draft.sdgRanks, idx, idx - 1);
              expandedSdgIdx = idx - 1;
              markDirty();
              rerender();
            },
            onMoveDown: () => {
              moveArrayItem(draft.sdgRanks, idx, idx + 1);
              expandedSdgIdx = idx + 1;
              markDirty();
              rerender();
            },
            onDelete: () => {
              draft.sdgRanks.splice(idx, 1);
              expandedSdgIdx = null;
              markDirty();
              rerender();
            },
          })
        );

        summary.append(left, right);
        row.appendChild(summary);

        if (isOpen) {
          const body = el("div", "p-4 border-t border-slate-200 space-y-4");
          const fields = el("div", "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4");
          fields.append(
            createSelectField({
              label: "Pilih SDG Terkait",
              value: String(sdg.sdgNumber),
              options: ctx.sdgGoals.map((g) => ({
                value: String(g.number),
                label: `SDG ${g.number} - ${g.nameId}`,
              })),
              onChange: (val) => {
                sdg.sdgNumber = Number(val);
                sdg.subtext = `SDG ${sdg.sdgNumber}`;
                subEl.textContent = `${sdg.subtext} • ${sdg.label}`;
                markDirty();
              },
            }),
            createTextField({
              label: "Judul Kartu SDG",
              value: sdg.title,
              onChange: (v) => {
                sdg.title = v;
                titleEl.textContent = v;
                markDirty();
              },
            }),
            createNumberField({
              label: "Peringkat Global (#)",
              value: sdg.targetNumber,
              min: 1,
              onChange: (v) => {
                sdg.targetNumber = v;
                chip.textContent = `#${v}`;
                markDirty();
              },
            }),
            createTextField({
              label: "Lingkup (Scope)",
              value: sdg.scope,
              onChange: (v) => {
                sdg.scope = v;
                markDirty();
              },
            }),
            createTextField({
              label: "Keterangan Program",
              value: sdg.label,
              onChange: (v) => {
                sdg.label = v;
                subEl.textContent = `${sdg.subtext} • ${sdg.label}`;
                markDirty();
              },
            }),
            createColorField({
              label: "Warna Kartu SDG",
              value: sdg.bgColor,
              onChange: (hex) => {
                sdg.bgColor = hex;
                chip.style.backgroundColor = hex;
                markDirty();
              },
            })
          );

          const syncColorBtn = el(
            "button",
            "min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-[#00274D]",
            "Pakai Warna & Nama Resmi SDG"
          );
          syncColorBtn.type = "button";
          syncColorBtn.addEventListener("click", () => {
            const g = ctx.sdgGoals.find((item) => item.number === sdg.sdgNumber);
            if (!g) return;
            sdg.bgColor = g.colorHex;
            sdg.title = `SDG ${g.number}: ${g.name.toUpperCase()}`;
            sdg.subtext = `SDG ${g.number}`;
            markDirty();
            rerender();
          });

          body.append(fields, syncColorBtn);
          row.appendChild(body);
        }

        sdgList.appendChild(row);
      });
      sdgCard.body.appendChild(sdgList);
    }

    // 3. Narrative Header Copy
    const copyCard = createSectionCard(
      "Narasi & Judul Bagian Peringkat",
      "Sesuaikan teks pengantar untuk versi Bahasa Indonesia dan Bahasa Inggris."
    );
    const cg = el("div", "grid grid-cols-1 md:grid-cols-2 gap-4");
    cg.append(
      createTextField({
        label: "Label Atas (ID)",
        value: draft.tag,
        onChange: (v) => {
          draft.tag = v;
          markDirty();
        },
      }),
      createTextField({
        label: "Label Atas (EN)",
        value: draft.tagEn,
        onChange: (v) => {
          draft.tagEn = v;
          markDirty();
        },
      }),
      createTextField({
        label: "Judul Utama (ID)",
        value: draft.title,
        onChange: (v) => {
          draft.title = v;
          markDirty();
        },
      }),
      createTextField({
        label: "Judul Utama (EN)",
        value: draft.titleEn,
        onChange: (v) => {
          draft.titleEn = v;
          markDirty();
        },
      }),
      createTextAreaField({
        label: "Deskripsi (ID)",
        value: draft.description,
        rows: 2,
        onChange: (v) => {
          draft.description = v;
          markDirty();
        },
      }),
      createTextAreaField({
        label: "Deskripsi (EN)",
        value: draft.descriptionEn,
        rows: 2,
        onChange: (v) => {
          draft.descriptionEn = v;
          markDirty();
        },
      }),
      createTextField({
        label: "Judul Sub-Bagian SDG Unggulan",
        value: draft.sdgSectionTitle,
        onChange: (v) => {
          draft.sdgSectionTitle = v;
          markDirty();
        },
      }),
      createTextField({
        label: "Deskripsi Sub-Bagian SDG Unggulan",
        value: draft.sdgSectionDescription,
        onChange: (v) => {
          draft.sdgSectionDescription = v;
          markDirty();
        },
      })
    );
    copyCard.body.appendChild(cg);

    const rankingNewsHost = el("div");
    renderNewsManagerWidget(rankingNewsHost, {
      title: "Berita & Rilis Peringkat THE Impact",
      description:
        "Tambahkan atau hapus berita khusus untuk bagian Peringkat THE Impact di halaman publik.",
      news: ctx.news,
      sdgGoals: ctx.sdgGoals,
      presetShowOnRankings: true,
      showFilterBar: false,
      actions: ctx.newsActions,
    });

    container.append(
      previewStrip,
      overallCard.card,
      sdgCard.card,
      rankingNewsHost,
      copyCard.card
    );
  };

  rerender();
  return () => draft;
}
