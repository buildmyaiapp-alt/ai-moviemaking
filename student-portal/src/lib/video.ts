// Turns a Google Drive share link (any common format) into its embeddable
// preview-player URL, so lessons can be watched inline instead of opened as
// a direct, downloadable link.
export function getGoogleDriveEmbedUrl(url: string): string | null {
  const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/) ?? url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (!match) return null;
  return `https://drive.google.com/file/d/${match[1]}/preview`;
}
