import { useRef } from 'react';
import type { Block, ButtonProps, HeadingProps, TextProps, ImageProps, VideoProps, SpacerProps } from '../../../types/blocks';
import { renderLinkedText } from '../../../editor/linkText';
import { playClickAnimation } from '../../../editor/clickAnimations';
import { playMotion } from '../../../editor/motion';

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

function RevealPreview({ reveal }: { reveal: ButtonProps['reveal'] }) {
  if (!reveal) return null;
  const p = reveal.props as any;
  switch (reveal.type) {
    case 'heading': {
      const hp = p as HeadingProps;
      const Tag = (`h${hp.level || 2}`) as any;
      const sizeMap: Record<number, number> = { 1: 36, 2: 28, 3: 22 };
      return <Tag style={{ margin: 0, textAlign: hp.align || 'left', color: hp.color || '#1f2937', fontSize: sizeMap[hp.level] || 28, fontWeight: 700, whiteSpace: 'pre-wrap' }}>{renderLinkedText(hp.text || 'Heading')}</Tag>;
    }
    case 'text': {
      const tp = p as TextProps;
      return <p style={{ margin: 0, textAlign: tp.align || 'left', color: tp.color || '#374151', fontSize: tp.fontSize || 16, whiteSpace: 'pre-wrap' }}>{renderLinkedText(tp.text || 'Text')}</p>;
    }
    case 'image': {
      const ip = p as ImageProps;
      if (!ip.src) return <div className="image-placeholder small"><div className="image-placeholder-icon">🖼</div><div className="image-placeholder-text">No image selected</div></div>;
      const justify = ip.align === 'left' ? 'flex-start' : ip.align === 'right' ? 'flex-end' : 'center';
      return <div style={{ display: 'flex', justifyContent: justify }}><img src={ip.src} alt={ip.alt || ''} style={{ width: `${ip.width || 80}%`, maxWidth: '100%', borderRadius: 8, display: 'block' }} draggable={false} /></div>;
    }
    case 'video': {
      const vp = p as VideoProps;
      if (vp.kind === 'embed') {
        const url = toEmbedUrl(vp.src || '');
        if (!url) return <div className="video-placeholder small"><div className="video-placeholder-icon">▶</div><div className="video-placeholder-text">No video URL</div></div>;
        return <div className="video-embed"><iframe src={url} title={vp.title || 'Video'} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /></div>;
      }
      if (!vp.src) return <div className="video-placeholder small"><div className="video-placeholder-icon">▶</div><div className="video-placeholder-text">No video selected</div></div>;
      return <video src={vp.src} controls style={{ width: '100%', borderRadius: 10, background: '#000' }} />;
    }
    case 'spacer': {
      const sp = p as SpacerProps;
      const h = Math.max(8, sp.height || 40);
      return <div style={{ height: h, borderRadius: 6, background: 'repeating-linear-gradient(45deg, #f3f4f6, #f3f4f6 6px, #fafafa 6px, #fafafa 12px)', border: '1px dashed #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: 12 }}>{h}px space</div>;
    }
    default:
      return null;
  }
}

export default function ButtonBlock({ block }: { block: Block<'button'> }) {
  const p = block.props as ButtonProps;
  const justify = p.align === 'left' ? 'flex-start' : p.align === 'right' ? 'flex-end' : 'center';
  const btnRef = useRef<HTMLButtonElement | null>(null);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: justify, width: '100%' }}>
        <button
          ref={btnRef}
          type="button"
          className="sb-button-preview"
          style={{
            background: p.bgColor || '#2563eb',
            color: p.textColor || '#ffffff',
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (btnRef.current) playClickAnimation(btnRef.current, p.clickAnimation);
            if (btnRef.current && p.motionTrigger === 'click') playMotion(btnRef.current, (block as any).motion);
          }}
        >
          {p.label || 'Button'}
        </button>
      </div>
      {p.action === 'reveal' && p.reveal && (
        <div className="reveal-preview">
          <div className="reveal-preview-label">Shows on click ({p.reveal.type}){p.clickAnimation && p.clickAnimation !== 'none' ? ` + ${p.clickAnimation}` : ''}</div>
          <div className="reveal-preview-content">
            <RevealPreview reveal={p.reveal} />
          </div>
        </div>
      )}
      {p.action === 'link' && (
        <div className="button-link-hint">
          Link: {p.url || '(no URL)'}{p.clickAnimation && p.clickAnimation !== 'none' ? ` • animation: ${p.clickAnimation}` : ''}
        </div>
      )}
    </div>
  );
}
