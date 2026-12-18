export const YOUTUBE_APP_REFERER = 'https://com.sitecraft.app/';

export function youtubeRequestHeaders(url: string, headers: Record<string, string>) {
  const parsed = new URL(url);
  if (!['www.youtube.com', 'www.youtube-nocookie.com'].includes(parsed.hostname) || !parsed.pathname.startsWith('/embed/')) return headers;
  const existing = Object.keys(headers).find(key => key.toLowerCase() === 'referer');
  if (existing && /^https?:\/\//i.test(headers[existing])) return headers;
  const next = { ...headers };
  if (existing) delete next[existing];
  next.Referer = YOUTUBE_APP_REFERER;
  return next;
}
