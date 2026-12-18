import { shouldUseDarkText } from "../../server/db/contrast";
import type { NewsArticleRecord, SdgGoalRecord } from "../../server/db/types";
import { parseNewsBodyBlocks } from "../../utils/newsBodyBlocks";
import {
  createSectionCard,
  createSelectField,
  createTextAreaField,
  createTextField,
  el,
  nextFieldId,
} from "./dom";
import { uploadAdminImage } from "./uploads";

export interface NewsActions {
  onUpsertNews: (
    article: Omit<NewsArticleRecord, "createdAt" | "updatedAt">
  ) => Promise<void>;
  onDeleteNews: (newsId: string, title: string) => Promise<void>;
  onSyncExternalNews?: () => Promise<{
    ok: boolean;
    result?: {
      ok: boolean;
      checkedCount: number;
      addedCount: number;
      addedTitles: string[];
      error?: string;
    };
    status?: {
      lastCheckedAt: string | null;
      lastSyncedAt: string | null;
      lastError: string | null;
      totalAutoSynced: number;
      intervalMs: number;
    };
  }>;
}

const IMAGE_PRESETS = [
  { value: "", label: "Tanpa gambar sampul" },
  { value: "/images/gedung-itpln.jpg", label: "Gedung Menara ITPLN" },
  { value: "/images/itpln-landmark.jpg", label: "Kawasan Kampus ITPLN" },
  { value: "/images/itpln-lobby.jpg", label: "Lobi Inovasi Akademik" },
  {
    value: "/images/news/prof-syamsir-aperti-bumn-itpln.jpg",
    label: "Awarding Beasiswa APERTI BUMN - Prof. Syamsir",
  },
  {
    value: "/images/news/aperti-bumn-pengumuman.jpg",
    label: "Pengumuman Penerima Beasiswa APERTI BUMN",
  },
  {
    value: "/images/news/aperti-bumn-itpln.jpg",
    label: "Foto Bersama Pimpinan APERTI BUMN",
  },
];

