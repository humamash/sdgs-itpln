import { shouldUseDarkText } from "../server/db/contrast";
import type {
  NewsArticleRecord,
  SdgGoalRecord,
  SdgReportRecord,
} from "../server/db/types";
import { getCurrentLang, type LangCode } from "../utils/i18n";
import { parseNewsBodyBlocks } from "../utils/newsBodyBlocks";

const MONTH_SHORT: Record<LangCode, string[]> = {
  id: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

const MONTH_LONG: Record<LangCode, string[]> = {
  id: [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ],
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
};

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

function parseDateParts(
  isoDate: string,
  lang: LangCode = getCurrentLang()
): {
  day: string;
  monthShort: string;
  monthKey: string;
  monthLabel: string;
} {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate || "");
  if (!m) {
    return {
      day: "01",
      monthShort: "Jan",
      monthKey: "unknown",
      monthLabel: lang === "en" ? "Other Archives" : "Arsip Lainnya",
    };
  }
  const year = m[1];
  const monthIdx = Math.max(0, Math.min(11, Number(m[2]) - 1));
  const day = m[3];
  return {
    day,
    monthShort: MONTH_SHORT[lang][monthIdx] || "Jan",
    monthKey: `${year}-${m[2]}`,
    monthLabel: `${MONTH_LONG[lang][monthIdx]} ${year}`,
  };
}

function renderRichNewsBlocks(
  container: HTMLElement,
  rawContent: string,
  title: string,
  lang: LangCode = getCurrentLang()
): void {
  container.replaceChildren();
  const blocks = parseNewsBodyBlocks(rawContent, title);
  blocks.forEach((block) => {
    if (block.type === "image") {
      const fig = el(
        "figure",
        "my-6 rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 shadow-xs"
      );
      const im = el("img", "w-full h-auto object-cover");
      im.src = block.src;
      im.alt = block.alt || title;
      im.loading = "lazy";
      fig.appendChild(im);
      if (block.alt && block.alt !== title) {
        fig.appendChild(
          el(
            "figcaption",
            "px-4 py-3 text-xs text-slate-600 leading-relaxed border-t border-slate-200 bg-white",
            block.alt
          )
        );
      }
      container.appendChild(fig);
    } else if (block.type === "pdf") {
      const box = el(
        "div",
        "p-4 sm:p-5 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      );
      const left = el("div", "space-y-1 min-w-0");
      left.append(
        el(
          "span",
          "inline-block text-[10px] font-extrabold uppercase tracking-wider text-[#005580]",
          lang === "en" ? "PDF Document Attachment" : "Dokumen Lampiran PDF"
        ),
        el("p", "text-sm font-bold text-slate-900 break-words", block.label)
      );
      const a = el(
        "a",
        "min-h-[42px] inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#00274D] hover:bg-[#003B73] text-white text-xs font-bold shrink-0 transition-colors",
        lang === "en" ? "Open / Download PDF →" : "Buka / Unduh PDF →"
      );
      a.href = block.src;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      box.append(left, a);
      container.appendChild(box);
    } else if (block.type === "youtube") {
      const wrap = el(
        "div",
        "rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 aspect-video shadow-xs"
      );
      const iframe = document.createElement("iframe");
      iframe.src = block.embedUrl;
      iframe.title = title;
      iframe.loading = "lazy";
      iframe.allowFullscreen = true;
      iframe.className = "w-full h-full border-0";
      wrap.appendChild(iframe);
      container.appendChild(wrap);
    } else if (block.type === "heading") {
      container.appendChild(
        el(
          block.level === 2 ? "h2" : "h3",
          block.level === 2
            ? "text-xl sm:text-2xl font-black text-slate-900 tracking-tight pt-2"
            : "text-lg sm:text-xl font-extrabold text-[#00274D] tracking-tight pt-2",
          block.text
        )
      );
    } else if (block.type === "list") {
      const listNode = el(
        block.ordered ? "ol" : "ul",
        `${
          block.ordered ? "list-decimal" : "list-disc"
        } pl-6 space-y-2 text-sm sm:text-base text-slate-700 leading-[1.75]`
      );
      block.items.forEach((liText) => {
        listNode.appendChild(el("li", "", liText));
      });
      container.appendChild(listNode);
    } else if (block.type === "table") {
      const scroll = el(
        "div",
        "overflow-x-auto rounded-xl border border-slate-200 shadow-xs"
      );
      const table = el(
        "table",
        "min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm"
      );
      const thead = el("thead", "bg-[#00274D] text-white");
      const hRow = document.createElement("tr");
      block.headers.forEach((h) => {
        const th = el("th", "px-3.5 py-2.5 font-bold whitespace-nowrap", h);
        th.scope = "col";
        hRow.appendChild(th);
      });
      thead.appendChild(hRow);
      const tbody = el("tbody", "divide-y divide-slate-200 bg-white text-slate-700");
      block.rows.forEach((row) => {
        const tr = el("tr", "odd:bg-white even:bg-slate-50/70");
        row.forEach((cell) => {
          tr.appendChild(el("td", "px-3.5 py-2.5 align-top", cell));
        });
        tbody.appendChild(tr);
      });
      table.append(thead, tbody);
      scroll.appendChild(table);
      container.appendChild(scroll);
    } else if (block.type === "quote") {
      container.appendChild(
        el(
          "blockquote",
          "pl-5 py-2 border-l-4 border-[#00274D] text-base sm:text-lg font-medium text-slate-800 italic leading-relaxed bg-slate-50/70 pr-4 rounded-r-xl",
          block.text
        )
      );
    } else {
      container.appendChild(
        el(
          "p",
          "text-sm sm:text-base text-slate-700 leading-[1.8] whitespace-pre-line",
          block.text
        )
      );
    }
  });
}

function buildCompactPageList(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = new Set<number>([1, total, current, current - 1, current + 1]);
  if (current <= 3) {
    pages.add(2);
    pages.add(3);
    pages.add(4);
  }
  if (current >= total - 2) {
    pages.add(total - 1);
    pages.add(total - 2);
    pages.add(total - 3);
  }
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: Array<number | "ellipsis"> = [];
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
      out.push("ellipsis");
    }
    out.push(sorted[i]);
  }
  return out;
}

