import { useState } from 'react';
import type { ReactNode } from 'react';
import { useEditorStore } from '../../store/editorStore';
import { defaultReveal } from '../../editor/blockRegistry';
import { getCatalogWidget, type WidgetDef } from '../../editor/widgetCatalog';
import { MOTION_PRESETS } from '../../editor/motion';
import { AUDIO_WIDGETS, CHART_WIDGETS, DOWNLOAD_WIDGETS } from '../../editor/richWidgets';
import { youtubeVideo } from '../../editor/widgetMedia';
import AssetUploadField from './AssetUploadField';
import Icon from '../UI/Icon';
import { WIDGET_DESIGNS } from '../../editor/widgetFoundation';
import { AppearanceFields, LayoutFields } from './DesignFields';
import FormBuilder from '../Studio/FormBuilder';
import TimelinePanel from '../Studio/TimelinePanel';
import ResponsivePanel from '../Studio/ResponsivePanel';
import { responsiveBlock } from '../../editor/responsive';
import type {
  AnyBlock,
  ButtonProps,
  ButtonRevealType,
  CommonWidgetProps,
  DividerProps,
  HeadingProps,
  ImageProps,
  NewsletterProps,
  SpacerProps,
  TextProps,
  VideoProps,
  WidgetItemContent,
} from '../../types/blocks';

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="prop-field">
      <span className="prop-label">{label}</span>
      {children}
    </label>
  );
}

function PageLinkField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const pages = useEditorStore((s) => s.pages);
  const isPage = typeof value === 'string' && value.startsWith('page:');
  const pageId = isPage ? value.slice(5) : '';
  const broken = isPage && pageId && !pages.some(page => page.id === pageId);
  return (
    <div className="prop-field">
      <span className="prop-label">{label}</span>
      <select
        aria-label={`${label} type`}
        className="prop-input"
        value={isPage ? 'page' : 'url'}
        onChange={(e) => {
          if (e.target.value === 'page') {
            onChange(`page:${pages[0]?.id || ''}`);
          } else {
            onChange(isPage ? 'https://' : value);
          }
        }}
      >
        <option value="url">External URL</option>
        <option value="page">Site page</option>
      </select>
      {isPage ? (
        <select aria-label={label} className="prop-input" value={pageId || pages[0]?.id || ''} onChange={(e) => onChange(`page:${e.target.value}`)}>
          {broken && <option value={pageId}>⚠ Missing page — choose a replacement</option>}
          {pages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      ) : (
        <input aria-label={label} className="prop-input" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="https://..." />
      )}
      {broken && <span role="alert">Broken internal link: the destination page was removed.</span>}
    </div>
  );
}

function AlignField({ value, onChange }: { value: string; onChange: (v: 'left' | 'center' | 'right') => void }) {
  return (
    <div className="prop-field">
      <span className="prop-label">Align</span>
      <div className="align-buttons">
        {(['left', 'center', 'right'] as const).map((a) => (
          <button
            key={a}
            type="button"
             className={`align-btn ${value === a ? 'active' : ''}`}
             aria-pressed={value === a}
            onClick={() => onChange(a)}
          >
            {a === 'left' ? 'Left' : a === 'center' ? 'Center' : 'Right'}
          </button>
        ))}
      </div>
    </div>
  );
}

function AnimationField({ block }: { block: AnyBlock }) {
  const setBlockAnimation = useEditorStore((s) => s.setBlockAnimation);
  const setBlockDelay = useEditorStore((s) => s.setBlockDelay);
  const value = (block as any).animation || 'none';
  return (
    <><Field label="Animation (optional)">
      <select className="prop-input" value={value} onChange={(e) => setBlockAnimation(block.id, e.target.value as any)}>
        <option value="none">None</option>
        <option value="fade-in">Fade in</option>
        <option value="slide-up">Slide up</option>
        <option value="slide-down">Slide down</option>
        <option value="slide-left">Slide left</option>
        <option value="slide-right">Slide right</option>
        <option value="zoom-in">Zoom in</option>
        <option value="bounce">Bounce</option>
        <option value="pop">Pop</option>
        <option value="blur-in">Blur in</option>
        <option value="flip-in">Flip in</option>
        <option value="float">Float (loop)</option>
        <option value="rotate-in">Rotate in</option>
        <option value="wipe-in">Wipe in</option>
        <option value="elastic-in">Elastic in</option>
        <option value="swing">Swing (loop)</option>
        <option value="breathe">Breathe (loop)</option>
      </select>
    </Field>
    <Field label="Appear after (seconds, optional)">
      <input className="prop-input" type="number" min={0} max={3600} step={0.1} value={(block.appearAfterMs || 0) / 1000} onChange={(e) => setBlockDelay(block.id, Number(e.target.value) * 1000)} />
      <div className="prop-help">0 = immediately. Starts on page load in Preview and the exported site. Widgets remain visible while editing.</div>
    </Field></>
  );
}

