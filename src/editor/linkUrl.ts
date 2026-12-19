export function sanitizeUrl(url: string): string {
  const trimmed = typeof url === 'string' ? url.trim() : '';
  if (!trimmed) return '#';
  if (/^(https?:\/\/|mailto:|tel:|\/|#|page:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}
