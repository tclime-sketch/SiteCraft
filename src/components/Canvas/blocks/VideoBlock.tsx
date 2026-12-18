import type { Block, VideoProps } from '../../../types/blocks';

function toEmbedUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  try {
    const u = new URL(trimmed);
    if ((u.hostname.includes('youtube.com') || u.hostname.includes('youtube-nocookie.com')) && u.pathname === '/watch') {
      const v = u.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${encodeURIComponent(v)}`;
    }
    if (u.hostname === 'youtu.be') {
      const id = u.pathname.replace('/', '');
      if (id) return `https://www.youtube.com/embed/${encodeURIComponent(id)}`;
    }
    if (u.hostname.includes('vimeo.com')) {
      const parts = u.pathname.split('/').filter(Boolean);
      const id = parts[parts.length - 1];
      if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`;
    }
    return trimmed;
  } catch {
    return trimmed;
  }
}

export default function VideoBlock({ block }: { block: Block<'video'> }) {
  const p = block.props as VideoProps;

  if (p.kind === 'embed') {
    const url = toEmbedUrl(p.src || '');
    if (!url) {
      return (
        <div className="video-placeholder">
          <div className="video-placeholder-icon">▶</div>
          <div className="video-placeholder-text">No video URL</div>
          <div className="video-placeholder-sub">Paste a YouTube or Vimeo link in properties.</div>
        </div>
      );
    }
    return (
      <div className="video-embed">
        <iframe
          src={url}
          title={p.title || 'Video'}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  if (!p.src) {
    return (
      <div className="video-placeholder">
        <div className="video-placeholder-icon">▶</div>
        <div className="video-placeholder-text">No video selected</div>
        <div className="video-placeholder-sub">Choose a video file in the properties panel.</div>
      </div>
    );
  }

  return (
    <video
      src={p.src}
      controls
      style={{ width: '100%', display: 'block', borderRadius: 10, background: '#000' }}
    />
  );
}
