import type { SiteSettingsRecord } from "../../server/db/types";
import { createSectionCard, el, nextFieldId } from "./dom";
import {
  deleteAdminImage,
  listAdminImages,
  uploadAdminImage,
  type UploadedImageItem,
} from "./uploads";

export const DEFAULT_LOGOS = {
  heroLogo: "/images/logo-sdgs-center-itpln.png",
  navbarLogo: "/images/logo-sdgs-center-itpln.png",
  faviconLogo: "/images/logo-sdgs-center-itpln.png",
  footerLogo: "/images/logo-sdgs-center-itpln.png",
} as const;

const BUILTIN_LOGO_PRESETS = [
  { url: "/images/logo-sdgs-center-itpln.png", label: "Logo SDGs Center ITPLN (Utama)" },
  { url: "/images/logo-sdgs-center-itpln-outline.png", label: "Logo SDGs Center ITPLN (Ring Luar)" },
  { url: "/images/logo-sdgs-center-ring-text.png", label: "Logo SDGs Center ITPLN (Teks Tengah)" },
  { url: "/images/itpln-wing.png", label: "Sayap ITPLN" },
  { url: "/images/rankings/world-impact-rankings.svg", label: "Roda SDGs Polos" },
  { url: "/sdg-icons/sdg-wheel.svg", label: "Roda SDGs PBB" },
];

