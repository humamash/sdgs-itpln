import type { SdgGoalRecord, SdgReportRecord } from "../server/db/types";
import { getCurrentLang, localizeReportTheme } from "../utils/i18n";
import { parseNewsBodyBlocks } from "../utils/newsBodyBlocks";

const SDG_SPECTRUM = [
  "#E5243B",
  "#DDA63A",
  "#4C9F38",
  "#C5192D",
  "#FF3A21",
  "#26BDE2",
  "#FCC30B",
  "#A21942",
  "#FD6925",
  "#DD1367",
  "#FD9D24",
  "#BF8B2E",
  "#3F7E44",
  "#0A97D9",
  "#56C02B",
  "#00689D",
  "#19486A",
];

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function getAuthenticCover(report: SdgReportRecord): string {
  if (report.coverImage && report.coverImage.startsWith("/images/reports/")) {
    return report.coverImage;
  }
  return `/images/reports/cover-${report.year}.jpg`;
}

let reportsIndexAbort: AbortController | null = null;

export function initReportsIndex(): void {
  const bootstrapEl = document.getElementById("reports-index-bootstrap");
  if (!bootstrapEl) return;

  reportsIndexAbort?.abort();
  reportsIndexAbort = new AbortController();
  const { signal } = reportsIndexAbort;

  let allReports: SdgReportRecord[] = [];
  let allGoals: SdgGoalRecord[] = [];
  try {
    const parsed = JSON.parse(bootstrapEl.textContent || "{}") as {
      reports?: SdgReportRecord[];
      sdgGoals?: SdgGoalRecord[];
    };
    allReports = Array.isArray(parsed.reports) ? parsed.reports : [];
    allGoals = Array.isArray(parsed.sdgGoals) ? parsed.sdgGoals : [];
  } catch {
    return;
  }

  let selectedYear: number | "all" = "all";
  const filterWrap = document.getElementById("reports-year-filters");
  const gridEl = document.getElementById("reports-catalog-grid");

  const getGoalMap = () => {
    const map = new Map<number, { colorHex: string; nameId: string; nameEn: string }>();
    allGoals.forEach((g) => {
      map.set(g.number, {
        colorHex: g.colorHex || "#00274D",
        nameId: g.nameId || g.name || `Tujuan ${g.number}`,
        nameEn: g.name || g.nameId || `Goal ${g.number}`,
      });
    });
    return map;
  };

  const render = () => {
    const sorted = [...allReports].sort((a, b) => b.year - a.year || b.sortOrder - a.sortOrder);
    const years = Array.from(new Set(sorted.map((r) => r.year)));

    if (selectedYear !== "all" && !years.includes(selectedYear)) {
      selectedYear = "all";
    }

    if (filterWrap) {
      filterWrap.replaceChildren();
      const makeFilterBtn = (label: string, val: number | "all") => {
        const active = selectedYear === val;
        const btn = el(
          "button",
          `min-h-[42px] px-4 py-2 rounded-xl border text-xs font-extrabold transition-colors ${
            active
              ? "bg-[#00274D] text-white border-[#00274D] shadow-xs"
              : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
          }`,
          label
        );
        btn.type = "button";
        btn.setAttribute("aria-pressed", String(active));
        btn.addEventListener("click", () => {
          selectedYear = val;
          render();
        });
        return btn;
      };

      const isEn = getCurrentLang() === "en";
      filterWrap.appendChild(
        makeFilterBtn(
          isEn ? `All Editions (${sorted.length})` : `Semua Edisi (${sorted.length})`,
          "all"
        )
      );
      years.forEach((y) =>
        filterWrap.appendChild(makeFilterBtn(isEn ? `Year ${y}` : `Tahun ${y}`, y))
      );
    }

    const filtered =
      selectedYear === "all"
        ? sorted
        : sorted.filter((r) => r.year === selectedYear);

    if (!gridEl) return;
    gridEl.replaceChildren();
    const goalMap = getGoalMap();

    if (filtered.length === 0) {
      const empty = el(
        "div",
        "col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-2"
      );
      empty.append(
        el("h2", "text-lg font-black text-slate-900", "Belum Ada Laporan SDGs"),
        el(
          "p",
          "text-sm text-slate-600 max-w-md mx-auto",
          "Admin dapat menambahkan laporan tahunan SDGs ITPLN melalui menu Laporan SDGs (Reports) di Dashboard Admin."
        )
      );
      gridEl.appendChild(empty);
      return;
    }

    filtered.forEach((report) => {
      const isEnCard = getCurrentLang() === "en";
      const card = el(
        "article",
        "flex flex-col sm:flex-row bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl hover:border-slate-300 transition-all"
      );
      card.setAttribute("data-report-slug", report.slug);

      // Left Authentic Year PDF Cover Showcase (No Dark Overlay Obscuring the Real Edition Cover)
      const coverBox = el(
        "a",
        "relative sm:w-56 lg:w-60 shrink-0 bg-gradient-to-br from-slate-100 via-sky-50/70 to-slate-100 p-4 sm:p-5 flex items-center justify-center group border-b sm:border-b-0 sm:border-r border-slate-200"
      );
      coverBox.href = `/reports/${report.slug}`;
      coverBox.setAttribute("aria-label", `Buka ${report.title}`);

      const coverFrame = el(
        "div",
        "w-full max-w-[200px] sm:max-w-none rounded-xl overflow-hidden bg-white shadow-lg ring-1 ring-slate-200/80 transition-transform duration-300 group-hover:scale-[1.03]"
      );
      const coverImg = el(
        "img",
        "w-full h-auto block object-contain pointer-events-none select-none"
      );
      coverImg.src = getAuthenticCover(report);
      coverImg.alt = `Sampul ${report.title}`;
      coverImg.loading = "lazy";
      coverImg.draggable = false;

      const bottomSpectrum = el(
        "div",
        "grid grid-cols-[repeat(17,minmax(0,1fr))] h-1"
      );
      bottomSpectrum.setAttribute("aria-hidden", "true");
      SDG_SPECTRUM.forEach((hex) => {
        const cell = el("div");
        cell.style.backgroundColor = hex;
        bottomSpectrum.appendChild(cell);
      });

      coverFrame.append(coverImg, bottomSpectrum);
      coverBox.appendChild(coverFrame);

      // Right Editorial Content with Real Official SDG Logos & ZERO Public Download Links
      const body = el("div", "p-6 flex-1 flex flex-col justify-between gap-4");
      const top = el("div", "space-y-3");

      const metaRow = el("div", "flex flex-wrap items-center justify-between gap-2 text-[11px]");
      const badgeGroup = el("div", "flex flex-wrap items-center gap-1.5");
      const rawTheme = (report.theme || "")
        .replace(/\s*[•·]\s*\d+\s*(Halaman|Pages)\b/gi, "")
        .trim();
      const themeText = rawTheme
        ? localizeReportTheme(rawTheme, isEnCard ? "en" : "id")
        : isEnCard
          ? `Annual Report ${report.year}`
          : `Laporan Tahunan ${report.year}`;
      badgeGroup.append(
        el(
          "span",
          "px-2.5 py-0.5 rounded-md bg-sky-50 border border-sky-200/80 text-[#005580] font-bold",
          themeText
        )
      );
      metaRow.append(
        badgeGroup,
        el("span", "text-slate-600 font-semibold tabular-nums", report.publishedDate)
      );

      const h2 = el("h2", "font-display text-xl font-black text-slate-900 tracking-tight leading-snug");
      const titleLink = el("a", "hover:text-[#005580] transition-colors", report.title);
      titleLink.href = `/reports/${report.slug}`;
      h2.appendChild(titleLink);

      top.append(metaRow, h2);
      if (report.subtitle) {
        top.appendChild(el("p", "text-xs font-bold text-slate-700 leading-snug", report.subtitle));
      }
      top.appendChild(
        el("p", "text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3", report.summary)
      );

      // Official UN SDG Logos Matching Each Year's Exact PDF Scope (Not Just Plain Numbers!)
      if ((report.sdgNumbers || []).length > 0) {
        const sdgSection = el("div", "pt-1.5 space-y-2");
        sdgSection.appendChild(
          el(
            "span",
            "block text-[10px] font-extrabold uppercase tracking-wider text-slate-500",
            isEnCard
              ? `SDG Goals in ${report.year} Report (${report.sdgNumbers.length}):`
              : `Cakupan Logo SDGs Edisi ${report.year} (${report.sdgNumbers.length} Tujuan):`
          )
        );
        const sdgRow = el("div", "flex flex-wrap items-center gap-1.5");
        report.sdgNumbers.forEach((n) => {
          const info = goalMap.get(n);
          const link = el(
            "a",
            "w-9 h-9 sm:w-10 sm:h-10 overflow-hidden shadow-xs hover:scale-110 transition-transform block shrink-0 focus-visible:outline-2 focus-visible:outline-itpln-cyan"
          );
          link.href = `/sdgs/${n}`;
          link.title = `SDG ${n}: ${isEnCard ? info?.nameEn || `Goal ${n}` : info?.nameId || `Tujuan ${n}`}`;
          const iconImg = el("img", "w-full h-full object-cover block");
          iconImg.src = `/sdg-icons/sdg-${n}.jpg`;
          iconImg.alt = `Logo SDG ${n}`;
          iconImg.width = 40;
          iconImg.height = 40;
          iconImg.loading = "lazy";
          link.appendChild(iconImg);
          sdgRow.appendChild(link);
        });
        sdgSection.appendChild(sdgRow);
        top.appendChild(sdgSection);
      }

      // View-Only Action Footer (ZERO Public Download Buttons!)
      const actions = el("div", "pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5");
      const readLink = el(
        "a",
        "min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#00274D] hover:bg-[#003B73] text-white text-xs font-extrabold transition-colors shadow-xs",
        isEnCard ? "Read Report →" : "Baca Laporan →"
      );
      readLink.href = `/reports/${report.slug}`;
      actions.appendChild(readLink);

      body.append(top, actions);
      card.append(coverBox, body);
      gridEl.appendChild(card);
    });
  };

  (window as any).__itplnPatchReportsIndex = (
    nextReports: SdgReportRecord[],
    nextGoals: SdgGoalRecord[]
  ) => {
    allReports = Array.isArray(nextReports) ? nextReports : [];
    if (Array.isArray(nextGoals) && nextGoals.length > 0) {
      allGoals = nextGoals;
    }
    render();
  };

  window.addEventListener("itpln:langchange", render, { signal });
  render();
}