export function renderNewsManagerWidget(
  container: HTMLElement,
  opts: {
    title: string;
    description: string;
    news: NewsArticleRecord[];
    sdgGoals: SdgGoalRecord[];
    presetSdgNumber?: number;
    presetShowOnRankings?: boolean;
    showFilterBar?: boolean;
    actions: NewsActions;
  }
): void {
  let filterMode: "all" | "rankings" | number = opts.presetSdgNumber
    ? opts.presetSdgNumber
    : opts.presetShowOnRankings
      ? "rankings"
      : "all";

  let searchQuery = "";
  let currentPage = 1;
  const pageSize = 15;
  const searchInputId = nextFieldId("admin-news-search");
  let editingItem: Omit<NewsArticleRecord, "createdAt" | "updatedAt"> | null = null;
  let formError = "";
  let showLivePreview = true;
  let mediaStatus: { type: "idle" | "loading" | "ok" | "error"; text: string } = {
    type: "idle",
    text: "",
  };
  let syncNotice = "Memantau itpln.ac.id/news.html/ secara otomatis tiap 60 detik.";
  let syncBusy = false;

  const refreshSyncStatusLabel = () => {
    if (!opts.showFilterBar) return;
    fetch("/api/admin/news-sync", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!json?.ok || !json.status) return;
        const st = json.status as {
          lastCheckedAt: string | null;
          lastSyncedAt: string | null;
          lastError: string | null;
          totalAutoSynced: number;
          intervalMs: number;
        };
        const sec = Math.max(5, Math.round((st.intervalMs || 60000) / 1000));
        const checkedStr = st.lastCheckedAt
          ? new Date(st.lastCheckedAt).toLocaleString("id-ID", {
              dateStyle: "short",
              timeStyle: "short",
            })
          : "Menunggu pengecekan pertama";
        syncNotice = st.lastError
          ? `Sinkron otomatis aktif (${sec} dtk) • Peringatan terakhir: ${st.lastError}`
          : `Sinkron otomatis aktif (tiap ${sec} dtk) • Dicek: ${checkedStr} • Total ditarik otomatis: ${st.totalAutoSynced}`;
        const elText = document.getElementById("admin-news-sync-status-text");
        if (elText) elText.textContent = syncNotice;
      })
      .catch(() => undefined);
  };

  const startNewItem = () => {
    editingItem = {
      id: `news-${Date.now()}`,
      slug: "",
      title: "",
      category: opts.presetShowOnRankings ? "Peringkat & Penghargaan" : "Liputan SDGs",
      summary: "",
      content: "",
      publishedDate: new Date().toISOString().slice(0, 10),
      author: "SDGs Center ITPLN",
      image: "",
      galleryImages: [],
      tags: [],
      sourceUrl: "",
      sdgNumbers: opts.presetSdgNumber ? [opts.presetSdgNumber] : [],
      showOnRankings: Boolean(opts.presetShowOnRankings),
    };
    formError = "";
    rerender();
  };

  const startEditItem = (item: NewsArticleRecord) => {
    editingItem = {
      id: item.id,
      slug: item.slug || "",
      title: item.title,
      category: item.category,
      summary: item.summary,
      content: item.content,
      publishedDate: item.publishedDate,
      author: item.author,
      image: item.image,
      galleryImages: [...(item.galleryImages || [])],
      tags: [...(item.tags || [])],
      sourceUrl: item.sourceUrl || "",
      sdgNumbers: [...item.sdgNumbers],
      showOnRankings: item.showOnRankings,
    };
    formError = "";
    rerender();
  };

  const rerender = () => {
    container.replaceChildren();

    const headerActions = el("div", "flex flex-wrap items-center gap-2 shrink-0");
    if (opts.showFilterBar) {
      const openNewsLink = el(
        "a",
        "min-h-[42px] inline-flex items-center px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 transition-colors",
        "Lihat Halaman /news"
      );
      openNewsLink.href = "/news";
      openNewsLink.target = "_blank";
      openNewsLink.rel = "noopener noreferrer";
      headerActions.appendChild(openNewsLink);
    }

    const addBtn = el(
      "button",
      "min-h-[42px] px-4 py-2 rounded-lg bg-[#00274D] hover:bg-[#003B73] text-white text-xs font-bold shrink-0",
      "+ Tambah Berita Baru"
    );
    addBtn.type = "button";
    addBtn.addEventListener("click", startNewItem);
    headerActions.appendChild(addBtn);

    const card = createSectionCard(opts.title, opts.description, headerActions);

    // Optional central filter bar
    if (opts.showFilterBar) {
      const syncCard = el(
        "div",
        "p-3.5 rounded-xl border border-sky-200 bg-sky-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      );
      const syncLeft = el("div", "space-y-0.5 min-w-0");
      const syncHead = el("div", "flex items-center gap-2");
      syncHead.append(
        el(
          "span",
          "px-2 py-0.5 rounded bg-[#0369A1] text-white text-[10px] font-extrabold uppercase tracking-wider shrink-0",
          "Real-Time"
        ),
        el(
          "span",
          "text-xs font-black text-[#00274D] truncate",
          "Auto-Sync Berita SDGs dari itpln.ac.id/news.html/"
        )
      );
      const syncStatusLine = el("p", "text-[11px] text-slate-700 leading-relaxed");
      syncStatusLine.id = "admin-news-sync-status-text";
      syncStatusLine.textContent = syncNotice;
      syncLeft.append(syncHead, syncStatusLine);

      const pullNowBtn = el(
        "button",
        "cursor-pointer min-h-[38px] px-3.5 py-2 rounded-lg bg-[#0369A1] hover:bg-[#0284C7] text-white text-xs font-bold shrink-0 transition-colors disabled:opacity-50",
        syncBusy ? "Menarik Berita..." : "Tarik Berita SDGs Sekarang"
      );
      pullNowBtn.type = "button";
      pullNowBtn.disabled = syncBusy;
      pullNowBtn.addEventListener("click", async () => {
        if (syncBusy) return;
        syncBusy = true;
        pullNowBtn.disabled = true;
        pullNowBtn.textContent = "Menarik Berita...";
        try {
          const data = opts.actions.onSyncExternalNews
            ? await opts.actions.onSyncExternalNews()
            : await fetch("/api/admin/news-sync", { method: "POST" }).then((r) =>
                r.json()
              );
          const added = data.result?.addedCount || 0;
          if (!data.ok) {
            syncNotice = `Gagal menarik berita: ${data.result?.error || "Koneksi ke itpln.ac.id gagal."}`;
          } else if (added > 0) {
            syncNotice = `Berhasil menarik ${added} berita SDGs baru beserta foto dokumentasinya (${data.result?.addedTitles?.join(", ") || ""}).`;
          } else {
            syncNotice = `Sudah mutakhir — memeriksa ${data.result?.checkedCount || 0} pos terbaru di itpln.ac.id, belum ada berita SDGs baru.`;
          }
        } catch {
          syncNotice = "Gagal menghubungi server saat menarik berita SDGs.";
        } finally {
          syncBusy = false;
          const elText = document.getElementById("admin-news-sync-status-text");
          if (elText) elText.textContent = syncNotice;
          pullNowBtn.disabled = false;
          pullNowBtn.textContent = "Tarik Berita SDGs Sekarang";
        }
      });

      syncCard.append(syncLeft, pullNowBtn);
      card.body.appendChild(syncCard);

      const filterRow = el("div", "flex flex-wrap items-end gap-3 pb-3 border-b border-slate-200");
      const filterOptions: { value: string; label: string }[] = [
        { value: "all", label: `Semua Berita (${opts.news.length})` },
        {
          value: "rankings",
          label: `Peringkat THE Impact (${opts.news.filter((n) => n.showOnRankings).length})`,
        },
        ...opts.sdgGoals.map((g) => ({
          value: String(g.number),
          label: `SDG ${String(g.number).padStart(2, "0")}: ${g.nameId} (${
            opts.news.filter((n) => n.sdgNumbers.includes(g.number)).length
          })`,
        })),
      ];

      const selectWrap = createSelectField({
        label: "Filter Tampilan Berita",
        value: String(filterMode),
        options: filterOptions,
        onChange: (val) => {
          filterMode =
            val === "all" || val === "rankings" ? val : Number(val);
          currentPage = 1;
          rerender();
        },
      });
      selectWrap.className = "w-full sm:w-80 space-y-1.5";

      const searchWrap = el("div", "flex-1 min-w-[220px] space-y-1.5");
      const searchLbl = el("label", "block text-xs font-bold text-slate-800", "Cari Berita / Slug");
      searchLbl.htmlFor = searchInputId;
      const searchInput = el(
        "input",
        "w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00274D] focus:outline-none"
      );
      searchInput.type = "search";
      searchInput.id = searchInputId;
      searchInput.placeholder = "Cari judul, slug, tanggal, atau kata kunci...";
      searchInput.value = searchQuery;
      searchInput.addEventListener("input", () => {
        searchQuery = searchInput.value;
        currentPage = 1;
        rerender();
        const fresh = document.getElementById(searchInputId) as HTMLInputElement | null;
        if (fresh) {
          fresh.focus();
          fresh.setSelectionRange(fresh.value.length, fresh.value.length);
        }
      });
      searchWrap.append(searchLbl, searchInput);

      filterRow.append(selectWrap, searchWrap);
      card.body.appendChild(filterRow);
    }

    // Inline Create / Edit Editor
    if (editingItem) {
      const draft = editingItem;
      const editorBox = el(
        "div",
        "p-4 sm:p-5 rounded-xl border-2 border-[#00274D]/25 bg-slate-50 space-y-4"
      );
      const eHead = el("div", "flex items-center justify-between gap-2 pb-3 border-b border-slate-200");
      eHead.append(
        el(
          "h3",
          "text-sm font-black text-[#00274D]",
          opts.news.some((n) => n.id === draft.id) ? "Edit Berita" : "Input Berita Baru"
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

      const row1 = el("div", "grid grid-cols-1 sm:grid-cols-2 gap-3");
      row1.append(
        createTextField({
          label: "Judul Berita",
          value: draft.title,
          required: true,
          placeholder: "Contoh: ITPLN Raih Peringkat Tertinggi Nasional...",
          onChange: (v) => (draft.title = v),
        }),
        createTextField({
          label: "Kategori Berita",
          value: draft.category,
          placeholder: "Contoh: Peringkat & Penghargaan",
          onChange: (v) => (draft.category = v),
        })
      );

      const dateId = nextFieldId("news-date");
      const dateWrap = el("div", "space-y-1.5");
      const dateLbl = el("label", "block text-xs font-bold text-slate-800", "Tanggal Publikasi");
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

      const row2 = el("div", "grid grid-cols-1 sm:grid-cols-3 gap-3");
      row2.append(
        dateWrap,
        createTextField({
          label: "Penulis / Unit",
          value: draft.author,
          onChange: (v) => (draft.author = v),
        }),
        createTextField({
          label: "Slug URL (/news/...)",
          value: draft.slug || "",
          placeholder: "Contoh: beasiswa-aperti-bumn",
          onChange: (v) => (draft.slug = v),
        })
      );

      const tagsField = createTextField({
        label: "Tags (pisahkan koma)",
        value: (draft.tags || []).join(", "),
        placeholder: "beasiswa, Clean Energy, SDGs",
        onChange: (v) => {
          draft.tags = v
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean);
        },
      });

      // Visual Cover Photo Uploader Card (Click or Drag & Drop)
      const coverCard = el(
        "div",
        "p-4 rounded-xl border border-slate-200 bg-white space-y-3 transition-colors"
      );
      const coverHead = el("div", "flex flex-wrap items-center justify-between gap-2");
      coverHead.appendChild(
        el("span", "text-xs font-black text-slate-900", "Foto Sampul Utama Berita")
      );

      const coverInputId = nextFieldId("news-cover-upload");
      const coverFileInput = document.createElement("input");
      coverFileInput.type = "file";
      coverFileInput.id = coverInputId;
      coverFileInput.accept = "image/jpeg,image/png,image/webp,image/gif";
      coverFileInput.className = "sr-only";

      const uploadCoverFile = async (file: File) => {
        mediaStatus = { type: "loading", text: `Mengunggah foto sampul "${file.name}"...` };
        rerender();
        const res = await uploadAdminImage(file, "news");
        if (!res.ok) {
          mediaStatus = { type: "error", text: res.error };
          rerender();
          return;
        }
        draft.image = res.url;
        mediaStatus = { type: "ok", text: `Foto sampul "${file.name}" berhasil diunggah.` };
        rerender();
      };

      coverFileInput.addEventListener("change", () => {
        const f = coverFileInput.files?.[0];
        if (f) uploadCoverFile(f);
        coverFileInput.value = "";
      });

      const coverBtnRow = el("div", "flex flex-wrap items-center gap-2");
      const uploadCoverLbl = el(
        "label",
        "min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#00274D] hover:bg-[#003B73] text-white text-xs font-bold cursor-pointer transition-colors",
        "+ Unggah Foto Sampul"
      );
      uploadCoverLbl.htmlFor = coverInputId;
      coverBtnRow.append(uploadCoverLbl, coverFileInput);

      if (draft.image) {
        const clearCoverBtn = el(
          "button",
          "min-h-[38px] px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-bold text-red-700",
          "Hapus Sampul"
        );
        clearCoverBtn.type = "button";
        clearCoverBtn.addEventListener("click", () => {
          draft.image = "";
          rerender();
        });
        coverBtnRow.appendChild(clearCoverBtn);
      }
      coverHead.appendChild(coverBtnRow);

      const coverBody = el("div", "grid grid-cols-1 sm:grid-cols-12 gap-4 items-center");
      const coverThumbWrap = el(
        "div",
        "sm:col-span-4 aspect-[16/10] rounded-lg overflow-hidden border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-center p-2"
      );
      if (draft.image) {
        coverThumbWrap.className =
          "sm:col-span-4 aspect-[16/10] rounded-lg overflow-hidden border border-slate-200 bg-slate-100";
        const cImg = el("img", "w-full h-full object-cover");
        cImg.src = draft.image;
        cImg.alt = "Pratinjau foto sampul berita";
        coverThumbWrap.appendChild(cImg);
      } else {
        coverThumbWrap.appendChild(
          el(
            "span",
            "text-[11px] font-semibold text-slate-500",
            "Seret file foto ke sini atau klik + Unggah Foto Sampul"
          )
        );
      }

      const coverControls = el("div", "sm:col-span-8 space-y-2.5");
      coverControls.append(
        createSelectField({
          label: "Atau Pilih dari Koleksi Bawaan",
          value: IMAGE_PRESETS.some((p) => p.value === draft.image)
            ? draft.image
            : "",
          options: IMAGE_PRESETS,
          onChange: (v) => {
            if (v) {
              draft.image = v;
              rerender();
            }
          },
        }),
        createTextField({
          label: "Path Foto Sampul Aktif",
          value: draft.image,
          placeholder: "Otomatis terisi saat unggah foto...",
          onChange: (v) => (draft.image = v),
        })
      );

      coverBody.append(coverThumbWrap, coverControls);
      coverCard.append(coverHead, coverBody);
      coverCard.addEventListener("dragover", (e) => {
        e.preventDefault();
        coverCard.classList.add("border-[#00274D]", "bg-sky-50/60");
      });
      coverCard.addEventListener("dragleave", () => {
        coverCard.classList.remove("border-[#00274D]", "bg-sky-50/60");
      });
      coverCard.addEventListener("drop", (e) => {
        e.preventDefault();
        coverCard.classList.remove("border-[#00274D]", "bg-sky-50/60");
        const f = e.dataTransfer?.files?.[0];
        if (f && f.type.startsWith("image/")) uploadCoverFile(f);
      });

      const mediaStatusBox = el(
        "div",
        mediaStatus.type === "error"
          ? "p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-800"
          : mediaStatus.type === "ok"
            ? "p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900"
            : "p-2.5 rounded-lg bg-sky-50 border border-sky-200 text-xs font-semibold text-[#00274D]",
        mediaStatus.text
      );
      mediaStatusBox.hidden = mediaStatus.type === "idle";

      // Easy Article Body Editor + Direct Inline Photo Insert + Live Combined Preview
      const bodyEditorCard = el(
        "div",
        "p-4 rounded-xl border border-slate-200 bg-white space-y-3"
      );
      const bodyId = nextFieldId("news-body-content");
      let bodyAreaEl: HTMLTextAreaElement;
      const previewPane = el(
        "div",
        "p-4 rounded-xl border border-slate-200 bg-slate-50/80 space-y-3 max-h-[380px] overflow-y-auto"
      );

      const renderCombinedPreview = () => {
        previewPane.replaceChildren();
        const prevTitle = el(
          "div",
          "text-[11px] font-black uppercase tracking-wider text-[#005580] pb-2 border-b border-slate-200",
          "Pratinjau Gabungan (Teks + Foto)"
        );
        previewPane.appendChild(prevTitle);

        const blocks = parseNewsBodyBlocks(draft.content || "", draft.title || "Berita SDGs ITPLN");
        if (blocks.length === 0) {
          previewPane.appendChild(
            el(
              "p",
              "text-xs text-slate-500 italic",
              "Ketik paragraf berita atau klik + Sisipkan Foto untuk melihat hasil gabungan teks dan foto di sini secara langsung."
            )
          );
          return;
        }

        blocks.forEach((b) => {
          if (b.type === "image") {
            const fig = el("figure", "rounded-xl overflow-hidden border border-slate-200 bg-white shadow-xs");
            const img = el("img", "w-full max-h-60 object-cover block");
            img.src = b.src;
            img.alt = b.alt;
            fig.appendChild(img);
            if (b.alt) {
              fig.appendChild(
                el("figcaption", "px-3 py-1.5 text-[11px] text-slate-600 bg-slate-50 border-t border-slate-100", b.alt)
              );
            }
            previewPane.appendChild(fig);
          } else if (b.type === "heading") {
            previewPane.appendChild(
              el("h4", "font-display text-sm sm:text-base font-black text-[#00274D] pt-1", b.text)
            );
          } else if (b.type === "quote") {
            previewPane.appendChild(
              el("blockquote", "pl-3 py-1.5 border-l-4 border-[#00A3E0] bg-white text-xs text-slate-700 italic rounded-r-lg", b.text)
            );
          } else if (b.type === "list") {
            const ul = el("ul", "list-disc pl-5 space-y-1 text-xs text-slate-700");
            b.items.forEach((li) => ul.appendChild(el("li", "", li)));
            previewPane.appendChild(ul);
          } else if ("text" in b) {
            previewPane.appendChild(
              el("p", "text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line", b.text)
            );
          }
        });
      };

      const insertSnippetAtCursor = (snippet: string) => {
        const start = bodyAreaEl.selectionStart ?? draft.content.length;
        const end = bodyAreaEl.selectionEnd ?? start;
        const before = draft.content.slice(0, start);
        const after = draft.content.slice(end);
        const prefix = before.length > 0 && !before.endsWith("\n\n")
          ? before.endsWith("\n") ? "\n" : "\n\n"
          : "";
        const suffix = after.length > 0 && !after.startsWith("\n\n")
          ? after.startsWith("\n") ? "\n" : "\n\n"
          : "\n\n";
        draft.content = `${before}${prefix}${snippet}${suffix}${after}`.replace(/\n{3,}/g, "\n\n");
        bodyAreaEl.value = draft.content;
        const nextPos = (before + prefix + snippet + suffix).length;
        bodyAreaEl.focus();
        bodyAreaEl.setSelectionRange(nextPos, nextPos);
        renderCombinedPreview();
      };

      const uploadAndInsertInlineFiles = async (files: FileList | File[]) => {
        const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
        if (list.length === 0) return;

        mediaStatus = {
          type: "loading",
          text: `Mengunggah ${list.length} foto untuk disisipkan ke isi berita...`,
        };
        mediaStatusBox.hidden = false;
        mediaStatusBox.className = "p-2.5 rounded-lg bg-sky-50 border border-sky-200 text-xs font-semibold text-[#00274D]";
        mediaStatusBox.textContent = mediaStatus.text;

        const insertedSnippets: string[] = [];
        for (const f of list) {
          const res = await uploadAdminImage(f, "news");
          if (!res.ok) {
            mediaStatus = { type: "error", text: res.error };
            rerender();
            return;
          }
          const cleanCaption = f.name
            .replace(/\.[^.]+$/, "")
            .replace(/[-_]+/g, " ")
            .trim() || "Dokumentasi kegiatan ITPLN";
          insertedSnippets.push(`![${cleanCaption}](${res.url})`);
          if (!draft.image) {
            draft.image = res.url;
          }
          if (!draft.galleryImages) draft.galleryImages = [];
          if (!draft.galleryImages.includes(res.url)) {
            draft.galleryImages.push(res.url);
          }
        }

        insertSnippetAtCursor(insertedSnippets.join("\n\n"));
        mediaStatus = {
          type: "ok",
          text: `${insertedSnippets.length} foto berhasil diunggah dan disisipkan langsung ke dalam isi berita.`,
        };
        rerender();
      };

      const bodyHead = el("div", "flex flex-wrap items-center justify-between gap-2");
      const bodyLblWrap = el("div", "space-y-0.5");
      const bodyLbl = el("label", "block text-xs font-black text-slate-900", "Isi Berita Lengkap & Foto Artikel");
      bodyLbl.htmlFor = bodyId;
      bodyLblWrap.append(
        bodyLbl,
        el(
          "p",
          "text-[11px] text-slate-600",
          "Klik + Sisipkan Foto, atau langsung seret (drag & drop) / tempel (Ctrl+V) gambar ke dalam kotak tulisan."
        )
      );

      const inlineImgInputId = nextFieldId("news-inline-img");
      const inlineImgInput = document.createElement("input");
      inlineImgInput.type = "file";
      inlineImgInput.id = inlineImgInputId;
      inlineImgInput.accept = "image/jpeg,image/png,image/webp,image/gif";
      inlineImgInput.multiple = true;
      inlineImgInput.className = "sr-only";
      inlineImgInput.addEventListener("change", () => {
        if (inlineImgInput.files && inlineImgInput.files.length > 0) {
          uploadAndInsertInlineFiles(inlineImgInput.files);
        }
        inlineImgInput.value = "";
      });

      const toolbar = el("div", "flex flex-wrap items-center gap-1.5");
      const insertImgBtn = el(
        "label",
        "min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00274D] hover:bg-[#003B73] text-white text-xs font-bold cursor-pointer transition-colors",
        "+ Sisipkan Foto di Kursor"
      );
      insertImgBtn.htmlFor = inlineImgInputId;

      const addHeadingBtn = el(
        "button",
        "min-h-[38px] px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700",
        "+ Subjudul"
      );
      addHeadingBtn.type = "button";
      addHeadingBtn.addEventListener("click", () => insertSnippetAtCursor("## Subjudul Bagian"));

      const addQuoteBtn = el(
        "button",
        "min-h-[38px] px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700",
        "+ Kutipan"
      );
      addQuoteBtn.type = "button";
      addQuoteBtn.addEventListener("click", () => insertSnippetAtCursor("> Kutipan penting narasumber..."));

      const togglePreviewBtn = el(
        "button",
        `min-h-[38px] px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors ${
          showLivePreview
            ? "bg-sky-50 border-sky-300 text-[#005580]"
            : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
        }`,
        showLivePreview ? "Pratinjau: Aktif" : "Tampilkan Pratinjau"
      );
      togglePreviewBtn.type = "button";
      togglePreviewBtn.addEventListener("click", () => {
        showLivePreview = !showLivePreview;
        rerender();
      });

      toolbar.append(insertImgBtn, inlineImgInput, addHeadingBtn, addQuoteBtn, togglePreviewBtn);
      bodyHead.append(bodyLblWrap, toolbar);

      bodyAreaEl = el(
        "textarea",
        "w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00274D] focus:outline-none leading-relaxed font-sans"
      );
      bodyAreaEl.id = bodyId;
      bodyAreaEl.rows = 10;
      bodyAreaEl.value = draft.content;
      bodyAreaEl.placeholder =
        "Tulis paragraf berita di sini... Untuk menaruh foto di tengah artikel, letakkan kursor di tempat yang diinginkan lalu klik + Sisipkan Foto di Kursor (atau seret file gambar langsung ke kotak ini).";
      bodyAreaEl.addEventListener("input", () => {
        draft.content = bodyAreaEl.value;
        if (showLivePreview) renderCombinedPreview();
      });
      bodyAreaEl.addEventListener("dragover", (e) => {
        e.preventDefault();
        bodyAreaEl.classList.add("border-[#00274D]", "bg-sky-50/40");
      });
      bodyAreaEl.addEventListener("dragleave", () => {
        bodyAreaEl.classList.remove("border-[#00274D]", "bg-sky-50/40");
      });
      bodyAreaEl.addEventListener("drop", (e) => {
        e.preventDefault();
        bodyAreaEl.classList.remove("border-[#00274D]", "bg-sky-50/40");
        if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
          uploadAndInsertInlineFiles(e.dataTransfer.files);
        }
      });
      bodyAreaEl.addEventListener("paste", (e) => {
        const items = e.clipboardData?.files;
        if (items && items.length > 0) {
          const imgs = Array.from(items).filter((f) => f.type.startsWith("image/"));
          if (imgs.length > 0) {
            e.preventDefault();
            uploadAndInsertInlineFiles(imgs);
          }
        }
      });

      const editorSplit = el(
        "div",
        showLivePreview ? "grid grid-cols-1 lg:grid-cols-2 gap-4 items-start" : "space-y-3"
      );
      editorSplit.appendChild(bodyAreaEl);
      if (showLivePreview) {
        renderCombinedPreview();
        editorSplit.appendChild(previewPane);
      }

      bodyEditorCard.append(bodyHead, editorSplit);

      // Visual Multi-File Photo Gallery Card
      const galleryCard = el(
        "div",
        "p-4 rounded-xl border border-slate-200 bg-white space-y-3 transition-colors"
      );
      const galHead = el("div", "flex flex-wrap items-center justify-between gap-2");
      const galTitles = el("div", "space-y-0.5");
      galTitles.append(
        el(
          "span",
          "block text-xs font-black text-slate-900",
          `Galeri Foto Dokumentasi (${(draft.galleryImages || []).length} Foto)`
        ),
        el(
          "p",
          "text-[11px] text-slate-600",
          "Unggah banyak foto sekaligus. Dari sini Anda bisa klik 1x untuk menyisipkan foto ke isi berita atau menjadikannya sampul."
        )
      );

      const galInputId = nextFieldId("news-gallery-upload");
      const galInput = document.createElement("input");
      galInput.type = "file";
      galInput.id = galInputId;
      galInput.accept = "image/jpeg,image/png,image/webp,image/gif";
      galInput.multiple = true;
      galInput.className = "sr-only";

      const uploadGalleryFiles = async (files: FileList | File[]) => {
        const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
        if (list.length === 0) return;
        mediaStatus = { type: "loading", text: `Mengunggah ${list.length} foto galeri...` };
        rerender();
        if (!draft.galleryImages) draft.galleryImages = [];
        let okCount = 0;
        for (const f of list) {
          const res = await uploadAdminImage(f, "news");
          if (!res.ok) {
            mediaStatus = { type: "error", text: res.error };
            rerender();
            return;
          }
          if (!draft.galleryImages.includes(res.url)) {
            draft.galleryImages.push(res.url);
          }
          if (!draft.image) {
            draft.image = res.url;
          }
          okCount += 1;
        }
        mediaStatus = {
          type: "ok",
          text: `${okCount} foto berhasil ditambahkan ke galeri berita.`,
        };
        rerender();
      };

      galInput.addEventListener("change", () => {
        if (galInput.files && galInput.files.length > 0) {
          uploadGalleryFiles(galInput.files);
        }
        galInput.value = "";
      });

      const galBtn = el(
        "label",
        "min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-[#00274D] cursor-pointer transition-colors shrink-0",
        "+ Unggah Foto Galeri"
      );
      galBtn.htmlFor = galInputId;
      galHead.append(galTitles, galBtn, galInput);
      galleryCard.appendChild(galHead);

      const galImages = draft.galleryImages || [];
      if (galImages.length === 0) {
        galleryCard.appendChild(
          el(
            "div",
            "p-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 text-center text-xs text-slate-500",
            "Belum ada foto di galeri tambahan. Seret file gambar ke kotak ini atau klik + Unggah Foto Galeri."
          )
        );
      } else {
        const galGrid = el("div", "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3");
        galImages.forEach((src, gIdx) => {
          const isCover = draft.image === src;
          const tile = el(
            "div",
            `rounded-xl overflow-hidden border bg-white flex flex-col ${
              isCover ? "border-[#00274D] ring-1 ring-[#00274D]/25" : "border-slate-200"
            }`
          );
          const imgWrap = el("div", "relative aspect-[16/10] bg-slate-100 overflow-hidden");
          const gImg = el("img", "w-full h-full object-cover");
          gImg.src = src;
          gImg.alt = `Foto galeri ${gIdx + 1}`;
          gImg.loading = "lazy";
          imgWrap.appendChild(gImg);
          if (isCover) {
            imgWrap.appendChild(
              el(
                "span",
                "absolute top-1.5 left-1.5 px-2 py-0.5 rounded bg-[#00274D] text-white text-[10px] font-bold",
                "Sampul"
              )
            );
          }

          const tileActions = el("div", "p-2 flex flex-col gap-1.5 bg-slate-50/70 border-t border-slate-100");
          const insertBtn = el(
            "button",
            "w-full py-1.5 px-2 rounded-md bg-[#00274D] hover:bg-[#003B73] text-white text-[11px] font-bold transition-colors",
            "+ Sisipkan ke Isi"
          );
          insertBtn.type = "button";
          insertBtn.addEventListener("click", () => {
            insertSnippetAtCursor(`![Dokumentasi ${gIdx + 1}](${src})`);
            mediaStatus = {
              type: "ok",
              text: `Foto #${gIdx + 1} disisipkan ke dalam isi berita.`,
            };
            mediaStatusBox.hidden = false;
            mediaStatusBox.className =
              "p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900";
            mediaStatusBox.textContent = mediaStatus.text;
          });

          const subRow = el("div", "grid grid-cols-2 gap-1.5");
          const coverBtn = el(
            "button",
            "py-1 px-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-[10px] font-bold text-slate-700",
            isCover ? "Sampul ✓" : "Jadi Sampul"
          );
          coverBtn.type = "button";
          coverBtn.disabled = isCover;
          coverBtn.addEventListener("click", () => {
            draft.image = src;
            rerender();
          });

          const remBtn = el(
            "button",
            "py-1 px-1.5 rounded-md border border-red-200 bg-red-50 hover:bg-red-100 text-[10px] font-bold text-red-700",
            "Hapus"
          );
          remBtn.type = "button";
          remBtn.addEventListener("click", () => {
            draft.galleryImages = (draft.galleryImages || []).filter((_, i) => i !== gIdx);
            rerender();
          });

          subRow.append(coverBtn, remBtn);
          tileActions.append(insertBtn, subRow);
          tile.append(imgWrap, tileActions);
          galGrid.appendChild(tile);
        });
        galleryCard.appendChild(galGrid);
      }

      galleryCard.addEventListener("dragover", (e) => {
        e.preventDefault();
        galleryCard.classList.add("border-[#00274D]", "bg-sky-50/50");
      });
      galleryCard.addEventListener("dragleave", () => {
        galleryCard.classList.remove("border-[#00274D]", "bg-sky-50/50");
      });
      galleryCard.addEventListener("drop", (e) => {
        e.preventDefault();
        galleryCard.classList.remove("border-[#00274D]", "bg-sky-50/50");
        if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
          uploadGalleryFiles(e.dataTransfer.files);
        }
      });

      // Destination targets: Portal /news (always) + Rankings + 17 SDGs multi-select
      const targetBox = el("div", "p-3.5 rounded-xl border border-slate-200 bg-white space-y-3");
      targetBox.appendChild(
        el(
          "span",
          "block text-xs font-bold text-slate-800",
          "Penayangan Berita (Otomatis Tampil di Halaman /news):"
        )
      );
      targetBox.appendChild(
        el(
          "p",
          "text-[11px] text-slate-600",
          "Semua berita otomatis dipublikasikan ke halaman /news secara real-time. Centang opsi tambahan di bawah jika ingin ditampilkan juga di bagian Peringkat atau halaman detail 17 SDGs."
        )
      );

      const rankCheckId = nextFieldId("chk-rank");
      const rankLbl = el(
        "label",
        "min-h-[42px] flex items-center gap-2.5 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer"
      );
      rankLbl.htmlFor = rankCheckId;
      const rankChk = document.createElement("input");
      rankChk.type = "checkbox";
      rankChk.id = rankCheckId;
      rankChk.checked = draft.showOnRankings;
      rankChk.className = "w-4 h-4 accent-[#00274D]";
      rankChk.addEventListener("change", () => {
        draft.showOnRankings = rankChk.checked;
      });
      rankLbl.append(
        rankChk,
        el("span", "text-xs font-bold text-slate-900", "Bagian Peringkat THE Impact Rankings (Beranda)")
      );

      const sdgWrap = el("div", "space-y-2");
      sdgWrap.appendChild(
        el("span", "block text-[11px] font-bold text-slate-600", "Pilih Tujuan SDGs Terkait (bisa lebih dari satu):")
      );
      const sdgChecks = el("div", "grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-9 gap-1.5");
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
        if (isChecked) {
          chipBtn.style.backgroundColor = goal.colorHex;
        }
        chipBtn.textContent = `SDG ${String(goal.number).padStart(2, "0")}`;
        chipBtn.addEventListener("click", () => {
          if (draft.sdgNumbers.includes(goal.number)) {
            draft.sdgNumbers = draft.sdgNumbers.filter((n) => n !== goal.number);
          } else {
            draft.sdgNumbers = [...draft.sdgNumbers, goal.number].sort((a, b) => a - b);
          }
          rerender();
        });
        sdgChecks.appendChild(chipBtn);
      });
      sdgWrap.appendChild(sdgChecks);
      targetBox.append(rankLbl, sdgWrap);

      const saveNewsBtn = el(
        "button",
        "min-h-[44px] px-5 py-2.5 rounded-lg bg-[#00274D] hover:bg-[#003B73] text-white text-xs font-bold",
        "Simpan & Publikasikan Berita"
      );
      saveNewsBtn.type = "button";
      saveNewsBtn.addEventListener("click", async () => {
        if (!draft.title.trim() || !draft.summary.trim()) {
          formError = "Judul dan ringkasan berita wajib diisi.";
          rerender();
          return;
        }
        saveNewsBtn.disabled = true;
        saveNewsBtn.textContent = "Menyimpan & menyinkronkan...";
        try {
          await opts.actions.onUpsertNews(draft);
          editingItem = null;
          formError = "";
        } catch (err) {
          formError =
            err instanceof Error ? err.message : "Gagal menyimpan berita.";
          saveNewsBtn.disabled = false;
          saveNewsBtn.textContent = "Simpan & Publikasikan Berita";
          rerender();
        }
      });

      editorBox.append(
        eHead,
        errBox,
        mediaStatusBox,
        row1,
        row2,
        tagsField,
        coverCard,
        createTextAreaField({
          label: "Ringkasan Berita (Tampil di Kartu Publik)",
          value: draft.summary,
          rows: 2,
          placeholder: "Tulis ringkasan singkat berita...",
          onChange: (v) => (draft.summary = v),
        }),
        bodyEditorCard,
        galleryCard,
        targetBox,
        el("div", "flex justify-end gap-2 pt-1")
      );
      editorBox.lastElementChild!.appendChild(saveNewsBtn);
      card.body.appendChild(editorBox);
    }

    // Filtered List of News Articles
    const qLower = searchQuery.trim().toLowerCase();
    const visibleNews = opts.news.filter((item) => {
      if (filterMode === "rankings" && !item.showOnRankings) return false;
      if (typeof filterMode === "number" && !item.sdgNumbers.includes(filterMode)) {
        return false;
      }
      if (qLower) {
        const hay = `${item.title} ${item.slug || ""} ${item.publishedDate} ${item.category} ${item.summary} ${(item.tags || []).join(" ")}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });

    const totalPages = Math.max(1, Math.ceil(visibleNews.length / pageSize));
    if (currentPage > totalPages) currentPage = totalPages;
    const pagedNews = visibleNews.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize
    );

    if (visibleNews.length === 0) {
      card.body.appendChild(
        el(
          "div",
          "p-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs sm:text-sm text-slate-600",
          "Belum ada berita pada kategori ini. Klik Tambah Berita Baru untuk mempublikasikan berita pertama."
        )
      );
    } else {
      const list = el("div", "space-y-3");
      pagedNews.forEach((item) => {
        const row = el(
          "div",
          "p-4 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        );
        const info = el("div", "min-w-0 space-y-1.5 flex-1");

        const badges = el("div", "flex flex-wrap items-center gap-1.5");
        badges.append(
          el(
            "span",
            "px-2 py-0.5 rounded bg-slate-100 text-[10px] font-bold text-slate-700",
            item.publishedDate
          ),
          el(
            "span",
            "px-2 py-0.5 rounded bg-slate-100 text-[10px] font-bold text-[#00274D]",
            item.category
          )
        );
        if (item.showOnRankings) {
          badges.appendChild(
            el(
              "span",
              "px-2 py-0.5 rounded bg-amber-100 text-[10px] font-extrabold text-amber-900",
              "Peringkat THE Impact"
            )
          );
        }
        item.sdgNumbers.forEach((num) => {
          badges.appendChild(
            el(
              "span",
              "px-2 py-0.5 rounded bg-[#00274D] text-[10px] font-bold text-white",
              `SDG ${String(num).padStart(2, "0")}`
            )
          );
        });

        info.append(
          badges,
          el("h4", "text-sm font-black text-slate-900 leading-snug", item.title),
          el("p", "text-xs text-slate-600 line-clamp-2", item.summary)
        );

        const btns = el("div", "flex items-center gap-2 shrink-0");
        const openLink = el(
          "a",
          "min-h-[38px] inline-flex items-center px-3 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-xs font-bold text-[#005580]",
          "Buka"
        );
        openLink.href = `/news/${item.slug || item.id}`;
        openLink.target = "_blank";
        openLink.rel = "noopener noreferrer";

        const editBtn = el(
          "button",
          "min-h-[38px] px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-800",
          "Edit"
        );
        editBtn.type = "button";
        editBtn.addEventListener("click", () => startEditItem(item));

        const delBtn = el(
          "button",
          "min-h-[38px] px-3 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-bold text-red-800",
          "Hapus"
        );
        delBtn.type = "button";
        delBtn.addEventListener("click", async () => {
          delBtn.disabled = true;
          delBtn.textContent = "Menghapus...";
          try {
            await opts.actions.onDeleteNews(item.id, item.title);
          } finally {
            delBtn.disabled = false;
            delBtn.textContent = "Hapus";
          }
        });

        btns.append(openLink, editBtn, delBtn);
        row.append(info, btns);
        list.appendChild(row);
      });
      card.body.appendChild(list);

      if (totalPages > 1) {
        const pager = el(
          "div",
          "pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs"
        );
        const startItem = (currentPage - 1) * pageSize + 1;
        const endItem = Math.min(visibleNews.length, currentPage * pageSize);
        pager.appendChild(
          el(
            "span",
            "font-semibold text-slate-600 tabular-nums",
            `Menampilkan ${startItem}-${endItem} dari ${visibleNews.length} berita (Hal ${currentPage}/${totalPages})`
          )
        );
        const navBtns = el("div", "flex items-center gap-2");
        const prevBtn = el(
          "button",
          `min-h-[38px] px-3 rounded-lg border text-xs font-bold ${
            currentPage === 1
              ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
              : "bg-white text-slate-800 border-slate-300 hover:bg-slate-50"
          }`,
          "← Sebelumnya"
        );
        prevBtn.type = "button";
        prevBtn.disabled = currentPage === 1;
        prevBtn.addEventListener("click", () => {
          currentPage = Math.max(1, currentPage - 1);
          rerender();
        });
        const nextBtn = el(
          "button",
          `min-h-[38px] px-3 rounded-lg border text-xs font-bold ${
            currentPage === totalPages
              ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
              : "bg-white text-slate-800 border-slate-300 hover:bg-slate-50"
          }`,
          "Berikutnya →"
        );
        nextBtn.type = "button";
        nextBtn.disabled = currentPage === totalPages;
        nextBtn.addEventListener("click", () => {
          currentPage = Math.min(totalPages, currentPage + 1);
          rerender();
        });
        navBtns.append(prevBtn, nextBtn);
        pager.appendChild(navBtns);
        card.body.appendChild(pager);
      }
    }

    container.appendChild(card.card);
  };

  rerender();
  refreshSyncStatusLabel();
}