let newsPortalAbort: AbortController | null = null;

export function initNewsPortal(): void {
  const bootstrapEl = document.getElementById("news-portal-bootstrap");
  if (!bootstrapEl) return;

  newsPortalAbort?.abort();
  newsPortalAbort = new AbortController();
  const { signal } = newsPortalAbort;

  let allNews: NewsArticleRecord[] = [];
  let allGoals: SdgGoalRecord[] = [];
  let allReports: SdgReportRecord[] = [];
  try {
    const parsed = JSON.parse(bootstrapEl.textContent || "{}") as {
      news?: NewsArticleRecord[];
      sdgGoals?: SdgGoalRecord[];
      reports?: SdgReportRecord[];
    };
    allNews = Array.isArray(parsed.news) ? parsed.news : [];
    allGoals = Array.isArray(parsed.sdgGoals) ? parsed.sdgGoals : [];
    allReports = Array.isArray(parsed.reports) ? parsed.reports : [];
  } catch {
    return;
  }

  const urlParams = new URLSearchParams(window.location.search);
  let searchQuery = urlParams.get("q") || "";
  const rawSdgParam = (urlParams.get("sdg") || "").trim().toLowerCase();
  const parsedSdgNum = Number(rawSdgParam);
  let selectedCategory: "all" | "rankings" | number =
    rawSdgParam === "rankings"
      ? "rankings"
      : Number.isInteger(parsedSdgNum) && parsedSdgNum >= 1 && parsedSdgNum <= 17
        ? parsedSdgNum
        : "all";
  let selectedMonth = (urlParams.get("month") || "").trim();
  let currentPage = 1;
  const pageSize = 7;

  const listEl = document.getElementById("news-portal-list");
  const paginationEl = document.getElementById("news-pagination");
  const filterBannerEl = document.getElementById("news-active-filter-bar");
  const searchInput = document.getElementById(
    "news-search-input"
  ) as HTMLInputElement | null;
  if (searchInput && searchQuery) {
    searchInput.value = searchQuery;
  }
  const categoryBox = document.getElementById("news-category-sidebar");
  const archiveBox = document.getElementById("news-archive-sidebar");
  const reportsBox = document.getElementById("news-reports-sidebar");
  const totalCountBadge = document.getElementById("news-total-count");

  const modalEl = document.getElementById("news-reader-modal");
  const modalBodyEl = document.getElementById("news-reader-body");
  const modalCloseBtn = document.getElementById("news-reader-close");

  let activeModalItem: NewsArticleRecord | null = null;
  let lastTriggerEl: HTMLElement | null = null;

  const getGoalColorMap = () => {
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

  const closeReaderModal = () => {
    if (!modalEl) return;
    modalEl.hidden = true;
    activeModalItem = null;
    document.body.style.overflow = "";
    lastTriggerEl?.focus();
    lastTriggerEl = null;
  };

  const openReaderModal = (item: NewsArticleRecord, trigger?: HTMLElement | null) => {
    if (!modalEl || !modalBodyEl) return;
    const lang = getCurrentLang();
    const isEn = lang === "en";
    activeModalItem = item;
    if (trigger) lastTriggerEl = trigger;

    const goalColors = getGoalColorMap();
    modalBodyEl.replaceChildren();

    const parsedBlocks = parseNewsBodyBlocks(item.content || item.summary || "", item.title);
    const inlineImageSrcs = new Set(
      parsedBlocks.filter((b) => b.type === "image").map((b) => b.src)
    );
    const isRealPhoto =
      Boolean(item.image) &&
      (item.image !== "/images/gedung-itpln.jpg" ||
        (item.galleryImages || []).includes(item.image));

    if (isRealPhoto && !inlineImageSrcs.has(item.image)) {
      const coverWrap = el(
        "div",
        "w-full max-h-80 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 mb-5"
      );
      const cover = el("img", "w-full h-full max-h-80 object-cover");
      cover.src = item.image;
      cover.alt = item.title;
      coverWrap.appendChild(cover);
      modalBodyEl.appendChild(coverWrap);
    }

    const badgesRow = el("div", "flex flex-wrap items-center gap-1.5 mb-3");
    badgesRow.appendChild(
      el(
        "span",
        "px-2.5 py-0.5 rounded-md bg-slate-100 text-[#00274D] text-[11px] font-extrabold uppercase tracking-wider",
        item.category
      )
    );
    if (item.showOnRankings) {
      badgesRow.appendChild(
        el(
          "span",
          "px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-950 text-[11px] font-bold",
          "THE Impact Rankings"
        )
      );
    }
    item.sdgNumbers.forEach((n) => {
      const info = goalColors.get(n);
      const bg = info?.colorHex || "#00274D";
      const dark = shouldUseDarkText(bg);
      const tag = el(
        "a",
        `px-2.5 py-0.5 rounded text-[11px] font-extrabold ${
          dark ? "text-[#0F172A]" : "text-white"
        } hover:opacity-90 transition-opacity`,
        `SDG ${String(n).padStart(2, "0")}`
      );
      tag.href = `/sdgs/${n}`;
      tag.style.backgroundColor = bg;
      badgesRow.appendChild(tag);
    });

    const dParts = parseDateParts(item.publishedDate, lang);
    modalBodyEl.append(
      badgesRow,
      el(
        "h2",
        "text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 tracking-tight leading-tight",
        item.title
      ),
      el(
        "p",
        "text-xs font-semibold text-slate-600 mt-2 pb-4 border-b border-slate-200",
        isEn
          ? `${item.author} • Published ${Number(dParts.day)} ${dParts.monthLabel}`
          : `${item.author} • Dipublikasikan ${Number(dParts.day)} ${dParts.monthLabel}`
      )
    );

    const lead = el(
      "p",
      "mt-4 text-sm sm:text-base font-semibold text-slate-800 leading-relaxed bg-slate-50 border-l-4 border-[#00A3E0] px-4 py-3 rounded-r-lg",
      item.summary
    );
    modalBodyEl.appendChild(lead);

    const bodyWrap = el("div", "mt-5 space-y-5");
    renderRichNewsBlocks(bodyWrap, item.content || item.summary || "", item.title, lang);
    modalBodyEl.appendChild(bodyWrap);

    if ((item.tags || []).length > 0) {
      const tagsRow = el(
        "div",
        "mt-6 pt-4 border-t border-slate-200 flex flex-wrap items-center gap-1.5"
      );
      tagsRow.appendChild(
        el("span", "text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mr-1", "Tags:")
      );
      (item.tags || []).forEach((tag) => {
        const a = el(
          "a",
          "px-2.5 py-1 rounded-full bg-slate-100 hover:bg-[#00274D] text-slate-700 hover:text-white text-xs font-semibold transition-colors",
          `#${tag}`
        );
        a.href = `/news?q=${encodeURIComponent(tag)}`;
        tagsRow.appendChild(a);
      });
      modalBodyEl.appendChild(tagsRow);
    }

    const actionFooter = el(
      "div",
      "mt-6 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3"
    );
    const fullPageLink = el(
      "a",
      "min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00274D] hover:bg-[#003B73] text-white text-xs font-bold transition-colors",
      isEn ? "Open Full Article Page →" : "Buka Halaman Artikel Lengkap →"
    );
    fullPageLink.href = `/news/${item.slug || item.id}`;
    actionFooter.appendChild(fullPageLink);

    const closeFooterBtn = el(
      "button",
      "min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-800 transition-colors",
      isEn ? "Close Preview" : "Tutup Pratinjau"
    );
    closeFooterBtn.type = "button";
    closeFooterBtn.addEventListener("click", closeReaderModal);
    actionFooter.appendChild(closeFooterBtn);
    modalBodyEl.appendChild(actionFooter);

    modalEl.hidden = false;
    document.body.style.overflow = "hidden";
    modalCloseBtn?.focus();
  };

  modalCloseBtn?.addEventListener("click", closeReaderModal, { signal });
  modalEl?.addEventListener(
    "click",
    (e) => {
      if (e.target === modalEl) closeReaderModal();
    },
    { signal }
  );
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && modalEl && !modalEl.hidden) {
        closeReaderModal();
      }
    },
    { signal }
  );

  const getFilteredArticles = (): NewsArticleRecord[] => {
    const q = searchQuery.trim().toLowerCase();
    return allNews.filter((item) => {
      if (selectedCategory === "rankings" && !item.showOnRankings) return false;
      if (
        typeof selectedCategory === "number" &&
        !item.sdgNumbers.includes(selectedCategory)
      ) {
        return false;
      }
      if (selectedMonth) {
        const parts = parseDateParts(item.publishedDate);
        if (parts.monthKey !== selectedMonth) return false;
      }
      if (q) {
        const hay =
          `${item.title} ${item.summary} ${item.content} ${item.category} ${item.author} ${(item.tags || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  };

  const buildSdgBadges = (
    item: NewsArticleRecord,
    goalColors: Map<number, { colorHex: string; nameId: string; nameEn: string }>
  ) => {
    const badgesRow = el("div", "flex flex-wrap items-center gap-1.5");
    badgesRow.appendChild(
      el(
        "span",
        "px-2.5 py-0.5 rounded-md bg-slate-100 text-[#00274D] text-[11px] font-bold uppercase tracking-wider",
        item.category
      )
    );

    if (item.showOnRankings) {
      badgesRow.appendChild(
        el(
          "span",
          "px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-950 text-[11px] font-bold",
          "THE Impact"
        )
      );
    }

    item.sdgNumbers.forEach((n) => {
      const info = goalColors.get(n);
      const bg = info?.colorHex || "#00274D";
      const dark = shouldUseDarkText(bg);
      const tag = el(
        "a",
        `px-2 py-0.5 rounded text-[11px] font-extrabold ${
          dark ? "text-[#0F172A]" : "text-white"
        } hover:opacity-90 transition-opacity`,
        `SDG ${String(n).padStart(2, "0")}`
      );
      tag.href = `/sdgs/${n}`;
      tag.style.backgroundColor = bg;
      badgesRow.appendChild(tag);
    });
    return badgesRow;
  };

  const renderSidebar = () => {
    const lang = getCurrentLang();
    const isEn = lang === "en";

    if (categoryBox) {
      categoryBox.replaceChildren();

      const makeCategoryBtn = (
        label: string,
        count: number,
        isActive: boolean,
        dotColor: string | null,
        onClick: () => void
      ) => {
        const btn = el(
          "button",
          `w-full min-h-[40px] px-3 py-2 rounded-lg flex items-center justify-between gap-2 text-left text-xs font-bold transition-colors ${
            isActive
              ? "bg-[#00274D] text-white"
              : "text-slate-700 hover:bg-slate-100 hover:text-[#00274D]"
          }`
        );
        btn.type = "button";
        const left = el("span", "flex items-center gap-2 min-w-0 truncate");
        if (dotColor) {
          const dot = el("span", "w-2.5 h-2.5 rounded-full shrink-0");
          dot.style.backgroundColor = dotColor;
          dot.setAttribute("aria-hidden", "true");
          left.appendChild(dot);
        }
        left.appendChild(el("span", "truncate", label));
        const badge = el(
          "span",
          `px-2 py-0.5 rounded text-[11px] tabular-nums shrink-0 ${
            isActive
              ? "bg-white/20 text-white"
              : "bg-slate-100 text-slate-600"
          }`,
          String(count)
        );
        btn.append(left, badge);
        btn.addEventListener("click", () => {
          onClick();
          currentPage = 1;
          renderAll();
        });
        return btn;
      };

      categoryBox.appendChild(
        makeCategoryBtn(
          isEn ? "All News" : "Semua Berita",
          allNews.length,
          selectedCategory === "all",
          null,
          () => {
            selectedCategory = "all";
          }
        )
      );

      const rankingCount = allNews.filter((n) => n.showOnRankings).length;
      categoryBox.appendChild(
        makeCategoryBtn(
          isEn ? "THE Impact Rankings" : "Peringkat THE Impact",
          rankingCount,
          selectedCategory === "rankings",
          "#006B99",
          () => {
            selectedCategory = "rankings";
          }
        )
      );

      allGoals.forEach((g) => {
        const count = allNews.filter((n) =>
          n.sdgNumbers.includes(g.number)
        ).length;
        const code = `SDG ${String(g.number).padStart(2, "0")}`;
        const labelName = isEn
          ? g.name || g.nameId || `Goal ${g.number}`
          : g.nameId || g.name || `Tujuan ${g.number}`;
        categoryBox.appendChild(
          makeCategoryBtn(
            `${code}: ${labelName}`,
            count,
            selectedCategory === g.number,
            g.colorHex || "#00274D",
            () => {
              selectedCategory = g.number;
            }
          )
        );
      });
    }

    if (archiveBox) {
      archiveBox.replaceChildren();
      const counts = new Map<string, { label: string; count: number }>();
      allNews.forEach((item) => {
        const parts = parseDateParts(item.publishedDate, lang);
        const existing = counts.get(parts.monthKey);
        if (existing) existing.count += 1;
        else counts.set(parts.monthKey, { label: parts.monthLabel, count: 1 });
      });

      const entries = [...counts.entries()].sort((a, b) =>
        b[0].localeCompare(a[0])
      );
      if (entries.length === 0) {
        archiveBox.appendChild(
          el(
            "p",
            "text-xs text-slate-600 leading-relaxed",
            isEn
              ? "Monthly archives appear automatically once articles are published."
              : "Arsip bulanan akan otomatis muncul setelah berita dipublikasikan melalui Dashboard Admin."
          )
        );
      } else {
        entries.forEach(([key, info]) => {
          const isActive = selectedMonth === key;
          const btn = el(
            "button",
            `w-full min-h-[40px] px-3 py-2 rounded-lg flex items-center justify-between gap-2 text-left text-xs font-semibold transition-colors ${
              isActive
                ? "bg-[#00274D] text-white"
                : "text-slate-700 hover:bg-slate-100 hover:text-[#00274D]"
            }`
          );
          btn.type = "button";
          btn.append(
            el("span", "truncate", info.label),
            el(
              "span",
              `px-2 py-0.5 rounded text-[11px] tabular-nums ${
                isActive
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-600"
              }`,
              String(info.count)
            )
          );
          btn.addEventListener("click", () => {
            selectedMonth = isActive ? "" : key;
            currentPage = 1;
            renderAll();
          });
          archiveBox.appendChild(btn);
        });
      }
    }

    if (reportsBox) {
      reportsBox.replaceChildren();
      const sortedReports = [...allReports].sort((a, b) => b.year - a.year);
      if (sortedReports.length === 0) {
        reportsBox.appendChild(
          el(
            "p",
            "text-xs text-slate-600",
            isEn ? "No annual reports yet." : "Belum ada laporan tahunan."
          )
        );
      } else {
        sortedReports.forEach((rep) => {
          const a = el(
            "a",
            "min-h-[42px] px-3 py-2 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-sky-50/80 hover:border-sky-200 flex items-center justify-between gap-2 text-xs font-bold text-[#00274D] transition-colors"
          );
          a.href = `/reports/${rep.slug}`;
          a.append(
            el("span", "truncate", rep.title),
            el(
              "span",
              "text-[11px] font-black text-[#006B99] shrink-0",
              isEn ? "Read →" : "Baca →"
            )
          );
          reportsBox.appendChild(a);
        });
      }
    }
  };

  const renderFeed = () => {
    if (!listEl) return;
    const lang = getCurrentLang();
    const isEn = lang === "en";
    const filtered = getFilteredArticles();
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (currentPage > totalPages) currentPage = totalPages;

    if (totalCountBadge) {
      totalCountBadge.textContent = isEn
        ? `${filtered.length} Articles`
        : `${filtered.length} Berita`;
    }

    const hasFilter =
      selectedCategory !== "all" ||
      Boolean(selectedMonth) ||
      Boolean(searchQuery.trim());

    if (filterBannerEl) {
      filterBannerEl.replaceChildren();
      if (hasFilter) {
        filterBannerEl.hidden = false;
        const parts: string[] = [];
        if (selectedCategory === "rankings")
          parts.push(
            isEn ? "Category: THE Impact Rankings" : "Kategori: Peringkat THE Impact"
          );
        else if (typeof selectedCategory === "number") {
          parts.push(
            `${isEn ? "Category" : "Kategori"}: SDG ${String(selectedCategory).padStart(2, "0")}`
          );
        }
        if (selectedMonth) {
          parts.push(`${isEn ? "Archive" : "Arsip"}: ${selectedMonth}`);
        }
        if (searchQuery.trim()) {
          parts.push(`${isEn ? "Keyword" : "Kata kunci"}: "${searchQuery.trim()}"`);
        }

        filterBannerEl.appendChild(
          el("span", "text-xs font-bold text-[#00274D]", parts.join(" | "))
        );
        const resetBtn = el(
          "button",
          "min-h-[34px] px-3 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-800",
          isEn ? "Reset Filter" : "Reset Filter"
        );
        resetBtn.type = "button";
        resetBtn.addEventListener("click", () => {
          selectedCategory = "all";
          selectedMonth = "";
          searchQuery = "";
          if (searchInput) searchInput.value = "";
          currentPage = 1;
          renderAll();
        });
        filterBannerEl.appendChild(resetBtn);
      } else {
        filterBannerEl.hidden = true;
      }
    }

    listEl.replaceChildren();
    const goalColors = getGoalColorMap();

    if (filtered.length === 0) {
      const emptyBox = el(
        "div",
        "rounded-2xl border border-dashed border-slate-300 bg-white p-10 sm:p-12 text-center space-y-3"
      );
      emptyBox.appendChild(
        el(
          "h2",
          "text-lg font-black text-slate-900",
          allNews.length === 0
            ? isEn
              ? "No Articles Published Yet"
              : "Belum Ada Berita Dipublikasikan"
            : isEn
              ? "No Articles Match This Filter"
              : "Tidak Ada Berita yang Cocok dengan Filter"
        )
      );
      emptyBox.appendChild(
        el(
          "p",
          "text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed",
          allNews.length === 0
            ? isEn
              ? "Articles added through the Admin Dashboard appear here automatically in real time."
              : "Seluruh berita yang ditambahkan melalui menu Berita & News Portal di Dashboard Admin akan langsung tampil secara real-time di halaman ini."
            : isEn
              ? "Try a different keyword or select another SDG category from the sidebar."
              : "Coba ubah kata kunci pencarian atau pilih kategori SDG lainnya pada panel di samping."
        )
      );
      listEl.appendChild(emptyBox);
    } else {
      const start = (currentPage - 1) * pageSize;
      const slice = filtered.slice(start, start + pageSize);

      const showFeatured = currentPage === 1 && !hasFilter && slice.length > 0;
      const leadArticle = showFeatured ? slice[0] : null;
      const gridArticles = showFeatured ? slice.slice(1) : slice;

      if (leadArticle) {
        const dateParts = parseDateParts(leadArticle.publishedDate, lang);
        const heroCard = el(
          "article",
          "grid grid-cols-1 md:grid-cols-12 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
        );
        heroCard.setAttribute("data-news-id", leadArticle.id);

        const mediaWrap = el(
          "div",
          "relative md:col-span-6 lg:col-span-7 bg-slate-100 min-h-[240px] sm:min-h-[300px] overflow-hidden"
        );
        const img = el("img", "w-full h-full object-cover");
        img.src = leadArticle.image || "/images/gedung-itpln.jpg";
        img.alt = leadArticle.title;
        img.width = 960;
        img.height = 600;
        mediaWrap.appendChild(img);

        const topOverlay = el("div", "absolute top-4 left-4 flex items-center gap-2");
        const dateBadge = el(
          "div",
          "bg-[#00274D] text-white rounded-lg px-3 py-2 text-center shadow-md leading-none"
        );
        dateBadge.append(
          el("span", "block text-lg font-black tabular-nums", dateParts.day),
          el(
            "span",
            "block text-[10px] font-bold uppercase tracking-wider text-[#38BDF8] mt-1",
            dateParts.monthShort
          )
        );
        const spotlightPill = el(
          "span",
          "px-3 py-1.5 rounded-lg bg-[#00A3E0] text-[#001730] text-[11px] font-extrabold uppercase tracking-wider shadow-sm",
          isEn ? "Featured Story" : "Sorotan Terbaru"
        );
        topOverlay.append(dateBadge, spotlightPill);
        mediaWrap.appendChild(topOverlay);

        const body = el(
          "div",
          "md:col-span-6 lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-5"
        );
        const top = el("div", "space-y-3");
        top.appendChild(buildSdgBadges(leadArticle, goalColors));

        const titleLink = el(
          "a",
          "block text-left text-xl sm:text-2xl font-black text-slate-900 hover:text-[#005580] leading-snug tracking-tight transition-colors",
          leadArticle.title
        );
        titleLink.href = `/news/${leadArticle.slug || leadArticle.id}`;
        const h2 = el("h2");
        h2.appendChild(titleLink);
        top.appendChild(h2);

        top.appendChild(
          el(
            "p",
            "text-sm text-slate-600 leading-relaxed line-clamp-4",
            leadArticle.summary
          )
        );

        const footer = el("div", "pt-4 border-t border-slate-100 space-y-3");
        footer.appendChild(
          el(
            "div",
            "text-xs font-semibold text-slate-600",
            `${leadArticle.author} • ${leadArticle.publishedDate}`
          )
        );
        const actions = el("div", "flex flex-wrap items-center gap-2.5");
        const readFullLink = el(
          "a",
          "min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#00274D] hover:bg-[#003B73] text-white text-xs font-bold transition-colors",
          isEn ? "Read Full Article →" : "Baca Artikel Lengkap →"
        );
        readFullLink.href = `/news/${leadArticle.slug || leadArticle.id}`;
        actions.appendChild(readFullLink);

        const quickBtn = el(
          "button",
          "news-quick-preview-btn min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 transition-colors",
          isEn ? "Quick Preview" : "Pratinjau Cepat"
        );
        quickBtn.type = "button";
        quickBtn.setAttribute("data-quick-preview-id", leadArticle.id);
        quickBtn.addEventListener("click", () => openReaderModal(leadArticle, quickBtn));
        actions.appendChild(quickBtn);

        footer.appendChild(actions);
        body.append(top, footer);
        heroCard.append(mediaWrap, body);
        listEl.appendChild(heroCard);
      }

      if (gridArticles.length > 0) {
        const grid = el("div", "grid grid-cols-1 md:grid-cols-2 gap-6");
        gridArticles.forEach((item) => {
          const dateParts = parseDateParts(item.publishedDate, lang);
          const card = el(
            "article",
            "flex flex-col bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:border-slate-300 transition-all"
          );
          card.setAttribute("data-news-id", item.id);

          const mediaWrap = el("div", "relative h-48 bg-slate-100 overflow-hidden");
          const img = el("img", "w-full h-full object-cover");
          img.src = item.image || "/images/gedung-itpln.jpg";
          img.alt = item.title;
          img.width = 640;
          img.height = 400;
          img.loading = "lazy";
          mediaWrap.appendChild(img);

          const dateBadge = el(
            "div",
            "absolute top-3 left-3 bg-[#00274D] text-white rounded-lg px-2.5 py-1.5 text-center shadow-md leading-none"
          );
          dateBadge.append(
            el("span", "block text-base font-black tabular-nums", dateParts.day),
            el(
              "span",
              "block text-[10px] font-bold uppercase tracking-wider text-[#38BDF8] mt-0.5",
              dateParts.monthShort
            )
          );
          mediaWrap.appendChild(dateBadge);

          const body = el("div", "p-5 flex-1 flex flex-col justify-between gap-4");
          const top = el("div", "space-y-2.5");
          top.appendChild(buildSdgBadges(item, goalColors));

          const titleLink = el(
            "a",
            "block text-left text-base sm:text-lg font-black text-slate-900 hover:text-[#005580] leading-snug tracking-tight transition-colors",
            item.title
          );
          titleLink.href = `/news/${item.slug || item.id}`;
          const h3 = el("h3");
          h3.appendChild(titleLink);
          top.appendChild(h3);

          top.appendChild(
            el("p", "text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3", item.summary)
          );

          const footer = el("div", "pt-3 border-t border-slate-100 space-y-2.5 text-xs");
          footer.appendChild(
            el("div", "font-semibold text-slate-600 truncate", `${item.author} • ${item.publishedDate}`)
          );

          const actionRow = el("div", "flex flex-wrap items-center gap-2");
          const quickBtn = el(
            "button",
            "news-quick-preview-btn min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 transition-colors",
            isEn ? "Quick Preview" : "Pratinjau Cepat"
          );
          quickBtn.type = "button";
          quickBtn.setAttribute("data-quick-preview-id", item.id);
          quickBtn.addEventListener("click", () => openReaderModal(item, quickBtn));

          const readLink = el(
            "a",
            "min-h-[38px] inline-flex items-center px-3 py-1.5 rounded-lg bg-[#00274D] hover:bg-[#003B73] text-white text-xs font-bold transition-colors",
            isEn ? "Read →" : "Baca →"
          );
          readLink.href = `/news/${item.slug || item.id}`;

          actionRow.append(quickBtn, readLink);
          footer.appendChild(actionRow);

          body.append(top, footer);
          card.append(mediaWrap, body);
          grid.appendChild(card);
        });
        listEl.appendChild(grid);
      }
    }

    if (paginationEl) {
      paginationEl.replaceChildren();
      if (totalPages > 1) {
        const goPage = (p: number) => {
          currentPage = Math.max(1, Math.min(totalPages, p));
          renderFeed();
          window.scrollTo({ top: 0, behavior: "smooth" });
        };

        const prevBtn = el(
          "button",
          `min-h-[42px] px-3.5 rounded-lg border text-xs font-bold transition-colors ${
            currentPage === 1
              ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
              : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
          }`,
          isEn ? "← Previous" : "← Sebelumnya"
        );
        prevBtn.type = "button";
        prevBtn.disabled = currentPage === 1;
        prevBtn.addEventListener("click", () => goPage(currentPage - 1));
        paginationEl.appendChild(prevBtn);

        buildCompactPageList(currentPage, totalPages).forEach((entry) => {
          if (entry === "ellipsis") {
            paginationEl.appendChild(
              el("span", "px-2 text-xs font-bold text-slate-500 select-none", "...")
            );
            return;
          }
          const btn = el(
            "button",
            `min-h-[42px] min-w-[42px] px-3 rounded-lg border text-xs font-bold tabular-nums transition-colors ${
              entry === currentPage
                ? "bg-[#00274D] text-white border-[#00274D]"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
            }`,
            String(entry)
          );
          btn.type = "button";
          if (entry === currentPage) btn.setAttribute("aria-current", "page");
          btn.addEventListener("click", () => goPage(entry));
          paginationEl.appendChild(btn);
        });

        const nextBtn = el(
          "button",
          `min-h-[42px] px-3.5 rounded-lg border text-xs font-bold transition-colors ${
            currentPage === totalPages
              ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
              : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
          }`,
          isEn ? "Next →" : "Berikutnya →"
        );
        nextBtn.type = "button";
        nextBtn.disabled = currentPage === totalPages;
        nextBtn.addEventListener("click", () => goPage(currentPage + 1));
        paginationEl.appendChild(nextBtn);
      }
    }
  };

  const renderAll = () => {
    renderSidebar();
    renderFeed();
    if (activeModalItem && modalEl && !modalEl.hidden) {
      openReaderModal(activeModalItem);
    }
  };

  searchInput?.addEventListener(
    "input",
    () => {
      searchQuery = searchInput.value;
      currentPage = 1;
      renderFeed();
    },
    { signal }
  );

  window.addEventListener("itpln:langchange", renderAll, { signal });

  (window as any).__itplnPatchNewsPage = (
    nextNews: NewsArticleRecord[],
    nextGoals: SdgGoalRecord[],
    nextReports?: SdgReportRecord[]
  ) => {
    allNews = Array.isArray(nextNews) ? nextNews : [];
    if (Array.isArray(nextGoals) && nextGoals.length > 0) {
      allGoals = nextGoals;
    }
    if (Array.isArray(nextReports)) {
      allReports = nextReports;
    }
    renderAll();
  };

  renderAll();
}

export function initNewsDetailLiveSync(): void {
  (window as any).__itplnPatchNewsDetail = (
    slug: string,
    news: NewsArticleRecord[],
    sdgGoals: SdgGoalRecord[]
  ) => {
    const article = news.find(
      (n) =>
        (n.slug || "").toLowerCase() === slug.toLowerCase() ||
        n.id.toLowerCase() === slug.toLowerCase()
    );
    if (!article) return;

    const lang = getCurrentLang();
    const goalMap = new Map(sdgGoals.map((g) => [g.number, g]));
    const setText = (id: string, val: string) => {
      const node = document.getElementById(id);
      if (node) node.textContent = val;
    };

    setText("news-detail-breadcrumb", article.title);
    setText("news-detail-title", article.title);
    setText("news-detail-author", article.author);
    setText("news-detail-author-card", article.author);
    setText("news-detail-summary", article.summary);

    const dateEl = document.getElementById("news-detail-date") as HTMLTimeElement | null;
    if (dateEl) {
      dateEl.dateTime = article.publishedDate;
      const partsId = parseDateParts(article.publishedDate, "id");
      const partsEn = parseDateParts(article.publishedDate, "en");
      dateEl.setAttribute("data-lang-id", `${Number(partsId.day)} ${partsId.monthLabel}`);
      dateEl.setAttribute("data-lang-en", `${Number(partsEn.day)} ${partsEn.monthLabel}`);
      dateEl.textContent =
        lang === "en"
          ? `${Number(partsEn.day)} ${partsEn.monthLabel}`
          : `${Number(partsId.day)} ${partsId.monthLabel}`;
    }

    const bodyEl = document.getElementById("news-detail-body");
    if (bodyEl) {
      renderRichNewsBlocks(bodyEl, article.content || article.summary || "", article.title, lang);
    }

    const badgesEl = document.getElementById("news-detail-badges");
    if (badgesEl) {
      badgesEl.replaceChildren();
      badgesEl.appendChild(
        el(
          "span",
          "px-3 py-1 rounded-md bg-white/10 border border-white/20 text-[#38BDF8] text-[11px] font-extrabold uppercase tracking-wider",
          article.category
        )
      );
      if (article.showOnRankings) {
        badgesEl.appendChild(
          el(
            "span",
            "px-3 py-1 rounded-md bg-amber-300 text-amber-950 text-[11px] font-extrabold",
            "THE Impact Rankings"
          )
        );
      }
      article.sdgNumbers.forEach((n) => {
        const g = goalMap.get(n);
        const bg = g?.colorHex || "#00A3E0";
        const dark = shouldUseDarkText(bg);
        const tag = el(
          "a",
          `px-2.5 py-1 rounded-md text-[11px] font-extrabold ${
            dark ? "text-[#0F172A]" : "text-white"
          } hover:opacity-90 transition-opacity`,
          `SDG ${String(n).padStart(2, "0")}`
        );
        tag.href = `/sdgs/${n}`;
        tag.style.backgroundColor = bg;
        badgesEl.appendChild(tag);
      });
    }

    const tagsWrap = document.getElementById("news-detail-tags-wrap");
    const tagsEl = document.getElementById("news-detail-tags");
    if (tagsWrap && tagsEl) {
      tagsEl.replaceChildren();
      const list = article.tags || [];
      tagsWrap.hidden = list.length === 0;
      list.forEach((tag) => {
        const a = el(
          "a",
          "px-3 py-1 rounded-full bg-slate-100 hover:bg-[#00274D] text-slate-700 hover:text-white text-xs font-semibold transition-colors",
          `#${tag}`
        );
        a.href = `/news?q=${encodeURIComponent(tag)}`;
        tagsEl.appendChild(a);
      });
    }
  };
}
