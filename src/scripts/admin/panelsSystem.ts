import type { AuditLogEntry } from "../../server/db/types";
import { createSectionCard, el, nextFieldId } from "./dom";

export interface PasswordPanelContext {
  username: string;
  displayName: string;
  isVercel?: boolean;
  onChangePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string; message?: string }>;
}

export interface SystemPanelContext extends PasswordPanelContext {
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
}

function createPasswordInputField(opts: {
  label: string;
  placeholder?: string;
  autocomplete: "current-password" | "new-password";
  onChange: (val: string) => void;
}): { wrap: HTMLElement; input: HTMLInputElement } {
  const id = nextFieldId("pwd");
  const wrap = el("div", "space-y-1.5");
  const label = el("label", "block text-xs font-bold text-slate-800", opts.label);
  label.htmlFor = id;

  const fieldRow = el("div", "relative flex items-center");
  const input = el(
    "input",
    "w-full min-h-[44px] pl-3.5 pr-24 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00274D] focus:outline-none"
  );
  input.id = id;
  input.type = "password";
  input.required = true;
  input.autocomplete = opts.autocomplete;
  if (opts.placeholder) input.placeholder = opts.placeholder;
  input.addEventListener("input", () => opts.onChange(input.value));

  const toggleBtn = el(
    "button",
    "absolute right-2 min-h-[32px] px-2.5 py-1 rounded-md text-[11px] font-bold text-slate-600 hover:text-[#00274D] hover:bg-slate-100 transition-colors",
    "Lihat"
  );
  toggleBtn.type = "button";
  toggleBtn.setAttribute("aria-label", `Tampilkan ${opts.label}`);
  toggleBtn.setAttribute("aria-pressed", "false");
  toggleBtn.addEventListener("click", () => {
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    toggleBtn.textContent = show ? "Sembunyi" : "Lihat";
    toggleBtn.setAttribute(
      "aria-label",
      `${show ? "Sembunyikan" : "Tampilkan"} ${opts.label}`
    );
    toggleBtn.setAttribute("aria-pressed", String(show));
  });

  fieldRow.append(input, toggleBtn);
  wrap.append(label, fieldRow);
  return { wrap, input };
}

