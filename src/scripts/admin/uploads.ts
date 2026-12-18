export type UploadFolder = "hero" | "news" | "logos" | "general";

export interface UploadedImageItem {
  filename: string;
  url: string;
  size: number;
  uploadedAt: string;
}

export async function uploadAdminImage(
  file: File,
  folder: UploadFolder
): Promise<{ ok: true; url: string; filename: string } | { ok: false; error: string }> {
  const formData = new FormData();
  formData.append("folder", folder);
  formData.append("file", file);

  try {
    const res = await fetch("/api/admin/uploads", {
      method: "POST",
      body: formData,
      credentials: "same-origin",
    });
    const data = (await res.json()) as {
      ok?: boolean;
      url?: string;
      filename?: string;
      error?: string;
    };
    if (!res.ok || !data.ok || !data.url || !data.filename) {
      return {
        ok: false,
        error: data.error || "Gagal mengunggah gambar. Pastikan format JPG, PNG, atau WebP.",
      };
    }
    return { ok: true, url: data.url, filename: data.filename };
  } catch {
    return { ok: false, error: "Koneksi gagal saat mengunggah gambar." };
  }
}

export async function listAdminImages(
  folder: UploadFolder
): Promise<UploadedImageItem[]> {
  try {
    const res = await fetch(
      `/api/admin/uploads?folder=${encodeURIComponent(folder)}`,
      { cache: "no-store", credentials: "same-origin" }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { ok?: boolean; files?: UploadedImageItem[] };
    return data.ok && Array.isArray(data.files) ? data.files : [];
  } catch {
    return [];
  }
}

export async function deleteAdminImage(
  folder: UploadFolder,
  filename: string
): Promise<boolean> {
  try {
    const res = await fetch(
      `/api/admin/uploads?folder=${encodeURIComponent(folder)}&filename=${encodeURIComponent(filename)}`,
      { method: "DELETE", credentials: "same-origin" }
    );
    const data = (await res.json()) as { ok?: boolean };
    return Boolean(res.ok && data.ok);
  } catch {
    return false;
  }
}
