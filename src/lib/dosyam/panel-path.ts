// /dosyam altı (kişisel panel) site üst çubuğu, alt bilgi ve topluluk bandı olmadan açılır.
export function isPanelPath(pathname: string | null | undefined): boolean {
  return !!pathname && /^\/(tr\/)?dosyam(\/|$)/.test(pathname);
}
