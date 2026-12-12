export function isGoogleDriveUrl(raw: string): boolean {
  try {
    const u = new URL(raw)
    return u.protocol === 'https:' && ['drive.google.com', 'docs.google.com'].includes(u.hostname)
  } catch {
    return false
  }
}