let pdfStudioAbort: AbortController | null = null;

export function initReportPdfStudio(): void {
  const shell = document.getElementById("report-pdf-studio-shell");
  const canvas = document.getElementById(
    "report-page-canvas"
  ) as HTMLCanvasElement | null;
  const viewport = document.getElementById("report-canvas-viewport");
  const stage = document.getElementById("report-canvas-stage");
  const loader = document.getElementById("report-canvas-loader");
  if (!shell || !canvas || !viewport) return;

  pdfStudioAbort?.abort();
  pdfStudioAbort = new AbortController();
  const { signal } = pdfStudioAbort;

  const slug = (shell.getAttribute("data-report-slug") || "").trim();
  if (!slug) return;

  const maxPages = Math.max(
    1,
    Number(shell.getAttribute("data-page-count") || "1")
  );
  let currentPage = 1;
  let zoomPercent = 100;
  let expanded = false;
  let renderSeq = 0;

  const pageBadge = document.getElementById("pdf-studio-page-badge");
  const pageInput = document.getElementById(
    "pdf-page-input"
  ) as HTMLInputElement | null;
  const prevBtn = document.getElementById("pdf-prev-page");
  const nextBtn = document.getElementById("pdf-next-page");
  const zoomOutBtn = document.getElementById("pdf-zoom-out");
  const zoomInBtn = document.getElementById("pdf-zoom-in");
  const zoomLabel = document.getElementById("pdf-zoom-label");
  const expandBtn = document.getElementById("pdf-expand-toggle");
  const fsBtn = document.getElementById("pdf-fullscreen-btn");
  const chapterBtns = Array.from(
    document.querySelectorAll<HTMLButtonElement>(".pdf-chapter-btn")
  );
  const sdgJumpBtns = Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-jump-pdf-page]")
  );

  const pageBitmapCache = new Map<number, ImageBitmap>();

  // Block right-click / drag / copy / print shortcuts inside protected studio
  shell.addEventListener("contextmenu", (e) => e.preventDefault(), { signal });
  shell.addEventListener("dragstart", (e) => e.preventDefault(), { signal });
  document.addEventListener(
    "keydown",
    (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === "s" || e.key.toLowerCase() === "p")) {
        e.preventDefault();
      }
    },
    { signal }
  );

  const applyZoom = () => {
    if (zoomLabel) zoomLabel.textContent = `${zoomPercent}%`;
    if (stage && canvas.width > 0) {
      const baseWidth = Math.min(820, Math.max(320, viewport.clientWidth - 48));
      const targetWidth = Math.round((baseWidth * zoomPercent) / 100);
      canvas.style.width = `${targetWidth}px`;
      canvas.style.height = "auto";
    }
  };

  const highlightActiveChapter = (page: number) => {
    let activeIdx = 0;
    chapterBtns.forEach((btn, idx) => {
      const p = Number(btn.getAttribute("data-pdf-chapter-page") || "1");
      if (p <= page) activeIdx = idx;
    });

    chapterBtns.forEach((btn, idx) => {
      const isAct = idx === activeIdx;
      btn.setAttribute("aria-current", isAct ? "true" : "false");
      btn.className = `pdf-chapter-btn min-h-[42px] px-3 py-2 rounded-lg text-left text-xs font-bold flex items-center justify-between gap-2.5 shrink-0 lg:shrink transition-all ${
        isAct
          ? "bg-[#00274D] text-white shadow-xs"
          : "bg-white lg:bg-transparent text-slate-700 border border-slate-200 lg:border-transparent hover:bg-white hover:border-slate-200 hover:text-[#00274D]"
      }`;
      const pill = btn.querySelector<HTMLElement>(".pdf-chapter-page-pill");
      if (pill) {
        pill.className = `pdf-chapter-page-pill px-2 py-0.5 rounded text-[10px] font-extrabold tabular-nums shrink-0 ${
          isAct ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
        }`;
      }
    });
  };

  const loadBitmap = async (page: number): Promise<ImageBitmap> => {
    const cached = pageBitmapCache.get(page);
    if (cached) return cached;

    const res = await fetch(`/api/reports/${encodeURIComponent(slug)}/page/${page}`, {
      headers: { "X-ITPLN-Reader": "1" },
      credentials: "same-origin",
      signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    const bitmap = await createImageBitmap(blob);
    // Keep cache compact (last 10 viewed pages)
    if (pageBitmapCache.size >= 10) {
      const oldestKey = pageBitmapCache.keys().next().value;
      if (oldestKey !== undefined) {
        pageBitmapCache.get(oldestKey)?.close?.();
        pageBitmapCache.delete(oldestKey);
      }
    }
    pageBitmapCache.set(page, bitmap);
    return bitmap;
  };

  const renderPage = async (targetPage: number, scrollToStudio = false) => {
    const safePage = Math.max(1, Math.min(maxPages, Math.floor(targetPage)));
    currentPage = safePage;
    const seq = ++renderSeq;

    if (pageInput) pageInput.value = String(safePage);
    if (pageBadge) {
      pageBadge.textContent =
        getCurrentLang() === "en"
          ? `Page ${safePage} / ${maxPages}`
          : `Hal. ${safePage} / ${maxPages}`;
    }
    highlightActiveChapter(safePage);

    if (scrollToStudio) {
      document
        .getElementById("report-pdf-studio")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    if (loader) loader.hidden = false;

    try {
      const bitmap = await loadBitmap(safePage);
      if (seq !== renderSeq) return;
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(bitmap, 0, 0);
      }
      applyZoom();
      viewport.scrollTop = 0;

      // Quietly prefetch next page for snappy page turns
      if (safePage < maxPages && !pageBitmapCache.has(safePage + 1)) {
        loadBitmap(safePage + 1).catch(() => {});
      }
    } catch {
      if (seq !== renderSeq) return;
      const ctx = canvas.getContext("2d");
      canvas.width = 800;
      canvas.height = 420;
      if (ctx) {
        ctx.fillStyle = "#0F172A";
        ctx.fillRect(0, 0, 800, 420);
        ctx.fillStyle = "#F8FAFC";
        ctx.font = "bold 18px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Gagal memuat halaman dokumen.", 400, 210);
      }
    } finally {
      if (seq === renderSeq && loader) {
        loader.hidden = true;
      }
    }
  };

  prevBtn?.addEventListener("click", () => renderPage(currentPage - 1), { signal });
  nextBtn?.addEventListener("click", () => renderPage(currentPage + 1), { signal });

  zoomOutBtn?.addEventListener(
    "click",
    () => {
      zoomPercent = Math.max(70, zoomPercent - 15);
      applyZoom();
    },
    { signal }
  );

  zoomInBtn?.addEventListener(
    "click",
    () => {
      zoomPercent = Math.min(175, zoomPercent + 15);
      applyZoom();
    },
    { signal }
  );

  pageInput?.addEventListener(
    "change",
    () => {
      const val = Number(pageInput.value);
      if (Number.isFinite(val)) renderPage(val);
    },
    { signal }
  );

  pageInput?.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const val = Number(pageInput.value);
        if (Number.isFinite(val)) renderPage(val);
      }
    },
    { signal }
  );

  chapterBtns.forEach((btn) => {
    btn.addEventListener(
      "click",
      () => {
        const p = Number(btn.getAttribute("data-pdf-chapter-page") || "1");
        renderPage(p);
      },
      { signal }
    );
  });

  sdgJumpBtns.forEach((btn) => {
    btn.addEventListener(
      "click",
      () => {
        const p = Number(btn.getAttribute("data-jump-pdf-page") || "1");
        if (p >= 1) renderPage(p, true);
      },
      { signal }
    );
  });

  expandBtn?.addEventListener(
    "click",
    () => {
      expanded = !expanded;
      const isEn = getCurrentLang() === "en";
      expandBtn.setAttribute("aria-pressed", String(expanded));
      expandBtn.textContent = expanded
        ? isEn
          ? "Standard View"
          : "Tampilan Standar"
        : isEn
          ? "Expanded View"
          : "Tampilan Lega";
      viewport.style.height = expanded ? "980px" : "";
    },
    { signal }
  );

  fsBtn?.addEventListener(
    "click",
    async () => {
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        } else {
          await shell.requestFullscreen();
        }
      } catch {
        // Ignore fullscreen errors; never open downloadable file
      }
    },
    { signal }
  );

  window.addEventListener("resize", applyZoom, { signal });

  const syncStudioLangLabels = () => {
    const isEn = getCurrentLang() === "en";
    const isFs = document.fullscreenElement === shell;
    if (pageBadge) {
      pageBadge.textContent = isEn
        ? `Page ${currentPage} / ${maxPages}`
        : `Hal. ${currentPage} / ${maxPages}`;
    }
    if (expandBtn) {
      expandBtn.textContent = expanded
        ? isEn
          ? "Standard View"
          : "Tampilan Standar"
        : isEn
          ? "Expanded View"
          : "Tampilan Lega";
    }
    if (fsBtn) {
      fsBtn.textContent = isFs
        ? isEn
          ? "Exit Fullscreen"
          : "Keluar Layar Penuh"
        : isEn
          ? "Fullscreen"
          : "Layar Penuh";
    }
  };

  window.addEventListener("itpln:langchange", syncStudioLangLabels, { signal });
  document.addEventListener(
    "fullscreenchange",
    () => {
      const isFs = document.fullscreenElement === shell;
      syncStudioLangLabels();
      viewport.style.height = isFs ? "calc(100vh - 108px)" : expanded ? "980px" : "";
      applyZoom();
    },
    { signal }
  );

  syncStudioLangLabels();
  renderPage(1, false);
}

