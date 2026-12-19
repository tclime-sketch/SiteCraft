export function isDarkColor(value = ''): boolean {
  const raw = String(value).trim().toLowerCase();
  const hex = raw.match(/^#([0-9a-f]{3,8})$/i);
  if (!hex) return false;
  const h = hex[1];
  const full = h.length === 3 || h.length === 4
    ? h.slice(0, 3).split('').map((c) => c + c).join('')
    : h.slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) < 145;
}
