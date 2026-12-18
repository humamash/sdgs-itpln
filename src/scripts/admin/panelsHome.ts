import type {
  CampusProfileRecord,
  FooterContactIcon,
  HeroSlideRecord,
  PartnerRecord,
  SiteSettingsRecord,
  StatCounterRecord,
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
  nextFieldId,
} from "./dom";
import {
  deleteAdminImage,
  listAdminImages,
  uploadAdminImage,
  type UploadedImageItem,
} from "./uploads";

const IMAGE_PRESETS = [
  { value: "/images/hero-sdgs-earth.jpg", label: "Tangan & Tunas Hijau SDGs" },
  { value: "/images/hero-sdgs-itpln.jpg", label: "Panel Surya & Alam Hijau SDGs" },
  { value: "/images/gedung-itpln.jpg", label: "Gedung Menara ITPLN" },
  { value: "/images/itpln-landmark.jpg", label: "Kawasan Kampus ITPLN" },
  { value: "/images/itpln-lobby.jpg", label: "Lobi Layanan Akademik" },
];

export function renderHeroView(
  container: HTMLElement,
  slides: HeroSlideRecord[],
  onDirty: () => void
): () => HeroSlideRecord[] {
  const existing = slides[0];
  const hero: HeroSlideRecord = existing
    ? structuredClone(existing)
    : {
        id: "hero-main",
        category: "",
        categoryEn: "",
        headline: "Institut Teknologi PLN",
        headlineEn: "Institut Teknologi PLN",
        subheadline: "Sustainable Development Goals",
        subheadlineEn: "Sustainable Development Goals",
        ctaText: "",
        ctaTextEn: "",
        ctaUrl: "",
        secondaryCtaText: "",
        secondaryCtaTextEn: "",
        secondaryCtaUrl: "",
        image: "/images/hero-sdgs-earth.jpg",
        sortOrder: 1,
      };

  let uploadedFiles: UploadedImageItem[] = [];
  let uploadStatus: { type: "idle" | "loading" | "ok" | "error"; text: string } = {
    type: "idle",
    text: "",
  };

  const handleUploadFile = async (file: File) => {
    uploadStatus = { type: "loading", text: `Mengunggah "${file.name}"...` };
    rerender();
    const res = await uploadAdminImage(file, "hero");
    if (!res.ok) {
      uploadStatus = { type: "error", text: res.error };
      rerender();
      return;
    }
    hero.image = res.url;
    onDirty();
    uploadStatus = {
      type: "ok",
      text: `Foto "${file.name}" berhasil diunggah & dipilih. Klik "Simpan & Sinkronkan Hero" di kanan atas untuk menayangkan.`,
    };
    uploadedFiles = await listAdminImages("hero");
    rerender();
  };

  const rerender = () => {
    container.replaceChildren();

    const card = createSectionCard(
      "Hero Banner Utama Beranda",
      "Atur judul utama, subjudul, dan unggah atau pilih foto latar untuk banner paling atas halaman beranda."
    );

    // Live Visual Banner Preview
    const previewWrap = el(
      "div",
      "relative w-full h-44 sm:h-52 rounded-xl overflow-hidden bg-[#0B2545] border border-slate-200 shadow-xs flex items-center justify-center"
    );
    const previewImg = el(
      "img",
      "absolute inset-0 w-full h-full object-cover object-center"
    );
    previewImg.src = hero.image || "/images/hero-sdgs-earth.jpg";
    previewImg.alt = "Pratinjau Hero Banner Utama";
    const previewScrim = el(
      "div",
      "absolute inset-0 bg-[#001833]/50 pointer-events-none"
    );
    const previewTextWrap = el(
      "div",
      "relative z-10 text-center px-6 space-y-1.5 max-w-2xl"
    );
    const previewHeadline = el(
      "p",
      "font-display text-xl sm:text-3xl font-black text-white tracking-tight drop-shadow",
      hero.headline || "Institut Teknologi PLN"
    );
    const previewSub = el(
      "p",
      "text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-sky-100 drop-shadow",
      hero.subheadline || "Sustainable Development Goals"
    );
    const previewTag = el(
      "span",
      "absolute top-3 left-3 z-10 px-2.5 py-1 rounded-md bg-slate-900/75 text-[10px] font-bold text-white uppercase tracking-wider",
      "Pratinjau Live Banner"
    );
    previewTextWrap.append(previewHeadline, previewSub);
    previewWrap.append(previewImg, previewScrim, previewTag, previewTextWrap);

    const primaryGrid = el("div", "grid grid-cols-1 md:grid-cols-2 gap-4");
    primaryGrid.append(
      createTextField({
        label: "Judul Utama Hero (ID)",
        value: hero.headline,
        required: true,
        onChange: (v) => {
          hero.headline = v;
          previewHeadline.textContent = v || "Institut Teknologi PLN";
          onDirty();
        },
      }),
      createTextField({
        label: "Judul Utama Hero (EN)",
        value: hero.headlineEn,
        onChange: (v) => {
          hero.headlineEn = v;
          onDirty();
        },
      }),
      createTextField({
        label: "Subjudul Hero (ID)",
        value: hero.subheadline,
        onChange: (v) => {
          hero.subheadline = v;
          previewSub.textContent = v || "Sustainable Development Goals";
          onDirty();
        },
      }),
      createTextField({
        label: "Subjudul Hero (EN)",
        value: hero.subheadlineEn,
        onChange: (v) => {
          hero.subheadlineEn = v;
          onDirty();
        },
      })
    );

    // Drag & Drop File Upload Box for Hero Background Image
    const uploadSection = el(
      "div",
      "p-4 sm:p-5 rounded-xl border-2 border-dashed border-sky-300 bg-sky-50/50 space-y-3 transition-colors"
    );
    const fileInputId = nextFieldId("hero-file-upload");
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.id = fileInputId;
    fileInput.accept = "image/jpeg,image/png,image/webp,image/gif";
    fileInput.className = "sr-only";
    fileInput.addEventListener("change", () => {
      const f = fileInput.files?.[0];
      if (f) handleUploadFile(f);
      fileInput.value = "";
    });

    const uploadRow = el(
      "div",
      "flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    );
    const uploadInfo = el("div", "space-y-1");
    uploadInfo.append(
      el("h3", "text-sm font-black text-[#00274D]", "Unggah File Foto Banner Baru"),
      el(
        "p",
        "text-xs text-slate-600",
        "Pilih atau seret (drag & drop) file gambar JPG, PNG, atau WebP (maks. 10 MB) langsung dari perangkat Anda."
      )
    );

    const uploadBtn = el(
      "label",
      "min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#00274D] hover:bg-[#003B73] text-white text-xs font-bold cursor-pointer shrink-0 transition-colors",
      "+ Pilih File Gambar"
    );
    uploadBtn.htmlFor = fileInputId;
    uploadRow.append(uploadInfo, uploadBtn, fileInput);
    uploadSection.appendChild(uploadRow);

    if (uploadStatus.type !== "idle") {
      const statusBox = el(
        "div",
        uploadStatus.type === "error"
          ? "p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-800"
          : uploadStatus.type === "ok"
            ? "p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900"
            : "p-2.5 rounded-lg bg-white border border-sky-200 text-xs font-semibold text-[#00274D]",
        uploadStatus.text
      );
      uploadSection.appendChild(statusBox);
    }

    uploadSection.addEventListener("dragover", (e) => {
      e.preventDefault();
      uploadSection.classList.add("bg-sky-100/80", "border-[#00274D]");
    });
    uploadSection.addEventListener("dragleave", () => {
      uploadSection.classList.remove("bg-sky-100/80", "border-[#00274D]");
    });
    uploadSection.addEventListener("drop", (e) => {
      e.preventDefault();
      uploadSection.classList.remove("bg-sky-100/80", "border-[#00274D]");
      const f = e.dataTransfer?.files?.[0];
      if (f) handleUploadFile(f);
    });

    // Visual Gallery Grid: Uploaded Custom Files + Built-in Presets (1-Click Switch)
    const gallerySection = el("div", "space-y-3");
    gallerySection.appendChild(
      el(
        "h3",
        "text-xs font-black uppercase tracking-wider text-slate-700",
        "Pilih Gambar Tersedia (Klik 1x untuk Mengganti)"
      )
    );

    const galleryGrid = el(
      "div",
      "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
    );

    const allOptions: Array<{
      url: string;
      label: string;
      uploadedFilename?: string;
    }> = [
      ...uploadedFiles.map((f) => ({
        url: f.url,
        label: f.filename,
        uploadedFilename: f.filename,
      })),
      ...IMAGE_PRESETS.map((p) => ({
        url: p.value,
        label: p.label,
      })),
    ];

    allOptions.forEach((opt) => {
      const isActive = hero.image === opt.url;
      const tile = el(
        "div",
        `group rounded-xl overflow-hidden border transition-all bg-white flex flex-col ${
          isActive
            ? "border-[#00274D] ring-2 ring-[#00274D]/25 shadow-sm"
            : "border-slate-200 hover:border-slate-300"
        }`
      );

      const pickBtn = el("button", "text-left flex-1 flex flex-col focus:outline-none");
      pickBtn.type = "button";
      pickBtn.addEventListener("click", () => {
        hero.image = opt.url;
        onDirty();
        rerender();
      });

      const thumbBox = el("div", "relative w-full aspect-[16/9] bg-slate-100 overflow-hidden");
      const img = el("img", "w-full h-full object-cover group-hover:scale-105 transition-transform duration-200");
      img.src = opt.url;
      img.alt = opt.label;
      img.loading = "lazy";
      thumbBox.appendChild(img);

      if (isActive) {
        thumbBox.appendChild(
          el(
            "span",
            "absolute top-2 left-2 px-2 py-0.5 rounded bg-[#00274D] text-white text-[10px] font-extrabold",
            "Aktif"
          )
        );
      } else if (opt.uploadedFilename) {
        thumbBox.appendChild(
          el(
            "span",
            "absolute top-2 left-2 px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold",
            "Unggahan"
          )
        );
      }

      const capRow = el("div", "p-2.5 flex items-center justify-between gap-2 bg-white");
      capRow.appendChild(
        el("span", "text-[11px] font-bold text-slate-800 truncate", opt.label)
      );
      pickBtn.append(thumbBox, capRow);
      tile.appendChild(pickBtn);

      if (opt.uploadedFilename) {
        const fname = opt.uploadedFilename;
        const delFileBtn = el(
          "button",
          "w-full py-1.5 border-t border-slate-100 bg-red-50/70 hover:bg-red-100 text-[11px] font-bold text-red-700 transition-colors",
          "Hapus File"
        );
        delFileBtn.type = "button";
        delFileBtn.addEventListener("click", async () => {
          delFileBtn.disabled = true;
          delFileBtn.textContent = "Menghapus...";
          const ok = await deleteAdminImage("hero", fname);
          if (ok) {
            if (hero.image === opt.url) {
              hero.image = IMAGE_PRESETS[0].value;
              onDirty();
            }
            uploadedFiles = await listAdminImages("hero");
            rerender();
          } else {
            delFileBtn.disabled = false;
            delFileBtn.textContent = "Hapus File";
          }
        });
        tile.appendChild(delFileBtn);
      }

      galleryGrid.appendChild(tile);
    });

    gallerySection.appendChild(galleryGrid);

    const customPathField = createTextField({
      label: "Path Gambar Aktif (Opsional / Kustom)",
      value: hero.image,
      placeholder: "/uploads/hero/... atau /images/...",
      onChange: (v) => {
        hero.image = v;
        if (v.trim()) previewImg.src = v.trim();
        onDirty();
      },
    });

    card.body.append(
      previewWrap,
      primaryGrid,
      uploadSection,
      gallerySection,
      customPathField
    );
    container.appendChild(card.card);
  };

  rerender();
  listAdminImages("hero").then((files) => {
    uploadedFiles = files;
    rerender();
  });

  return () => [
    {
      ...hero,
      category: "",
      categoryEn: "",
      ctaText: "",
      ctaTextEn: "",
      ctaUrl: "",
      secondaryCtaText: "",
      secondaryCtaTextEn: "",
      secondaryCtaUrl: "",
      sortOrder: 1,
    },
  ];
}

export function renderCampusView(
  container: HTMLElement,
  profile: CampusProfileRecord,
  onDirty: () => void
): () => CampusProfileRecord {
  const draft = structuredClone(profile);

  const rerender = () => {
    container.replaceChildren();
    const card = createSectionCard(
      "Profil Kampus & Living Lab Keberlanjutan",
      "Ubah judul, deskripsi, foto gedung, keterangan dokumentasi, dan poin fokus kampus."
    );

    const g = el("div", "grid grid-cols-1 md:grid-cols-2 gap-4");
    g.append(
      createTextField({
        label: "Label Atas (ID)",
        value: draft.tag,
        onChange: (v) => {
          draft.tag = v;
          onDirty();
        },
      }),
      createTextField({
        label: "Label Atas (EN)",
        value: draft.tagEn,
        onChange: (v) => {
          draft.tagEn = v;
          onDirty();
        },
      }),
      createTextField({
        label: "Judul Profil Kampus (ID)",
        value: draft.title,
        required: true,
        onChange: (v) => {
          draft.title = v;
          onDirty();
        },
      }),
      createTextField({
        label: "Judul Profil Kampus (EN)",
        value: draft.titleEn,
        onChange: (v) => {
          draft.titleEn = v;
          onDirty();
        },
      }),
      createTextAreaField({
        label: "Deskripsi Utama (ID)",
        value: draft.description,
        rows: 3,
        onChange: (v) => {
          draft.description = v;
          onDirty();
        },
      }),
      createTextAreaField({
        label: "Deskripsi Utama (EN)",
        value: draft.descriptionEn,
        rows: 3,
        onChange: (v) => {
          draft.descriptionEn = v;
          onDirty();
        },
      }),
      createTextField({
        label: "Path Foto Kampus",
        value: draft.image,
        onChange: (v) => {
          draft.image = v;
          onDirty();
        },
      }),
      createTextField({
        label: "Keterangan Foto (ID)",
        value: draft.captionText,
        onChange: (v) => {
          draft.captionText = v;
          onDirty();
        },
      })
    );
    card.body.appendChild(g);

    const addFeatBtn = el(
      "button",
      "min-h-[40px] px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#00274D]",
      "+ Tambah Poin Fokus"
    );
    addFeatBtn.type = "button";
    addFeatBtn.addEventListener("click", () => {
      draft.features.push({
        id: `feat-${Date.now()}`,
        title: "",
        titleEn: "",
        description: "",
        descriptionEn: "",
      });
      onDirty();
      rerender();
    });

    const featHeader = el("div", "pt-4 border-t border-slate-200 flex items-center justify-between gap-2");
    featHeader.append(
      el("h3", "text-sm font-black text-slate-900", "Poin Keunggulan Kampus"),
      addFeatBtn
    );
    card.body.appendChild(featHeader);

    draft.features.forEach((feat, idx) => {
      const row = el("div", "p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3");
      const top = el("div", "flex items-center justify-between gap-2");
      top.append(
        el("span", "text-xs font-black text-slate-900", feat.title || `Poin #${idx + 1}`),
        createReorderAndDeleteBar({
          index: idx,
          total: draft.features.length,
          minItems: 1,
          itemLabel: `Poin ${idx + 1}`,
          onMoveUp: () => {
            moveArrayItem(draft.features, idx, idx - 1);
            onDirty();
            rerender();
          },
          onMoveDown: () => {
            moveArrayItem(draft.features, idx, idx + 1);
            onDirty();
            rerender();
          },
          onDelete: () => {
            draft.features.splice(idx, 1);
            onDirty();
            rerender();
          },
        })
      );
      const fg = el("div", "grid grid-cols-1 md:grid-cols-2 gap-3");
      fg.append(
        createTextField({
          label: "Judul Poin (ID)",
          value: feat.title,
          onChange: (v) => {
            feat.title = v;
            onDirty();
          },
        }),
        createTextField({
          label: "Judul Poin (EN)",
          value: feat.titleEn,
          onChange: (v) => {
            feat.titleEn = v;
            onDirty();
          },
        }),
        createTextAreaField({
          label: "Deskripsi (ID)",
          value: feat.description,
          rows: 2,
          onChange: (v) => {
            feat.description = v;
            onDirty();
          },
        }),
        createTextAreaField({
          label: "Deskripsi (EN)",
          value: feat.descriptionEn,
          rows: 2,
          onChange: (v) => {
            feat.descriptionEn = v;
            onDirty();
          },
        })
      );
      row.append(top, fg);
      card.body.appendChild(row);
    });

    container.appendChild(card.card);
  };

  rerender();
  return () => draft;
}

export function renderStatsView(
  container: HTMLElement,
  stats: StatCounterRecord[],
  onDirty: () => void
): () => StatCounterRecord[] {
  const draft = structuredClone(stats);

  const rerender = () => {
    container.replaceChildren();
    const addBtn = el(
      "button",
      "min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#00274D]",
      "+ Tambah Metrik Baru"
    );
    addBtn.type = "button";
    addBtn.addEventListener("click", () => {
      draft.push({
        id: `stat-${Date.now()}`,
        target: 0,
        suffix: "+",
        title: "",
        titleEn: "",
        subtitle: "",
        subtitleEn: "",
        sortOrder: draft.length + 1,
      });
      onDirty();
      rerender();
    });

    const card = createSectionCard(
      "Metrik Capaian Kinerja SDGs",
      "Angka statistik ini tampil pada pita biru tua di halaman utama.",
      addBtn
    );

    const list = el("div", "space-y-3");
    draft.forEach((stat, idx) => {
      const row = el("div", "p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3");
      const top = el("div", "flex items-center justify-between gap-2");
      top.append(
        el("span", "text-sm font-black text-slate-900", `${stat.target}${stat.suffix} ${stat.title}`),
        createReorderAndDeleteBar({
          index: idx,
          total: draft.length,
          minItems: 1,
          itemLabel: stat.title || `Metrik ${idx + 1}`,
          onMoveUp: () => {
            moveArrayItem(draft, idx, idx - 1);
            onDirty();
            rerender();
          },
          onMoveDown: () => {
            moveArrayItem(draft, idx, idx + 1);
            onDirty();
            rerender();
          },
          onDelete: () => {
            draft.splice(idx, 1);
            onDirty();
            rerender();
          },
        })
      );

      const sg = el("div", "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3");
      sg.append(
        createNumberField({
          label: "Angka Target",
          value: stat.target,
          min: 0,
          onChange: (v) => {
            stat.target = v;
            onDirty();
          },
        }),
        createTextField({
          label: "Akhiran (contoh: + atau %)",
          value: stat.suffix,
          onChange: (v) => {
            stat.suffix = v;
            onDirty();
          },
        }),
        createTextField({
          label: "Judul Metrik (ID)",
          value: stat.title,
          required: true,
          onChange: (v) => {
            stat.title = v;
            onDirty();
          },
        }),
        createTextField({
          label: "Judul Metrik (EN)",
          value: stat.titleEn,
          onChange: (v) => {
            stat.titleEn = v;
            onDirty();
          },
        }),
        createTextField({
          label: "Subjudul (ID)",
          value: stat.subtitle,
          onChange: (v) => {
            stat.subtitle = v;
            onDirty();
          },
        }),
        createTextField({
          label: "Subjudul (EN)",
          value: stat.subtitleEn,
          onChange: (v) => {
            stat.subtitleEn = v;
            onDirty();
          },
        })
      );
      row.append(top, sg);
      list.appendChild(row);
    });
    card.body.appendChild(list);
    container.appendChild(card.card);
  };

  rerender();
  return () => draft;
}

export function renderPartnersView(
  container: HTMLElement,
  partners: PartnerRecord[],
  onDirty: () => void
): () => PartnerRecord[] {
  const draft = structuredClone(partners);
  let openIdx: number | null = 0;

  const rerender = () => {
    container.replaceChildren();
    const addBtn = el(
      "button",
      "min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#00274D]",
      "+ Tambah Mitra Baru"
    );
    addBtn.type = "button";
    addBtn.addEventListener("click", () => {
      draft.push({
        id: `partner-${Date.now()}`,
        name: "",
        shortName: "MITRA",
        category: "Mitra Strategis",
        accentColor: "#003B73",
        websiteUrl: "https://itpln.ac.id",
        sortOrder: draft.length + 1,
      });
      openIdx = draft.length - 1;
      onDirty();
      rerender();
    });

    const card = createSectionCard(
      "Mitra Kolaborasi (Partners Ticker)",
      "Tambah, ubah, atau atur urutan institusi mitra yang tampil pada pita berjalan beranda.",
      addBtn
    );

    const list = el("div", "space-y-3");
    draft.forEach((p, idx) => {
      const isOpen = openIdx === idx;
      const row = el("div", "rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden");
      const bar = el("div", "px-4 py-3 bg-white flex flex-wrap items-center justify-between gap-3");
      const left = el("div", "min-w-0 flex-1");
      const tNode = el("h3", "text-xs sm:text-sm font-black text-slate-900 truncate", p.name || `Mitra Baru #${idx + 1}`);
      const sNode = el("p", "text-[11px] text-slate-600 truncate", `${p.shortName} • ${p.category}`);
      left.append(tNode, sNode);

      const editBtn = el(
        "button",
        "min-h-[38px] px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-800",
        isOpen ? "Tutup" : "Edit"
      );
      editBtn.type = "button";
      editBtn.addEventListener("click", () => {
        openIdx = isOpen ? null : idx;
        rerender();
      });

      const right = el("div", "flex items-center gap-1.5 flex-wrap");
      right.append(
        editBtn,
        createReorderAndDeleteBar({
          index: idx,
          total: draft.length,
          minItems: 1,
          itemLabel: p.name || `Mitra ${idx + 1}`,
          onMoveUp: () => {
            moveArrayItem(draft, idx, idx - 1);
            openIdx = idx - 1;
            onDirty();
            rerender();
          },
          onMoveDown: () => {
            moveArrayItem(draft, idx, idx + 1);
            openIdx = idx + 1;
            onDirty();
            rerender();
          },
          onDelete: () => {
            draft.splice(idx, 1);
            openIdx = null;
            onDirty();
            rerender();
          },
        })
      );

      bar.append(left, right);
      row.appendChild(bar);

      if (isOpen) {
        const body = el("div", "p-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3");
        body.append(
          createTextField({
            label: "Nama Resmi Mitra",
            value: p.name,
            required: true,
            onChange: (v) => {
              p.name = v;
              tNode.textContent = v || `Mitra Baru #${idx + 1}`;
              onDirty();
            },
          }),
          createTextField({
            label: "Singkatan (Maks 4 Huruf)",
            value: p.shortName,
            onChange: (v) => {
              p.shortName = v;
              sNode.textContent = `${p.shortName} • ${p.category}`;
              onDirty();
            },
          }),
          createTextField({
            label: "Kategori Mitra",
            value: p.category,
            onChange: (v) => {
              p.category = v;
              sNode.textContent = `${p.shortName} • ${p.category}`;
              onDirty();
            },
          }),
          createTextField({
            label: "Path Logo Mitra (contoh: /images/partners/pln.png)",
            value: p.logo || "",
            onChange: (v) => {
              p.logo = v.trim() || undefined;
              onDirty();
            },
          }),
          createTextField({
            label: "URL Situs Resmi",
            value: p.websiteUrl,
            type: "url",
            onChange: (v) => {
              p.websiteUrl = v;
              onDirty();
            },
          }),
          createColorField({
            label: "Warna Aksen Logo",
            value: p.accentColor,
            onChange: (hex) => {
              p.accentColor = hex;
              onDirty();
            },
          })
        );
        row.appendChild(body);
      }

      list.appendChild(row);
    });
    card.body.appendChild(list);
    container.appendChild(card.card);
  };

  rerender();
  return () => draft;
}

const FOOTER_ICON_OPTIONS: { value: FooterContactIcon; label: string }[] = [
  { value: "info", label: "Informasi Umum" },
  { value: "phone", label: "Telepon / WhatsApp" },
  { value: "mail", label: "Email" },
  { value: "location", label: "Lokasi / Alamat" },
  { value: "globe", label: "Website / Media Sosial" },
  { value: "chat", label: "Layanan / Pesan" },
];

export function renderFooterView(
  container: HTMLElement,
  settings: SiteSettingsRecord,
  onDirty: () => void
): () => SiteSettingsRecord {
  const draft = structuredClone(settings);
  if (draft.fax === undefined) draft.fax = "(021) 5440343";
  if (!Array.isArray(draft.extraContacts)) draft.extraContacts = [];

  const addExtraContact = () => {
    draft.extraContacts = [
      ...(draft.extraContacts || []),
      {
        id: `info-${Date.now()}`,
        label: "",
        value: "",
        href: "",
        icon: "info",
      },
    ];
    onDirty();
    rerender();
  };

  const rerender = () => {
    container.replaceChildren();

    const card = createSectionCard(
      "Identitas Institusi, Kontak & Footer Website",
      "Kelola nama institusi, alamat kampus utama & pascasarjana, kontak resmi, serta tambahkan informasi ekstra di bagian Kontak footer."
    );

    const fg = el("div", "grid grid-cols-1 md:grid-cols-2 gap-4");
    fg.append(
      createTextField({
        label: "Nama Institusi (ID)",
        value: draft.institutionName,
        onChange: (v) => {
          draft.institutionName = v;
          onDirty();
        },
      }),
      createTextField({
        label: "Nama Institusi (EN)",
        value: draft.institutionNameEn,
        onChange: (v) => {
          draft.institutionNameEn = v;
          onDirty();
        },
      }),
      createTextField({
        label: "Judul Brand",
        value: draft.brandTitle,
        onChange: (v) => {
          draft.brandTitle = v;
          onDirty();
        },
      }),
      createTextField({
        label: "Sub-Brand Aksen",
        value: draft.brandAccent,
        onChange: (v) => {
          draft.brandAccent = v;
          onDirty();
        },
      })
    );

    const contactGrid = el("div", "grid grid-cols-1 md:grid-cols-3 gap-4");
    contactGrid.append(
      createTextField({
        label: "Email Resmi",
        value: draft.email,
        type: "email",
        placeholder: "rektorat@itpln.ac.id",
        onChange: (v) => {
          draft.email = v;
          onDirty();
        },
      }),
      createTextField({
        label: "Nomor Telepon",
        value: draft.phone,
        placeholder: "(021) 5440342",
        onChange: (v) => {
          draft.phone = v;
          onDirty();
        },
      }),
      createTextField({
        label: "Nomor Fax",
        value: draft.fax || "",
        placeholder: "(021) 5440343",
        onChange: (v) => {
          draft.fax = v;
          onDirty();
        },
      })
    );

    const campusGrid = el("div", "grid grid-cols-1 md:grid-cols-2 gap-4");
    campusGrid.append(
      createTextField({
        label: "Nama Kampus Utama",
        value:
          draft.campusTitle && draft.campusTitle !== "Kampus Utama Menara PLN:"
            ? draft.campusTitle
            : "Institut Teknologi PLN (Kampus Utama Menara PLN)",
        onChange: (v) => {
          draft.campusTitle = v;
          onDirty();
        },
      }),
      createTextField({
        label: "Nama Kampus Kedua / Pascasarjana (ID)",
        value:
          draft.secondCampusTitle ||
          "Kampus Kedua: Sekolah Pascasarjana ITPLN (Grha YPK PLN)",
        onChange: (v) => {
          draft.secondCampusTitle = v;
          onDirty();
        },
      }),
      createTextAreaField({
        label: "Alamat Kampus Utama (ID)",
        value: draft.campusAddress,
        rows: 2,
        onChange: (v) => {
          draft.campusAddress = v;
          onDirty();
        },
      }),
      createTextAreaField({
        label: "Alamat Kampus Utama (EN)",
        value: draft.campusAddressEn,
        rows: 2,
        onChange: (v) => {
          draft.campusAddressEn = v;
          onDirty();
        },
      }),
      createTextAreaField({
        label: "Alamat Kampus Kedua / Pascasarjana (ID)",
        value:
          draft.secondCampusAddress ||
          "Jl. Lebak Bulus Tengah No. 5, RT.2/RW.4, Cilandak Barat, Kec. Cilandak, Jakarta Selatan 12430",
        rows: 2,
        onChange: (v) => {
          draft.secondCampusAddress = v;
          onDirty();
        },
      }),
      createTextAreaField({
        label: "Alamat Kampus Kedua / Pascasarjana (EN)",
        value:
          draft.secondCampusAddressEn ||
          "Jl. Lebak Bulus Tengah No. 5, Cilandak Barat, South Jakarta 12430, Indonesia",
        rows: 2,
        onChange: (v) => {
          draft.secondCampusAddressEn = v;
          onDirty();
        },
      })
    );

    // Dynamic Extra Contact & Footer Info Section (+ Tambah Info)
    const extraSection = el(
      "div",
      "pt-5 border-t border-slate-200 space-y-4"
    );
    const extraHead = el(
      "div",
      "flex flex-wrap items-center justify-between gap-3"
    );
    const extraTitles = el("div", "space-y-0.5");
    extraTitles.append(
      el("h3", "text-sm sm:text-base font-black text-slate-900", "Info & Kontak Tambahan di Footer"),
      el(
        "p",
        "text-xs text-slate-600",
        "Tambahkan informasi bebas seperti WhatsApp, Instagram, YouTube, Website resmi, atau catatan kontak lain. Langsung muncul di bagian Kontak bawah."
      )
    );
    const addInfoBtn = el(
      "button",
      "min-h-[42px] px-4 py-2 rounded-lg bg-[#00274D] hover:bg-[#003B73] text-white text-xs font-bold shrink-0 transition-colors",
      "+ Tambah Info"
    );
    addInfoBtn.type = "button";
    addInfoBtn.id = "admin-add-footer-info-btn";
    addInfoBtn.addEventListener("click", addExtraContact);
    extraHead.append(extraTitles, addInfoBtn);
    extraSection.appendChild(extraHead);

    const extraList = draft.extraContacts || [];
    if (extraList.length === 0) {
      const emptyBox = el(
        "div",
        "p-5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 flex flex-col sm:flex-row items-center justify-between gap-3"
      );
      emptyBox.appendChild(
        el(
          "p",
          "text-xs text-slate-600",
          "Belum ada info tambahan. Klik tombol + Tambah Info untuk menambahkan WhatsApp, Instagram, Website, atau info kontak lainnya."
        )
      );
      const quickAddBtn = el(
        "button",
        "min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-[#00274D] shrink-0",
        "+ Tambah Info Pertama"
      );
      quickAddBtn.type = "button";
      quickAddBtn.addEventListener("click", addExtraContact);
      emptyBox.appendChild(quickAddBtn);
      extraSection.appendChild(emptyBox);
    } else {
      const listWrap = el("div", "space-y-3");
      extraList.forEach((item, idx) => {
        const row = el(
          "div",
          "p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
        );
        const topBar = el("div", "flex flex-wrap items-center justify-between gap-2");
        const previewLbl = el(
          "span",
          "text-xs font-black text-[#00274D]",
          item.label || item.value
            ? `${item.label ? `${item.label}: ` : ""}${item.value}`
            : `Info Tambahan #${idx + 1}`
        );
        const syncPreview = () => {
          previewLbl.textContent =
            item.label || item.value
              ? `${item.label ? `${item.label}: ` : ""}${item.value}`
              : `Info Tambahan #${idx + 1}`;
        };

        topBar.append(
          previewLbl,
          createReorderAndDeleteBar({
            index: idx,
            total: extraList.length,
            minItems: 0,
            itemLabel: item.label || `Info #${idx + 1}`,
            onMoveUp: () => {
              moveArrayItem(extraList, idx, idx - 1);
              onDirty();
              rerender();
            },
            onMoveDown: () => {
              moveArrayItem(extraList, idx, idx + 1);
              onDirty();
              rerender();
            },
            onDelete: () => {
              extraList.splice(idx, 1);
              onDirty();
              rerender();
            },
          })
        );

        const fieldsGrid = el("div", "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3");
        fieldsGrid.append(
          createSelectField({
            label: "Ikon",
            value: item.icon || "info",
            options: FOOTER_ICON_OPTIONS,
            onChange: (v) => {
              item.icon = v as FooterContactIcon;
              onDirty();
            },
          }),
          createTextField({
            label: "Label Info",
            value: item.label,
            placeholder: "Contoh: WhatsApp / Instagram",
            onChange: (v) => {
              item.label = v;
              syncPreview();
              onDirty();
            },
          }),
          createTextField({
            label: "Isi / Nilai",
            value: item.value,
            placeholder: "Contoh: +62 812-3456-7890",
            onChange: (v) => {
              item.value = v;
              syncPreview();
              onDirty();
            },
          }),
          createTextField({
            label: "Tautan / Link (Opsional)",
            value: item.href || "",
            placeholder: "https://... atau mailto:...",
            onChange: (v) => {
              item.href = v.trim() || undefined;
              onDirty();
            },
          })
        );

        row.append(topBar, fieldsGrid);
        listWrap.appendChild(row);
      });
      extraSection.appendChild(listWrap);
    }

    card.body.append(
      fg,
      contactGrid,
      campusGrid,
      extraSection,
      createTextAreaField({
        label: "Deskripsi Mandat di Footer",
        value: draft.footerDescription,
        rows: 2,
        onChange: (v) => {
          draft.footerDescription = v;
          onDirty();
        },
      })
    );

    container.appendChild(card.card);
  };

  rerender();
  return () => draft;
}
