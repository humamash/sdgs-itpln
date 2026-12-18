import type { AuditLogEntry } from "../../server/db/types";
import { createSectionCard, createTextField, el } from "./dom";

export interface SystemPanelContext {
  auditLogs: AuditLogEntry[];
  dbStatus: {
    activeDriver: string;
    localFilePath: string;
    mysqlSchemaPath: string;
    mysqlConfig: {
      host: string;
      port: number;
      database: string;
      user: string;
      hasPassword: boolean;
    };
  };
  onChangePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string; message?: string }>;
}

export function renderSystemPanel(
  container: HTMLElement,
  ctx: SystemPanelContext
): void {
  container.replaceChildren();

  // 1. MySQL Migration & Backup Readiness
  const sqlLink = el(
    "a",
    "min-h-[44px] inline-flex items-center px-4 py-2 rounded-lg bg-[#00274D] hover:bg-[#003B73] text-white text-xs font-bold",
    "Unduh Skema & Data MySQL (.sql)"
  );
  sqlLink.href = "/api/admin/export-sql";

  const jsonLink = el(
    "a",
    "min-h-[44px] inline-flex items-center px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800",
    "Unduh Backup JSON"
  );
  jsonLink.href = "/api/admin/export-json";

  const exportActions = el("div", "flex flex-wrap gap-2");
  exportActions.append(sqlLink, jsonLink);

  const mysqlCard = createSectionCard(
    "Penyimpanan Lokal & Kesiapan Database MySQL",
    "Saat ini seluruh perubahan disimpan di repositori lokal agar berjalan instan dan real-time. Ketika siap menggunakan MySQL, ekspor file SQL di samping untuk mengimpor struktur 12 tabel beserta seluruh data terbarunya.",
    exportActions
  );

  const statusGrid = el("div", "grid grid-cols-1 md:grid-cols-2 gap-4");
  const localBox = el("div", "p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2");
  localBox.append(
    el("span", "text-[11px] font-bold uppercase tracking-wider text-slate-600", "Mode Penyimpanan Aktif"),
    el("p", "text-sm font-black text-slate-900", ctx.dbStatus.activeDriver === "mysql" ? "MySQL Server" : "Repositori Lokal (JSON Atomik)"),
    el("p", "text-xs text-slate-600 font-mono break-all", `File: ${ctx.dbStatus.localFilePath}`)
  );

  const mysqlBox = el("div", "p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2");
  mysqlBox.append(
    el("span", "text-[11px] font-bold uppercase tracking-wider text-slate-600", "Target Konfigurasi MySQL (.env)"),
    el(
      "p",
      "text-xs text-slate-700 font-mono leading-relaxed",
      `DB_DRIVER=mysql | MYSQL_HOST=${ctx.dbStatus.mysqlConfig.host}:${ctx.dbStatus.mysqlConfig.port} | DB=${ctx.dbStatus.mysqlConfig.database} | USER=${ctx.dbStatus.mysqlConfig.user}`
    ),
    el("p", "text-xs text-slate-600", `File skema DDL: ${ctx.dbStatus.mysqlSchemaPath}`)
  );

  statusGrid.append(localBox, mysqlBox);
  mysqlCard.body.appendChild(statusGrid);

  // 2. Password Update Form
  const pwdCard = createSectionCard(
    "Keamanan Akun & Ubah Password Admin",
    "Perbarui password login dashboard admin secara berkala."
  );

  let currentPwd = "";
  let newPwd = "";
  let confirmPwd = "";

  const pwdAlert = el(
    "div",
    "p-3 rounded-lg border text-xs font-semibold",
    ""
  );
  pwdAlert.hidden = true;
  pwdAlert.setAttribute("role", "alert");

  const pwdForm = el("form", "space-y-4 max-w-lg");
  pwdForm.noValidate = true;

  pwdForm.append(
    pwdAlert,
    createTextField({
      label: "Password Saat Ini",
      type: "password",
      value: "",
      required: true,
      onChange: (v) => (currentPwd = v),
    }),
    createTextField({
      label: "Password Baru (minimal 8 karakter)",
      type: "password",
      value: "",
      required: true,
      onChange: (v) => (newPwd = v),
    }),
    createTextField({
      label: "Konfirmasi Password Baru",
      type: "password",
      value: "",
      required: true,
      onChange: (v) => (confirmPwd = v),
    })
  );

  const submitPwdBtn = el(
    "button",
    "min-h-[44px] px-5 py-2.5 rounded-lg bg-[#00274D] hover:bg-[#003B73] text-white text-xs font-bold",
    "Perbarui Password Admin"
  );
  submitPwdBtn.type = "submit";
  pwdForm.appendChild(submitPwdBtn);

  pwdForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    pwdAlert.hidden = true;

    if (!currentPwd || !newPwd || !confirmPwd) {
      pwdAlert.className =
        "p-3 rounded-lg border border-red-300 bg-red-50 text-xs font-semibold text-red-800";
      pwdAlert.textContent = "Seluruh kolom password wajib diisi.";
      pwdAlert.hidden = false;
      return;
    }

    if (newPwd !== confirmPwd) {
      pwdAlert.className =
        "p-3 rounded-lg border border-red-300 bg-red-50 text-xs font-semibold text-red-800";
      pwdAlert.textContent = "Konfirmasi password baru tidak sama.";
      pwdAlert.hidden = false;
      return;
    }

    submitPwdBtn.disabled = true;
    submitPwdBtn.textContent = "Menyimpan...";
    try {
      const res = await ctx.onChangePassword(currentPwd, newPwd);
      if (!res.ok) {
        pwdAlert.className =
          "p-3 rounded-lg border border-red-300 bg-red-50 text-xs font-semibold text-red-800";
        pwdAlert.textContent = res.error || "Gagal mengganti password.";
      } else {
        pwdAlert.className =
          "p-3 rounded-lg border border-emerald-300 bg-emerald-50 text-xs font-semibold text-emerald-900";
        pwdAlert.textContent = res.message || "Password berhasil diperbarui.";
        pwdForm.reset();
        currentPwd = "";
        newPwd = "";
        confirmPwd = "";
      }
      pwdAlert.hidden = false;
    } finally {
      submitPwdBtn.disabled = false;
      submitPwdBtn.textContent = "Perbarui Password Admin";
    }
  });
  pwdCard.body.appendChild(pwdForm);

  // 3. Real Audit Trail
  const auditCard = createSectionCard(
    "Riwayat Aktivitas & Sinkronisasi Admin",
    "Mencatat setiap aksi login, penyimpanan, dan pembaruan konten oleh administrator."
  );

  if (ctx.auditLogs.length === 0) {
    auditCard.body.appendChild(
      el(
        "div",
        "p-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs sm:text-sm text-slate-600",
        "Belum ada riwayat perubahan tercatat. Setiap kali Anda menyimpan peringkat, SDGs, atau konten beranda, catatannya akan tampil di sini."
      )
    );
  } else {
    const tableWrap = el("div", "overflow-x-auto border border-slate-200 rounded-xl");
    const table = el("table", "w-full text-left border-collapse text-xs");
    const thead = el("thead", "bg-slate-100 text-slate-700 font-bold uppercase tracking-wider");
    const headRow = el("tr");
    ["Waktu", "Admin", "Bagian", "Ringkasan Perubahan"].forEach((col) => {
      headRow.appendChild(el("th", "px-4 py-3 border-b border-slate-200", col));
    });
    thead.appendChild(headRow);

    const tbody = el("tbody", "divide-y divide-slate-200 bg-white");
    ctx.auditLogs.slice(0, 30).forEach((entry) => {
      const tr = el("tr");
      const timeStr = new Date(entry.createdAt).toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      });
      tr.append(
        el("td", "px-4 py-3 whitespace-nowrap text-slate-600 tabular-nums", timeStr),
        el("td", "px-4 py-3 whitespace-nowrap font-bold text-slate-900", entry.username),
        el("td", "px-4 py-3 whitespace-nowrap text-slate-700", entry.section),
        el("td", "px-4 py-3 text-slate-800", entry.summary)
      );
      tbody.appendChild(tr);
    });

    table.append(thead, tbody);
    tableWrap.appendChild(table);
    auditCard.body.appendChild(tableWrap);
  }

  container.append(mysqlCard.card, pwdCard.card, auditCard.card);
}
