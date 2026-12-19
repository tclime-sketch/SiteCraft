import type { BlockType } from '../types/blocks';

export function youtubeVideo(value = ''): { id: string; start: number } | null {
  try {
    const url = new URL(value.trim());
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    const host = url.hostname.replace(/^(www\.|m\.)/, '');
    if (!['youtube.com', 'youtube-nocookie.com', 'youtu.be'].includes(host)) return null;
    const parts = url.pathname.split('/').filter(Boolean);
    const id = host === 'youtu.be' ? parts[0] : url.searchParams.get('v') || (['embed', 'shorts', 'live'].includes(parts[0]) ? parts[1] : '');
    if (!id || !/^[\w-]{11}$/.test(id)) return null;
    const stamp = url.searchParams.get('start') || url.searchParams.get('t') || '';
    const match = stamp.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
    const start = /^\d+$/.test(stamp) ? Number(stamp) : match ? Number(match[1] || 0) * 3600 + Number(match[2] || 0) * 60 + Number(match[3] || 0) : 0;
    return { id, start: Math.min(86400, start) };
  } catch { return null; }
}

export function widgetMediaUrl(value = ''): string {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch {
    return '';
  }
}

export function widgetEmbedUrl(type: BlockType, value?: string): string {
  if (type === 'youtubeEmbed') {
    const video = youtubeVideo(value);
    return video ? `https://www.youtube-nocookie.com/embed/${video.id}?start=${video.start}` : '';
  }
  const source = widgetMediaUrl(value);
  if (!source) return '';
  const url = new URL(source);
  const host = url.hostname.replace(/^www\./, '');
  const parts = url.pathname.split('/').filter(Boolean);

  if (type === 'vimeoEmbed' && ['vimeo.com', 'player.vimeo.com'].includes(host)) {
    const id = parts.at(-1);
    if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`;
  }
  if (type === 'tiktokEmbed' && ['tiktok.com', 'm.tiktok.com'].includes(host)) {
    const videoIndex = parts.indexOf('video');
    const id = videoIndex >= 0 ? parts[videoIndex + 1] : '';
    if (id && /^\d+$/.test(id)) {
      return `https://www.tiktok.com/player/v1/${id}?description=1&music_info=1`;
    }
  }
  if ((type === 'venueMap' || type === 'mapDirectionsCombo') && host === 'google.com' &&
      (url.pathname === '/maps/embed' || (url.pathname === '/maps' && url.searchParams.get('output') === 'embed'))) {
    return source;
  }
  return '';
}
