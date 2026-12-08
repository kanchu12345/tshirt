export interface CloudinaryUploadResult {
  url: string;
  publicId: string;
  filename: string;
  mimeType: string;
  width?: number;
  height?: number;
}

/**
 * Upload an image file directly from the browser to Cloudinary using an unsigned upload preset.
 * Works on static hosts like GitHub Pages with no server-side API required.
 */
export async function uploadImageToCloudinary(
  file: File,
  folder = "ceylon-tee-co"
): Promise<CloudinaryUploadResult> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error(
      "Cloudinary is not configured. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET."
    );
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);
  if (folder) {
    formData.append("folder", folder);
  }

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  const data = await res.json();

  if (!res.ok || !data.secure_url) {
    throw new Error(
      data?.error?.message || "Failed to upload image to Cloudinary."
    );
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
    filename: file.name,
    mimeType: file.type || "image/jpeg",
    width: data.width,
    height: data.height,
  };
}