export function initReportDetailLiveSync(): void {
  (window as any).__itplnPatchReportDetail = (
    slug: string,
    reports: SdgReportRecord[],
    sdgGoals: SdgGoalRecord[]
  ) => {
    const report = reports.find((r) => r.slug === slug);
    const goalMap = new Map(sdgGoals.map((g) => [g.number, g]));

    const editionsEl = document.getElementById("report-detail-editions");
    if (editionsEl) {
      editionsEl.replaceChildren();
      [...reports]
        .sort((a, b) => b.year - a.year || b.sortOrder - a.sortOrder)
        .forEach((item) => {
          const isCurrent = item.slug === slug;
          const a = el(
            "a",
            `min-h-[44px] px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 text-xs font-bold transition-colors ${
              isCurrent
                ? "bg-[#00274D] text-white border-[#00274D]"
                : "bg-slate-50/70 text-slate-800 border-slate-200 hover:bg-sky-50/80 hover:border-sky-200 hover:text-[#00274D]"
            }`
          );
          a.href = `/reports/${item.slug}`;
          a.append(
            el("span", "truncate", item.title),
            el(
              "span",
              `px-2 py-0.5 rounded text-[11px] font-black tabular-nums shrink-0 ${
                isCurrent ? "bg-white/20 text-white" : "bg-white text-[#005580]"
              }`,
              String(item.year)
            )
          );
          editionsEl.appendChild(a);
        });
    }

    if (!report) return;

    const setText = (id: string, val: string) => {
      const node = document.getElementById(id);
      if (node) node.textContent = val;
    };

    const isEn = getCurrentLang() === "en";
    setText("report-detail-breadcrumb", report.title);
    const rawTheme = (report.theme || "")
      .replace(/\s*[•·]\s*\d+\s*(Halaman|Pages)\b/gi, "")
      .trim();
    const themeLabelId = rawTheme || `Laporan Tahunan ${report.year}`;
    const themeLabelEn = localizeReportTheme(themeLabelId, "en");
    const themeNode = document.getElementById("report-detail-theme");
    if (themeNode) {
      themeNode.setAttribute("data-lang-id", themeLabelId);
      themeNode.setAttribute("data-lang-en", themeLabelEn);
      themeNode.textContent = isEn ? themeLabelEn : themeLabelId;
    }
    const titleEl = document.getElementById("report-detail-title");
    if (titleEl) {
      titleEl.replaceChildren();
      const prefix = el("span", "", "SDGs Report ITPLN. ");
      const accent = el(
        "span",
        "sdg-text-gradient-light",
        isEn ? `${report.year} Edition.` : `Edisi ${report.year}.`
      );
      accent.setAttribute("data-lang-id", `Edisi ${report.year}.`);
      accent.setAttribute("data-lang-en", `${report.year} Edition.`);
      titleEl.append(prefix, accent);
    }
    setText("report-detail-subtitle", report.subtitle);
    setText("report-detail-summary", report.summary);

    const coverImg = document.getElementById(
      "report-detail-cover-img"
    ) as HTMLImageElement | null;
    if (coverImg) {
      coverImg.src = getAuthenticCover(report);
      coverImg.alt = `Sampul Asli ${report.title}`;
    }

    const highlightsSec = document.getElementById("report-detail-highlights-section");
    const highlightsWrap = document.getElementById("report-detail-highlights");
    if (highlightsWrap && highlightsSec) {
      highlightsWrap.replaceChildren();
      if ((report.highlights || []).length === 0) {
        highlightsSec.hidden = true;
      } else {
        highlightsSec.hidden = false;
        report.highlights.forEach((h, idx) => {
          const item = el(
            "div",
            "p-4 sm:p-5 rounded-xl bg-white border border-slate-200 flex items-start gap-4 shadow-xs"
          );
          item.append(
            el(
              "span",
              "w-8 h-8 rounded-lg bg-[#00274D] text-[#38BDF8] text-xs font-black tabular-nums flex items-center justify-center shrink-0",
              String(idx + 1).padStart(2, "0")
            ),
            el("p", "text-sm font-semibold text-slate-800 leading-relaxed", h)
          );
          highlightsWrap.appendChild(item);
        });
      }
    }

    const contentWrap = document.getElementById("report-detail-content");
    if (contentWrap) {
      contentWrap.replaceChildren();
      const blocks = parseNewsBodyBlocks(
        report.content || report.summary || "",
        report.title
      );
      blocks.forEach((block) => {
        if (block.type === "heading") {
          contentWrap.appendChild(
            el(
              "h3",
              "font-display text-base sm:text-lg font-extrabold text-[#00274D] tracking-tight pt-2",
              block.text
            )
          );
        } else if (block.type === "quote") {
          contentWrap.appendChild(
            el(
              "blockquote",
              "pl-4 py-2 border-l-4 border-[#00274D] text-sm sm:text-base font-medium text-slate-800 italic leading-relaxed bg-slate-50 pr-4 rounded-r-xl",
              block.text
            )
          );
        } else if (block.type === "list") {
          const ul = el(
            "ul",
            "list-disc pl-6 space-y-2 text-sm sm:text-base text-slate-700 leading-relaxed"
          );
          block.items.forEach((li) => ul.appendChild(el("li", "", li)));
          contentWrap.appendChild(ul);
        } else if ("text" in block) {
          contentWrap.appendChild(
            el(
              "p",
              "text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line",
              block.text
            )
          );
        }
      });
    }

    // Update SDG Coverage Grid using REAL Official SDG Logos
    const sdgsWrap = document.getElementById("report-detail-sdgs");
    if (sdgsWrap) {
      sdgsWrap.replaceChildren();
      (report.sdgNumbers || []).forEach((n) => {
        const goal = goalMap.get(n);
        const card = el(
          "div",
          "p-3 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all flex items-center justify-between gap-2.5"
        );
        const a = el("a", "flex items-center gap-3 min-w-0 flex-1");
        a.href = `/sdgs/${n}`;
        const img = el("img", "w-14 h-14 object-cover shrink-0 shadow-sm");
        img.src = `/sdg-icons/sdg-${n}.jpg`;
        img.alt = `Logo Resmi SDG ${n}`;
        img.width = 56;
        img.height = 56;
        img.loading = "lazy";
        const info = el("div", "min-w-0");
        info.append(
          el("span", "block text-[10px] font-extrabold uppercase tracking-wider text-[#005580]", `SDG ${String(n).padStart(2, "0")}`),
          el("span", "block text-xs font-black text-slate-900 leading-snug line-clamp-2", isEn ? goal?.name || `Goal ${n}` : goal?.nameId || `Tujuan ${n}`)
        );
        a.append(img, info);
        card.appendChild(a);
        sdgsWrap.appendChild(card);
      });
    }
  };
}