function MotionField({ block }: { block: AnyBlock }) {
  const recordingMotionBlockId = useEditorStore((s) => s.recordingMotionBlockId);
  const setRecordingMotionBlockId = useEditorStore((s) => s.setRecordingMotionBlockId);
  const clearBlockMotion = useEditorStore((s) => s.clearBlockMotion);
  const setBlockMotion = useEditorStore((s) => s.setBlockMotion);
  const updateBlock = useEditorStore((s) => s.updateBlock);
  const isRecording = recordingMotionBlockId === block.id;
  const hasMotion = !!(block as any).motion?.points?.length;
  const isButton = block.type === 'button';
  const currentMotion = (block as any).motion;
  const selectedPreset = Object.entries(MOTION_PRESETS).find(([, motion]) =>
    JSON.stringify(motion) === JSON.stringify(currentMotion)
  )?.[0];
  return (
    <div className="prop-group">
      <div className="prop-group-title">{isButton ? 'Motion path' : 'Motion path (loop)'}</div>
      <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {isButton && <select className="prop-input" value={(block.props as any).motionTrigger || 'loop'} onChange={(e) => updateBlock(block.id, { motionTrigger: e.target.value })}>
          <option value="loop">Play motion continuously</option>
          <option value="click">Play motion when clicked</option>
        </select>}
        {Object.keys(MOTION_PRESETS).map((name) => (
          <button key={name} type="button" className={`btn ${selectedPreset === name ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setBlockMotion(block.id, MOTION_PRESETS[name])}>Preset: {name}</button>
        ))}
        {!isRecording ? (
          <button type="button" className="btn btn-secondary" onClick={() => setRecordingMotionBlockId(block.id)}><Icon name="record" />Record motion</button>
        ) : (
          <button type="button" className="btn btn-danger" onClick={() => setRecordingMotionBlockId(null)}><Icon name="stop" />Stop recording</button>
        )}
        {hasMotion && <button type="button" className="btn btn-ghost" onClick={() => clearBlockMotion(block.id)}>Clear motion</button>}
      </div>
      <div className="prop-help" style={{ gridColumn: '1 / -1' }}>
        {isRecording
          ? 'Recording: drag this widget to draw its motion trail. Click “Stop recording” when done. The trail is visible while the widget is selected.'
          : hasMotion
            ? isButton && (block.props as any).motionTrigger === 'click'
              ? 'Motion saved. It will play when this button is clicked.'
              : 'Motion saved. The widget will loop this movement in editor/preview/export.'
            : 'Record a custom movement path (drag) and it will loop forever.'}
      </div>
    </div>
  );
}

function PositionFields({ block }: { block: AnyBlock }) {
  const setBlockPosition = useEditorStore((s) => s.setBlockPosition);
  const resizeBlock = useEditorStore((s) => s.resizeBlock);
  const autoLayout = useEditorStore(s => !!s.page.layout && s.page.layout !== 'free');
  if (autoLayout) return <p className="prop-help">Position and width are managed by the page layout. Use ↑ / ↓ on the widget to change its order. Free-layout coordinates are preserved.</p>;
  return (
    <details className="prop-group">
      <summary className="prop-group-title">Position and size</summary>
      <Field label="X (px)">
        <input className="prop-input" type="number" min={0} value={block.x} onChange={(e) => setBlockPosition(block.id, Number(e.target.value) || 0, block.y)} />
      </Field>
      <Field label="Y (px)">
        <input className="prop-input" type="number" min={0} value={block.y} onChange={(e) => setBlockPosition(block.id, block.x, Number(e.target.value) || 0)} />
      </Field>
      <Field label="Width (px)">
        <input className="prop-input" type="number" min={120} max={1600} value={block.width} onChange={(e) => resizeBlock(block.id, Number(e.target.value) || 120)} />
      </Field>
    </details>
  );
}

function LinkHelper({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  const [word, setWord] = useState('');
  const [url, setUrl] = useState('https://');
  return (
    <div className="prop-field prop-link-helper">
      <span className="prop-label">Make a clickable word (link)</span>
      <div className="link-helper-row">
        <input className="prop-input" placeholder="Word (e.g. here)" value={word} onChange={(e) => setWord(e.target.value)} />
        <input className="prop-input" placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} />
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            if (!word.trim()) return;
            const link = `[${word.trim()}](${url.trim() || 'https://'})`;
            const next = value ? value + ' ' + link : link;
            onChange(next);
            setWord('');
          }}
        >
          Insert link
        </button>
      </div>
      <span className="prop-help">Tip: you can also type <code>[word](https://link.com)</code> directly in the text.</span>
    </div>
  );
}

function HeadingFields({ block }: { block: AnyBlock }) {
  const p = block.props as unknown as HeadingProps;
  const update = useEditorStore((s) => s.updateBlock);
  return (
    <>
      <PositionFields block={block} />
      <Field label="Text">
        <input className="prop-input" value={p.text} onChange={(e) => update(block.id, { text: e.target.value })} />
      </Field>
      <LinkHelper value={p.text} onChange={(next) => update(block.id, { text: next })} />
      <Field label="Level">
        <select className="prop-input" value={p.level} onChange={(e) => update(block.id, { level: Number(e.target.value) as 1 | 2 | 3 })}>
          <option value={1}>H1 - Large</option>
          <option value={2}>H2 - Medium</option>
          <option value={3}>H3 - Small</option>
        </select>
      </Field>
      <AlignField value={p.align} onChange={(v) => update(block.id, { align: v })} />
      <Field label="Color">
        <div className="color-row">
          <input className="prop-color" type="color" value={p.color} onChange={(e) => update(block.id, { color: e.target.value })} />
          <input className="prop-input" value={p.color} onChange={(e) => update(block.id, { color: e.target.value })} />
        </div>
      </Field>
    </>
  );
}

function TextFields({ block }: { block: AnyBlock }) {
  const p = block.props as unknown as TextProps;
  const update = useEditorStore((s) => s.updateBlock);
  return (
    <>
      <PositionFields block={block} />
      <Field label="Text">
        <textarea className="prop-input prop-textarea" rows={5} value={p.text} onChange={(e) => update(block.id, { text: e.target.value })} />
      </Field>
      <LinkHelper value={p.text} onChange={(next) => update(block.id, { text: next })} />
      <AlignField value={p.align} onChange={(v) => update(block.id, { align: v })} />
      <Field label="Font size (px)">
        <input className="prop-input" type="number" min={10} max={72} value={p.fontSize} onChange={(e) => update(block.id, { fontSize: Number(e.target.value) || 16 })} />
      </Field>
      <Field label="Color">
        <div className="color-row">
          <input className="prop-color" type="color" value={p.color} onChange={(e) => update(block.id, { color: e.target.value })} />
          <input className="prop-input" value={p.color} onChange={(e) => update(block.id, { color: e.target.value })} />
        </div>
      </Field>
    </>
  );
}

function ImageFields({ block }: { block: AnyBlock }) {
  const p = block.props as unknown as ImageProps;
  const update = useEditorStore((s) => s.updateBlock);

  const pick = async () => {
    if (!window.api?.pickAsset) {
      alert('Image picker is available in the desktop app.');
      return;
    }
    const picked = await window.api.pickAsset('image');
    if (picked) update(block.id, { src: picked.src, fileName: picked.fileName });
  };

  return (
    <>
      <PositionFields block={block} />
      <div className="prop-field">
        <span className="prop-label">Image file</span>
        <div className="file-row">
          <button type="button" className="btn btn-secondary" onClick={pick}>Choose image</button>
          {p.fileName && <span className="file-name" title={p.fileName}>{p.fileName}</span>}
        </div>
      </div>
      <Field label="Alt text">
        <input className="prop-input" value={p.alt} onChange={(e) => update(block.id, { alt: e.target.value })} placeholder="Describe the image" />
      </Field>
      <Field label="Width (%)">
        <input className="prop-input" type="number" min={10} max={100} value={p.width} onChange={(e) => update(block.id, { width: Number(e.target.value) || 80 })} />
      </Field>
      <AlignField value={p.align} onChange={(v) => update(block.id, { align: v })} />
    </>
  );
}

function VideoFields({ block }: { block: AnyBlock }) {
  const p = block.props as unknown as VideoProps;
  const update = useEditorStore((s) => s.updateBlock);

  const pick = async () => {
    if (!window.api?.pickAsset) {
      alert('Video picker is available in the desktop app.');
      return;
    }
    const picked = await window.api.pickAsset('video');
    if (picked) update(block.id, { src: picked.src, fileName: picked.fileName, kind: 'file' });
  };

  return (
    <>
      <PositionFields block={block} />
      <Field label="Video type">
        <select
          className="prop-input"
          value={p.kind}
          onChange={(e) => {
            const kind = e.target.value as 'file' | 'embed';
            update(block.id, { kind, src: '', fileName: '' });
          }}
        >
          <option value="file">Local file (MP4/WebM)</option>
          <option value="embed">YouTube / Vimeo URL</option>
        </select>
      </Field>

      {p.kind === 'file' ? (
        <div className="prop-field">
          <span className="prop-label">Video file</span>
          <div className="file-row">
            <button type="button" className="btn btn-secondary" onClick={pick}>Choose video</button>
            {p.fileName && <span className="file-name" title={p.fileName}>{p.fileName}</span>}
          </div>
        </div>
      ) : (
        <Field label="Video URL">
          <input
            className="prop-input"
            value={p.src}
            onChange={(e) => update(block.id, { src: e.target.value, fileName: '' })}
            placeholder="https://www.youtube.com/watch?v=..."
          />
        </Field>
      )}

      <Field label="Title">
        <input className="prop-input" value={p.title} onChange={(e) => update(block.id, { title: e.target.value })} placeholder="Video title" />
      </Field>
    </>
  );
}

function RevealFields({ block }: { block: AnyBlock }) {
  const p = block.props as unknown as ButtonProps;
  const update = useEditorStore((s) => s.updateBlock);
  const reveal = p.reveal || defaultReveal('text');

  const setRevealType = (type: ButtonRevealType) => {
    update(block.id, { reveal: defaultReveal(type) });
  };

  const updateRevealProps = (patch: Record<string, any>) => {
    update(block.id, {
      reveal: {
        ...reveal,
        props: { ...reveal.props, ...patch },
      },
    });
  };

  const pickRevealImage = async () => {
    if (!window.api?.pickAsset) { alert('Image picker is available in the desktop app.'); return; }
    const picked = await window.api.pickAsset('image');
    if (picked) updateRevealProps({ src: picked.src, fileName: picked.fileName });
  };

  const pickRevealVideo = async () => {
    if (!window.api?.pickAsset) { alert('Video picker is available in the desktop app.'); return; }
    const picked = await window.api.pickAsset('video');
    if (picked) updateRevealProps({ src: picked.src, fileName: picked.fileName, kind: 'file' });
  };

  return (
    <>
      <Field label="Content type">
        <select className="prop-input" value={reveal.type} onChange={(e) => setRevealType(e.target.value as ButtonRevealType)}>
          <option value="text">Text</option>
          <option value="heading">Heading</option>
          <option value="image">Image</option>
          <option value="video">Video</option>
          <option value="spacer">Spacer</option>
        </select>
      </Field>

      {reveal.type === 'text' && (
        <>
          <Field label="Reveal text">
            <textarea className="prop-input prop-textarea" rows={4} value={String(reveal.props.text || '')} onChange={(e) => updateRevealProps({ text: e.target.value })} />
          </Field>
          <div className="prop-field">
            <span className="prop-label">Text align</span>
            <div className="align-buttons">
              {(['left', 'center', 'right'] as const).map((a) => (
                <button key={a} type="button" className={`align-btn ${reveal.props.align === a ? 'active' : ''}`} onClick={() => updateRevealProps({ align: a })}>{a}</button>
              ))}
            </div>
          </div>
        </>
      )}

      {reveal.type === 'heading' && (
        <>
          <Field label="Reveal heading">
            <input className="prop-input" value={String(reveal.props.text || '')} onChange={(e) => updateRevealProps({ text: e.target.value })} />
          </Field>
          <Field label="Level">
            <select className="prop-input" value={Number(reveal.props.level || 2)} onChange={(e) => updateRevealProps({ level: Number(e.target.value) })}>
              <option value={1}>H1</option>
              <option value={2}>H2</option>
              <option value={3}>H3</option>
            </select>
          </Field>
        </>
      )}

      {reveal.type === 'image' && (
        <>
          <div className="prop-field">
            <span className="prop-label">Reveal image</span>
            <div className="file-row">
              <button type="button" className="btn btn-secondary" onClick={pickRevealImage}>Choose image</button>
              {typeof reveal.props.fileName === 'string' && reveal.props.fileName && <span className="file-name">{reveal.props.fileName}</span>}
            </div>
          </div>
          <Field label="Alt text">
            <input className="prop-input" value={String(reveal.props.alt || '')} onChange={(e) => updateRevealProps({ alt: e.target.value })} />
          </Field>
          <Field label="Width (%)">
            <input className="prop-input" type="number" min={10} max={100} value={Number(reveal.props.width || 80)} onChange={(e) => updateRevealProps({ width: Number(e.target.value) || 80 })} />
          </Field>
        </>
      )}

      {reveal.type === 'video' && (
        <>
          <Field label="Video type">
            <select
              className="prop-input"
              value={String(reveal.props.kind || 'file')}
              onChange={(e) => {
                const kind = e.target.value as 'file' | 'embed';
                updateRevealProps({ kind, src: '', fileName: '' });
              }}
            >
              <option value="file">Local file (MP4/WebM)</option>
              <option value="embed">YouTube / Vimeo URL</option>
            </select>
          </Field>
          {String(reveal.props.kind || 'file') === 'file' ? (
            <div className="prop-field">
              <span className="prop-label">Video file</span>
              <div className="file-row">
                <button type="button" className="btn btn-secondary" onClick={pickRevealVideo}>Choose video</button>
                {typeof reveal.props.fileName === 'string' && reveal.props.fileName && <span className="file-name">{reveal.props.fileName}</span>}
              </div>
            </div>
          ) : (
            <Field label="Video URL">
              <input className="prop-input" value={String(reveal.props.src || '')} onChange={(e) => updateRevealProps({ src: e.target.value, fileName: '' })} placeholder="https://www.youtube.com/watch?v=..." />
            </Field>
          )}
        </>
      )}

      {reveal.type === 'spacer' && (
        <Field label="Height (px)">
          <input className="prop-input" type="number" min={8} max={400} value={Number(reveal.props.height || 40)} onChange={(e) => updateRevealProps({ height: Number(e.target.value) || 40 })} />
        </Field>
      )}
    </>
  );
}

function ButtonFields({ block }: { block: AnyBlock }) {
  const p = block.props as unknown as ButtonProps;
  const update = useEditorStore((s) => s.updateBlock);

  return (
    <>
      <PositionFields block={block} />
      <Field label="Label">
        <input className="prop-input" value={p.label} onChange={(e) => update(block.id, { label: e.target.value })} />
      </Field>
      <AlignField value={p.align} onChange={(v) => update(block.id, { align: v })} />
      <Field label="Action">
        <select
          className="prop-input"
          value={p.action}
          onChange={(e) => {
            const action = e.target.value as 'link' | 'reveal';
            const patch: Record<string, any> = { action };
            if (action === 'reveal' && !p.reveal) patch.reveal = defaultReveal('text');
            update(block.id, patch);
          }}
        >
          <option value="link">Open link</option>
          <option value="reveal">Show content on click</option>
        </select>
      </Field>

      <Field label="Click animation">
        <select className="prop-input" value={p.clickAnimation || 'none'} onChange={(e) => update(block.id, { clickAnimation: e.target.value })}>
          <option value="none">None</option>
          <option value="explosion">Explosion</option>
          <option value="confetti">Confetti</option>
          <option value="sparkles">Sparkles</option>
          <option value="ripple">Ripple</option>
          <option value="bounce">Bounce</option>
          <option value="shake">Shake</option>
          <option value="pulse">Pulse</option>
          <option value="fireworks">Fireworks</option>
          <option value="hearts">Hearts</option>
          <option value="stars">Stars burst</option>
          <option value="shockwave">Shockwave</option>
          <option value="glow">Glow</option>
        </select>
      </Field>

      {p.action === 'link' && (
        <PageLinkField label="Link destination" value={p.url || ''} onChange={(v) => update(block.id, { url: v })} />
      )}

      <Field label="Button color">
        <div className="color-row">
          <input className="prop-color" type="color" value={p.bgColor} onChange={(e) => update(block.id, { bgColor: e.target.value })} />
          <input className="prop-input" value={p.bgColor} onChange={(e) => update(block.id, { bgColor: e.target.value })} />
        </div>
      </Field>
      <Field label="Text color">
        <div className="color-row">
          <input className="prop-color" type="color" value={p.textColor} onChange={(e) => update(block.id, { textColor: e.target.value })} />
          <input className="prop-input" value={p.textColor} onChange={(e) => update(block.id, { textColor: e.target.value })} />
        </div>
      </Field>

      {p.action === 'reveal' && (
        <div className="prop-group">
          <div className="prop-group-title">Reveal content (shown on click)</div>
          <RevealFields block={block} />
        </div>
      )}
    </>
  );
}

function DividerFields({ block }: { block: AnyBlock }) {
  const p = block.props as unknown as DividerProps;
  const update = useEditorStore((s) => s.updateBlock);
  return (
    <>
      <PositionFields block={block} />
      <Field label="Color">
        <div className="color-row">
          <input className="prop-color" type="color" value={p.color} onChange={(e) => update(block.id, { color: e.target.value })} />
          <input className="prop-input" value={p.color} onChange={(e) => update(block.id, { color: e.target.value })} />
        </div>
      </Field>
      <Field label="Thickness (px)">
        <input className="prop-input" type="number" min={1} max={10} value={p.thickness} onChange={(e) => update(block.id, { thickness: Number(e.target.value) || 2 })} />
      </Field>
    </>
  );
}

function SpacerFields({ block }: { block: AnyBlock }) {
  const p = block.props as unknown as SpacerProps;
  const update = useEditorStore((s) => s.updateBlock);
  return (
    <>
      <PositionFields block={block} />
      <Field label="Height (px)">
        <input className="prop-input" type="number" min={8} max={400} value={p.height} onChange={(e) => update(block.id, { height: Number(e.target.value) || 40 })} />
      </Field>
    </>
  );
}

function AnimatedTextFields({ block }: { block: AnyBlock }) {
  const p = block.props as any; const update = useEditorStore((s) => s.updateBlock);
  return (<>
    <PositionFields block={block} />
    <Field label="Text"><textarea className="prop-input prop-textarea" rows={3} value={p.text} onChange={(e)=>update(block.id,{text:e.target.value})} /></Field>
    <Field label="Animation"><select className="prop-input" value={p.animation} onChange={(e)=>update(block.id,{animation:e.target.value})}>
      <option value="fade">Fade in</option><option value="slide">Slide up</option><option value="bounce">Bounce</option><option value="typewriter">Typewriter</option><option value="rainbow">Rainbow</option><option value="pulse">Pulse</option><option value="zoom">Zoom in</option>
    </select></Field>
    <AlignField value={p.align} onChange={(v)=>update(block.id,{align:v})} />
    <Field label="Font size (px)"><input className="prop-input" type="number" min={12} max={120} value={p.fontSize} onChange={(e)=>update(block.id,{fontSize:Number(e.target.value)||32})} /></Field>
    <Field label="Color"><div className="color-row"><input className="prop-color" type="color" value={p.color} onChange={(e)=>update(block.id,{color:e.target.value})} /><input className="prop-input" value={p.color} onChange={(e)=>update(block.id,{color:e.target.value})} /></div></Field>
  </>);
}

function ListFields({ block }: { block: AnyBlock }) {
  const p = block.props as any; const update = useEditorStore((s) => s.updateBlock);
  return (<>
    <PositionFields block={block} />
    <Field label="Items (one per line)"><textarea className="prop-input prop-textarea" rows={5} value={p.items} onChange={(e)=>update(block.id,{items:e.target.value})} /></Field>
    <Field label="Style"><select className="prop-input" value={p.ordered ? 'ordered' : 'unordered'} onChange={(e)=>update(block.id,{ordered:e.target.value==='ordered'})}><option value="unordered">Bullets</option><option value="ordered">Numbers</option></select></Field>
    <Field label="Font size (px)"><input className="prop-input" type="number" min={10} max={48} value={p.fontSize} onChange={(e)=>update(block.id,{fontSize:Number(e.target.value)||16})} /></Field>
    <Field label="Color"><div className="color-row"><input className="prop-color" type="color" value={p.color} onChange={(e)=>update(block.id,{color:e.target.value})} /><input className="prop-input" value={p.color} onChange={(e)=>update(block.id,{color:e.target.value})} /></div></Field>
  </>);
}

function QuoteFields({ block }: { block: AnyBlock }) {
  const p = block.props as any; const update = useEditorStore((s) => s.updateBlock);
  return (<>
    <PositionFields block={block} />
    <Field label="Quote"><textarea className="prop-input prop-textarea" rows={4} value={p.text} onChange={(e)=>update(block.id,{text:e.target.value})} /></Field>
    <Field label="Author"><input className="prop-input" value={p.author} onChange={(e)=>update(block.id,{author:e.target.value})} /></Field>
    <Field label="Text color"><div className="color-row"><input className="prop-color" type="color" value={p.color} onChange={(e)=>update(block.id,{color:e.target.value})} /><input className="prop-input" value={p.color} onChange={(e)=>update(block.id,{color:e.target.value})} /></div></Field>
  </>);
}

function LinkFields({ block }: { block: AnyBlock }) {
  const p = block.props as any; const update = useEditorStore((s) => s.updateBlock);
  return (<>
    <PositionFields block={block} />
    <Field label="Label"><input className="prop-input" value={p.label} onChange={(e)=>update(block.id,{label:e.target.value})} /></Field>
    <PageLinkField label="Link destination" value={p.url || ''} onChange={(v)=>update(block.id,{url:v})} />
    <AlignField value={p.align} onChange={(v)=>update(block.id,{align:v})} />
    <Field label="Font size (px)"><input className="prop-input" type="number" min={10} max={72} value={p.fontSize} onChange={(e)=>update(block.id,{fontSize:Number(e.target.value)||18})} /></Field>
    <Field label="Color"><div className="color-row"><input className="prop-color" type="color" value={p.color} onChange={(e)=>update(block.id,{color:e.target.value})} /><input className="prop-input" value={p.color} onChange={(e)=>update(block.id,{color:e.target.value})} /></div></Field>
  </>);
}

function BoxFields({ block }: { block: AnyBlock }) {
  const p = block.props as any; const update = useEditorStore((s) => s.updateBlock);
  return (<>
    <PositionFields block={block} />
    <Field label="Title"><input className="prop-input" value={p.title} onChange={(e)=>update(block.id,{title:e.target.value})} /></Field>
    <Field label="Text"><textarea className="prop-input prop-textarea" rows={4} value={p.text} onChange={(e)=>update(block.id,{text:e.target.value})} /></Field>
    <Field label="Background"><div className="color-row"><input className="prop-color" type="color" value={p.bgColor} onChange={(e)=>update(block.id,{bgColor:e.target.value})} /><input className="prop-input" value={p.bgColor} onChange={(e)=>update(block.id,{bgColor:e.target.value})} /></div></Field>
    <Field label="Text color"><div className="color-row"><input className="prop-color" type="color" value={p.textColor} onChange={(e)=>update(block.id,{textColor:e.target.value})} /><input className="prop-input" value={p.textColor} onChange={(e)=>update(block.id,{textColor:e.target.value})} /></div></Field>
    <Field label="Border color"><div className="color-row"><input className="prop-color" type="color" value={p.borderColor} onChange={(e)=>update(block.id,{borderColor:e.target.value})} /><input className="prop-input" value={p.borderColor} onChange={(e)=>update(block.id,{borderColor:e.target.value})} /></div></Field>
  </>);
}

const EMOJI_CATEGORIES: { id: string; label: string; items: string[] }[] = [
  { id: 'smileys', label: 'Smileys', items: ['😀','😁','😂','🤣','😊','😍','🥰','😘','😎','🤩','🥳','🤔','😅','🙃','😉','😇','🤗','🤭','😴','🥺','😤','😡','😭','😱','🤯','😬','🙏','👏','👍','👎','💪','👋','🤝','💅','🙌','✌️'] },
  { id: 'people', label: 'People', items: ['👶','🧒','👦','👧','🧑','👩','👨','🧓','👵','👴','👩‍💻','👨‍💻','👩‍🍳','👨‍🍳','👩‍🎨','👨‍🎨','🧑‍🚀','🦸','🦹','🧙','🧚','💃','🕺','🏃','🚶','🧘'] },
  { id: 'nature', label: 'Nature', items: ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🐦','🦄','🐝','🦋','🌸','🌹','🌻','🌴','🌵','🍀','🌈','🔥','⭐','🌙','☀️'] },
  { id: 'food', label: 'Food', items: ['🍎','🍊','🍋','🍉','🍇','🍓','🍒','🍑','🥑','🍕','🍔','🍟','🌭','🍿','🥓','🍞','🧀','🍳','🍰','🧁','🍩','🍪','☕','🍵','🥤','🍺','🍷','🍹'] },
  { id: 'activity', label: 'Activity', items: ['⚽','🏀','🏈','⚾','🎾','🏐','🎱','🏓','🏆','🥇','🎯','🎮','🎲','🎸','🎹','🎤','🎧','🎬','🎨','🎉','🎁','🎈','🎊','🎀','📸','💡','🚀','🛠️'] },
  { id: 'travel', label: 'Travel', items: ['🚗','🚕','🚙','🚌','🏎️','🚓','🚑','🚒','✈️','🚀','🛸','🚁','⛵','🚢','🏠','🏢','🏰','🗼','🗽','🏖️','🏕️','🌋','🗺️','⏰','📍'] },
  { id: 'objects', label: 'Objects', items: ['📱','💻','⌨️','🖥️','🖨️','📷','📞','📺','💰','💳','💎','🔑','🔒','📦','📧','📌','📎','✏️','📝','📚','📊','📈','🗂️','🔔','🧲','⚙️'] },
  { id: 'symbols', label: 'Symbols', items: ['❤️','🧡','💛','💚','💙','💜','🖤','🤍','💔','❣️','✨','⭐','🌟','💥','💫','✅','❌','⚠️','❓','❗','➕','➖','➡️','⬅️','⬆️','⬇️','♻️','🔱','▶️','🔶','🔷','💯'] },
];

function EmojiFields({ block }: { block: AnyBlock }) {
  const p = block.props as any; const update = useEditorStore((s) => s.updateBlock);
  const [tab, setTab] = useState<string>('smileys');
  const current = EMOJI_CATEGORIES.find((c) => c.id === tab) || EMOJI_CATEGORIES[0];
  return (<>
    <PositionFields block={block} />
    <Field label="Emoji / icon"><input className="prop-input" value={p.emoji} onChange={(e)=>update(block.id,{emoji:e.target.value})} placeholder="🚀" /></Field>

    <div className="prop-field" style={{ gridColumn: '1 / -1' }}>
      <span className="prop-label">Pick an emoji</span>
      <div className="emoji-tabs">
        {EMOJI_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`btn ${tab === c.id ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div className="emoji-picker">
        {current.items.map((em) => (
          <button
            key={em}
            type="button"
            onClick={() => update(block.id, { emoji: em })}
             title={em}
            className="emoji-choice"
            aria-pressed={p.emoji === em}
          >
            {em}
          </button>
        ))}
      </div>
    </div>

    <Field label="Size (px)"><input className="prop-input" type="number" min={16} max={200} value={p.size} onChange={(e)=>update(block.id,{size:Number(e.target.value)||64})} /></Field>
    <AlignField value={p.align} onChange={(v)=>update(block.id,{align:v})} />
  </>);
}

function AudioFields({ block }: { block: AnyBlock }) {
  const p = block.props as any; const update = useEditorStore((s) => s.updateBlock);
  const pick = async () => {
    if (!window.api?.pickAsset) { alert('File picker is available in the desktop app.'); return; }
    const picked = await window.api.pickAsset('audio');
    if (picked) update(block.id, { src: picked.src, fileName: picked.fileName });
  };
  return (<>
    <PositionFields block={block} />
    <Field label="Title"><input className="prop-input" value={p.title} onChange={(e)=>update(block.id,{title:e.target.value})} /></Field>
    <div className="prop-field"><span className="prop-label">Audio file</span><div className="file-row"><button type="button" className="btn btn-secondary" onClick={pick}>Choose audio/video file</button>{p.fileName && <span className="file-name" title={p.fileName}>{p.fileName}</span>}</div><span className="prop-help">Tip: you can also pick an MP4/WebM file. For best results use MP3 (rename not required).</span></div>
  </>);
}

function EmbedFields({ block }: { block: AnyBlock }) {
  const p = block.props as any; const update = useEditorStore((s) => s.updateBlock);
  return (<>
    <PositionFields block={block} />
    <Field label="Custom HTML / embed code"><textarea className="prop-input prop-textarea" rows={7} value={p.code} onChange={(e)=>update(block.id,{code:e.target.value})} placeholder="<iframe ...></iframe>" /></Field>
    <Field label="Min height (px)"><input className="prop-input" type="number" min={40} max={1200} value={p.height} onChange={(e)=>update(block.id,{height:Number(e.target.value)||160})} /></Field>
  </>);
}

function MarqueeFields({ block }: { block: AnyBlock }) {
  const p = block.props as any; const update = useEditorStore((s) => s.updateBlock);
  return (<>
    <PositionFields block={block} />
    <Field label="Text"><input className="prop-input" value={p.text} onChange={(e)=>update(block.id,{text:e.target.value})} /></Field>
    <Field label="Speed (1-20)"><input className="prop-input" type="number" min={1} max={20} value={p.speed} onChange={(e)=>update(block.id,{speed:Number(e.target.value)||10})} /></Field>
    <Field label="Font size (px)"><input className="prop-input" type="number" min={10} max={80} value={p.fontSize} onChange={(e)=>update(block.id,{fontSize:Number(e.target.value)||20})} /></Field>
    <Field label="Color"><div className="color-row"><input className="prop-color" type="color" value={p.color} onChange={(e)=>update(block.id,{color:e.target.value})} /><input className="prop-input" value={p.color} onChange={(e)=>update(block.id,{color:e.target.value})} /></div></Field>
  </>);
}

function CardFields({ block }: { block: AnyBlock }) {
  const p = block.props as any; const update = useEditorStore((s) => s.updateBlock);
  const pick = async () => {
    if (!window.api?.pickAsset) { alert('Image picker is available in the desktop app.'); return; }
    const picked = await window.api.pickAsset('image');
    if (picked) update(block.id, { imageSrc: picked.src, imageFileName: picked.fileName });
  };
  return (<>
    <PositionFields block={block} />
    <Field label="Title"><input className="prop-input" value={p.title} onChange={(e)=>update(block.id,{title:e.target.value})} /></Field>
    <Field label="Text"><textarea className="prop-input prop-textarea" rows={4} value={p.text} onChange={(e)=>update(block.id,{text:e.target.value})} /></Field>
    <div className="prop-field"><span className="prop-label">Image</span><div className="file-row"><button type="button" className="btn btn-secondary" onClick={pick}>Choose image</button>{p.imageFileName && <span className="file-name">{p.imageFileName}</span>}</div></div>
    <Field label="Button label"><input className="prop-input" value={p.buttonLabel} onChange={(e)=>update(block.id,{buttonLabel:e.target.value})} /></Field>
    <PageLinkField label="Button destination" value={p.buttonUrl || ''} onChange={(v)=>update(block.id,{buttonUrl:v})} />
    <Field label="Background"><div className="color-row"><input className="prop-color" type="color" value={p.bgColor} onChange={(e)=>update(block.id,{bgColor:e.target.value})} /><input className="prop-input" value={p.bgColor} onChange={(e)=>update(block.id,{bgColor:e.target.value})} /></div></Field>
  </>);
}

function PageSettingsPanel() {
  const page = useEditorStore((s) => s.page);
  const updatePage = useEditorStore((s) => s.updatePage);

  const pickBgImage = async () => {
    if (!window.api?.pickAsset) { alert('Image picker is available in the desktop app.'); return; }
    const picked = await window.api.pickAsset('image');
    if (picked) updatePage({ backgroundImageSrc: picked.src, backgroundImageFileName: picked.fileName });
  };
  const pickMusic = async () => {
    if (!window.api?.pickAsset) { alert('Audio picker is available in the desktop app.'); return; }
    const picked = await window.api.pickAsset('audio');
    if (picked) updatePage({
      backgroundMusicSrc: picked.src,
      backgroundMusicFileName: picked.fileName,
      backgroundMusicAutoplay: true,
      backgroundMusicLoop: true,
    });
  };

  return (
    <div className="properties-body">
      <LayoutFields />
      <Field label="Background color">
        <div className="color-row">
          <input className="prop-color" type="color" value={page.backgroundColor} onChange={(e) => updatePage({ backgroundColor: e.target.value })} />
          <input className="prop-input" value={page.backgroundColor} onChange={(e) => updatePage({ backgroundColor: e.target.value })} />
        </div>
      </Field>

      <div className="prop-field">
        <span className="prop-label">Background image</span>
        <div className="file-row">
          <button type="button" className="btn btn-secondary" onClick={pickBgImage}>Choose image</button>
          {page.backgroundImageFileName && <span className="file-name">{page.backgroundImageFileName}</span>}
          {page.backgroundImageSrc && <button type="button" className="btn btn-secondary" onClick={() => updatePage({ backgroundImageSrc: '', backgroundImageFileName: '' })}>Remove</button>}
        </div>
      </div>

      <Field label="Background size">
        <select className="prop-input" value={page.backgroundSize} onChange={(e) => updatePage({ backgroundSize: e.target.value as any })}>
          <option value="cover">Cover (fill page)</option>
          <option value="contain">Contain</option>
          <option value="auto">Auto</option>
        </select>
      </Field>

      <Field label="Use widget colors">
        <select className="prop-input" value={page.useGlobalWidgetColors ? 'yes' : 'no'} onChange={(e) => updatePage({ useGlobalWidgetColors: e.target.value === 'yes' })}>
          <option value="no">Keep each widget's colors</option>
          <option value="yes">Apply colors to all widgets</option>
        </select>
      </Field>
      <Field label="All widgets background">
        <div className="color-row">
          <input className="prop-color" type="color" value={page.widgetBackgroundColor} onChange={(e) => updatePage({ widgetBackgroundColor: e.target.value })} />
          <input className="prop-input" value={page.widgetBackgroundColor} onChange={(e) => updatePage({ widgetBackgroundColor: e.target.value })} />
        </div>
      </Field>
      <Field label="All widgets text">
        <div className="color-row">
          <input className="prop-color" type="color" value={page.widgetTextColor} onChange={(e) => updatePage({ widgetTextColor: e.target.value })} />
          <input className="prop-input" value={page.widgetTextColor} onChange={(e) => updatePage({ widgetTextColor: e.target.value })} />
        </div>
      </Field>

      <div className="prop-field" style={{ gridColumn: '1 / -1' }}>
        <span className="prop-label">Background music</span>
        <div className="file-row">
          <button type="button" className="btn btn-secondary" onClick={pickMusic}>Choose music</button>
          {page.backgroundMusicFileName && <span className="file-name">{page.backgroundMusicFileName}</span>}
          {page.backgroundMusicSrc && <button type="button" className="btn btn-secondary" onClick={() => updatePage({ backgroundMusicSrc: '', backgroundMusicFileName: '' })}>Remove</button>}
        </div>
      </div>

      <Field label="Music autoplay">
        <select className="prop-input" value={page.backgroundMusicAutoplay ? 'yes' : 'no'} onChange={(e) => updatePage({ backgroundMusicAutoplay: e.target.value === 'yes' })}>
          <option value="no">No (show player)</option>
          <option value="yes">Yes (may be blocked by browser)</option>
        </select>
      </Field>

      <Field label="Music loop">
        <select className="prop-input" value={page.backgroundMusicLoop ? 'yes' : 'no'} onChange={(e) => updatePage({ backgroundMusicLoop: e.target.value === 'yes' })}>
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </select>
      </Field>

      <Field label="Music volume (%)">
        <input className="prop-input" type="number" min={0} max={100} value={page.backgroundMusicVolume} onChange={(e) => updatePage({ backgroundMusicVolume: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })} />
      </Field>

      <div className="prop-help" style={{ gridColumn: '1 / -1' }}>
        Tip: click a block on the page to edit that block. Click the empty page background to come back to Page settings.
      </div>
    </div>
  );
}


function IconTextFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<>
  <PositionFields block={block}/>
  <Field label="Icon / emoji"><input className="prop-input" value={p.icon} onChange={e=>u(block.id,{icon:e.target.value})} /></Field>
  <Field label="Title"><input className="prop-input" value={p.title} onChange={e=>u(block.id,{title:e.target.value})} /></Field>
  <Field label="Text"><textarea className="prop-input prop-textarea" rows={4} value={p.text} onChange={e=>u(block.id,{text:e.target.value})} /></Field>
  <AlignField value={p.align} onChange={v=>u(block.id,{align:v})} />
  <Field label="Color"><div className="color-row"><input className="prop-color" type="color" value={p.color} onChange={e=>u(block.id,{color:e.target.value})} /><input className="prop-input" value={p.color} onChange={e=>u(block.id,{color:e.target.value})} /></div></Field>
</>);}

function ImageCaptionFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock);
  const pick=async()=>{ if(!window.api?.pickAsset){alert('Image picker is available in the desktop app.');return;} const picked=await window.api.pickAsset('image'); if(picked) u(block.id,{src:picked.src,fileName:picked.fileName}); };
  return (<>
    <PositionFields block={block}/>
    <div className="prop-field"><span className="prop-label">Image</span><div className="file-row"><button type="button" className="btn btn-secondary" onClick={pick}>Choose image</button>{p.fileName && <span className="file-name">{p.fileName}</span>}</div></div>
    <Field label="Caption"><input className="prop-input" value={p.caption} onChange={e=>u(block.id,{caption:e.target.value})} /></Field>
    <Field label="Width (%)"><input className="prop-input" type="number" min={10} max={100} value={p.width} onChange={e=>u(block.id,{width:Number(e.target.value)||100})} /></Field>
    <AlignField value={p.align} onChange={v=>u(block.id,{align:v})} />
  </>);}

function GalleryFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const images=Array.isArray(p.images)?p.images:[];
  const setImage=(idx:number,patch:any)=>{ const next=images.map((img:any,i:number)=>i===idx?{...img,...patch}:img); u(block.id,{images:next}); };
  const pick=async(idx:number)=>{ if(!window.api?.pickAsset){alert('Image picker is available in the desktop app.');return;} const picked=await window.api.pickAsset('image'); if(picked) setImage(idx,{src:picked.src,fileName:picked.fileName}); };
  const addImage=()=>u(block.id,{images:[...images,{src:'',fileName:'',alt:''}]});
  const removeImage=(idx:number)=>u(block.id,{images:images.filter((_:any,i:number)=>i!==idx)});
  return (<>
    <PositionFields block={block}/>
    <Field label="Columns"><input className="prop-input" type="number" min={1} max={4} value={p.columns} onChange={e=>u(block.id,{columns:Number(e.target.value)||3})} /></Field>
    <div className="prop-group"><div className="prop-group-title">Images</div>
      {images.map((img:any,i:number)=>(<div className="prop-field" key={i} style={{gridColumn:'1 / -1'}}>
        <span className="prop-label">Image {i+1}</span>
        <div className="file-row">
          <button type="button" className="btn btn-secondary" onClick={()=>pick(i)}>Choose</button>
          {img.fileName && <span className="file-name">{img.fileName}</span>}
          <button type="button" className="btn btn-secondary" onClick={()=>removeImage(i)}>Remove</button>
        </div>
        <WidgetTextField label={`Image ${i + 1} alt text`} value={img.alt} onChange={(alt) => setImage(i, { alt })} />
      </div>))}
      <button type="button" className="btn btn-secondary" onClick={addImage}>+ Add image</button>
    </div>
  </>);}

function FaqFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const items=Array.isArray(p.items)?p.items:[];
  const setItem=(idx:number,patch:any)=>u(block.id,{items:items.map((it:any,i:number)=>i===idx?{...it,...patch}:it)});
  const add=()=>u(block.id,{items:[...items,{q:'New question',a:'Answer'}]});
  const remove=(idx:number)=>u(block.id,{items:items.filter((_:any,i:number)=>i!==idx)});
  return (<>
    <PositionFields block={block}/>
    <div className="prop-group"><div className="prop-group-title">FAQ items</div>
      {items.map((it:any,i:number)=>(<div key={i} style={{gridColumn:'1 / -1', display:'grid', gap:8}}>
        <Field label={`Question ${i+1}`}><input className="prop-input" value={it.q} onChange={e=>setItem(i,{q:e.target.value})} /></Field>
        <Field label="Answer"><textarea className="prop-input prop-textarea" rows={3} value={it.a} onChange={e=>setItem(i,{a:e.target.value})} /></Field>
        <button type="button" className="btn btn-secondary" onClick={()=>remove(i)}>Remove item</button>
      </div>))}
      <button type="button" className="btn btn-secondary" onClick={add}>+ Add question</button>
    </div>
  </>);}

function SocialLinksFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const items=Array.isArray(p.items)?p.items:[];
  const setItem=(idx:number,patch:any)=>u(block.id,{items:items.map((it:any,i:number)=>i===idx?{...it,...patch}:it)});
  return (<>
    <PositionFields block={block}/>
    <AlignField value={p.align} onChange={v=>u(block.id,{align:v})} />
    <div className="prop-group"><div className="prop-group-title">Links</div>
      {items.map((it:any,i:number)=>(<div key={i} style={{gridColumn:'1 / -1', display:'grid', gap:8}}>
        <Field label={`Label ${i+1}`}><input className="prop-input" value={it.label} onChange={e=>setItem(i,{label:e.target.value})} /></Field>
        <PageLinkField label="Link destination" value={it.url || ''} onChange={(v)=>setItem(i,{url:v})} />
        <button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{items:items.filter((_:any,j:number)=>j!==i)})}>Remove</button>
      </div>))}
      <button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{items:[...items,{label:'New link',url:'https://'}]})}>+ Add link</button>
    </div>
  </>);}

function ProgressBarFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<>
  <PositionFields block={block}/>
  <Field label="Label"><input className="prop-input" value={p.label} onChange={e=>u(block.id,{label:e.target.value})} /></Field>
  <Field label="Value (%)"><input className="prop-input" type="number" min={0} max={100} value={p.value} onChange={e=>u(block.id,{value:Number(e.target.value)})} /></Field>
  <Field label="Bar color"><div className="color-row"><input className="prop-color" type="color" value={p.color} onChange={e=>u(block.id,{color:e.target.value})} /><input className="prop-input" value={p.color} onChange={e=>u(block.id,{color:e.target.value})} /></div></Field>
  <Field label="Background"><div className="color-row"><input className="prop-color" type="color" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})} /><input className="prop-input" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})} /></div></Field>
</>);}

function CodeBlockFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<>
  <PositionFields block={block}/>
  <Field label="Label / language"><input className="prop-input" value={p.language} onChange={e=>u(block.id,{language:e.target.value})} /></Field>
  <Field label="Code"><textarea className="prop-input prop-textarea" rows={8} value={p.code} onChange={e=>u(block.id,{code:e.target.value})} style={{fontFamily:'monospace'}} /></Field>
</>);}

function NavLinksFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const items=Array.isArray(p.items)?p.items:[]; const setItem=(idx:number,patch:any)=>u(block.id,{items:items.map((it:any,i:number)=>i===idx?{...it,...patch}:it)}); return (<>
  <Field label="Brand name"><input className="prop-input" value={p.brandLabel||''} onChange={e=>u(block.id,{brandLabel:e.target.value})}/></Field>
  {p.brandLabel&&<Field label="Brand caption"><input className="prop-input" value={p.brandCaption||''} onChange={e=>u(block.id,{brandCaption:e.target.value})}/></Field>}
  <label><input type="checkbox" checked={!!p.autoPages} onChange={event => u(block.id, { autoPages: event.target.checked })} /> Automatically list current pages</label>
  {p.autoPages && <p>Navigation follows page names, order and homepage. Turn off to use the manual links below.</p>}
  <PositionFields block={block}/>
  <AlignField value={p.align} onChange={v=>u(block.id,{align:v})} />
  <Field label="Background"><div className="color-row"><input className="prop-color" type="color" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})} /><input className="prop-input" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})} /></div></Field>
  <Field label="Text color"><div className="color-row"><input className="prop-color" type="color" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})} /><input className="prop-input" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})} /></div></Field>
  <div className="prop-group"><div className="prop-group-title">Links</div>
    {items.map((it:any,i:number)=>(<div key={i} style={{gridColumn:'1 / -1', display:'grid', gap:8}}>
      <Field label={`Label ${i+1}`}><input className="prop-input" value={it.label} onChange={e=>setItem(i,{label:e.target.value})} /></Field>
      <PageLinkField label="Link destination" value={it.url || ''} onChange={(v)=>setItem(i,{url:v})} />
      <button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{items:items.filter((_:any,j:number)=>j!==i)})}>Remove</button>
    </div>))}
    <button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{items:[...items,{label:'Link',url:'#'}]})}>+ Add link</button>
  </div>
</>);}

function FooterFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const links=Array.isArray(p.links)?p.links:[]; const setLink=(idx:number,patch:any)=>u(block.id,{links:links.map((it:any,i:number)=>i===idx?{...it,...patch}:it)}); return (<>
  <PositionFields block={block}/>
  <Field label="Text"><input className="prop-input" value={p.text} onChange={e=>u(block.id,{text:e.target.value})} /></Field>
  <Field label="Background"><div className="color-row"><input className="prop-color" type="color" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})} /><input className="prop-input" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})} /></div></Field>
  <Field label="Text color"><div className="color-row"><input className="prop-color" type="color" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})} /><input className="prop-input" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})} /></div></Field>
  <div className="prop-group"><div className="prop-group-title">Footer links</div>
    {links.map((it:any,i:number)=>(<div key={i} style={{gridColumn:'1 / -1', display:'grid', gap:8}}>
      <Field label={`Label ${i+1}`}><input className="prop-input" value={it.label} onChange={e=>setLink(i,{label:e.target.value})} /></Field>
      <PageLinkField label="Link destination" value={it.url || ''} onChange={(v)=>setLink(i,{url:v})} />
      <button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{links:links.filter((_:any,j:number)=>j!==i)})}>Remove</button>
    </div>))}
    <button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{links:[...links,{label:'Link',url:'#'}]})}>+ Add link</button>
  </div>
</>);}

function FeatureListFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<>
  <PositionFields block={block}/>
  <Field label="Items (one per line)"><textarea className="prop-input prop-textarea" rows={6} value={p.items} onChange={e=>u(block.id,{items:e.target.value})} /></Field>
  <Field label="Text color"><div className="color-row"><input className="prop-color" type="color" value={p.color} onChange={e=>u(block.id,{color:e.target.value})} /><input className="prop-input" value={p.color} onChange={e=>u(block.id,{color:e.target.value})} /></div></Field>
</>);}


function HeroFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<>
  <PositionFields block={block}/>
  <Field label="Title"><input className="prop-input" value={p.title} onChange={e=>u(block.id,{title:e.target.value})} /></Field>
  <Field label="Subtitle"><textarea className="prop-input prop-textarea" rows={3} value={p.subtitle} onChange={e=>u(block.id,{subtitle:e.target.value})} /></Field>
  <Field label="Button label"><input className="prop-input" value={p.buttonLabel} onChange={e=>u(block.id,{buttonLabel:e.target.value})} /></Field>
  <PageLinkField label="Button destination" value={p.buttonUrl || ''} onChange={(v)=>u(block.id,{buttonUrl:v})} />
  <AlignField value={p.align} onChange={v=>u(block.id,{align:v})} />
  <Field label="Background"><div className="color-row"><input className="prop-color" type="color" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})} /><input className="prop-input" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})} /></div></Field>
  <Field label="Text color"><div className="color-row"><input className="prop-color" type="color" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})} /><input className="prop-input" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})} /></div></Field>
</>);}
function TestimonialFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<>
  <PositionFields block={block}/>
  <Field label="Quote"><textarea className="prop-input prop-textarea" rows={4} value={p.quote} onChange={e=>u(block.id,{quote:e.target.value})} /></Field>
  <Field label="Name"><input className="prop-input" value={p.name} onChange={e=>u(block.id,{name:e.target.value})} /></Field>
  <Field label="Role"><input className="prop-input" value={p.role} onChange={e=>u(block.id,{role:e.target.value})} /></Field>
</>);}
function PricingFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<>
  <PositionFields block={block}/>
  <Field label="Plan"><input className="prop-input" value={p.plan} onChange={e=>u(block.id,{plan:e.target.value})} /></Field>
  <Field label="Price"><input className="prop-input" value={p.price} onChange={e=>u(block.id,{price:e.target.value})} /></Field>
  <Field label="Period"><input className="prop-input" value={p.period} onChange={e=>u(block.id,{period:e.target.value})} /></Field>
  <Field label="Features (one per line)"><textarea className="prop-input prop-textarea" rows={5} value={p.features} onChange={e=>u(block.id,{features:e.target.value})} /></Field>
  <Field label="Button label"><input className="prop-input" value={p.buttonLabel} onChange={e=>u(block.id,{buttonLabel:e.target.value})} /></Field>
  <PageLinkField label="Button destination" value={p.buttonUrl || ''} onChange={(v)=>u(block.id,{buttonUrl:v})} />
  <Field label="Highlight"><select className="prop-input" value={p.highlight?'yes':'no'} onChange={e=>u(block.id,{highlight:e.target.value==='yes'})}><option value="yes">Yes</option><option value="no">No</option></select></Field>
</>);}
function StatsFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const items=Array.isArray(p.items)?p.items:[]; const setItem=(i:number,patch:any)=>u(block.id,{items:items.map((it:any,idx:number)=>idx===i?{...it,...patch}:it)}); return (<>
  <PositionFields block={block}/>
  <Field label="Color"><div className="color-row"><input className="prop-color" type="color" value={p.color} onChange={e=>u(block.id,{color:e.target.value})} /><input className="prop-input" value={p.color} onChange={e=>u(block.id,{color:e.target.value})} /></div></Field>
  <div className="prop-group"><div className="prop-group-title">Stats</div>
    {items.map((it:any,i:number)=>(<div key={i} style={{gridColumn:'1 / -1', display:'grid', gap:8}}>
      <Field label={`Value ${i+1}`}><input className="prop-input" value={it.value} onChange={e=>setItem(i,{value:e.target.value})} /></Field>
      <Field label="Label"><input className="prop-input" value={it.label} onChange={e=>setItem(i,{label:e.target.value})} /></Field>
      <button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{items:items.filter((_:any,j:number)=>j!==i)})}>Remove</button>
    </div>))}
    <button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{items:[...items,{value:'10',label:'Label'}]})}>+ Add stat</button>
  </div>
</>);}
function ContactFormFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<>
  <PositionFields block={block}/>
  <Field label="Title"><input className="prop-input" value={p.title} onChange={e=>u(block.id,{title:e.target.value})} /></Field>
  <Field label="Send to email"><input className="prop-input" value={p.emailTo} onChange={e=>u(block.id,{emailTo:e.target.value})} placeholder="you@example.com" /></Field>
  <Field label="Button label"><input className="prop-input" value={p.buttonLabel} onChange={e=>u(block.id,{buttonLabel:e.target.value})} /></Field>
  <WidgetTextField label="Name field text" value={p.namePlaceholder ?? 'Name'} onChange={(namePlaceholder) => u(block.id, { namePlaceholder })} />
  <WidgetTextField label="Email field text" value={p.emailPlaceholder ?? 'Email'} onChange={(emailPlaceholder) => u(block.id, { emailPlaceholder })} />
  <WidgetTextField label="Message field text" value={p.messagePlaceholder ?? 'Message'} onChange={(messagePlaceholder) => u(block.id, { messagePlaceholder })} />
  <Field label="Background"><div className="color-row"><input className="prop-color" type="color" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})} /><input className="prop-input" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})} /></div></Field>
</>);}
function CtaBannerFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<>
  <PositionFields block={block}/>
  <Field label="Title"><input className="prop-input" value={p.title} onChange={e=>u(block.id,{title:e.target.value})} /></Field>
  <Field label="Text"><input className="prop-input" value={p.text} onChange={e=>u(block.id,{text:e.target.value})} /></Field>
  <Field label="Button label"><input className="prop-input" value={p.buttonLabel} onChange={e=>u(block.id,{buttonLabel:e.target.value})} /></Field>
  <PageLinkField label="Button destination" value={p.buttonUrl || ''} onChange={(v)=>u(block.id,{buttonUrl:v})} />
  <Field label="Background"><div className="color-row"><input className="prop-color" type="color" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})} /><input className="prop-input" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})} /></div></Field>
  <Field label="Text color"><div className="color-row"><input className="prop-color" type="color" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})} /><input className="prop-input" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})} /></div></Field>
</>);}
function TextDividerFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<>
  <PositionFields block={block}/>
  <Field label="Text"><input className="prop-input" value={p.text} onChange={e=>u(block.id,{text:e.target.value})} /></Field>
  <Field label="Color"><div className="color-row"><input className="prop-color" type="color" value={p.color} onChange={e=>u(block.id,{color:e.target.value})} /><input className="prop-input" value={p.color} onChange={e=>u(block.id,{color:e.target.value})} /></div></Field>
</>);}
function TableFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<>
  <PositionFields block={block}/>
  <Field label="Headers (comma separated)"><input className="prop-input" value={p.headers} onChange={e=>u(block.id,{headers:e.target.value})} /></Field>
  <Field label="Rows (one per line, comma separated)"><textarea className="prop-input prop-textarea" rows={5} value={p.rows} onChange={e=>u(block.id,{rows:e.target.value})} /></Field>
</>);}
function AnnouncementBarFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<>
  <PositionFields block={block}/>
  <Field label="Text"><input className="prop-input" value={p.text} onChange={e=>u(block.id,{text:e.target.value})} /></Field>
  <Field label="Link label"><input className="prop-input" value={p.linkLabel} onChange={e=>u(block.id,{linkLabel:e.target.value})} /></Field>
  <PageLinkField label="Link destination" value={p.linkUrl || ''} onChange={(v)=>u(block.id,{linkUrl:v})} />
  <Field label="Background"><div className="color-row"><input className="prop-color" type="color" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})} /><input className="prop-input" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})} /></div></Field>
  <Field label="Text color"><div className="color-row"><input className="prop-color" type="color" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})} /><input className="prop-input" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})} /></div></Field>
</>);}
function TeamMemberFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const pick=async()=>{ if(!window.api?.pickAsset){alert('Image picker is available in the desktop app.');return;} const picked=await window.api.pickAsset('image'); if(picked) u(block.id,{imageSrc:picked.src,imageFileName:picked.fileName}); }; return (<>
  <PositionFields block={block}/>
  <div className="prop-field"><span className="prop-label">Photo</span><div className="file-row"><button type="button" className="btn btn-secondary" onClick={pick}>Choose image</button>{p.imageFileName && <span className="file-name">{p.imageFileName}</span>}</div></div>
  <Field label="Name"><input className="prop-input" value={p.name} onChange={e=>u(block.id,{name:e.target.value})} /></Field>
  <Field label="Role"><input className="prop-input" value={p.role} onChange={e=>u(block.id,{role:e.target.value})} /></Field>
  <Field label="Bio"><textarea className="prop-input prop-textarea" rows={4} value={p.bio} onChange={e=>u(block.id,{bio:e.target.value})} /></Field>
</>);}


function AlertFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Type"><select className="prop-input" value={p.type} onChange={e=>u(block.id,{type:e.target.value})}><option value="info">Info</option><option value="success">Success</option><option value="warning">Warning</option><option value="error">Error</option></select></Field><Field label="Title"><input className="prop-input" value={p.title} onChange={e=>u(block.id,{title:e.target.value})}/></Field><Field label="Text"><textarea className="prop-input prop-textarea" rows={4} value={p.text} onChange={e=>u(block.id,{text:e.target.value})}/></Field></>);}
function LogoCloudFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Title"><input className="prop-input" value={p.title} onChange={e=>u(block.id,{title:e.target.value})}/></Field><Field label="Logos (one per line)"><textarea className="prop-input prop-textarea" rows={5} value={p.logos} onChange={e=>u(block.id,{logos:e.target.value})}/></Field></>);}
function TimelineFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const items=Array.isArray(p.items)?p.items:[]; const setItem=(i:number,patch:any)=>u(block.id,{items:items.map((it:any,idx:number)=>idx===i?{...it,...patch}:it)}); return (<><PositionFields block={block}/><Field label="Color"><div className="color-row"><input className="prop-color" type="color" value={p.color} onChange={e=>u(block.id,{color:e.target.value})}/><input className="prop-input" value={p.color} onChange={e=>u(block.id,{color:e.target.value})}/></div></Field><div className="prop-group"><div className="prop-group-title">Steps</div>{items.map((it:any,i:number)=>(<div key={i} style={{gridColumn:'1 / -1',display:'grid',gap:8}}><Field label={`Title ${i+1}`}><input className="prop-input" value={it.title} onChange={e=>setItem(i,{title:e.target.value})}/></Field><Field label="Text"><textarea className="prop-input prop-textarea" rows={2} value={it.text} onChange={e=>setItem(i,{text:e.target.value})}/></Field><button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{items:items.filter((_:any,j:number)=>j!==i)})}>Remove</button></div>))}<button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{items:[...items,{title:'Step',text:'Description'}]})}>+ Add step</button></div></>);}
function RatingFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Title"><input className="prop-input" value={p.title} onChange={e=>u(block.id,{title:e.target.value})}/></Field><Field label="Rating (0-5)"><input className="prop-input" type="number" min={0} max={5} value={p.rating} onChange={e=>u(block.id,{rating:Number(e.target.value)})}/></Field><Field label="Text"><textarea className="prop-input prop-textarea" rows={3} value={p.text} onChange={e=>u(block.id,{text:e.target.value})}/></Field></>);}
function BusinessHoursFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Title"><input className="prop-input" value={p.title} onChange={e=>u(block.id,{title:e.target.value})}/></Field><Field label="Hours (one per line, use Day: time)"><textarea className="prop-input prop-textarea" rows={5} value={p.items} onChange={e=>u(block.id,{items:e.target.value})}/></Field></>);}
function ContactDetailsFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Title"><input className="prop-input" value={p.title} onChange={e=>u(block.id,{title:e.target.value})}/></Field><Field label="Email"><input className="prop-input" value={p.email} onChange={e=>u(block.id,{email:e.target.value})}/></Field><Field label="Phone"><input className="prop-input" value={p.phone} onChange={e=>u(block.id,{phone:e.target.value})}/></Field><Field label="Address"><input className="prop-input" value={p.address} onChange={e=>u(block.id,{address:e.target.value})}/></Field></>);}
function ImageLinkFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const pick=async()=>{ if(!window.api?.pickAsset){alert('Image picker is available in the desktop app.');return;} const picked=await window.api.pickAsset('image'); if(picked) u(block.id,{src:picked.src,fileName:picked.fileName}); }; return (<><PositionFields block={block}/><div className="prop-field"><span className="prop-label">Image</span><div className="file-row"><button type="button" className="btn btn-secondary" onClick={pick}>Choose image</button>{p.fileName && <span className="file-name">{p.fileName}</span>}</div></div><PageLinkField label="Link destination" value={p.url || ''} onChange={(v)=>u(block.id,{url:v})} /><Field label="Alt text"><input className="prop-input" value={p.alt} onChange={e=>u(block.id,{alt:e.target.value})}/></Field><Field label="Width (%)"><input className="prop-input" type="number" min={10} max={100} value={p.width} onChange={e=>u(block.id,{width:Number(e.target.value)||100})}/></Field><AlignField value={p.align} onChange={v=>u(block.id,{align:v})}/></>);}
function NewsletterFields({ block }: { block: AnyBlock }) {
  const p = block.props as NewsletterProps;
  const update = useEditorStore((s) => s.updateBlock);
  return (
    <>
      <PositionFields block={block} />
      <WidgetTextField label="Title" value={p.title} onChange={(title) => update(block.id, { title })} />
      <WidgetTextField label="Text" value={p.text} onChange={(text) => update(block.id, { text })} />
      <WidgetTextField label="Button label" value={p.buttonLabel} onChange={(buttonLabel) => update(block.id, { buttonLabel })} />
      <WidgetTextField label="Email field text" value={p.emailPlaceholder ?? 'Your email'} onChange={(emailPlaceholder) => update(block.id, { emailPlaceholder })} />
      <WidgetTextField label="Send to email" value={p.emailTo} onChange={(emailTo) => update(block.id, { emailTo })} />
      <Field label="Background">
        <div className="color-row">
          <input className="prop-color" type="color" value={p.bgColor} onChange={(e) => update(block.id, { bgColor: e.target.value })} />
          <input className="prop-input" value={p.bgColor} onChange={(e) => update(block.id, { bgColor: e.target.value })} />
        </div>
      </Field>
    </>
  );
}


function MapFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Embed URL (Google Maps embed)"><input className="prop-input" value={p.embedUrl} onChange={e=>u(block.id,{embedUrl:e.target.value})}/></Field><Field label="Height (px)"><input className="prop-input" type="number" min={120} max={900} value={p.height} onChange={e=>u(block.id,{height:Number(e.target.value)||320})}/></Field></>);}
function WhatsappButtonFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Phone (numbers only)"><input className="prop-input" value={p.phone} onChange={e=>u(block.id,{phone:e.target.value})}/></Field><Field label="Message"><input className="prop-input" value={p.message} onChange={e=>u(block.id,{message:e.target.value})}/></Field><Field label="Label"><input className="prop-input" value={p.label} onChange={e=>u(block.id,{label:e.target.value})}/></Field><AlignField value={p.align} onChange={v=>u(block.id,{align:v})}/></>);}
function DownloadButtonFields({ block }: { block: AnyBlock }) {
  const p = block.props as any;
  const update = useEditorStore(s => s.updateBlock);
  return <>
    <PositionFields block={block} />
    <Field label="Label"><input className="prop-input" value={p.label} onChange={e => update(block.id, { label: e.target.value })} /></Field>
    <AssetUploadField kind="file" fileName={p.fileName} onChange={(url, fileName) => update(block.id, { url, fileName })} />
    <Field label="File URL"><input className="prop-input" value={p.url} onChange={e => update(block.id, { url: e.target.value, fileName: '' })} /></Field>
    <AlignField value={p.align} onChange={align => update(block.id, { align })} />
    {['bgColor', 'textColor'].map(key => <Field key={key} label={key === 'bgColor' ? 'Background' : 'Text color'}><div className="color-row"><input className="prop-color" type="color" value={p[key]} onChange={e => update(block.id, { [key]: e.target.value })} /><input className="prop-input" value={p[key]} onChange={e => update(block.id, { [key]: e.target.value })} /></div></Field>)}
  </>;
}
function BadgeFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Text"><input className="prop-input" value={p.text} onChange={e=>u(block.id,{text:e.target.value})}/></Field><AlignField value={p.align} onChange={v=>u(block.id,{align:v})}/><Field label="Background"><div className="color-row"><input className="prop-color" type="color" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})}/><input className="prop-input" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})}/></div></Field><Field label="Text color"><div className="color-row"><input className="prop-color" type="color" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})}/><input className="prop-input" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})}/></div></Field></>);}
function SectionTitleFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Title"><input className="prop-input" value={p.title} onChange={e=>u(block.id,{title:e.target.value})}/></Field><Field label="Subtitle"><textarea className="prop-input prop-textarea" rows={3} value={p.subtitle} onChange={e=>u(block.id,{subtitle:e.target.value})}/></Field><AlignField value={p.align} onChange={v=>u(block.id,{align:v})}/><Field label="Color"><div className="color-row"><input className="prop-color" type="color" value={p.color} onChange={e=>u(block.id,{color:e.target.value})}/><input className="prop-input" value={p.color} onChange={e=>u(block.id,{color:e.target.value})}/></div></Field></>);}
function ProfileCardFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const pick=async()=>{ if(!window.api?.pickAsset){alert('Image picker is available in the desktop app.');return;} const picked=await window.api.pickAsset('image'); if(picked) u(block.id,{imageSrc:picked.src,imageFileName:picked.fileName}); }; return (<><PositionFields block={block}/><div className="prop-field"><span className="prop-label">Photo</span><div className="file-row"><button type="button" className="btn btn-secondary" onClick={pick}>Choose image</button>{p.imageFileName && <span className="file-name">{p.imageFileName}</span>}</div></div><Field label="Name"><input className="prop-input" value={p.name} onChange={e=>u(block.id,{name:e.target.value})}/></Field><Field label="Bio"><textarea className="prop-input prop-textarea" rows={4} value={p.bio} onChange={e=>u(block.id,{bio:e.target.value})}/></Field><Field label="Button label"><input className="prop-input" value={p.buttonLabel} onChange={e=>u(block.id,{buttonLabel:e.target.value})}/></Field><Field label="Button URL"><input className="prop-input" value={p.buttonUrl} onChange={e=>u(block.id,{buttonUrl:e.target.value})}/></Field></>);}
function ServicesListFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const items=Array.isArray(p.items)?p.items:[]; const setItem=(i:number,patch:any)=>u(block.id,{items:items.map((it:any,idx:number)=>idx===i?{...it,...patch}:it)}); return (<><PositionFields block={block}/><div className="prop-group"><div className="prop-group-title">Services</div>{items.map((it:any,i:number)=>(<div key={i} style={{gridColumn:'1 / -1',display:'grid',gap:8}}><Field label={`Title ${i+1}`}><input className="prop-input" value={it.title} onChange={e=>setItem(i,{title:e.target.value})}/></Field><Field label="Text"><textarea className="prop-input prop-textarea" rows={2} value={it.text} onChange={e=>setItem(i,{text:e.target.value})}/></Field><button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{items:items.filter((_:any,j:number)=>j!==i)})}>Remove</button></div>))}<button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{items:[...items,{title:'Service',text:'Description'}]})}>+ Add service</button></div></>);}


function ImageSliderFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const images=Array.isArray(p.images)?p.images:[]; const setImage=(idx:number,patch:any)=>u(block.id,{images:images.map((img:any,i:number)=>i===idx?{...img,...patch}:img)}); const pick=async(idx:number)=>{ if(!window.api?.pickAsset){alert('Image picker is available in the desktop app.');return;} const picked=await window.api.pickAsset('image'); if(picked) setImage(idx,{src:picked.src,fileName:picked.fileName}); }; return (<><PositionFields block={block}/><div className="prop-group"><div className="prop-group-title">Slides</div>{images.map((img:any,i:number)=>(<div key={i} style={{gridColumn:'1 / -1',display:'grid',gap:8}}><div className="file-row"><button type="button" className="btn btn-secondary" onClick={()=>pick(i)}>Choose image {i+1}</button>{img.fileName && <span className="file-name">{img.fileName}</span>}<button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{images:images.filter((_:any,j:number)=>j!==i)})}>Remove</button></div><Field label="Caption"><input className="prop-input" value={img.caption||''} onChange={e=>setImage(i,{caption:e.target.value})}/></Field></div>))}<button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{images:[...images,{src:'',fileName:'',caption:'New slide'}]})}>+ Add slide</button></div></>);}
function ComparisonTableFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Headers (comma separated)"><input className="prop-input" value={p.headers} onChange={e=>u(block.id,{headers:e.target.value})}/></Field><Field label="Rows (one per line, comma separated)"><textarea className="prop-input prop-textarea" rows={6} value={p.rows} onChange={e=>u(block.id,{rows:e.target.value})}/></Field></>);}
function CounterFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Value"><input className="prop-input" value={p.value} onChange={e=>u(block.id,{value:e.target.value})}/></Field><Field label="Label"><input className="prop-input" value={p.label} onChange={e=>u(block.id,{label:e.target.value})}/></Field><Field label="Color"><div className="color-row"><input className="prop-color" type="color" value={p.color} onChange={e=>u(block.id,{color:e.target.value})}/><input className="prop-input" value={p.color} onChange={e=>u(block.id,{color:e.target.value})}/></div></Field></>);}
function CalloutFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Icon"><input className="prop-input" value={p.icon} onChange={e=>u(block.id,{icon:e.target.value})}/></Field><Field label="Title"><input className="prop-input" value={p.title} onChange={e=>u(block.id,{title:e.target.value})}/></Field><Field label="Text"><textarea className="prop-input prop-textarea" rows={4} value={p.text} onChange={e=>u(block.id,{text:e.target.value})}/></Field><Field label="Button label"><input className="prop-input" value={p.buttonLabel} onChange={e=>u(block.id,{buttonLabel:e.target.value})}/></Field><Field label="Button URL"><input className="prop-input" value={p.buttonUrl} onChange={e=>u(block.id,{buttonUrl:e.target.value})}/></Field><Field label="Background"><div className="color-row"><input className="prop-color" type="color" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})}/><input className="prop-input" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})}/></div></Field></>);}
function PdfEmbedFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="PDF URL"><input className="prop-input" value={p.url} onChange={e=>u(block.id,{url:e.target.value})}/></Field><Field label="Height (px)"><input className="prop-input" type="number" min={120} max={1200} value={p.height} onChange={e=>u(block.id,{height:Number(e.target.value)||500})}/></Field></>);}
function CookieNoticeFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Text"><textarea className="prop-input prop-textarea" rows={3} value={p.text} onChange={e=>u(block.id,{text:e.target.value})}/></Field><Field label="Button label"><input className="prop-input" value={p.buttonLabel} onChange={e=>u(block.id,{buttonLabel:e.target.value})}/></Field><Field label="Background"><div className="color-row"><input className="prop-color" type="color" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})}/><input className="prop-input" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})}/></div></Field><Field label="Text color"><div className="color-row"><input className="prop-color" type="color" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})}/><input className="prop-input" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})}/></div></Field></>);}


function BannerFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const pick=async()=>{ if(!window.api?.pickAsset){alert('Image picker is available in the desktop app.');return;} const picked=await window.api.pickAsset('image'); if(picked) u(block.id,{imageSrc:picked.src,imageFileName:picked.fileName}); }; return (<><PositionFields block={block}/><div className="prop-field"><span className="prop-label">Background image</span><div className="file-row"><button type="button" className="btn btn-secondary" onClick={pick}>Choose image</button>{p.imageFileName && <span className="file-name">{p.imageFileName}</span>}<button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{imageSrc:'',imageFileName:''})}>Clear</button></div></div><Field label="Title"><input className="prop-input" value={p.title} onChange={e=>u(block.id,{title:e.target.value})}/></Field><Field label="Subtitle"><textarea className="prop-input prop-textarea" rows={3} value={p.subtitle} onChange={e=>u(block.id,{subtitle:e.target.value})}/></Field><Field label="Button label"><input className="prop-input" value={p.buttonLabel} onChange={e=>u(block.id,{buttonLabel:e.target.value})}/></Field><Field label="Button URL"><input className="prop-input" value={p.buttonUrl} onChange={e=>u(block.id,{buttonUrl:e.target.value})}/></Field><Field label="Height (px)"><input className="prop-input" type="number" min={180} max={900} value={p.height} onChange={e=>u(block.id,{height:Number(e.target.value)||360})}/></Field><Field label="Text color"><div className="color-row"><input className="prop-color" type="color" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})}/><input className="prop-input" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})}/></div></Field></>);}
function SplitSectionFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const pick=async()=>{ if(!window.api?.pickAsset){alert('Image picker is available in the desktop app.');return;} const picked=await window.api.pickAsset('image'); if(picked) u(block.id,{imageSrc:picked.src,imageFileName:picked.fileName}); }; return (<><PositionFields block={block}/><div className="prop-field"><span className="prop-label">Image</span><div className="file-row"><button type="button" className="btn btn-secondary" onClick={pick}>Choose image</button>{p.imageFileName && <span className="file-name">{p.imageFileName}</span>}</div></div><Field label="Image side"><select className="prop-input" value={p.imageSide} onChange={e=>u(block.id,{imageSide:e.target.value})}><option value="left">Left</option><option value="right">Right</option></select></Field><Field label="Title"><input className="prop-input" value={p.title} onChange={e=>u(block.id,{title:e.target.value})}/></Field><Field label="Text"><textarea className="prop-input prop-textarea" rows={5} value={p.text} onChange={e=>u(block.id,{text:e.target.value})}/></Field><Field label="Button label"><input className="prop-input" value={p.buttonLabel} onChange={e=>u(block.id,{buttonLabel:e.target.value})}/></Field><Field label="Button URL"><input className="prop-input" value={p.buttonUrl} onChange={e=>u(block.id,{buttonUrl:e.target.value})}/></Field><Field label="Background"><div className="color-row"><input className="prop-color" type="color" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})}/><input className="prop-input" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})}/></div></Field></>);}
function FeatureGridFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const items=Array.isArray(p.items)?p.items:[]; const setItem=(i:number,patch:any)=>u(block.id,{items:items.map((it:any,idx:number)=>idx===i?{...it,...patch}:it)}); return (<><PositionFields block={block}/><Field label="Columns"><select className="prop-input" value={p.columns} onChange={e=>u(block.id,{columns:Number(e.target.value)})}><option value={2}>2</option><option value={3}>3</option><option value={4}>4</option></select></Field><div className="prop-group"><div className="prop-group-title">Features</div>{items.map((it:any,i:number)=>(<div key={i} style={{gridColumn:'1 / -1',display:'grid',gap:8}}><Field label="Icon"><input className="prop-input" value={it.icon} onChange={e=>setItem(i,{icon:e.target.value})}/></Field><Field label="Title"><input className="prop-input" value={it.title} onChange={e=>setItem(i,{title:e.target.value})}/></Field><Field label="Text"><textarea className="prop-input prop-textarea" rows={2} value={it.text} onChange={e=>setItem(i,{text:e.target.value})}/></Field><button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{items:items.filter((_:any,j:number)=>j!==i)})}>Remove</button></div>))}<button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{items:[...items,{icon:'★',title:'Feature',text:'Description'}]})}>+ Add feature</button></div></>);}
function CallNowButtonFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Label"><input className="prop-input" value={p.label} onChange={e=>u(block.id,{label:e.target.value})}/></Field><Field label="Phone"><input className="prop-input" value={p.phone} onChange={e=>u(block.id,{phone:e.target.value})}/></Field><AlignField value={p.align} onChange={v=>u(block.id,{align:v})}/><Field label="Background"><div className="color-row"><input className="prop-color" type="color" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})}/><input className="prop-input" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})}/></div></Field><Field label="Text color"><div className="color-row"><input className="prop-color" type="color" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})}/><input className="prop-input" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})}/></div></Field></>);}
function EmailButtonFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Label"><input className="prop-input" value={p.label} onChange={e=>u(block.id,{label:e.target.value})}/></Field><Field label="Email"><input className="prop-input" value={p.email} onChange={e=>u(block.id,{email:e.target.value})}/></Field><Field label="Subject"><input className="prop-input" value={p.subject} onChange={e=>u(block.id,{subject:e.target.value})}/></Field><AlignField value={p.align} onChange={v=>u(block.id,{align:v})}/><Field label="Background"><div className="color-row"><input className="prop-color" type="color" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})}/><input className="prop-input" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})}/></div></Field><Field label="Text color"><div className="color-row"><input className="prop-color" type="color" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})}/><input className="prop-input" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})}/></div></Field></>);}
function EventCardFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Title"><input className="prop-input" value={p.title} onChange={e=>u(block.id,{title:e.target.value})}/></Field><Field label="Date"><input className="prop-input" value={p.date} onChange={e=>u(block.id,{date:e.target.value})} placeholder="2026-01-01"/></Field><Field label="Time"><input className="prop-input" value={p.time} onChange={e=>u(block.id,{time:e.target.value})}/></Field><Field label="Location"><input className="prop-input" value={p.location} onChange={e=>u(block.id,{location:e.target.value})}/></Field><Field label="Description"><textarea className="prop-input prop-textarea" rows={4} value={p.description} onChange={e=>u(block.id,{description:e.target.value})}/></Field><Field label="Button label"><input className="prop-input" value={p.buttonLabel} onChange={e=>u(block.id,{buttonLabel:e.target.value})}/></Field><Field label="Button URL"><input className="prop-input" value={p.buttonUrl} onChange={e=>u(block.id,{buttonUrl:e.target.value})}/></Field></>);}
function SkillBarsFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const items=Array.isArray(p.items)?p.items:[]; const setItem=(i:number,patch:any)=>u(block.id,{items:items.map((it:any,idx:number)=>idx===i?{...it,...patch}:it)}); return (<><PositionFields block={block}/><Field label="Color"><div className="color-row"><input className="prop-color" type="color" value={p.color} onChange={e=>u(block.id,{color:e.target.value})}/><input className="prop-input" value={p.color} onChange={e=>u(block.id,{color:e.target.value})}/></div></Field><div className="prop-group"><div className="prop-group-title">Skills</div>{items.map((it:any,i:number)=>(<div key={i} style={{gridColumn:'1 / -1',display:'grid',gap:8}}><Field label="Label"><input className="prop-input" value={it.label} onChange={e=>setItem(i,{label:e.target.value})}/></Field><Field label="Value (%)"><input className="prop-input" type="number" min={0} max={100} value={it.value} onChange={e=>setItem(i,{value:Number(e.target.value)})}/></Field><button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{items:items.filter((_:any,j:number)=>j!==i)})}>Remove</button></div>))}<button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{items:[...items,{label:'Skill',value:75}]})}>+ Add skill</button></div></>);}
function PortfolioCardFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const pick=async()=>{ if(!window.api?.pickAsset){alert('Image picker is available in the desktop app.');return;} const picked=await window.api.pickAsset('image'); if(picked) u(block.id,{imageSrc:picked.src,imageFileName:picked.fileName}); }; return (<><PositionFields block={block}/><div className="prop-field"><span className="prop-label">Image</span><div className="file-row"><button type="button" className="btn btn-secondary" onClick={pick}>Choose image</button>{p.imageFileName && <span className="file-name">{p.imageFileName}</span>}</div></div><Field label="Category"><input className="prop-input" value={p.category} onChange={e=>u(block.id,{category:e.target.value})}/></Field><Field label="Title"><input className="prop-input" value={p.title} onChange={e=>u(block.id,{title:e.target.value})}/></Field><Field label="Description"><textarea className="prop-input prop-textarea" rows={4} value={p.description} onChange={e=>u(block.id,{description:e.target.value})}/></Field>
  <WidgetTextField label="Link text" value={p.linkLabel ?? 'View project →'} onChange={(linkLabel) => u(block.id, { linkLabel })} />
  <PageLinkField label="Project destination" value={p.url || ''} onChange={(v)=>u(block.id,{url:v})} /></>);}
function BlogPostCardFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const pick=async()=>{ if(!window.api?.pickAsset){alert('Image picker is available in the desktop app.');return;} const picked=await window.api.pickAsset('image'); if(picked) u(block.id,{imageSrc:picked.src,imageFileName:picked.fileName}); }; return (<><PositionFields block={block}/><div className="prop-field"><span className="prop-label">Cover image</span><div className="file-row"><button type="button" className="btn btn-secondary" onClick={pick}>Choose image</button>{p.imageFileName && <span className="file-name">{p.imageFileName}</span>}</div></div><Field label="Date"><input className="prop-input" value={p.date} onChange={e=>u(block.id,{date:e.target.value})}/></Field><Field label="Title"><input className="prop-input" value={p.title} onChange={e=>u(block.id,{title:e.target.value})}/></Field><Field label="Excerpt"><textarea className="prop-input prop-textarea" rows={4} value={p.excerpt} onChange={e=>u(block.id,{excerpt:e.target.value})}/></Field>
  <WidgetTextField label="Link text" value={p.linkLabel ?? 'Read more →'} onChange={(linkLabel) => u(block.id, { linkLabel })} />
  <PageLinkField label="Link destination" value={p.url || ''} onChange={(v)=>u(block.id,{url:v})} /></>);}
function AuthorBoxFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const pick=async()=>{ if(!window.api?.pickAsset){alert('Image picker is available in the desktop app.');return;} const picked=await window.api.pickAsset('image'); if(picked) u(block.id,{imageSrc:picked.src,imageFileName:picked.fileName}); }; return (<><PositionFields block={block}/><div className="prop-field"><span className="prop-label">Photo</span><div className="file-row"><button type="button" className="btn btn-secondary" onClick={pick}>Choose image</button>{p.imageFileName && <span className="file-name">{p.imageFileName}</span>}</div></div><Field label="Name"><input className="prop-input" value={p.name} onChange={e=>u(block.id,{name:e.target.value})}/></Field><Field label="Bio"><textarea className="prop-input prop-textarea" rows={4} value={p.bio} onChange={e=>u(block.id,{bio:e.target.value})}/></Field></>);}
function QuoteWithPhotoFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const pick=async()=>{ if(!window.api?.pickAsset){alert('Image picker is available in the desktop app.');return;} const picked=await window.api.pickAsset('image'); if(picked) u(block.id,{imageSrc:picked.src,imageFileName:picked.fileName}); }; return (<><PositionFields block={block}/><Field label="Quote"><textarea className="prop-input prop-textarea" rows={4} value={p.quote} onChange={e=>u(block.id,{quote:e.target.value})}/></Field><div className="prop-field"><span className="prop-label">Photo</span><div className="file-row"><button type="button" className="btn btn-secondary" onClick={pick}>Choose image</button>{p.imageFileName && <span className="file-name">{p.imageFileName}</span>}</div></div><Field label="Name"><input className="prop-input" value={p.name} onChange={e=>u(block.id,{name:e.target.value})}/></Field><Field label="Role"><input className="prop-input" value={p.role} onChange={e=>u(block.id,{role:e.target.value})}/></Field></>);}
function CouponBannerFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Text"><input className="prop-input" value={p.text} onChange={e=>u(block.id,{text:e.target.value})}/></Field><Field label="Code"><input className="prop-input" value={p.code} onChange={e=>u(block.id,{code:e.target.value})}/></Field><Field label="Background"><div className="color-row"><input className="prop-color" type="color" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})}/><input className="prop-input" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})}/></div></Field><Field label="Text color"><div className="color-row"><input className="prop-color" type="color" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})}/><input className="prop-input" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})}/></div></Field></>);}

function BackToTopFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Label"><input className="prop-input" value={p.label} onChange={e=>u(block.id,{label:e.target.value})}/></Field><Field label="Background"><div className="color-row"><input className="prop-color" type="color" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})}/><input className="prop-input" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})}/></div></Field><Field label="Text color"><div className="color-row"><input className="prop-color" type="color" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})}/><input className="prop-input" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})}/></div></Field></>);}
function WhatsappFloatFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Phone (numbers only)"><input className="prop-input" value={p.phone} onChange={e=>u(block.id,{phone:e.target.value})}/></Field><Field label="Message"><input className="prop-input" value={p.message} onChange={e=>u(block.id,{message:e.target.value})}/></Field><Field label="Label"><input className="prop-input" value={p.label} onChange={e=>u(block.id,{label:e.target.value})}/></Field></>);}
function DirectionsButtonFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Label"><input className="prop-input" value={p.label} onChange={e=>u(block.id,{label:e.target.value})}/></Field><Field label="Address / place"><input className="prop-input" value={p.address} onChange={e=>u(block.id,{address:e.target.value})} placeholder="City, street..."/></Field><AlignField value={p.align} onChange={v=>u(block.id,{align:v})}/><Field label="Background"><div className="color-row"><input className="prop-color" type="color" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})}/><input className="prop-input" value={p.bgColor} onChange={e=>u(block.id,{bgColor:e.target.value})}/></div></Field><Field label="Text color"><div className="color-row"><input className="prop-color" type="color" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})}/><input className="prop-input" value={p.textColor} onChange={e=>u(block.id,{textColor:e.target.value})}/></div></Field></>);}
function ShareButtonsFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); return (<><PositionFields block={block}/><Field label="Title"><input className="prop-input" value={p.title} onChange={e=>u(block.id,{title:e.target.value})}/></Field><Field label="URL to share"><input className="prop-input" value={p.url} onChange={e=>u(block.id,{url:e.target.value})} placeholder="https://..."/></Field><AlignField value={p.align} onChange={v=>u(block.id,{align:v})}/></>);}
function PriceMenuFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const items=Array.isArray(p.items)?p.items:[]; const setItem=(i:number,patch:any)=>u(block.id,{items:items.map((it:any,idx:number)=>idx===i?{...it,...patch}:it)}); return (<><PositionFields block={block}/><Field label="Title"><input className="prop-input" value={p.title} onChange={e=>u(block.id,{title:e.target.value})}/></Field><div className="prop-group"><div className="prop-group-title">Items</div>{items.map((it:any,i:number)=>(<div key={i} style={{gridColumn:'1 / -1',display:'grid',gap:8}}><Field label="Name"><input className="prop-input" value={it.name} onChange={e=>setItem(i,{name:e.target.value})}/></Field><Field label="Price"><input className="prop-input" value={it.price} onChange={e=>setItem(i,{price:e.target.value})}/></Field><Field label="Description"><input className="prop-input" value={it.description||''} onChange={e=>setItem(i,{description:e.target.value})}/></Field><button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{items:items.filter((_:any,j:number)=>j!==i)})}>Remove</button></div>))}<button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{items:[...items,{name:'New item',price:'€0',description:''}]})}>+ Add item</button></div></>);}
function InfoListFields({block}:{block:AnyBlock}){const p:any=block.props; const u=useEditorStore(s=>s.updateBlock); const items=Array.isArray(p.items)?p.items:[]; const setItem=(i:number,patch:any)=>u(block.id,{items:items.map((it:any,idx:number)=>idx===i?{...it,...patch}:it)}); return (<><PositionFields block={block}/><Field label="Title"><input className="prop-input" value={p.title} onChange={e=>u(block.id,{title:e.target.value})}/></Field><div className="prop-group"><div className="prop-group-title">Items</div>{items.map((it:any,i:number)=>(<div key={i} style={{gridColumn:'1 / -1',display:'grid',gap:8}}><Field label="Icon"><input className="prop-input" value={it.icon} onChange={e=>setItem(i,{icon:e.target.value})}/></Field><Field label="Label"><input className="prop-input" value={it.label} onChange={e=>setItem(i,{label:e.target.value})}/></Field><Field label="Value"><input className="prop-input" value={it.value} onChange={e=>setItem(i,{value:e.target.value})}/></Field><button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{items:items.filter((_:any,j:number)=>j!==i)})}>Remove</button></div>))}<button type="button" className="btn btn-secondary" onClick={()=>u(block.id,{items:[...items,{icon:'•',label:'Label',value:'Value'}]})}>+ Add item</button></div></>);}


