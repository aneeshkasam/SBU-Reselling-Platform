import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { getServerEnv } from "@/lib/env";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const CLOUDINARY_FOLDER = "seawolf-marketplace/listings";

function getExtension(file: File) {
  const fromType = file.type.split("/")[1];

  if (fromType === "jpeg") {
    return "jpg";
  }

  if (fromType) {
    return fromType;
  }

  const fallback = path.extname(file.name).replace(".", "");
  return fallback || "jpg";
}

function getCloudinaryConfig() {
  const env = getServerEnv();

  if (
    env.CLOUDINARY_CLOUD_NAME &&
    env.CLOUDINARY_API_KEY &&
    env.CLOUDINARY_API_SECRET
  ) {
    return {
      cloudName: env.CLOUDINARY_CLOUD_NAME,
      apiKey: env.CLOUDINARY_API_KEY,
      apiSecret: env.CLOUDINARY_API_SECRET,
    };
  }

  return null;
}

function createCloudinarySignature(
  params: Record<string, string>,
  apiSecret: string,
) {
  const payload = Object.entries(params)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");

  return createHash("sha1")
    .update(`${payload}${apiSecret}`)
    .digest("hex");
}

async function uploadToCloudinary(files: File[]) {
  const config = getCloudinaryConfig();

  if (!config) {
    return null;
  }

  return Promise.all(
    files.map(async (file, index) => {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const publicId = `${CLOUDINARY_FOLDER}/${randomUUID()}`;
      const signature = createCloudinarySignature(
        {
          folder: CLOUDINARY_FOLDER,
          public_id: publicId,
          timestamp,
        },
        config.apiSecret,
      );

      const formData = new FormData();
      formData.set("file", file);
      formData.set("api_key", config.apiKey);
      formData.set("timestamp", timestamp);
      formData.set("folder", CLOUDINARY_FOLDER);
      formData.set("public_id", publicId);
      formData.set("signature", signature);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`,
        {
          method: "POST",
          body: formData,
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Cloudinary upload failed: ${errorText || response.statusText}`,
        );
      }

      const payload = (await response.json()) as {
        secure_url?: string;
        original_filename?: string;
      };

      if (!payload.secure_url) {
        throw new Error("Cloudinary upload did not return an image URL.");
      }

      return {
        url: payload.secure_url,
        altText:
          file.name ||
          payload.original_filename ||
          `Listing image ${index + 1}`,
        position: index,
      };
    }),
  );
}

async function storeListingImagesLocally(files: File[]) {
  const uploadsDir = path.join(process.cwd(), "public", "uploads", "listings");
  await mkdir(uploadsDir, { recursive: true });

  return Promise.all(
    files.map(async (file, index) => {
      const arrayBuffer = await file.arrayBuffer();
      const fileName = `${randomUUID()}.${getExtension(file)}`;
      const filePath = path.join(uploadsDir, fileName);

      await writeFile(filePath, Buffer.from(arrayBuffer));

      return {
        url: `/uploads/listings/${fileName}`,
        altText: file.name || `Listing image ${index + 1}`,
        position: index,
      };
    }),
  );
}

function getCloudinaryPublicId(url: string) {
  const config = getCloudinaryConfig();

  if (!config || !url.includes("res.cloudinary.com")) {
    return null;
  }

  try {
    const parsed = new URL(url);
    const uploadMarker = "/upload/";
    const uploadIndex = parsed.pathname.indexOf(uploadMarker);

    if (uploadIndex === -1) {
      return null;
    }

    const afterUpload = parsed.pathname.slice(uploadIndex + uploadMarker.length);
    const withoutVersion = afterUpload.replace(/^v\d+\//, "");
    const lastDotIndex = withoutVersion.lastIndexOf(".");

    if (lastDotIndex === -1) {
      return withoutVersion;
    }

    return withoutVersion.slice(0, lastDotIndex);
  } catch {
    return null;
  }
}

async function deleteCloudinaryImages(urls: string[]) {
  const config = getCloudinaryConfig();

  if (!config) {
    return false;
  }

  const publicIds = urls
    .map((url) => getCloudinaryPublicId(url))
    .filter((value): value is string => Boolean(value));

  await Promise.all(
    publicIds.map(async (publicId) => {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const signature = createCloudinarySignature(
        {
          public_id: publicId,
          timestamp,
        },
        config.apiSecret,
      );

      const formData = new FormData();
      formData.set("public_id", publicId);
      formData.set("api_key", config.apiKey);
      formData.set("timestamp", timestamp);
      formData.set("signature", signature);

      await fetch(
        `https://api.cloudinary.com/v1_1/${config.cloudName}/image/destroy`,
        {
          method: "POST",
          body: formData,
        },
      );
    }),
  );

  return true;
}

export async function storeListingImages(files: File[]) {
  const validFiles = files.filter((file) => file.size > 0);

  for (const file of validFiles) {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      throw new Error("Only JPG, PNG, and WebP images are allowed.");
    }

    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error("Each image must be 5MB or smaller.");
    }
  }

  const cloudinaryImages = await uploadToCloudinary(validFiles);

  if (cloudinaryImages) {
    return cloudinaryImages;
  }

  return storeListingImagesLocally(validFiles);
}

export async function deleteListingImages(urls: string[]) {
  const deletedFromCloud = await deleteCloudinaryImages(urls);

  if (deletedFromCloud) {
    return;
  }

  await Promise.all(
    urls.map(async (url) => {
      if (!url.startsWith("/uploads/listings/")) {
        return;
      }

      const relativePath = url.replace(/^\//, "");
      const filePath = path.join(process.cwd(), "public", relativePath);

      try {
        await readFile(filePath);
        await rm(filePath);
      } catch {
        // Missing files should not block listing updates.
      }
    }),
  );
}
