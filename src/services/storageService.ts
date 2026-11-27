import { supabase } from "@/lib/supabase";

export type StorageFolder = "products" | "logos" | "banners" | "covers" | "promos";

export interface UploadResult {
  url: string;
  path: string;
}

const BUCKET_NAME = "store-assets";
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

async function compressImageToWebP(file: File, maxWidth = 1600, quality = 0.85): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(file);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              resolve(file);
            }
          },
          "image/webp",
          quality
        );
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
}

export const storageService = {
  async uploadImage(
    file: File,
    folder: StorageFolder = "products",
    onProgress?: (progress: number) => void
  ): Promise<UploadResult> {
    if (!["image/jpeg", "image/png", "image/webp", "image/svg+xml"].includes(file.type)) {
      throw new Error("Formato de imagem inválido. Use JPG, PNG, WEBP ou SVG.");
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new Error("A imagem não pode ultrapassar 5 MB.");
    }

    if (onProgress) onProgress(20);

    let uploadPayload: Blob | File = file;
    let fileExtension = file.name.split(".").pop()?.toLowerCase() || "jpg";

    if (file.type !== "image/svg+xml") {
      try {
        uploadPayload = await compressImageToWebP(file);
        fileExtension = "webp";
      } catch {
        uploadPayload = file;
      }
    }

    if (onProgress) onProgress(50);

    const randomSuffix = Math.random().toString(36).substring(2, 9);
    const cleanFileName = file.name
      .replace(/\.[^/.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-");
    const filePath = `${folder}/${Date.now()}-${cleanFileName}-${randomSuffix}.${fileExtension}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, uploadPayload, {
        cacheControl: "3600",
        upsert: false,
        contentType: fileExtension === "webp" ? "image/webp" : file.type,
      });

    if (uploadError) {
      throw new Error(`Falha no upload para o Supabase: ${uploadError.message}`);
    }

    if (onProgress) onProgress(90);

    const { data: publicUrlData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);

    if (onProgress) onProgress(100);

    return {
      url: publicUrlData.publicUrl,
      path: filePath,
    };
  },

  async deleteImage(filePathOrUrl: string): Promise<boolean> {
    try {
      let path = filePathOrUrl;
      if (filePathOrUrl.includes(BUCKET_NAME)) {
        const parts = filePathOrUrl.split(`${BUCKET_NAME}/`);
        if (parts[1]) {
          path = parts[1];
        }
      }

      const { error } = await supabase.storage.from(BUCKET_NAME).remove([path]);
      if (error) return false;
      return true;
    } catch {
      return false;
    }
  },
};
