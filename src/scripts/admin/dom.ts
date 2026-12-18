let idCounter = 0;

export function nextFieldId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createSectionCard(
  title: string,
  description?: string,
  rightAction?: HTMLElement
): { card: HTMLElement; body: HTMLElement } {
  const card = el(
    "div",
    "bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-5"
  );
  const header = el(
    "div",
    "flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200"
  );
  const left = el("div", "space-y-1 max-w-2xl");
  left.appendChild(el("h2", "text-base sm:text-lg font-black text-slate-900", title));
  if (description) {
    left.appendChild(el("p", "text-xs sm:text-sm text-slate-600 leading-relaxed", description));
  }
  header.appendChild(left);
  if (rightAction) header.appendChild(rightAction);

  const body = el("div", "space-y-4");
  card.append(header, body);
  return { card, body };
}

export function createTextField(opts: {
  label: string;
  value: string;
  placeholder?: string;
  type?: "text" | "url" | "email" | "password";
  required?: boolean;
  onChange: (val: string) => void;
}): HTMLElement {
  const id = nextFieldId("fld");
  const wrap = el("div", "space-y-1.5");
  const label = el("label", "block text-xs font-bold text-slate-800", opts.label);
  label.htmlFor = id;

  const input = el(
    "input",
    "w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00274D] focus:outline-none"
  );
  input.id = id;
  input.type = opts.type || "text";
  input.value = opts.value;
  if (opts.placeholder) input.placeholder = opts.placeholder;
  if (opts.required) input.required = true;
  input.addEventListener("input", () => opts.onChange(input.value));

  wrap.append(label, input);
  return wrap;
}

export function createNumberField(opts: {
  label: string;
  value: number;
  min?: number;
  onChange: (val: number) => void;
}): HTMLElement {
  const id = nextFieldId("num");
  const wrap = el("div", "space-y-1.5");
  const label = el("label", "block text-xs font-bold text-slate-800", opts.label);
  label.htmlFor = id;

  const input = el(
    "input",
    "w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 tabular-nums focus:border-[#00274D] focus:outline-none"
  );
  input.id = id;
  input.type = "number";
  input.min = String(opts.min ?? 0);
  input.value = String(opts.value);
  input.addEventListener("input", () => {
    const parsed = Number(input.value);
    opts.onChange(Number.isFinite(parsed) ? Math.max(opts.min ?? 0, Math.round(parsed)) : 0);
  });

  wrap.append(label, input);
  return wrap;
}

export function createTextAreaField(opts: {
  label: string;
  value: string;
  rows?: number;
  placeholder?: string;
  hint?: string;
  onChange: (val: string) => void;
}): HTMLElement {
  const id = nextFieldId("txt");
  const wrap = el("div", "space-y-1.5");
  const label = el("label", "block text-xs font-bold text-slate-800", opts.label);
  label.htmlFor = id;

  const area = el(
    "textarea",
    "w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00274D] focus:outline-none leading-relaxed"
  );
  area.id = id;
  area.rows = opts.rows || 3;
  area.value = opts.value;
  if (opts.placeholder) area.placeholder = opts.placeholder;
  area.addEventListener("input", () => opts.onChange(area.value));

  wrap.append(label, area);
  if (opts.hint) {
    wrap.appendChild(el("p", "text-[11px] text-slate-600", opts.hint));
  }
  return wrap;
}

export function createColorField(opts: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}): HTMLElement {
  const id = nextFieldId("clr");
  const wrap = el("div", "space-y-1.5");
  const label = el("label", "block text-xs font-bold text-slate-800", opts.label);
  label.htmlFor = id;

  const row = el("div", "flex items-center gap-2");
  const picker = el(
    "input",
    "w-12 h-11 p-1 rounded-lg border border-slate-300 bg-white shrink-0"
  );
  picker.type = "color";
  picker.value = /^#[0-9a-fA-F]{6}$/.test(opts.value) ? opts.value : "#00274D";
  picker.setAttribute("aria-label", `Pemilih warna ${opts.label}`);

  const text = el(
    "input",
    "w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono text-slate-900 focus:border-[#00274D] focus:outline-none"
  );
  text.id = id;
  text.value = opts.value;

  picker.addEventListener("input", () => {
    text.value = picker.value.toUpperCase();
    opts.onChange(text.value);
  });

  text.addEventListener("input", () => {
    const val = text.value.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(val)) {
      picker.value = val;
    }
    opts.onChange(val);
  });

  row.append(picker, text);
  wrap.append(label, row);
  return wrap;
}

export function createSelectField(opts: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (val: string) => void;
}): HTMLElement {
  const id = nextFieldId("sel");
  const wrap = el("div", "space-y-1.5");
  const label = el("label", "block text-xs font-bold text-slate-800", opts.label);
  label.htmlFor = id;

  const select = el(
    "select",
    "w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:border-[#00274D] focus:outline-none"
  );
  select.id = id;
  opts.options.forEach((opt) => {
    const option = document.createElement("option");
    option.value = opt.value;
    option.textContent = opt.label;
    if (opt.value === opts.value) option.selected = true;
    select.appendChild(option);
  });
  select.addEventListener("change", () => opts.onChange(select.value));

  wrap.append(label, select);
  return wrap;
}

export function createReorderAndDeleteBar(opts: {
  index: number;
  total: number;
  minItems?: number;
  itemLabel: string;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
}): HTMLElement {
  const bar = el("div", "flex items-center gap-1.5 flex-wrap");

  const upBtn = el(
    "button",
    "min-h-[38px] min-w-[38px] px-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 text-xs font-bold text-slate-800",
    "Naik"
  );
  upBtn.type = "button";
  upBtn.disabled = opts.index === 0;
  upBtn.setAttribute("aria-label", `Pindahkan ${opts.itemLabel} ke atas`);
  upBtn.addEventListener("click", opts.onMoveUp);

  const downBtn = el(
    "button",
    "min-h-[38px] min-w-[38px] px-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 text-xs font-bold text-slate-800",
    "Turun"
  );
  downBtn.type = "button";
  downBtn.disabled = opts.index >= opts.total - 1;
  downBtn.setAttribute("aria-label", `Pindahkan ${opts.itemLabel} ke bawah`);
  downBtn.addEventListener("click", opts.onMoveDown);

  const delBtn = el(
    "button",
    "min-h-[38px] px-3 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 disabled:opacity-40 text-xs font-bold text-red-800",
    "Hapus"
  );
  delBtn.type = "button";
  delBtn.disabled = opts.total <= (opts.minItems ?? 0);
  delBtn.setAttribute("aria-label", `Hapus ${opts.itemLabel}`);
  delBtn.addEventListener("click", opts.onDelete);

  bar.append(upBtn, downBtn, delBtn);
  return bar;
}

export function moveArrayItem<T>(list: T[], from: number, to: number): void {
  if (to < 0 || to >= list.length) return;
  const [moved] = list.splice(from, 1);
  list.splice(to, 0, moved);
}
