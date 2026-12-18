import type {
  AuditLogEntry,
  CampusProfileRecord,
  HeroSlideRecord,
  NewsArticleRecord,
  PartnerRecord,
  RankingsSectionRecord,
  SdgGoalRecord,
  SdgReportRecord,
  SiteSettingsRecord,
  StatCounterRecord,
} from "../server/db/types";
import {
  renderCampusView,
  renderFooterView,
  renderHeroView,
  renderPartnersView,
  renderStatsView,
} from "./admin/panelsHome";
import { renderLogosView } from "./admin/panelsLogos";
import { renderNewsManagerWidget, type NewsActions } from "./admin/panelsNews";
import { renderRankingsPanel } from "./admin/panelsRankings";
import { renderReportsPanel, type ReportActions } from "./admin/panelsReports";
import { renderSdgsPanel } from "./admin/panelsSdgs";
import { renderPasswordPanel, renderSystemPanel } from "./admin/panelsSystem";

interface AdminState {
  version: number;
  updatedAt: string;
  siteSettings: SiteSettingsRecord;
  heroSlides: HeroSlideRecord[];
  campusProfile: CampusProfileRecord;
  rankings: RankingsSectionRecord;
  stats: StatCounterRecord[];
  partners: PartnerRecord[];
  sdgGoals: SdgGoalRecord[];
  news: NewsArticleRecord[];
  reports: SdgReportRecord[];
  auditLogs: AuditLogEntry[];
}

interface BootstrapData {
  user: { username: string; displayName: string };
  isVercel?: boolean;
  dbStatus: {
    activeDriver: string;
    localFilePath: string;
    mysqlSchemaPath: string;
    postgresSchemaPath?: string;
    postgresConfig?: {
      host: string;
      port: number;
      database: string;
      user: string;
      ssl: boolean;
    } | null;
    mysqlConfig: {
      host: string;
      port: number;
      database: string;
      user: string;
      hasPassword: boolean;
    };
  };
  state: AdminState;
}

type StudioTab =
  | "rankings"
  | "sdgs"
  | "news"
  | "reports"
  | "hero"
  | "logos"
  | "campus"
  | "stats"
  | "partners"
  | "footer"
  | "password"
  | "system";

const VIEW_META: Record<StudioTab, { title: string; desc: string; saveLabel?: string }> = {
  rankings: {
    title: "Peringkat THE Impact Rankings",
    desc: "Atur peringkat institusi dan SDG unggulan kampus beserta pratinjau langsungnya.",
    saveLabel: "Simpan & Sinkronkan Peringkat",
  },
  sdgs: {
    title: "17 SDGs & Input Program",
    desc: "Ubah data kartu, mandat PBB, tambah program baru, berita SDG, aksi lapangan, dan kebijakan.",
    saveLabel: "Simpan & Sinkronkan SDG",
  },
  news: {
    title: "Berita & News Portal",
    desc: "Tambahkan, sunting, atau hapus berita yang langsung tersinkron ke halaman /news, 17 SDGs, dan bagian peringkat.",
  },
  reports: {
    title: "Laporan SDGs (Reports)",
    desc: "Kelola halaman laporan tahunan SDGs ITPLN (/reports dan /reports/[slug]) beserta isi, sorotan, dan dokumen PDF.",
  },
  hero: {
    title: "Hero Banner Utama",
    desc: "Atur tulisan utama dan foto latar banner sederhana di bagian paling atas halaman beranda.",
    saveLabel: "Simpan & Sinkronkan Hero",
  },
  logos: {
    title: "Logo Website",
    desc: "Ubah dan unggah logo untuk Hero Banner, pojok kiri atas (Navbar), ikon tab browser (Favicon), area Contact Us (Footer), serta Banner Samping 17 SDGs.",
    saveLabel: "Simpan & Sinkronkan Logo",
  },
  campus: {
    title: "Profil Kampus & Living Lab",
    desc: "Perbarui deskripsi, foto gedung, dan daftar keunggulan institusional kampus.",
    saveLabel: "Simpan & Sinkronkan Profil",
  },
  stats: {
    title: "Metrik Capaian Kinerja",
    desc: "Perbarui angka statistik terukur pada pita kinerja SDGs Center.",
    saveLabel: "Simpan & Sinkronkan Metrik",
  },
  partners: {
    title: "Mitra Kolaborasi",
    desc: "Tambah atau ubah daftar mitra strategis pada pita berjalan beranda.",
    saveLabel: "Simpan & Sinkronkan Mitra",
  },
  footer: {
    title: "Identitas & Kontak Footer",
    desc: "Kelola alamat kampus, kontak email/telepon, deskripsi footer, dan akreditasi.",
    saveLabel: "Simpan & Sinkronkan Footer",
  },
  password: {
    title: "Ganti Password Login Admin",
    desc: "Perbarui password untuk login ke Studio Pengelola Web SDGs Center ITPLN.",
  },
  system: {
    title: "Audit, Keamanan & Kesiapan MySQL",
    desc: "Pantau log aktivitas admin, ubah password akun, atau unduh skema migrasi MySQL.",
  },
};

