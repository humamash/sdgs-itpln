import { getContrastRatio, shouldUseDarkText } from "../../server/db/contrast";
import type { NewsArticleRecord, SdgGoalRecord } from "../../server/db/types";
import {
  createColorField,
  createNumberField,
  createReorderAndDeleteBar,
  createSectionCard,
  createTextAreaField,
  createTextField,
  el,
  moveArrayItem,
  nextFieldId,
} from "./dom";
import { renderNewsManagerWidget, type NewsActions } from "./panelsNews";

export interface SdgsPanelContext {
  sdgGoals: SdgGoalRecord[];
  news: NewsArticleRecord[];
  newsActions: NewsActions;
  selectedGoalNumber: number;
  onSelectGoal: (goalNumber: number) => void;
  onDirty: () => void;
}

type SdgSubTab = "card" | "mandate" | "programs" | "facilities" | "news";

export function renderSdgsPanel(
  container: HTMLElement,
  ctx: SdgsPanelContext
): () => SdgGoalRecord {
  let selectedNum = ctx.selectedGoalNumber || 1;
  let activeSubTab: SdgSubTab = "card";
  let draft = structuredClone(
    ctx.sdgGoals.find((g) => g.number === selectedNum) || ctx.sdgGoals[0]
  );
  let expandedProgramIdx: number | null = null;
  let expandedFacilityIdx: number | null = null;
  let expandedPolicyIdx: number | null = null;

  const markDirty = () => {
    ctx.onDirty();
  };

  const switchGoal = (num: number) => {
    selectedNum = num;
    ctx.onSelectGoal(num);
    const next = ctx.sdgGoals.find((g) => g.number === num) || ctx.sdgGoals[0];
    draft = structuredClone(next);
    expandedProgramIdx = null;
    expandedFacilityIdx = null;
    expandedPolicyIdx = null;
    rerender();
  };

  const rerender = () => {
    container.replaceChildren();

    // 1. Compact 17-SDG Grid Selector Bar
    const selectorCard = el(
      "div",
      "bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3"
    );
    const selectorTop = el("div", "flex flex-wrap items-center justify-between gap-2");
    selectorTop.append(
      el("h2", "text-xs font-extrabold uppercase tracking-wider text-slate-600", "Pilih Sasaran (17 SDGs)"),
      el("span", "text-xs font-bold text-[#00274D]", `Aktif: ${draft.code} (${draft.nameId})`)
    );

    const gridBar = el("div", "grid grid-cols-6 sm:grid-cols-9 lg:grid-cols-[repeat(17,minmax(0,1fr))] gap-1.5");
    ctx.sdgGoals.forEach((goal) => {
      const isSelected = goal.number === draft.number;
      const dark = shouldUseDarkText(goal.colorHex);
      const btn = el(
        "button",
        `min-h-[42px] rounded-lg flex flex-col items-center justify-center text-xs font-black transition-all ${
          isSelected
            ? "ring-2 ring-offset-2 ring-[#00274D] scale-[1.03]"
            : "opacity-85 hover:opacity-100"
        } ${dark ? "text-[#0F172A]" : "text-white"}`
      );
      btn.type = "button";
      btn.style.backgroundColor = goal.colorHex;
      btn.title = `SDG ${goal.number}: ${goal.nameId}`;
      btn.setAttribute("aria-label", `Pilih SDG ${goal.number}: ${goal.nameId}`);
      btn.setAttribute("aria-pressed", String(isSelected));
      btn.textContent = String(goal.number).padStart(2, "0");
      btn.addEventListener("click", () => switchGoal(goal.number));
      gridBar.appendChild(btn);
    });
    selectorCard.append(selectorTop, gridBar);

    // 2. Selected SDG Header + Sub-tabs
    const editorHeader = el(
      "div",
      "bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs space-y-4"
    );
    const headerRow = el("div", "flex flex-wrap items-center justify-between gap-3");
    const leftId = el("div", "flex items-center gap-3 min-w-0");
    const badge = el(
      "div",
      `w-11 h-11 rounded-xl flex items-center justify-center text-sm font-black shrink-0 ${
        shouldUseDarkText(draft.colorHex) ? "text-[#0F172A]" : "text-white"
      }`,
      String(draft.number).padStart(2, "0")
    );
    badge.style.backgroundColor = draft.colorHex;
    const titleBox = el("div", "min-w-0");
    titleBox.append(
      el("h3", "text-base sm:text-lg font-black text-slate-900 truncate", `${draft.code}: ${draft.nameId}`),
      el("p", "text-xs text-slate-600 truncate", `${draft.name} • ${draft.actions} aksi • ${draft.publications} publikasi`)
    );
    leftId.append(badge, titleBox);

    const openPublicLink = el(
      "a",
      "min-h-[42px] inline-flex items-center px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 shrink-0",
      `Buka Halaman SDG ${draft.number}`
    );
    openPublicLink.href = `/sdgs/${draft.number}`;
    openPublicLink.target = "_blank";
    openPublicLink.rel = "noopener noreferrer";
    headerRow.append(leftId, openPublicLink);

    const subTabRow = el("div", "flex items-center gap-2 overflow-x-auto pt-2 border-t border-slate-200");
    subTabRow.setAttribute("role", "tablist");
    subTabRow.setAttribute("aria-label", `Bagian data SDG ${draft.number}`);

    const goalNewsCount = ctx.news.filter((n) =>
      n.sdgNumbers.includes(draft.number)
    ).length;

    const subTabs: { id: SdgSubTab; label: string }[] = [
      { id: "card", label: "Kartu Katalog & Angka" },
      { id: "mandate", label: "Mandat PBB & Ringkasan" },
      { id: "programs", label: `Program & Inovasi (${draft.programs.length})` },
      { id: "facilities", label: `Fasilitas & Kebijakan (${draft.facilities.length + draft.policies.length})` },
      { id: "news", label: `Berita SDG ${draft.number} (${goalNewsCount})` },
    ];

    subTabs.forEach((st) => {
      const isAct = st.id === activeSubTab;
      const b = el(
        "button",
        `min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap border transition-colors ${
          isAct
            ? "bg-[#00274D] text-white border-[#00274D]"
            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
        }`,
        st.label
      );
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(isAct));
      b.addEventListener("click", () => {
        activeSubTab = st.id;
        rerender();
      });
      subTabRow.appendChild(b);
    });

    editorHeader.append(headerRow, subTabRow);

    // 3. Active Sub-Tab Body
    const stage = el("div", "space-y-6");

    if (activeSubTab === "card") {
      const cardPreview = el(
        "div",
        `p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between min-h-[260px] ${
          shouldUseDarkText(draft.colorHex) ? "text-[#0F172A]" : "text-white"
        }`
      );
      cardPreview.style.backgroundColor = draft.colorHex;

      const syncCardPreview = () => {
        const dark = shouldUseDarkText(draft.colorHex);
        draft.isDarkText = dark;
        cardPreview.style.backgroundColor = draft.colorHex;
        cardPreview.className = `p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between min-h-[260px] ${
          dark ? "text-[#0F172A]" : "text-white"
        }`;
        cardPreview.replaceChildren();
        const top = el("div");
        const row = el("div", "flex items-center justify-between");
        row.append(
          el("span", "text-4xl font-black tabular-nums", String(draft.number).padStart(2, "0")),
          el(
            "span",
            `px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase ${
              dark ? "bg-[#0F172A] text-white" : "bg-black/25 text-white"
            }`,
            draft.priorityFlag ? `${draft.code} • Flagship` : draft.code
          )
        );
        top.append(
          row,
          el("h4", "text-lg font-black mt-3", draft.name),
          el("p", "text-xs font-bold opacity-90", draft.nameId),
          el("p", "text-xs opacity-90 mt-2 line-clamp-3", draft.mandate)
        );
        const bottom = el("div", "pt-3 mt-4 border-t border-current/20 flex justify-between text-xs font-bold");
        bottom.append(
          el("span", undefined, `${draft.actions} Program`),
          el("span", undefined, `${draft.publications} Jurnal`)
        );
        cardPreview.append(top, bottom);
      };
      syncCardPreview();

      const grid = el("div", "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start");
      const formCard = createSectionCard(
        "Identitas Kartu & Metrik SDG",
        "Mengatur tampilan kartu pada Katalog 17 SDGs di halaman utama dan header halaman detail."
      );
      formCard.card.className = "lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-5";

      const fields = el("div", "grid grid-cols-1 sm:grid-cols-2 gap-4");
      fields.append(
        createTextField({
          label: "Nama Sasaran (Indonesia)",
          value: draft.nameId,
          required: true,
          onChange: (v) => {
            draft.nameId = v;
            markDirty();
            syncCardPreview();
          },
        }),
        createTextField({
          label: "Nama Sasaran (English)",
          value: draft.name,
          required: true,
          onChange: (v) => {
            draft.name = v;
            markDirty();
            syncCardPreview();
          },
        }),
        createNumberField({
          label: "Jumlah Aksi & Pengabdian",
          value: draft.actions,
          min: 0,
          onChange: (v) => {
            draft.actions = v;
            markDirty();
            syncCardPreview();
          },
        }),
        createNumberField({
          label: "Jumlah Publikasi Riset",
          value: draft.publications,
          min: 0,
          onChange: (v) => {
            draft.publications = v;
            markDirty();
            syncCardPreview();
          },
        })
      );

      const contrastNote = el("p", "text-[11px] font-semibold text-slate-600 mt-1");
      const updateContrast = (hex: string) => {
        const dark = shouldUseDarkText(hex);
        const ratio = getContrastRatio(dark ? "#0F172A" : "#FFFFFF", hex);
        contrastNote.textContent = `Kontras teks otomatis WCAG: ${ratio.toFixed(2)}:1 (${dark ? "Gelap" : "Putih"})`;
      };
      updateContrast(draft.colorHex);

      const colorWrap = el("div");
      colorWrap.append(
        createColorField({
          label: "Warna Resmi SDG (Hex)",
          value: draft.colorHex,
          onChange: (hex) => {
            draft.colorHex = hex;
            updateContrast(hex);
            markDirty();
            syncCardPreview();
          },
        }),
        contrastNote
      );

      const flagId = nextFieldId("flag");
      const flagLabel = el(
        "label",
        "min-h-[44px] flex items-center gap-3 px-4 py-2.5 rounded-lg border border-slate-300 bg-slate-50 cursor-pointer"
      );
      flagLabel.htmlFor = flagId;
      const flagCheck = document.createElement("input");
      flagCheck.type = "checkbox";
      flagCheck.id = flagId;
      flagCheck.checked = draft.priorityFlag;
      flagCheck.className = "w-4 h-4 accent-[#00274D]";
      flagCheck.addEventListener("change", () => {
        draft.priorityFlag = flagCheck.checked;
        markDirty();
        syncCardPreview();
      });
      flagLabel.append(
        flagCheck,
        el("span", "text-xs font-bold text-slate-800", "Tandai sebagai Flagship ITPLN")
      );

      const colorAndFlag = el("div", "grid grid-cols-1 sm:grid-cols-2 gap-4 items-start");
      colorAndFlag.append(colorWrap, flagLabel);

      const mediaRow = el("div", "grid grid-cols-1 sm:grid-cols-2 gap-4");
      mediaRow.append(
        createTextField({
          label: "Path Foto Latar Kartu",
          value: draft.image,
          onChange: (v) => {
            draft.image = v;
            markDirty();
          },
        }),
        createTextField({
          label: "Path Ikon SDG",
          value: draft.icon,
          onChange: (v) => {
            draft.icon = v;
            markDirty();
          },
        })
      );

      formCard.body.append(
        fields,
        colorAndFlag,
        mediaRow,
        createTextAreaField({
          label: "Ringkasan Mandat di Kartu Katalog",
          value: draft.mandate,
          rows: 3,
          onChange: (v) => {
            draft.mandate = v;
            markDirty();
            syncCardPreview();
          },
        })
      );

      const previewCol = el("div", "lg:col-span-4 space-y-2");
      previewCol.append(
        el("span", "block text-xs font-extrabold uppercase tracking-wider text-slate-600", "Pratinjau Kartu Aktif"),
        cardPreview
      );

      grid.append(formCard.card, previewCol);
      stage.appendChild(grid);
    }

    if (activeSubTab === "mandate") {
      const card = createSectionCard(
        "Mandat Agenda 2030 PBB & Fokus Kampus",
        "Teks pengantar yang tampil di bagian atas halaman detail SDG."
      );
      card.body.append(
        createTextField({
          label: "Judul Mandat PBB",
          value: draft.unMandateTitle,
          onChange: (v) => {
            draft.unMandateTitle = v;
            markDirty();
          },
        }),
        createTextAreaField({
          label: "Penjelasan Mandat PBB",
          value: draft.unMandateDescription,
          rows: 4,
          onChange: (v) => {
            draft.unMandateDescription = v;
            markDirty();
          },
        }),
        createTextAreaField({
          label: "Fokus Program ITPLN",
          value: draft.universityProgramSummary,
          rows: 3,
          onChange: (v) => {
            draft.universityProgramSummary = v;
            markDirty();
          },
        }),
        createTextField({
          label: "Tautan Sumber Resmi (Opsional)",
          value: draft.officialSourceUrl || "",
          type: "url",
          placeholder: "https://...",
          onChange: (v) => {
            draft.officialSourceUrl = v || undefined;
            markDirty();
          },
        })
      );
      stage.appendChild(card.card);
    }

    if (activeSubTab === "programs") {
      const addProgBtn = el(
        "button",
        "min-h-[42px] px-4 py-2 rounded-lg bg-[#00274D] hover:bg-[#003B73] text-white text-xs font-bold",
        "+ Input Program Baru"
      );
      addProgBtn.type = "button";
      addProgBtn.addEventListener("click", () => {
        draft.programs.unshift({
          id: `prog-${draft.number}-${Date.now()}`,
          title: "",
          category: "Program Kampus",
          provider: "Institut Teknologi PLN",
          description: "",
          highlights: [],
          sourceUrl: "",
        });
        expandedProgramIdx = 0;
        markDirty();
        rerender();
      });

      const card = createSectionCard(
        "Daftar Program & Inovasi Utama",
        "Klik Edit pada salah satu program untuk mengubah isinya, atau klik Input Program Baru.",
        addProgBtn
      );

      const meta = el("div", "grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-slate-200");
      meta.append(
        createTextField({
          label: "Label Seksi Program",
          value: draft.programsEyebrow,
          onChange: (v) => {
            draft.programsEyebrow = v;
            markDirty();
          },
        }),
        createTextField({
          label: "Judul Seksi Program",
          value: draft.programsTitle,
          onChange: (v) => {
            draft.programsTitle = v;
            markDirty();
          },
        })
      );
      card.body.append(meta);

      if (draft.programs.length === 0) {
        card.body.appendChild(
          el(
            "div",
            "p-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-600",
            "Belum ada program di SDG ini. Klik Input Program Baru untuk menambahkan."
          )
        );
      } else {
        const list = el("div", "space-y-3");
        draft.programs.forEach((prog, idx) => {
          const isOpen = expandedProgramIdx === idx;
          const row = el("div", "rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden");
          const bar = el("div", "px-4 py-3 bg-white flex flex-wrap items-center justify-between gap-3");
          const left = el("div", "min-w-0 flex-1");
          const titleNode = el("h4", "text-xs sm:text-sm font-black text-slate-900 truncate", prog.title || `Program Baru #${idx + 1}`);
          const subNode = el("p", "text-[11px] text-slate-600 truncate", `${prog.category} • ${prog.provider}`);
          left.append(titleNode, subNode);

          const editBtn = el(
            "button",
            "min-h-[38px] px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-800",
            isOpen ? "Tutup" : "Edit"
          );
          editBtn.type = "button";
          editBtn.addEventListener("click", () => {
            expandedProgramIdx = isOpen ? null : idx;
            rerender();
          });

          const actions = el("div", "flex items-center gap-1.5 flex-wrap");
          actions.append(
            editBtn,
            createReorderAndDeleteBar({
              index: idx,
              total: draft.programs.length,
              minItems: 0,
              itemLabel: prog.title || `Program ${idx + 1}`,
              onMoveUp: () => {
                moveArrayItem(draft.programs, idx, idx - 1);
                expandedProgramIdx = idx - 1;
                markDirty();
                rerender();
              },
              onMoveDown: () => {
                moveArrayItem(draft.programs, idx, idx + 1);
                expandedProgramIdx = idx + 1;
                markDirty();
                rerender();
              },
              onDelete: () => {
                draft.programs.splice(idx, 1);
                expandedProgramIdx = null;
                markDirty();
                rerender();
              },
            })
          );

          bar.append(left, actions);
          row.appendChild(bar);

          if (isOpen) {
            const body = el("div", "p-4 border-t border-slate-200 space-y-3");
            const g = el("div", "grid grid-cols-1 sm:grid-cols-3 gap-3");
            g.append(
              createTextField({
                label: "Judul Program",
                value: prog.title,
                required: true,
                placeholder: "Nama program",
                onChange: (v) => {
                  prog.title = v;
                  titleNode.textContent = v || `Program Baru #${idx + 1}`;
                  markDirty();
                },
              }),
              createTextField({
                label: "Kategori",
                value: prog.category,
                onChange: (v) => {
                  prog.category = v;
                  subNode.textContent = `${prog.category} • ${prog.provider}`;
                  markDirty();
                },
              }),
              createTextField({
                label: "Pelaksana / Mitra",
                value: prog.provider,
                onChange: (v) => {
                  prog.provider = v;
                  subNode.textContent = `${prog.category} • ${prog.provider}`;
                  markDirty();
                },
              })
            );
            body.append(
              g,
              createTextAreaField({
                label: "Deskripsi Program",
                value: prog.description,
                rows: 3,
                onChange: (v) => {
                  prog.description = v;
                  markDirty();
                },
              }),
              createTextAreaField({
                label: "Poin Utama (1 baris per poin)",
                value: prog.highlights.join("\n"),
                rows: 3,
                onChange: (v) => {
                  prog.highlights = v
                    .split(/\r?\n/)
                    .map((line) => line.trim())
                    .filter(Boolean);
                  markDirty();
                },
              }),
              createTextField({
                label: "Tautan Sumber (Opsional)",
                value: prog.sourceUrl || "",
                type: "url",
                placeholder: "https://...",
                onChange: (v) => {
                  prog.sourceUrl = v || undefined;
                  markDirty();
                },
              })
            );
            row.appendChild(body);
          }

          list.appendChild(row);
        });
        card.body.appendChild(list);
      }

      stage.appendChild(card.card);
    }

    if (activeSubTab === "facilities") {
      // Facilities card
      const addFacBtn = el(
        "button",
        "min-h-[42px] px-4 py-2 rounded-lg bg-[#00274D] hover:bg-[#003B73] text-white text-xs font-bold",
        "+ Input Aksi / Fasilitas Baru"
      );
      addFacBtn.type = "button";
      addFacBtn.addEventListener("click", () => {
        draft.facilities.unshift({
          id: `fac-${draft.number}-${Date.now()}`,
          title: "",
          tag: "Fasilitas / Lapangan",
          subLabel: "ITPLN",
          description: "",
          impact: "",
          sourceUrl: "",
        });
        expandedFacilityIdx = 0;
        markDirty();
        rerender();
      });

      const facCard = createSectionCard(
        "Aksi Lapangan, Infrastruktur & Fasilitas",
        "Kelola daftar fasilitas laboratorium atau kegiatan pengabdian masyarakat.",
        addFacBtn
      );

      if (draft.facilities.length === 0) {
        facCard.body.appendChild(
          el(
            "div",
            "p-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-600",
            "Belum ada fasilitas atau aksi lapangan tercatat."
          )
        );
      } else {
        const list = el("div", "space-y-3");
        draft.facilities.forEach((fac, idx) => {
          const isOpen = expandedFacilityIdx === idx;
          const row = el("div", "rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden");
          const bar = el("div", "px-4 py-3 bg-white flex flex-wrap items-center justify-between gap-3");
          const left = el("div", "min-w-0 flex-1");
          const tNode = el("h4", "text-xs sm:text-sm font-black text-slate-900 truncate", fac.title || `Fasilitas #${idx + 1}`);
          const sNode = el("p", "text-[11px] text-slate-600 truncate", `${fac.tag}${fac.subLabel ? ` • ${fac.subLabel}` : ""}`);
          left.append(tNode, sNode);

          const editBtn = el(
            "button",
            "min-h-[38px] px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-800",
            isOpen ? "Tutup" : "Edit"
          );
          editBtn.type = "button";
          editBtn.addEventListener("click", () => {
            expandedFacilityIdx = isOpen ? null : idx;
            rerender();
          });

          const actions = el("div", "flex items-center gap-1.5 flex-wrap");
          actions.append(
            editBtn,
            createReorderAndDeleteBar({
              index: idx,
              total: draft.facilities.length,
              minItems: 0,
              itemLabel: fac.title || `Fasilitas ${idx + 1}`,
              onMoveUp: () => {
                moveArrayItem(draft.facilities, idx, idx - 1);
                expandedFacilityIdx = idx - 1;
                markDirty();
                rerender();
              },
              onMoveDown: () => {
                moveArrayItem(draft.facilities, idx, idx + 1);
                expandedFacilityIdx = idx + 1;
                markDirty();
                rerender();
              },
              onDelete: () => {
                draft.facilities.splice(idx, 1);
                expandedFacilityIdx = null;
                markDirty();
                rerender();
              },
            })
          );

          bar.append(left, actions);
          row.appendChild(bar);

          if (isOpen) {
            const body = el("div", "p-4 border-t border-slate-200 space-y-3");
            const g = el("div", "grid grid-cols-1 sm:grid-cols-3 gap-3");
            g.append(
              createTextField({
                label: "Nama Fasilitas / Aksi",
                value: fac.title,
                required: true,
                onChange: (v) => {
                  fac.title = v;
                  tNode.textContent = v || `Fasilitas #${idx + 1}`;
                  markDirty();
                },
              }),
              createTextField({
                label: "Tag / Kapasitas / Lokasi",
                value: fac.tag,
                onChange: (v) => {
                  fac.tag = v;
                  sNode.textContent = `${fac.tag}${fac.subLabel ? ` • ${fac.subLabel}` : ""}`;
                  markDirty();
                },
              }),
              createTextField({
                label: "Pelaksana / Keterangan",
                value: fac.subLabel,
                onChange: (v) => {
                  fac.subLabel = v;
                  sNode.textContent = `${fac.tag}${fac.subLabel ? ` • ${fac.subLabel}` : ""}`;
                  markDirty();
                },
              })
            );
            body.append(
              g,
              createTextAreaField({
                label: "Deskripsi",
                value: fac.description,
                rows: 2,
                onChange: (v) => {
                  fac.description = v;
                  markDirty();
                },
              }),
              createTextAreaField({
                label: "Dampak & Capaian",
                value: fac.impact,
                rows: 2,
                onChange: (v) => {
                  fac.impact = v;
                  markDirty();
                },
              })
            );
            row.appendChild(body);
          }

          list.appendChild(row);
        });
        facCard.body.appendChild(list);
      }

      // Policies card
      const addPolBtn = el(
        "button",
        "min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#00274D]",
        "+ Tambah Kebijakan"
      );
      addPolBtn.type = "button";
      addPolBtn.addEventListener("click", () => {
        draft.policies.push({
          id: `pol-${draft.number}-${Date.now()}`,
          title: "",
          description: "",
        });
        expandedPolicyIdx = draft.policies.length - 1;
        markDirty();
        rerender();
      });

      const polCard = createSectionCard(
        "Kebijakan & Target Institusi",
        "Daftar kebijakan kampus yang mendukung SDG ini.",
        addPolBtn
      );

      const polList = el("div", "space-y-3");
      draft.policies.forEach((pol, idx) => {
        const isOpen = expandedPolicyIdx === idx;
        const row = el("div", "rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden");
        const bar = el("div", "px-4 py-3 bg-white flex flex-wrap items-center justify-between gap-3");
        const titleNode = el("h4", "text-xs sm:text-sm font-black text-slate-900 truncate flex-1", pol.title || `Kebijakan #${idx + 1}`);
        const editBtn = el(
          "button",
          "min-h-[38px] px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-800",
          isOpen ? "Tutup" : "Edit"
        );
        editBtn.type = "button";
        editBtn.addEventListener("click", () => {
          expandedPolicyIdx = isOpen ? null : idx;
          rerender();
        });

        const actions = el("div", "flex items-center gap-1.5 flex-wrap");
        actions.append(
          editBtn,
          createReorderAndDeleteBar({
            index: idx,
            total: draft.policies.length,
            minItems: 0,
            itemLabel: pol.title || `Kebijakan ${idx + 1}`,
            onMoveUp: () => {
              moveArrayItem(draft.policies, idx, idx - 1);
              expandedPolicyIdx = idx - 1;
              markDirty();
              rerender();
            },
            onMoveDown: () => {
              moveArrayItem(draft.policies, idx, idx + 1);
              expandedPolicyIdx = idx + 1;
              markDirty();
              rerender();
            },
            onDelete: () => {
              draft.policies.splice(idx, 1);
              expandedPolicyIdx = null;
              markDirty();
              rerender();
            },
          })
        );
        bar.append(titleNode, actions);
        row.appendChild(bar);

        if (isOpen) {
          const body = el("div", "p-4 border-t border-slate-200 space-y-3");
          body.append(
            createTextField({
              label: "Judul Kebijakan",
              value: pol.title,
              onChange: (v) => {
                pol.title = v;
                titleNode.textContent = v || `Kebijakan #${idx + 1}`;
                markDirty();
              },
            }),
            createTextAreaField({
              label: "Uraian Kebijakan",
              value: pol.description,
              rows: 2,
              onChange: (v) => {
                pol.description = v;
                markDirty();
              },
            })
          );
          row.appendChild(body);
        }

        polList.appendChild(row);
      });
      polCard.body.appendChild(polList);

      stage.append(facCard.card, polCard.card);
    }

    if (activeSubTab === "news") {
      const newsHost = el("div");
      renderNewsManagerWidget(newsHost, {
        title: `Berita Terkait ${draft.code}: ${draft.nameId}`,
        description:
          "Tambahkan atau hapus berita yang tampil di halaman detail SDG ini dan terhubung secara real-time.",
        news: ctx.news,
        sdgGoals: ctx.sdgGoals,
        presetSdgNumber: draft.number,
        showFilterBar: false,
        actions: ctx.newsActions,
      });
      stage.appendChild(newsHost);
    }

    container.append(selectorCard, editorHeader, stage);
  };

  rerender();
  return () => draft;
}