export function createPasswordCard(ctx: PasswordPanelContext): HTMLElement {
  const pwdCard = createSectionCard(
    "Ganti Password Login Admin",
    "Perbarui password login dashboard admin secara berkala untuk menjaga keamanan akun."
  );

  const accountBox = el(
    "div",
    "p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2"
  );
  const accountLeft = el("div", "space-y-0.5");
  accountLeft.append(
    el("span", "block text-[11px] font-bold uppercase tracking-wider text-slate-500", "Akun Sedang Aktif"),
    el("p", "text-sm font-black text-slate-900", ctx.displayName)
  );
  const accountBadge = el(
    "span",
    "px-2.5 py-1 rounded-md bg-white border border-slate-200 text-xs font-mono font-bold text-[#00274D]",
    `username: ${ctx.username}`
  );
  accountBox.append(accountLeft, accountBadge);
  pwdCard.body.appendChild(accountBox);

  if (ctx.isVercel) {
    const vercelNotice = el(
      "div",
      "p-3.5 rounded-xl border border-amber-300 bg-amber-50 text-xs text-amber-950 leading-relaxed"
    );
    const strong = el("strong", "font-bold", "Catatan Deployment Vercel: ");
    vercelNotice.append(
      strong,
      document.createTextNode(
        "Penyimpanan JSON di Vercel bersifat sementara (/tmp). Perubahan password berlaku selama instance aktif, namun akan kembali ke nilai environment variable ADMIN_PASSWORD saat redeploy atau cold start. Untuk perubahan permanen di Vercel, perbarui juga ADMIN_PASSWORD di menu Settings → Environment Variables."
      )
    );
    pwdCard.body.appendChild(vercelNotice);
  }

  let currentPwd = "";
  let newPwd = "";
  let confirmPwd = "";

  const pwdAlert = el(
    "div",
    "p-3.5 rounded-lg border text-xs sm:text-sm font-semibold",
    ""
  );
  pwdAlert.hidden = true;
  pwdAlert.setAttribute("role", "alert");

  const showPwdAlert = (type: "error" | "success", text: string) => {
    pwdAlert.className =
      type === "success"
        ? "p-3.5 rounded-lg border border-emerald-300 bg-emerald-50 text-xs sm:text-sm font-semibold text-emerald-900"
        : "p-3.5 rounded-lg border border-red-300 bg-red-50 text-xs sm:text-sm font-semibold text-red-800";
    pwdAlert.textContent = text;
    pwdAlert.hidden = false;
  };

  const pwdForm = el("form", "space-y-4 max-w-lg");
  pwdForm.noValidate = true;

  const currentField = createPasswordInputField({
    label: "Password Saat Ini",
    placeholder: "Masukkan password login saat ini",
    autocomplete: "current-password",
    onChange: (v) => (currentPwd = v),
  });
  const newField = createPasswordInputField({
    label: "Password Baru (minimal 8 karakter)",
    placeholder: "Masukkan password baru",
    autocomplete: "new-password",
    onChange: (v) => (newPwd = v),
  });
  const confirmField = createPasswordInputField({
    label: "Konfirmasi Password Baru",
    placeholder: "Ulangi password baru",
    autocomplete: "new-password",
    onChange: (v) => (confirmPwd = v),
  });

  pwdForm.append(
    pwdAlert,
    currentField.wrap,
    newField.wrap,
    confirmField.wrap
  );

  const submitPwdBtn = el(
    "button",
    "min-h-[44px] px-5 py-2.5 rounded-lg bg-[#00274D] hover:bg-[#003B73] disabled:opacity-50 text-white text-xs sm:text-sm font-bold transition-colors",
    "Simpan Password Baru"
  );
  submitPwdBtn.type = "submit";
  pwdForm.appendChild(submitPwdBtn);

  pwdForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    pwdAlert.hidden = true;

    if (!currentPwd || !newPwd || !confirmPwd) {
      showPwdAlert("error", "Seluruh kolom password wajib diisi.");
      return;
    }

    if (newPwd.length < 8) {
      showPwdAlert("error", "Password baru minimal 8 karakter.");
      return;
    }

    if (newPwd === currentPwd) {
      showPwdAlert("error", "Password baru harus berbeda dari password saat ini.");
      return;
    }

    if (newPwd !== confirmPwd) {
      showPwdAlert("error", "Konfirmasi password baru tidak sama.");
      return;
    }

    submitPwdBtn.disabled = true;
    submitPwdBtn.textContent = "Menyimpan...";
    try {
      const res = await ctx.onChangePassword(currentPwd, newPwd);
      if (!res.ok) {
        showPwdAlert("error", res.error || "Gagal mengganti password.");
      } else {
        showPwdAlert(
          "success",
          res.message ||
            "Password login admin berhasil diperbarui. Gunakan password baru saat login berikutnya."
        );
        pwdForm.reset();
        currentPwd = "";
        newPwd = "";
        confirmPwd = "";
        [currentField.input, newField.input, confirmField.input].forEach((inp) => {
          inp.type = "password";
        });
        pwdForm
          .querySelectorAll<HTMLButtonElement>("button[aria-pressed]")
          .forEach((btn) => {
            btn.textContent = "Lihat";
            btn.setAttribute("aria-pressed", "false");
          });
      }
    } finally {
      submitPwdBtn.disabled = false;
      submitPwdBtn.textContent = "Simpan Password Baru";
    }
  });

  pwdCard.body.appendChild(pwdForm);
  return pwdCard.card;
}

export function renderPasswordPanel(
  container: HTMLElement,
  ctx: PasswordPanelContext
): void {
  container.replaceChildren();
  container.appendChild(createPasswordCard(ctx));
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
  const pwdCard = createPasswordCard(ctx);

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

  container.append(mysqlCard.card, pwdCard, auditCard.card);
}
