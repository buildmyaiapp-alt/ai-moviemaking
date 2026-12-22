// Extracts the file ID from a Google Drive share link (any common format).
export function getGoogleDriveFileId(url: string): string | null {
  const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/) ?? url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

// Turns a Google Drive share link into its embeddable preview-player URL, so
// lessons can be watched inline instead of opened as a direct, downloadable
// link.
export function getGoogleDriveEmbedUrl(url: string): string | null {
  const id = getGoogleDriveFileId(url);
  return id ? `https://drive.google.com/file/d/${id}/preview` : null;
}

// Google's auto-generated thumbnail for a Drive file (works for anything
// shared as "Anyone with the link can view").
export function getGoogleDriveThumbnailUrl(url: string): string | null {
  const id = getGoogleDriveFileId(url);
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w500` : null;
}