function WidgetTextField({ label, value, onChange, multiline = false }: {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}) {
  return (
    <Field label={label}>
      {multiline
        ? <textarea className="prop-input prop-textarea" rows={3} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
        : <input className="prop-input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />}
    </Field>
  );
}

function WidgetImageFields({ image, onChange }: { image: WidgetItemContent; onChange: (patch: WidgetItemContent) => void }) {
  const pickImage = async () => {
    if (!window.api?.pickAsset) {
      alert('Image picker is available in the desktop app.');
      return;
    }
    const picked = await window.api.pickAsset('image');
    if (picked) onChange({ imageSrc: picked.src, imageFileName: picked.fileName });
  };

  return (
    <>
      <div className="prop-field">
        <span className="prop-label">Image</span>
        <div className="file-row">
          <button type="button" className="btn btn-secondary" onClick={pickImage}>Choose image…</button>
          {image.imageFileName && <span className="file-name" title={image.imageFileName}>{image.imageFileName}</span>}
          {(image.imageSrc || image.imageFileName) && (
            <button type="button" className="btn btn-ghost" onClick={() => onChange({ imageSrc: '', imageFileName: '' })}>Clear image</button>
          )}
        </div>
      </div>
      <WidgetTextField label="Image alt text" value={image.imageAlt} onChange={(imageAlt) => onChange({ imageAlt })} />
    </>
  );
}

function GenericWidgetFields({ block, widget }: { block: AnyBlock; widget: WidgetDef }) {
  const p = block.props as CommonWidgetProps;
  const update = useEditorStore((s) => s.updateBlock);
  const blocks = useEditorStore((s) => s.blocks);
  const setContent = (patch: Partial<CommonWidgetProps>) => update(block.id, patch);
  const items = Array.isArray(p.items) ? p.items : [];
  const samples = widget.defaults.items ?? [];
  const hasItemField = (field: keyof WidgetItemContent) => [...samples, ...items].some((item) => field in item);
  const setItem = (index: number, patch: WidgetItemContent) => {
    const currentBlock = useEditorStore.getState().blocks.find((candidate) => candidate.id === block.id);
    const currentItems = (currentBlock?.props as CommonWidgetProps | undefined)?.items;
    if (!currentItems || currentItems[index] !== items[index]) return;
    setContent({ items: currentItems.map((item, i) => i === index ? { ...item, ...patch } : item) });
  };
  const mediaItemLabel = block.type === 'videoGallery' ? 'Video URL' : ['audioPlaylist', 'soundboard'].includes(block.type) ? 'Audio URL' : '';
  const showSecondary = 'secondaryLabel' in widget.defaults || p.secondaryLabel !== undefined || p.secondaryUrl !== undefined;
  const topMediaLabel = widget.kind === 'embed' ? 'Embed or source URL'
    : block.type === 'backgroundVideoSection' || block.type === 'videoGallery' ? 'Video URL' : 'Audio URL';
  const pickGenericAsset = async (kind: 'image' | 'video') => {
    if (!window.api?.pickAsset) { alert(`${kind === 'image' ? 'Image' : 'Video'} picker is available in the desktop app.`); return; }
    const picked = await window.api.pickAsset(kind);
    if (picked) setContent(kind === 'image'
      ? { imageSrc: picked.src, imageFileName: picked.fileName }
      : { url: picked.src, fileName: picked.fileName });
  };
  const pickItemVideo = async (index: number) => {
    if (!window.api?.pickAsset) { alert('Video picker is available in the desktop app.'); return; }
    const picked = await window.api.pickAsset('video');
    if (picked) setItem(index, { url: picked.src, fileName: picked.fileName });
  };

  return (
    <>
      <WidgetTextField label="Title" value={p.title ?? widget.label} onChange={(title) => setContent({ title })} />
      <WidgetTextField label="Subtitle" value={p.subtitle} onChange={(subtitle) => setContent({ subtitle })} />
      <WidgetTextField label="Text" value={p.text} multiline onChange={(text) => setContent({ text })} />
      {['form','signup'].includes(WIDGET_DESIGNS[block.type]) && <WidgetTextField label="Form recipient (email, optional)" value={p.emailTo} onChange={emailTo=>setContent({emailTo})} />}
      {DOWNLOAD_WIDGETS.includes(block.type) && <AssetUploadField kind="file" fileName={p.fileName} onChange={(buttonUrl, fileName) => setContent({ buttonUrl, fileName })} />}
      {block.type === 'youtubeEmbed' && <>
        <Field label="Start at (seconds)"><input className="prop-input" type="number" min={0} max={86400} value={p.startSeconds ?? youtubeVideo(p.url)?.start ?? 0} onChange={e => setContent({ startSeconds: Math.max(0, Math.min(86400, Number(e.target.value) || 0)) })} /></Field>
        <Field label="Video format"><select className="prop-input" value={p.aspect || 'landscape'} onChange={e => setContent({ aspect: e.target.value })}><option value="landscape">Landscape · 16:9</option><option value="portrait">Shorts · 9:16</option></select></Field>
        {([['controls', 'Show player controls'], ['autoplay', 'Autoplay'], ['muted', 'Start muted'], ['loop', 'Loop video']] as const).map(([key, label]) => <Field key={key} label={label}><input type="checkbox" checked={key === 'controls' ? p[key] !== false : !!p[key]} onChange={e => setContent({ [key]: e.target.checked })} /></Field>)}
        <div className="prop-help">Supports watch, Shorts, live and youtu.be links. Upload an image below for a custom video cover. Autoplay may require muted playback.</div>
      </>}
      {AUDIO_WIDGETS.includes(block.type) && <>
        {!['audioPlaylist', 'soundboard'].includes(block.type) && <AssetUploadField kind="audio" fileName={p.fileName} onChange={(url, fileName) => setContent({ url, fileName })} />}
        <Field label="Initial volume (%)"><input className="prop-input" type="number" min={0} max={100} value={p.volume ?? 80} onChange={e => setContent({ volume: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })} /></Field>
        {block.type !== 'audioPlaylist' && <Field label="Loop audio"><input type="checkbox" checked={!!p.loop} onChange={e => setContent({ loop: e.target.checked })} /></Field>}
      </>}
      {CHART_WIDGETS.includes(block.type) && <WidgetTextField label="Value unit (€, %, visitors…)" value={p.unit ?? (block.type === 'barChart' ? '%' : '')} onChange={unit => setContent({ unit })} />}
      {block.type === 'spotlightCard' && <Field label="3D tilt strength"><input className="prop-input" type="range" min={0} max={20} value={p.tilt ?? 10} onChange={e => setContent({ tilt: Number(e.target.value) })} /></Field>}
      {block.type === 'auroraPortal' && <>
        <Field label="Number of stars"><input className="prop-input" type="range" min={20} max={160} value={p.particles ?? 70} onChange={e => setContent({ particles: Number(e.target.value) })} /></Field>
        <Field label="Animation speed"><input className="prop-input" type="range" min={.1} max={3} step={.1} value={p.speed ?? 1} onChange={e => setContent({ speed: Number(e.target.value) })} /></Field>
        <div className="prop-help">Move the pointer to connect the stars. Tap an empty area to create a ripple. Respects reduced-motion preferences.</div>
      </>}
      {block.type === 'neonSketch' && <>
        <Field label="Initial ink color"><input className="prop-color" type="color" value={p.inkColor || '#22d3ee'} onChange={e => setContent({inkColor:e.target.value})}/></Field>
        <Field label="Initial brush size"><input className="prop-input" type="range" min={1} max={24} value={p.brushSize ?? 4} onChange={e => setContent({brushSize:Number(e.target.value)})}/></Field>
        <Field label="Mirror drawing by default"><input type="checkbox" checked={p.mirror !== false} onChange={e => setContent({mirror:e.target.checked})}/></Field>
        <Field label="Neon glow"><input type="checkbox" checked={p.glow !== false} onChange={e => setContent({glow:e.target.checked})}/></Field>
        <p className="prop-help">Visitors can draw, undo, clear and save PNG art. Drawings are temporary and are not saved in the project.</p>
      </>}
      {block.type === 'focusGarden' && <Field label="Focus session (minutes)"><input className="prop-input" type="number" min={1} max={120} value={p.focusMinutes ?? 5} onChange={e => setContent({focusMinutes:Math.max(1,Math.min(120,Number(e.target.value)||1))})}/></Field>}
       {['orbitalDeck','prismCards','luckyWheel'].includes(block.type) && <p className="prop-help">{block.type === 'orbitalDeck' ? 'Add up to 12 cards below. Customize their images, colors, titles, descriptions and optional links.' : block.type === 'prismCards' ? 'Each item is a two-sided card: title/subtitle on the front, description on the back. Up to 12 cards.' : 'Add 2–12 choices. Each spin selects one randomly. Not intended for prize draws.'}</p>}
      {block.type === 'dinosaurGame' && <>
        <Field label="Difficulty"><select className="prop-input" value={p.difficulty || 'normal'} onChange={e => setContent({ difficulty: e.target.value })}><option value="easy">Easy</option><option value="normal">Normal</option><option value="hard">Hard</option></select></Field>
        <Field label="Scenery"><select className="prop-input" value={p.scenery || 'sunset'} onChange={e => setContent({ scenery: e.target.value })}><option value="day">Day</option><option value="sunset">Sunset</option><option value="night">Night</option></select></Field>
        <Field label="Runner shirt color"><input className="prop-color" type="color" value={p.runnerColor || '#6366f1'} onChange={e => setContent({ runnerColor: e.target.value })} /></Field>
        <Field label="Double jump"><input type="checkbox" checked={p.doubleJump !== false} onChange={e => setContent({ doubleJump: e.target.checked })} /></Field>
        <Field label="Sound effects initially on"><input type="checkbox" checked={!!p.sound} onChange={e => setContent({ sound: e.target.checked })} /></Field>
        <div className="prop-help">Clear 30 houses to reach €300,000 and win. Record is saved per difficulty on this device. Space / ↑ / tap to jump, P to pause.</div>
      </>}
      {block.type === 'calendarWidget' && <Field label="Initial month"><input className="prop-input" type="date" value={p.date || ''} onChange={(e) => setContent({ date: e.target.value })} /></Field>}
      {block.type === 'toggleSwitch' && <>
        <WidgetTextField label="On label" value={p.buttonLabel} onChange={(buttonLabel) => setContent({ buttonLabel })} />
        <WidgetTextField label="Off label" value={p.secondaryLabel} onChange={(secondaryLabel) => setContent({ secondaryLabel })} />
        <Field label="Initial state"><select className="prop-input" value={p.defaultOn ? 'on' : 'off'} onChange={(e) => setContent({ defaultOn: e.target.value === 'on' })}><option value="off">Off</option><option value="on">On</option></select></Field>
        <WidgetTextField label="Content when on" value={p.onText} multiline onChange={(onText) => setContent({ onText })} />
        <WidgetTextField label="Content when off" value={p.offText} multiline onChange={(offText) => setContent({ offText })} />
        <Field label="Control element (visible when on)"><select className="prop-input" value={p.targetBlockId || ''} onChange={e => setContent({ targetBlockId: e.target.value })}><option value="">None</option>{blocks.filter(b => b.id !== block.id).map(b => <option key={b.id} value={b.id}>{String((b.props as any).title || b.type)} · {b.id}</option>)}</select></Field>
        <Field label="Size"><select className="prop-input" value={p.switchSize || 'medium'} onChange={e => setContent({ switchSize: e.target.value })}><option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option></select></Field>
        <Field label="Remember visitor choice"><input type="checkbox" checked={!!p.rememberState} onChange={e => setContent({ rememberState: e.target.checked })} /></Field>
        <Field label="Disabled"><input type="checkbox" checked={!!p.disabled} onChange={e => setContent({ disabled: e.target.checked })} /></Field>
      </>}
      {block.type === 'searchBar' && <>
        <WidgetTextField label="Search placeholder" value={p.placeholder || 'Search Google…'} onChange={placeholder => setContent({ placeholder })} />
        <Field label="Open results in new tab"><input type="checkbox" checked={p.newTab !== false} onChange={e => setContent({ newTab: e.target.checked })} /></Field>
      </>}
      {block.type === 'recentlyViewed' && <Field label="Maximum pages"><input className="prop-input" type="number" min={1} max={20} value={p.limit || 5} onChange={e => setContent({ limit: Math.max(1, Math.min(20, Number(e.target.value) || 5)) })} /><div className="prop-help">Tracks visits to pages of this site, per browser. The current page is excluded.</div></Field>}
      {('url' in widget.defaults || p.url !== undefined) &&
        <WidgetTextField label={topMediaLabel} value={p.url} onChange={(url) => setContent({ url, fileName: '', ...(block.type === 'youtubeEmbed' ? { startSeconds: undefined } : {}) })} />}
      {block.type === 'viewer360' && <div className="prop-field"><span className="prop-label">360 image</span><div className="file-row"><button type="button" className="btn btn-secondary" onClick={() => void pickGenericAsset('image')}>Choose image</button>{p.imageFileName && <span className="file-name">{p.imageFileName}</span>}</div></div>}
      {(block.type === 'backgroundVideoSection' || block.type === 'videoGallery') && <div className="prop-field"><span className="prop-label">Video file</span><div className="file-row"><button type="button" className="btn btn-secondary" onClick={() => void pickGenericAsset('video')}>Choose video</button>{p.fileName && <span className="file-name">{p.fileName}</span>}</div></div>}
      {block.type !== 'recentlyViewed' && (samples.length > 0 || items.length > 0 || widget.kind === 'list') && (
        <div className="prop-group">
          <div className="prop-group-title">Items</div>
          {items.map((item, i) => (
            <details className="prop-group" key={i} open={i === 0 || undefined}>
              <summary className="prop-group-title">{item.title || item.label || item.name || `Item ${i + 1}`}</summary>
              <WidgetTextField label={`Item ${i + 1} title`} value={item.title ?? item.label ?? item.name} onChange={(title) => setItem(i, { title })} />
              {!CHART_WIDGETS.includes(block.type) && block.type!=='paletteLab' && <WidgetTextField label={block.type==='snippetStudio'?'Code (display only)':'Item text'} value={item.text ?? item.description ?? (item.value === undefined ? undefined : String(item.value))} multiline onChange={(text) => setItem(i, { text })} />}
              {block.type==='paletteLab' && <Field label="Swatch"><input type="color" className="prop-color" value={item.color||'#7353ba'} onChange={e=>setItem(i,{color:e.target.value})}/></Field>}
              {block.type==='terrainAtlas' && (['x','y'] as const).map(axis=><Field key={axis} label={axis==='x'?'Across (%)':'Down (%)'}><input type="range" min="5" max="95" value={item[axis]??50} onChange={e=>setItem(i,{[axis]:Number(e.target.value)})}/></Field>)}
              {CHART_WIDGETS.includes(block.type) && <><Field label="Value"><input className="prop-input" type="number" min={block.type === 'donutChart' ? 0 : undefined} value={item.value ?? 0} onChange={(e) => setItem(i, { value: block.type === 'donutChart' ? Math.max(0, Number(e.target.value) || 0) : Number(e.target.value) || 0 })} /></Field><Field label="Series color"><input className="prop-color" type="color" value={item.color || p.accentColor || '#6366f1'} onChange={(e) => setItem(i, { color: e.target.value })} /></Field></>}
              {['orbitalDeck','prismCards','luckyWheel'].includes(block.type) && <Field label="Card / segment color"><input type="color" className="prop-color" value={item.color || '#818cf8'} onChange={e => setItem(i,{color:e.target.value})}/></Field>}
              {block.type === 'calendarWidget' && <Field label="Event date"><input className="prop-input" type="date" value={item.date || ''} onChange={(e) => setItem(i, { date: e.target.value })} /></Field>}
              {hasItemField('subtitle') &&
                <WidgetTextField label={block.type==='collectionBrowser'?'Filter category':'Item subtitle'} value={item.subtitle} onChange={(subtitle) => setItem(i, { subtitle })} />}
              {hasItemField('caption') &&
                <WidgetTextField label="Caption" value={item.caption} onChange={(caption) => setItem(i, { caption })} />}
              {(hasItemField('imageSrc') || block.type === 'orbitalDeck') && <WidgetImageFields image={item} onChange={(patch) => setItem(i, patch)} />}
              {['audioPlaylist', 'soundboard'].includes(block.type) && <AssetUploadField kind="audio" fileName={item.fileName} onChange={(url, fileName) => setItem(i, { url, fileName })} />}
              {mediaItemLabel
                ? <><WidgetTextField label={mediaItemLabel} value={item.url} onChange={(url) => setItem(i, { url, fileName: '' })} />{block.type === 'videoGallery' && <div className="file-row"><button type="button" className="btn btn-secondary" onClick={() => void pickItemVideo(i)}>Choose video file</button>{item.fileName && <span className="file-name">{item.fileName}</span>}</div>}</>
                : widget.category!=='Interactive' && ![...CHART_WIDGETS,'orbitalDeck','prismCards','luckyWheel'].includes(block.type) && <PageLinkField label="Item link" value={item.url ?? ''} onChange={(url) => setItem(i, { url })} />}
              {(hasItemField('buttonLabel') || hasItemField('buttonUrl') || block.type === 'orbitalDeck') && <>
                <WidgetTextField label="Item button label" value={item.buttonLabel} onChange={(buttonLabel) => setItem(i, { buttonLabel })} />
                <PageLinkField label="Item button destination" value={item.buttonUrl ?? ''} onChange={(buttonUrl) => setItem(i, { buttonUrl })} />
              </>}
              <button type="button" className="btn btn-secondary" onClick={() => setContent({ items: items.filter((_, index) => index !== i) })}>Remove item</button>
            </details>
          ))}
          <button type="button" className="btn btn-secondary" disabled={['orbitalDeck','prismCards','luckyWheel'].includes(block.type) && items.length >= 12} onClick={() => setContent({ items: [...items, { title: `Item ${items.length + 1}` }] })}>+ Add item</button>
        </div>
      )}
      {widget.category!=='Interactive' && <>
      {!['toggleSwitch', 'youtubeEmbed', 'orbitalDeck','prismCards','neonSketch','focusGarden', ...CHART_WIDGETS, ...AUDIO_WIDGETS].includes(block.type) && <WidgetTextField label={block.type === 'recentlyViewed' ? 'Clear history label' : 'Button label'} value={p.buttonLabel} onChange={(buttonLabel) => setContent({ buttonLabel })} />}
      {DOWNLOAD_WIDGETS.includes(block.type)
        ? <WidgetTextField label="File URL" value={p.buttonUrl || ''} onChange={buttonUrl => setContent({ buttonUrl, fileName: '' })} />
        : !['searchBar', 'printPageButton', 'recentlyViewed', 'toggleSwitch', 'youtubeEmbed', 'orbitalDeck','prismCards','neonSketch','focusGarden','luckyWheel', ...CHART_WIDGETS, ...AUDIO_WIDGETS].includes(block.type) && <PageLinkField label="Button destination" value={p.buttonUrl ?? ''} onChange={(buttonUrl) => setContent({ buttonUrl })} />}
      {showSecondary && block.type !== 'toggleSwitch' && <>
        <WidgetTextField label="Second button label" value={p.secondaryLabel} onChange={(secondaryLabel) => setContent({ secondaryLabel })} />
        <PageLinkField label="Second button destination" value={p.secondaryUrl ?? ''} onChange={(secondaryUrl) => setContent({ secondaryUrl })} />
      </>}
      {![...CHART_WIDGETS,'orbitalDeck','prismCards','neonSketch','focusGarden','luckyWheel'].includes(block.type) && <WidgetImageFields image={p} onChange={setContent} />}
      </>}
      <AlignField value={p.align || 'left'} onChange={(align) => setContent({ align })} />
      {([
        ['bgColor', 'Background', '#ffffff'],
        ['textColor', 'Text color', '#1f2937'],
        ['accentColor', 'Accent color', '#2563eb'],
      ] as const).map(([field, label, fallback]) => (
        <Field label={label} key={field}>
          <div className="color-row">
            <input className="prop-color" aria-label={`${label} picker`} type="color" value={p[field] || fallback}
              onChange={(e) => setContent({ [field]: e.target.value })} />
            <input className="prop-input" value={p[field] ?? fallback} onChange={(e) => setContent({ [field]: e.target.value })} />
          </div>
        </Field>
      ))}
      <PositionFields block={block} />
    </>
  );
}

export default function PropertiesPanel() {
  const blocks = useEditorStore((s) => s.blocks);
  const selectedId = useEditorStore((s) => s.selectedId);
  const duplicateBlock = useEditorStore((s) => s.duplicateBlock);
  const removeBlock = useEditorStore((s) => s.removeBlock);
  const bringBlockForward = useEditorStore((s) => s.bringBlockForward);
  const sendBlockBackward = useEditorStore((s) => s.sendBlockBackward);
  const breakpoint = useEditorStore(s => s.editingBreakpoint);
  const source = blocks.find((b) => b.id === selectedId);
  const block = source ? responsiveBlock(source, breakpoint) : null;
  const widget = block ? getCatalogWidget(block.type) : undefined;
  if (block?.componentLink) return <aside className="properties"><div className="properties-body">
    <h2>Linked component instance</h2>
    <p>Edit the master to update its content and appearance everywhere, or detach to edit these widgets independently.</p>
    <button className="btn btn-primary" onClick={() => {
      window.dispatchEvent(new CustomEvent('sitecraft:component-edit', { detail: block.componentLink!.masterId }));
    }}>Edit component master</button>
    <button className="btn btn-ghost" onClick={() => useEditorStore.getState().detachComponent(block.componentLink!.instanceId)}>Detach instance</button>
    <button className="btn btn-ghost" onClick={() => useEditorStore.getState().duplicateSelection()}>Duplicate instance</button>
    <button className="btn btn-danger" onClick={() => useEditorStore.getState().removeSelection()}>Delete instance</button>
  </div></aside>;

  return (
    <aside className="properties">
      <div className="properties-header">
        <h2 className="properties-title">Properties</h2>
        <p className="properties-hint">
          {block ? `Editing: ${block.type}` : 'Page settings (background, music)'}
        </p>
      </div>

      {!block ? (
        <PageSettingsPanel />
      ) : (
        <div className="properties-body">
          <div className="prop-actions-row">
            <button type="button" className="btn btn-secondary" onClick={() => useEditorStore.getState().duplicateSelection()}>Duplicate</button>
            <button type="button" className="btn btn-secondary" onClick={() => useEditorStore.getState().layerSelection('forward')}>Bring forward</button>
            <button type="button" className="btn btn-secondary" onClick={() => useEditorStore.getState().layerSelection('backward')}>Send back</button>
            <button type="button" className="btn btn-danger" onClick={() => useEditorStore.getState().removeSelection()}>Delete</button>
          </div>
          <AppearanceFields block={block} />
          <label><input type="checkbox" checked={block.layoutSpan === 'full'} onChange={event=>useEditorStore.getState().setBlockSpan(block.id,event.target.checked)}/>Full-width row in grid layouts</label>
          <TimelinePanel block={block} />
          <ResponsivePanel block={block} />
          {block.type === 'contactForm' && <FormBuilder block={block} />}
          {block.type === 'customCode' && <fieldset><legend>Custom code</legend>
            <p>Runs in an isolated iframe in canvas and export. Scripts cannot access the editor or parent page. Network requests and form submissions are blocked; HTTPS images are allowed.</p>
            {(['html', 'css', 'js'] as const).map(key => <label key={key}>{key.toUpperCase()}<textarea className="studio-code" spellCheck={false} value={(block.props as any)[key] || ''} onChange={event => useEditorStore.getState().updateBlock(block.id, { [key]: event.target.value })} /></label>)}
            <label>Frame height<input className="prop-input" type="number" min="80" max="3000" value={(block.props as any).height} onChange={event => useEditorStore.getState().updateBlock(block.id, { height: Number(event.target.value) })} /></label>
          </fieldset>}
          <details><summary>Design token overrides</summary>
            <p>Leave empty to inherit the project token.</p>
            {(['primary', 'secondary', 'surface', 'text', 'font', 'radius', 'spacing', 'shadow'] as const).map(key => <label key={key} style={{ display: 'block' }}>{key}
              <input className="prop-input" value={block.tokenOverrides?.[key] ?? ''} onChange={event => {
                const next = { ...block.tokenOverrides };
                if (!event.target.value) delete next[key];
                else (next as any)[key] = key === 'radius' || key === 'spacing' ? Number(event.target.value) : event.target.value;
                useEditorStore.getState().setBlockTokens(block.id, next);
              }} />
            </label>)}
          </details>
          <fieldset><legend>Breakpoint visibility</legend>
            <p>Hidden widgets remain editable on the canvas. Check responsive Preview to see the result.</p>
            {(['mobile', 'tablet'] as const).map(device => <label key={device} style={{ display: 'block' }}>
              <input type="checkbox" checked={block.visibility?.[device] !== false} onChange={event => useEditorStore.getState().setBlockVisibility(block.id, { ...block.visibility, [device]: event.target.checked })} />
              Show on {device} ({device === 'mobile' ? '≤560px' : '561–1024px'})
            </label>)}
          </fieldset>
          {widget && <GenericWidgetFields block={block} widget={widget} />}
          {block.type === 'heading' && <HeadingFields block={block} />}
          {block.type === 'text' && <TextFields block={block} />}
          {block.type === 'image' && <ImageFields block={block} />}
          {block.type === 'video' && <VideoFields block={block} />}
          {block.type === 'button' && <ButtonFields block={block} />}
          {block.type === 'divider' && <DividerFields block={block} />}
          {block.type === 'spacer' && <SpacerFields block={block} />}
          {block.type === 'animatedText' && <AnimatedTextFields block={block} />}
          {block.type === 'list' && <ListFields block={block} />}
          {block.type === 'quote' && <QuoteFields block={block} />}
          {block.type === 'link' && <LinkFields block={block} />}
          {block.type === 'box' && <BoxFields block={block} />}
          {block.type === 'emoji' && <EmojiFields block={block} />}
          {block.type === 'audio' && <AudioFields block={block} />}
          {block.type === 'embed' && <EmbedFields block={block} />}
          {block.type === 'marquee' && <MarqueeFields block={block} />}
          {block.type === 'card' && <CardFields block={block} />}
          {block.type === 'iconText' && <IconTextFields block={block} />}
          {block.type === 'imageCaption' && <ImageCaptionFields block={block} />}
          {block.type === 'gallery' && <GalleryFields block={block} />}
          {block.type === 'faq' && <FaqFields block={block} />}
          {block.type === 'socialLinks' && <SocialLinksFields block={block} />}
          {block.type === 'progressBar' && <ProgressBarFields block={block} />}
          {block.type === 'codeBlock' && <CodeBlockFields block={block} />}
          {block.type === 'navLinks' && <NavLinksFields block={block} />}
          {block.type === 'footer' && <FooterFields block={block} />}
          {block.type === 'featureList' && <FeatureListFields block={block} />}
          {block.type === 'hero' && <HeroFields block={block} />}
          {block.type === 'testimonial' && <TestimonialFields block={block} />}
          {block.type === 'pricing' && <PricingFields block={block} />}
          {block.type === 'stats' && <StatsFields block={block} />}
          {block.type === 'contactForm' && <ContactFormFields block={block} />}
          {block.type === 'ctaBanner' && <CtaBannerFields block={block} />}
          {block.type === 'textDivider' && <TextDividerFields block={block} />}
          {block.type === 'table' && <TableFields block={block} />}
          {block.type === 'announcementBar' && <AnnouncementBarFields block={block} />}
          {block.type === 'teamMember' && <TeamMemberFields block={block} />}
          {block.type === 'alert' && <AlertFields block={block} />}
          {block.type === 'logoCloud' && <LogoCloudFields block={block} />}
          {block.type === 'timeline' && <TimelineFields block={block} />}
          {block.type === 'rating' && <RatingFields block={block} />}
          {block.type === 'businessHours' && <BusinessHoursFields block={block} />}
          {block.type === 'contactDetails' && <ContactDetailsFields block={block} />}
          {block.type === 'imageLink' && <ImageLinkFields block={block} />}
          {block.type === 'newsletter' && <NewsletterFields block={block} />}
          {block.type === 'map' && <MapFields block={block} />}
          {block.type === 'whatsappButton' && <WhatsappButtonFields block={block} />}
          {block.type === 'downloadButton' && <DownloadButtonFields block={block} />}
          {block.type === 'badge' && <BadgeFields block={block} />}
          {block.type === 'sectionTitle' && <SectionTitleFields block={block} />}
          {block.type === 'profileCard' && <ProfileCardFields block={block} />}
          {block.type === 'servicesList' && <ServicesListFields block={block} />}
          {block.type === 'imageSlider' && <ImageSliderFields block={block} />}
          {block.type === 'comparisonTable' && <ComparisonTableFields block={block} />}
          {block.type === 'counter' && <CounterFields block={block} />}
          {block.type === 'callout' && <CalloutFields block={block} />}
          {block.type === 'pdfEmbed' && <PdfEmbedFields block={block} />}
          {block.type === 'cookieNotice' && <CookieNoticeFields block={block} />}
          {block.type === 'banner' && <BannerFields block={block} />}
          {block.type === 'splitSection' && <SplitSectionFields block={block} />}
          {block.type === 'featureGrid' && <FeatureGridFields block={block} />}
          {block.type === 'callNowButton' && <CallNowButtonFields block={block} />}
          {block.type === 'emailButton' && <EmailButtonFields block={block} />}
          {block.type === 'eventCard' && <EventCardFields block={block} />}
          {block.type === 'skillBars' && <SkillBarsFields block={block} />}
          {block.type === 'portfolioCard' && <PortfolioCardFields block={block} />}
          {block.type === 'blogPostCard' && <BlogPostCardFields block={block} />}
          {block.type === 'authorBox' && <AuthorBoxFields block={block} />}
          {block.type === 'quoteWithPhoto' && <QuoteWithPhotoFields block={block} />}
          {block.type === 'couponBanner' && <CouponBannerFields block={block} />}
          {block.type === 'backToTop' && <BackToTopFields block={block} />}
          {block.type === 'whatsappFloat' && <WhatsappFloatFields block={block} />}
          {block.type === 'directionsButton' && <DirectionsButtonFields block={block} />}
          {block.type === 'shareButtons' && <ShareButtonsFields block={block} />}
          {block.type === 'priceMenu' && <PriceMenuFields block={block} />}
          {block.type === 'infoList' && <InfoListFields block={block} />}
          <AnimationField block={block} />
          <MotionField block={block} />
        </div>
      )}
    </aside>
  );
}