const CHANNEL_NAME = "itpln-sdgs-cms";

export function initAdminDashboard(): void {
  const bootstrapEl = document.getElementById("admin-bootstrap");
  if (!bootstrapEl) return;

  let bootstrap: BootstrapData;
  try {
    bootstrap = JSON.parse(bootstrapEl.textContent || "{}") as BootstrapData;
  } catch {
    return;
  }

  let state = bootstrap.state;
  const dbStatus = bootstrap.dbStatus;

  const urlParams = new URLSearchParams(window.location.search);
  const initialTabParam = urlParams.get("tab") as StudioTab | null;
  const initialGoal = Number(urlParams.get("goal") || "1");

  let activeTab: StudioTab =
    initialTabParam && initialTabParam in VIEW_META ? initialTabParam : "rankings";
  let selectedGoalNumber =
    Number.isInteger(initialGoal) && initialGoal >= 1 && initialGoal <= 17
      ? initialGoal
      : 1;

  let lastLocalSaveVersion = state.version;
  let isLocalSaving = false;
  let hasUnsavedChanges = false;
  let getCurrentPayload: (() => unknown) | null = null;

  const versionBadge = document.getElementById("cms-version-badge");
  const feedbackBanner = document.getElementById("admin-feedback-banner");
  const remoteBanner = document.getElementById("admin-remote-sync-banner");
  const reloadRemoteBtn = document.getElementById("admin-reload-remote-btn");
  const sseDot = document.getElementById("sse-status-dot");
  const sseText = document.getElementById("sse-status-text");
  const viewTitle = document.getElementById("workspace-view-title");
  const viewDesc = document.getElementById("workspace-view-desc");
  const dirtyBadge = document.getElementById("workspace-dirty-badge");
  const primarySaveBtn = document.getElementById("workspace-primary-save-btn") as HTMLButtonElement | null;
  const stage = document.getElementById("admin-workspace-stage");

  const tabBtns = Array.from(document.querySelectorAll<HTMLButtonElement>(".admin-tab-btn"));
  const logoutBtns = Array.from(document.querySelectorAll<HTMLButtonElement>(".admin-logout-trigger"));

  const broadcastChannel =
    "BroadcastChannel" in window ? new BroadcastChannel(CHANNEL_NAME) : null;

  function notifyPublicTabs(section: string, version: number): void {
    broadcastChannel?.postMessage({ section, version, at: Date.now() });
  }

  function setDirtyState(dirty: boolean): void {
    hasUnsavedChanges = dirty;
    if (!dirtyBadge) return;
    if (dirty) {
      dirtyBadge.textContent = "Perubahan belum disimpan";
      dirtyBadge.className =
        "px-2.5 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-[11px] font-bold text-amber-900";
    } else {
      dirtyBadge.textContent = "Tersimpan & Sinkron";
      dirtyBadge.className =
        "px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-900";
    }
  }

  function showFeedback(type: "success" | "error", message: string): void {
    if (!feedbackBanner) return;
    feedbackBanner.replaceChildren();
    feedbackBanner.className =
      type === "success"
        ? "p-4 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-900 text-xs sm:text-sm font-semibold flex flex-wrap items-center justify-between gap-3"
        : "p-4 rounded-xl border border-red-300 bg-red-50 text-red-900 text-xs sm:text-sm font-semibold flex flex-wrap items-center justify-between gap-3";

    const msgSpan = document.createElement("span");
    msgSpan.textContent = message;
    feedbackBanner.appendChild(msgSpan);

    if (type === "success" && activeTab !== "password" && activeTab !== "system") {
      const openLink = document.createElement("a");
      openLink.href = activeTab === "sdgs" ? `/sdgs/${selectedGoalNumber}` : "/";
      openLink.target = "_blank";
      openLink.rel = "noopener noreferrer";
      openLink.className =
        "min-h-[38px] inline-flex items-center px-3.5 py-1.5 rounded-lg bg-[#00274D] text-white text-xs font-bold hover:bg-[#003B73]";
      openLink.textContent = "Lihat Hasil di Publik";
      feedbackBanner.appendChild(openLink);
    }

    feedbackBanner.hidden = false;
  }

  function updateVersionUI(): void {
    if (versionBadge) versionBadge.textContent = `v${state.version}`;
  }

  function syncAdminChromeLogos(): void {
    const sidebarLogo = document.getElementById(
      "admin-sidebar-logo"
    ) as HTMLImageElement | null;
    if (sidebarLogo && state.siteSettings.navbarLogo) {
      sidebarLogo.src = state.siteSettings.navbarLogo;
    }
    const faviconHref =
      state.siteSettings.faviconLogo || "/images/logo-sdgs-center-itpln.png";
    const favLink = document.getElementById("site-favicon") as HTMLLinkElement | null;
    if (favLink) {
      favLink.href = `${faviconHref}${faviconHref.includes("?") ? "&" : "?"}v=${state.version}`;
    }
  }

  async function refreshStateFromServer(rerender = true): Promise<void> {
    const res = await fetch("/api/admin/state", { cache: "no-store" });
    if (res.status === 401) {
      window.location.replace("/admin/login");
      return;
    }
    const json = await res.json();
    if (json.ok && json.state) {
      state = json.state;
      lastLocalSaveVersion = Math.max(lastLocalSaveVersion, state.version);
      updateVersionUI();
      syncAdminChromeLogos();
      if (remoteBanner) remoteBanner.hidden = true;
      setDirtyState(false);
      if (rerender) {
        renderActiveTab();
      }
    }
  }

  async function saveActiveView(): Promise<void> {
    if (
      !getCurrentPayload ||
      activeTab === "system" ||
      activeTab === "password" ||
      !primarySaveBtn
    ) {
      return;
    }

    const payload = getCurrentPayload();
    const meta = VIEW_META[activeTab];
    primarySaveBtn.disabled = true;
    primarySaveBtn.textContent = "Menyimpan & menyinkronkan...";
    isLocalSaving = true;

    try {
      let endpoint = "/api/admin/content";
      let body: unknown = { section: "", payload };

      if (activeTab === "rankings") {
        endpoint = "/api/admin/rankings";
        body = payload;
      } else if (activeTab === "sdgs") {
        const sdg = payload as SdgGoalRecord;
        endpoint = `/api/admin/sdgs/${sdg.number}`;
        body = sdg;
      } else if (activeTab === "hero") {
        body = { section: "heroSlides", payload };
      } else if (activeTab === "logos") {
        body = { section: "siteSettings", payload };
      } else if (activeTab === "campus") {
        body = { section: "campusProfile", payload };
      } else if (activeTab === "stats") {
        body = { section: "stats", payload };
      } else if (activeTab === "partners") {
        body = { section: "partners", payload };
      } else if (activeTab === "footer") {
        body = { section: "siteSettings", payload };
      }

      const res = await fetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        showFeedback("error", data.error || "Gagal menyimpan perubahan.");
        return;
      }

      if (typeof data.version === "number") {
        lastLocalSaveVersion = Math.max(lastLocalSaveVersion, data.version);
      }
      await refreshStateFromServer();
      notifyPublicTabs(activeTab, state.version);
      showFeedback(
        "success",
        `${meta.title} berhasil disimpan dan disinkronkan secara real-time (v${state.version}).`
      );
    } catch {
      showFeedback("error", "Koneksi ke server lokal gagal saat menyimpan.");
    } finally {
      isLocalSaving = false;
      primarySaveBtn.disabled = false;
      primarySaveBtn.textContent = meta.saveLabel || "Simpan & Sinkronkan";
    }
  }

  const newsActions: NewsActions = {
    onUpsertNews: async (article) => {
      isLocalSaving = true;
      try {
        const res = await fetch("/api/admin/news", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(article),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          throw new Error(data.error || "Gagal menyimpan berita.");
        }
        if (typeof data.version === "number") {
          lastLocalSaveVersion = Math.max(lastLocalSaveVersion, data.version);
        }
        await refreshStateFromServer();
        notifyPublicTabs("news", state.version);
        showFeedback(
          "success",
          `Berita "${article.title}" berhasil dipublikasikan dan disinkronkan secara real-time (v${state.version}).`
        );
      } finally {
        isLocalSaving = false;
      }
    },
    onDeleteNews: async (newsId, title) => {
      isLocalSaving = true;
      try {
        const res = await fetch(`/api/admin/news?id=${encodeURIComponent(newsId)}`, {
          method: "DELETE",
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          showFeedback("error", data.error || "Gagal menghapus berita.");
          return;
        }
        if (typeof data.version === "number") {
          lastLocalSaveVersion = Math.max(lastLocalSaveVersion, data.version);
        }
        await refreshStateFromServer();
        notifyPublicTabs("news", state.version);
        showFeedback(
          "success",
          `Berita "${title}" telah dihapus dan halaman publik disinkronkan secara real-time (v${state.version}).`
        );
      } finally {
        isLocalSaving = false;
      }
    },
    onSyncExternalNews: async () => {
      isLocalSaving = true;
      try {
        const res = await fetch("/api/admin/news-sync", { method: "POST" });
        const data = await res.json();
        if (res.ok && data.ok && (data.result?.addedCount || 0) > 0) {
          await refreshStateFromServer();
          notifyPublicTabs("news", state.version);
          showFeedback(
            "success",
            `${data.result.addedCount} berita SDGs baru dari itpln.ac.id berhasil ditarik & disinkronkan real-time (v${state.version}).`
          );
        }
        return data;
      } finally {
        isLocalSaving = false;
      }
    },
  };

  const reportActions: ReportActions = {
    onUpsertReport: async (report) => {
      isLocalSaving = true;
      try {
        const res = await fetch("/api/admin/reports", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(report),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          throw new Error(data.error || "Gagal menyimpan laporan SDGs.");
        }
        if (typeof data.version === "number") {
          lastLocalSaveVersion = Math.max(lastLocalSaveVersion, data.version);
        }
        await refreshStateFromServer();
        notifyPublicTabs("reports", state.version);
        showFeedback(
          "success",
          `Laporan "${report.title}" berhasil disimpan dan halaman /reports/${data.data?.slug || report.slug} disinkronkan secara real-time (v${state.version}).`
        );
      } finally {
        isLocalSaving = false;
      }
    },
    onDeleteReport: async (reportId, title) => {
      isLocalSaving = true;
      try {
        const res = await fetch(`/api/admin/reports?id=${encodeURIComponent(reportId)}`, {
          method: "DELETE",
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          showFeedback("error", data.error || "Gagal menghapus laporan SDGs.");
          return;
        }
        if (typeof data.version === "number") {
          lastLocalSaveVersion = Math.max(lastLocalSaveVersion, data.version);
        }
        await refreshStateFromServer();
        notifyPublicTabs("reports", state.version);
        showFeedback(
          "success",
          `Laporan "${title}" telah dihapus dan menu Reports publik disinkronkan secara real-time (v${state.version}).`
        );
      } finally {
        isLocalSaving = false;
      }
    },
  };

  function renderActiveTab(): void {
    if (!stage) return;

    const meta = VIEW_META[activeTab];
    if (viewTitle) viewTitle.textContent = meta.title;
    if (viewDesc) viewDesc.textContent = meta.desc;

    const hidesPrimarySave =
      activeTab === "password" ||
      activeTab === "system" ||
      activeTab === "news" ||
      activeTab === "reports";

    if (primarySaveBtn) {
      if (hidesPrimarySave) {
        primarySaveBtn.hidden = true;
      } else {
        primarySaveBtn.hidden = false;
        primarySaveBtn.textContent = meta.saveLabel || "Simpan & Sinkronkan";
      }
    }

    if (dirtyBadge) {
      dirtyBadge.hidden = hidesPrimarySave;
    }

    tabBtns.forEach((btn) => {
      const tab = btn.getAttribute("data-admin-tab");
      const isActive = tab === activeTab;
      btn.setAttribute("aria-selected", String(isActive));
      btn.tabIndex = isActive ? 0 : -1;
      btn.className = isActive
        ? "admin-tab-btn min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap text-left transition-colors flex items-center justify-between gap-2 bg-[#00274D] text-white"
        : "admin-tab-btn min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap text-left transition-colors flex items-center justify-between gap-2 bg-slate-50 lg:bg-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-slate-200 lg:border-0";
    });

    setDirtyState(false);
    const markDirty = () => setDirtyState(true);

    if (activeTab === "rankings") {
      getCurrentPayload = renderRankingsPanel(stage, {
        rankings: state.rankings,
        sdgGoals: state.sdgGoals,
        news: state.news || [],
        newsActions,
        onDirty: markDirty,
      });
    } else if (activeTab === "sdgs") {
      getCurrentPayload = renderSdgsPanel(stage, {
        sdgGoals: state.sdgGoals,
        news: state.news || [],
        newsActions,
        selectedGoalNumber,
        onSelectGoal: (num) => {
          selectedGoalNumber = num;
          setDirtyState(false);
        },
        onDirty: markDirty,
      });
    } else if (activeTab === "news") {
      getCurrentPayload = null;
      renderNewsManagerWidget(stage, {
        title: "Kelola Seluruh Berita (Portal /news, 17 SDGs & Peringkat)",
        description:
          "Tambahkan berita baru untuk halaman /news, tandai tujuan SDG terkait (1 hingga 17) atau bagian Peringkat THE Impact, sunting, atau hapus berita secara real-time.",
        news: state.news || [],
        sdgGoals: state.sdgGoals,
        showFilterBar: true,
        actions: newsActions,
      });
    } else if (activeTab === "reports") {
      getCurrentPayload = null;
      renderReportsPanel(stage, {
        reports: state.reports || [],
        sdgGoals: state.sdgGoals,
        actions: reportActions,
      });
    } else if (activeTab === "hero") {
      getCurrentPayload = renderHeroView(stage, state.heroSlides, markDirty);
    } else if (activeTab === "logos") {
      getCurrentPayload = renderLogosView(stage, state.siteSettings, markDirty);
    } else if (activeTab === "campus") {
      getCurrentPayload = renderCampusView(stage, state.campusProfile, markDirty);
    } else if (activeTab === "stats") {
      getCurrentPayload = renderStatsView(stage, state.stats, markDirty);
    } else if (activeTab === "partners") {
      getCurrentPayload = renderPartnersView(stage, state.partners, markDirty);
    } else if (activeTab === "footer") {
      getCurrentPayload = renderFooterView(stage, state.siteSettings, markDirty);
    } else if (activeTab === "password") {
      getCurrentPayload = null;
      renderPasswordPanel(stage, {
        username: bootstrap.user.username,
        displayName: bootstrap.user.displayName,
        isVercel: Boolean(bootstrap.isVercel),
        isPostgres: dbStatus.activeDriver === "postgres",
        onChangePassword: async (currentPassword, newPassword) => {
          const res = await fetch("/api/admin/password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ currentPassword, newPassword }),
          });
          const data = await res.json();
          if (res.ok && data.ok) {
            await refreshStateFromServer(false);
          }
          return data;
        },
      });
    } else if (activeTab === "system") {
      getCurrentPayload = null;
      renderSystemPanel(stage, {
        username: bootstrap.user.username,
        displayName: bootstrap.user.displayName,
        isVercel: Boolean(bootstrap.isVercel),
        isPostgres: dbStatus.activeDriver === "postgres",
        auditLogs: state.auditLogs,
        dbStatus,
        onChangePassword: async (currentPassword, newPassword) => {
          const res = await fetch("/api/admin/password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ currentPassword, newPassword }),
          });
          const data = await res.json();
          if (res.ok && data.ok) {
            await refreshStateFromServer(false);
          }
          return data;
        },
      });
    }
  }

  primarySaveBtn?.addEventListener("click", saveActiveView);

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      const nextTab = btn.getAttribute("data-admin-tab") as StudioTab | null;
      if (nextTab && nextTab !== activeTab) {
        activeTab = nextTab;
        if (feedbackBanner) feedbackBanner.hidden = true;
        renderActiveTab();
      }
    });

    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        const target = tabBtns[(idx + 1) % tabBtns.length];
        target.focus();
        target.click();
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        const target = tabBtns[(idx - 1 + tabBtns.length) % tabBtns.length];
        target.focus();
        target.click();
      }
    });
  });

  logoutBtns.forEach((btn) => {
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      try {
        await fetch("/api/auth/logout", {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
        });
      } finally {
        window.location.replace("/admin/login");
      }
    });
  });

  reloadRemoteBtn?.addEventListener("click", () => {
    refreshStateFromServer();
  });

  const evtSource = new EventSource("/api/stream");
  evtSource.addEventListener("open", () => {
    if (sseDot) sseDot.className = "w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0";
    if (sseText) sseText.textContent = "Sinkron Real-Time Aktif";
  });
  evtSource.addEventListener("connected", () => {
    if (sseDot) sseDot.className = "w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0";
    if (sseText) sseText.textContent = "Sinkron Real-Time Aktif";
  });
  evtSource.addEventListener("error", () => {
    if (sseDot) sseDot.className = "w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0";
    if (sseText) sseText.textContent = "Menyambung Ulang...";
  });
  evtSource.addEventListener("cms-update", (event) => {
    try {
      const payload = JSON.parse((event as MessageEvent).data) as {
        version?: number;
      };
      if (
        !isLocalSaving &&
        !hasUnsavedChanges &&
        payload.version &&
        payload.version > Math.max(state.version, lastLocalSaveVersion)
      ) {
        refreshStateFromServer();
      } else if (
        !isLocalSaving &&
        hasUnsavedChanges &&
        payload.version &&
        payload.version > Math.max(state.version, lastLocalSaveVersion) &&
        remoteBanner
      ) {
        remoteBanner.hidden = false;
      }
    } catch {
      // Ignore malformed SSE payload.
    }
  });

  renderActiveTab();
}