export function renderLogosView(
  container: HTMLElement,
  settings: SiteSettingsRecord,
  onDirty: () => void
): () => SiteSettingsRecord {
  const draft = structuredClone(settings);

  // Single unified logo used across Hero Banner, Navbar, Browser Tab Favicon, and Contact Us Footer
  const getActiveLogo = (): string =>
    draft.heroLogo ||
    draft.navbarLogo ||
    draft.footerLogo ||
    draft.faviconLogo ||
    DEFAULT_LOGOS.navbarLogo;

  let uploadedFiles: UploadedImageItem[] = [];
  let statusBanner: { type: "idle" | "loading" | "ok" | "error"; text: string } = {
    type: "idle",
    text: "",
  };

  const applyUnifiedLogo = (url: string, label?: string) => {
    draft.heroLogo = url;
    draft.navbarLogo = url;
    draft.faviconLogo = url;
    draft.footerLogo = url;
    statusBanner = {
      type: "ok",
      text: `Logo ${label ? `"${label}" ` : ""}siap diterapkan ke seluruh website (Hero Banner, Pojok Kiri Atas, Tab Browser, Contact Us, & Banner Samping 17 SDGs). Klik "Simpan & Sinkronkan Logo" di kanan atas.`,
    };
    onDirty();
    rerender();
  };

  const handleUpload = async (file: File) => {
    statusBanner = {
      type: "loading",
      text: `Mengunggah logo "${file.name}" sesuai file asli...`,
    };
    rerender();
    const res = await uploadAdminImage(file, "logos");
    if (!res.ok) {
      statusBanner = { type: "error", text: res.error };
      rerender();
      return;
    }
    uploadedFiles = await listAdminImages("logos");
    applyUnifiedLogo(res.url, file.name);
  };

  const rerender = () => {
    container.replaceChildren();
    const activeUrl = getActiveLogo();

    const resetBtn = el(
      "button",
      "min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shrink-0",
      "Reset ke Logo Bawaan"
    );
    resetBtn.type = "button";
    resetBtn.addEventListener("click", () => {
      draft.heroLogo = DEFAULT_LOGOS.heroLogo;
      draft.navbarLogo = DEFAULT_LOGOS.navbarLogo;
      draft.faviconLogo = DEFAULT_LOGOS.faviconLogo;
      draft.footerLogo = DEFAULT_LOGOS.footerLogo;
      statusBanner = {
        type: "ok",
        text: "Logo dikembalikan ke bawaan awal. Klik Simpan & Sinkronkan Logo untuk menerapkan.",
      };
      onDirty();
      rerender();
    });

    const card = createSectionCard(
      "Logo Utama Website (Otomatis Tampil di Semua Bagian)",
      "Pilih preset atau unggah file logo Anda sendiri (disimpan sesuai file asli tanpa menghapus background secara otomatis). Logo yang dipilih akan otomatis tersinkron di Hero Banner, Pojok Kiri Atas, Tab Browser, Contact Us, serta Banner Samping 17 SDGs.",
      resetBtn
    );

    if (statusBanner.type !== "idle") {
      const notice = el(
        "div",
        statusBanner.type === "error"
          ? "p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-800"
          : statusBanner.type === "ok"
            ? "p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900"
            : "p-3 rounded-lg bg-sky-50 border border-sky-200 text-xs font-semibold text-[#00274D]",
        statusBanner.text
      );
      card.body.appendChild(notice);
    }

    // 1. Unified Drag & Drop Upload Box
    const uploadBox = el(
      "div",
      "p-5 rounded-xl border-2 border-dashed border-sky-300 bg-sky-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
    );
    const inputId = nextFieldId("unified-logo-upload");
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.id = inputId;
    fileInput.accept = "image/png,image/jpeg,image/webp,image/gif,image/x-icon,.ico";
    fileInput.className = "sr-only";
    fileInput.addEventListener("change", () => {
      const f = fileInput.files?.[0];
      if (f) handleUpload(f);
      fileInput.value = "";
    });

    const uploadLeft = el("div", "flex items-center gap-4 min-w-0");
    const activeThumb = el(
      "div",
      "w-16 h-16 rounded-xl bg-[#0B1324] border border-slate-700 p-2 flex items-center justify-center shrink-0 shadow-xs"
    );
    const activeImg = el("img", "w-full h-full object-contain");
    activeImg.src = activeUrl;
    activeImg.alt = "Logo Website Aktif";
    activeThumb.appendChild(activeImg);

    const uploadText = el("div", "space-y-1 min-w-0");
    uploadText.append(
      el("h3", "text-sm font-black text-[#00274D]", "Unggah File Logo Website"),
      el(
        "p",
        "text-xs text-slate-600 leading-relaxed",
        "Seret (drag & drop) atau pilih file JPG, PNG, WebP, atau ICO. File logo disimpan persis sesuai gambar asli tanpa penghapusan latar belakang otomatis."
      )
    );
    uploadLeft.append(activeThumb, uploadText);

    const uploadBtn = el(
      "label",
      "min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#00274D] hover:bg-[#003B73] text-white text-xs font-bold cursor-pointer shrink-0 transition-colors",
      "+ Unggah File Logo"
    );
    uploadBtn.htmlFor = inputId;

    uploadBox.append(uploadLeft, uploadBtn, fileInput);
    uploadBox.addEventListener("dragover", (e) => {
      e.preventDefault();
      uploadBox.classList.add("bg-sky-100/80", "border-[#00274D]");
    });
    uploadBox.addEventListener("dragleave", () => {
      uploadBox.classList.remove("bg-sky-100/80", "border-[#00274D]");
    });
    uploadBox.addEventListener("drop", (e) => {
      e.preventDefault();
      uploadBox.classList.remove("bg-sky-100/80", "border-[#00274D]");
      const f = e.dataTransfer?.files?.[0];
      if (f) handleUpload(f);
    });
    card.body.appendChild(uploadBox);

    // 2. Unified Selectable Logo Gallery (Uploaded Transparent PNGs + Built-in Presets)
    const gallerySec = el("div", "space-y-3");
    gallerySec.appendChild(
      el(
        "h3",
        "text-xs font-black uppercase tracking-wider text-slate-700",
        "Pilih Logo Tersedia (Klik 1x Langsung Terpakai di Semua Lokasi)"
      )
    );

    const allLogos: Array<{ url: string; label: string; uploadedFilename?: string }> = [
      ...uploadedFiles.map((f) => ({
        url: f.url,
        label: f.filename,
        uploadedFilename: f.filename,
      })),
      ...BUILTIN_LOGO_PRESETS,
    ];

    const galleryGrid = el(
      "div",
      "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3"
    );
    allLogos.forEach((opt) => {
      const isActive = activeUrl === opt.url;
      const tile = el(
        "div",
        `rounded-xl overflow-hidden border transition-all bg-white flex flex-col ${
          isActive
            ? "border-[#00274D] ring-2 ring-[#00274D]/25 shadow-sm"
            : "border-slate-200 hover:border-slate-300"
        }`
      );
      tile.setAttribute("data-logo-choice", opt.url);

      const pickBtn = el("button", "text-left flex-1 flex flex-col focus:outline-none");
      pickBtn.type = "button";
      pickBtn.addEventListener("click", () => applyUnifiedLogo(opt.url, opt.label));

      // Dark preview tile so admin immediately sees clean transparent cutout!
      const imgBox = el(
        "div",
        "relative w-full h-24 bg-[#0B1324] p-3 flex items-center justify-center"
      );
      const img = el("img", "max-h-full max-w-full object-contain");
      img.src = opt.url;
      img.alt = opt.label;
      imgBox.appendChild(img);

      if (isActive) {
        imgBox.appendChild(
          el(
            "span",
            "absolute top-1.5 left-1.5 px-2 py-0.5 rounded bg-[#00A3E0] text-[#02162B] text-[10px] font-black",
            "Aktif"
          )
        );
      }

      const cap = el("div", "px-2.5 py-2 bg-white");
      cap.appendChild(
        el("span", "block text-[11px] font-bold text-slate-800 truncate", opt.label)
      );
      pickBtn.append(imgBox, cap);
      tile.appendChild(pickBtn);

      if (opt.uploadedFilename) {
        const fname = opt.uploadedFilename;
        const delBtn = el(
          "button",
          "w-full py-1.5 border-t border-slate-100 bg-red-50/70 hover:bg-red-100 text-[10px] font-bold text-red-700 transition-colors",
          "Hapus File"
        );
        delBtn.type = "button";
        delBtn.addEventListener("click", async () => {
          delBtn.disabled = true;
          delBtn.textContent = "Menghapus...";
          const ok = await deleteAdminImage("logos", fname);
          if (ok) {
            if (activeUrl === opt.url) {
              draft.heroLogo = DEFAULT_LOGOS.heroLogo;
              draft.navbarLogo = DEFAULT_LOGOS.navbarLogo;
              draft.faviconLogo = DEFAULT_LOGOS.faviconLogo;
              draft.footerLogo = DEFAULT_LOGOS.footerLogo;
              onDirty();
            }
            uploadedFiles = await listAdminImages("logos");
            rerender();
          } else {
            delBtn.disabled = false;
            delBtn.textContent = "Hapus File";
          }
        });
        tile.appendChild(delBtn);
      }

      galleryGrid.appendChild(tile);
    });
    gallerySec.appendChild(galleryGrid);
    card.body.appendChild(gallerySec);

    // 3. Compact 5-Location Live Preview Strip (Read-Only Confirmation)
    const previewSec = el("div", "pt-5 border-t border-slate-200 space-y-3");
    previewSec.appendChild(
      el(
        "h3",
        "text-xs font-black uppercase tracking-wider text-slate-700",
        "Pratinjau Otomatis di Seluruh Website (5 Lokasi)"
      )
    );

    const previewGrid = el("div", "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3");

    // 1. Hero Banner Preview
    const heroPrev = el(
      "div",
      "rounded-xl overflow-hidden border border-slate-200 bg-[#061D38] p-4 flex flex-col items-center justify-center text-center gap-1.5 min-h-[136px]"
    );
    const hImg = el("img", "w-14 h-14 object-contain drop-shadow-md");
    hImg.src = draft.heroLogo || activeUrl;
    hImg.alt = "Pratinjau Hero Banner";
    heroPrev.append(
      el("span", "text-[9px] font-extrabold uppercase tracking-wider text-[#38BDF8]", "1. Hero Banner"),
      hImg,
      el("span", "text-[11px] font-black text-white leading-tight", draft.institutionName || "Institut Teknologi PLN")
    );

    // 2. Top-Left Navbar Preview
    const navPrev = el(
      "div",
      "rounded-xl overflow-hidden border border-slate-200 bg-white p-4 flex flex-col justify-between min-h-[136px]"
    );
    const navRow = el("div", "flex items-center gap-2.5 my-auto");
    const nImg = el("img", "w-10 h-10 object-contain shrink-0");
    nImg.src = draft.navbarLogo || activeUrl;
    nImg.alt = "Pratinjau Navbar";
    const navTxt = el("div", "min-w-0");
    navTxt.append(
      el("span", "block text-[8px] font-bold uppercase tracking-wider text-slate-500 truncate", draft.institutionName || "Institut Teknologi PLN"),
      el("span", "block text-sm font-black text-[#00274D] truncate", `${draft.brandTitle || "SDGs"} ${draft.brandAccent || "Center"}`)
    );
    navRow.append(nImg, navTxt);
    navPrev.append(
      el("span", "text-[9px] font-extrabold uppercase tracking-wider text-[#005580]", "2. Pojok Kiri Atas"),
      navRow
    );

    // 3. Browser Tab Favicon Preview
    const tabPrev = el(
      "div",
      "rounded-xl overflow-hidden border border-slate-700 bg-[#1E2430] p-4 flex flex-col justify-between min-h-[136px]"
    );
    const tabPill = el("div", "px-3 py-2 rounded-lg bg-[#323A49] flex items-center gap-2 my-auto");
    const fImg = el("img", "w-4 h-4 object-contain shrink-0");
    fImg.src = draft.faviconLogo || activeUrl;
    fImg.alt = "Pratinjau Tab Browser";
    tabPill.append(
      fImg,
      el("span", "text-[11px] font-semibold text-slate-100 truncate", "SDGs Center ITPLN")
    );
    tabPrev.append(
      el("span", "text-[9px] font-extrabold uppercase tracking-wider text-sky-300", "3. Tab Browser"),
      tabPill
    );

    // 4. Contact Us / Footer Preview
    const footPrev = el(
      "div",
      "rounded-xl overflow-hidden border border-slate-700 bg-[#0B1324] p-4 flex flex-col justify-between min-h-[136px]"
    );
    const footRow = el("div", "flex items-center gap-3 my-auto");
    const ftImg = el("img", "w-12 h-12 object-contain shrink-0");
    ftImg.src = draft.footerLogo || activeUrl;
    ftImg.alt = "Pratinjau Contact Us";
    const footTxt = el("div", "min-w-0");
    footTxt.append(
      el("span", "block text-[8px] font-bold uppercase tracking-wider text-slate-300 truncate", draft.institutionName || "Institut Teknologi PLN"),
      el("span", "block text-sm font-black text-white truncate", `${draft.brandTitle || "SDGs"} ${draft.brandAccent || "Center"}`)
    );
    footRow.append(ftImg, footTxt);
    footPrev.append(
      el("span", "text-[9px] font-extrabold uppercase tracking-wider text-[#38BDF8]", "4. Contact Us (Footer)"),
      footRow
    );

    // 5. Banner Samping 17 SDGs Preview
    const sdgBannerPrev = el(
      "div",
      "rounded-xl overflow-hidden border border-sky-400/30 bg-gradient-to-br from-[#001F42] via-[#003B73] to-[#005B8F] p-4 flex flex-col justify-between min-h-[136px]"
    );
    const sdgBannerRow = el("div", "flex items-center gap-2.5 my-auto");
    const sbImg = el("img", "w-12 h-12 object-contain shrink-0 drop-shadow-md");
    sbImg.src = draft.heroLogo || activeUrl;
    sbImg.alt = "Pratinjau Banner 17 SDGs";
    const sbTxt = el("div", "min-w-0");
    sbTxt.append(
      el("span", "block text-[8px] font-bold uppercase tracking-wider text-[#7DD3FC] truncate", "INISIATIF PBB"),
      el("span", "block text-[11px] font-black text-white leading-tight", "TUJUAN PEMBANGUNAN BERKELANJUTAN")
    );
    sdgBannerRow.append(sbImg, sbTxt);
    sdgBannerPrev.append(
      el("span", "text-[9px] font-extrabold uppercase tracking-wider text-[#7DD3FC]", "5. Samping 17 SDGs"),
      sdgBannerRow
    );

    previewGrid.append(heroPrev, navPrev, tabPrev, footPrev, sdgBannerPrev);
    previewSec.appendChild(previewGrid);
    card.body.appendChild(previewSec);

    container.appendChild(card.card);
  };

  rerender();
  listAdminImages("logos").then((files) => {
    uploadedFiles = files;
    rerender();
  });

  return () => draft;
}
