// Shared by the browser (the file picker) and the route handlers: what a support message may carry.
// Laravel checks the same again, by the files' contents.

export const MAX_FILES = 3;
export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
export const FILE_ACCEPT = ".jpg,.jpeg,.png,.webp,.pdf";
export const MAX_SUBJECT = 150;
export const MAX_MESSAGE = 5000;

/** Why this file can't be sent, or null when it's fine. */
export function fileProblem(file: { name: string; type: string; size: number }): string | null {
  if (!FILE_TYPES.includes(file.type)) return `${file.name}: only JPG, PNG, WEBP or PDF files.`;
  if (file.size > MAX_FILE_BYTES) return `${file.name} is larger than 5 MB.`;
  return null;
}

/** 1536000 -> "1.5 MB", 20480 -> "20 KB" */
export function fileSize(bytes: number): string {
  return bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
