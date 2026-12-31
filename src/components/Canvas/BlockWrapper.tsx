import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { useDraggable } from '@dnd-kit/core';
import Icon from '../UI/Icon';
import type { AnyBlock, MotionPoint } from '../../types/blocks';
import { useEditorStore } from '../../store/editorStore';
import HeadingBlock from './blocks/HeadingBlock';
import TextBlock from './blocks/TextBlock';
import ImageBlock from './blocks/ImageBlock';
import VideoBlock from './blocks/VideoBlock';
import ButtonBlock from './blocks/ButtonBlock';
import DividerBlock from './blocks/DividerBlock';
import SpacerBlock from './blocks/SpacerBlock';
import AnimatedTextBlock from './blocks/AnimatedTextBlock';
import ListBlock from './blocks/ListBlock';
import QuoteBlock from './blocks/QuoteBlock';
import LinkBlock from './blocks/LinkBlock';
import BoxBlock from './blocks/BoxBlock';
import EmojiBlock from './blocks/EmojiBlock';
import AudioBlock from './blocks/AudioBlock';
import EmbedBlock from './blocks/EmbedBlock';
import MarqueeBlock from './blocks/MarqueeBlock';
import CardBlock from './blocks/CardBlock';
import IconTextBlock from './blocks/IconTextBlock';
import ImageCaptionBlock from './blocks/ImageCaptionBlock';
import GalleryBlock from './blocks/GalleryBlock';
import FaqBlock from './blocks/FaqBlock';
import SocialLinksBlock from './blocks/SocialLinksBlock';
import ProgressBarBlock from './blocks/ProgressBarBlock';
import CodeBlock from './blocks/CodeBlock';
import NavLinksBlock from './blocks/NavLinksBlock';
import FooterBlock from './blocks/FooterBlock';
import FeatureListBlock from './blocks/FeatureListBlock';
import HeroBlock from './blocks/HeroBlock';
import TestimonialBlock from './blocks/TestimonialBlock';
import PricingBlock from './blocks/PricingBlock';
import StatsBlock from './blocks/StatsBlock';
import ContactFormBlock from './blocks/ContactFormBlock';
import CtaBannerBlock from './blocks/CtaBannerBlock';
import TextDividerBlock from './blocks/TextDividerBlock';
import TableBlock from './blocks/TableBlock';
import AnnouncementBarBlock from './blocks/AnnouncementBarBlock';
import TeamMemberBlock from './blocks/TeamMemberBlock';
import AlertBlock from './blocks/AlertBlock';
import LogoCloudBlock from './blocks/LogoCloudBlock';
import TimelineBlock from './blocks/TimelineBlock';
import RatingBlock from './blocks/RatingBlock';
import BusinessHoursBlock from './blocks/BusinessHoursBlock';
import ContactDetailsBlock from './blocks/ContactDetailsBlock';
import ImageLinkBlock from './blocks/ImageLinkBlock';
import NewsletterBlock from './blocks/NewsletterBlock';
import MapBlock from './blocks/MapBlock';
import WhatsappButtonBlock from './blocks/WhatsappButtonBlock';
import DownloadButtonBlock from './blocks/DownloadButtonBlock';
import BadgeBlock from './blocks/BadgeBlock';
import SectionTitleBlock from './blocks/SectionTitleBlock';
import ProfileCardBlock from './blocks/ProfileCardBlock';
import ServicesListBlock from './blocks/ServicesListBlock';
import ImageSliderBlock from './blocks/ImageSliderBlock';
import ComparisonTableBlock from './blocks/ComparisonTableBlock';
import CounterBlock from './blocks/CounterBlock';
import CalloutBlock from './blocks/CalloutBlock';
import PdfEmbedBlock from './blocks/PdfEmbedBlock';
import CookieNoticeBlock from './blocks/CookieNoticeBlock';
import BannerBlock from './blocks/BannerBlock';
import SplitSectionBlock from './blocks/SplitSectionBlock';
import FeatureGridBlock from './blocks/FeatureGridBlock';
import CallNowButtonBlock from './blocks/CallNowButtonBlock';
import EmailButtonBlock from './blocks/EmailButtonBlock';
import EventCardBlock from './blocks/EventCardBlock';
import SkillBarsBlock from './blocks/SkillBarsBlock';
import PortfolioCardBlock from './blocks/PortfolioCardBlock';
import BlogPostCardBlock from './blocks/BlogPostCardBlock';
import AuthorBoxBlock from './blocks/AuthorBoxBlock';
import QuoteWithPhotoBlock from './blocks/QuoteWithPhotoBlock';
import CouponBannerBlock from './blocks/CouponBannerBlock';
import BackToTopBlock from './blocks/BackToTopBlock';
import WhatsappFloatBlock from './blocks/WhatsappFloatBlock';
import DirectionsButtonBlock from './blocks/DirectionsButtonBlock';
import ShareButtonsBlock from './blocks/ShareButtonsBlock';
import PriceMenuBlock from './blocks/PriceMenuBlock';
import InfoListBlock from './blocks/InfoListBlock';
import GenericWidgetBlock from './blocks/GenericWidgetBlock';
import RichWidgetBlock from './blocks/RichWidgetBlock';
import SiteWidgetBlock from './blocks/SiteWidgetBlock';
import DesignedWidgetBlock from './blocks/DesignedWidgetBlock';
import { hasWidgetDesign, foundationVariables } from '../../editor/widgetFoundation';
import { RICH_WIDGETS } from '../../editor/richWidgets';
import { appearanceStyle } from '../../editor/widgetDesign';
import { canvasBoxes, canvasScale, snap } from '../../editor/canvasGeometry';
import { brokenPageLinks } from '../../editor/pageLinks';

type Props = {
  block: AnyBlock;
  isSelected: boolean;
};

function BlockContent({ block }: { block: AnyBlock }) {
  if (RICH_WIDGETS.includes(block.type)) return <RichWidgetBlock block={block} />;
  if (hasWidgetDesign(block.type)) return <DesignedWidgetBlock block={block} />;
  switch (block.type) {
    case 'heading': return <HeadingBlock block={block as any} />;
    case 'text': return <TextBlock block={block as any} />;
    case 'image': return <ImageBlock block={block as any} />;
    case 'video': return <VideoBlock block={block as any} />;
    case 'button': return <ButtonBlock block={block as any} />;
    case 'divider': return <DividerBlock block={block as any} />;
    case 'spacer': return <SpacerBlock block={block as any} />;
    case 'animatedText': return <AnimatedTextBlock block={block as any} />;
    case 'list': return <ListBlock block={block as any} />;
    case 'quote': return <QuoteBlock block={block as any} />;
    case 'link': return <LinkBlock block={block as any} />;
    case 'box': return <BoxBlock block={block as any} />;
    case 'emoji': return <EmojiBlock block={block as any} />;
    case 'audio': return <AudioBlock block={block as any} />;
    case 'embed': return <EmbedBlock block={block as any} />;
    case 'marquee': return <MarqueeBlock block={block as any} />;
    case 'card': return <CardBlock block={block as any} />;
    case 'iconText': return <IconTextBlock block={block as any} />;
    case 'imageCaption': return <ImageCaptionBlock block={block as any} />;
    case 'gallery': return <GalleryBlock block={block as any} />;
    case 'faq': return <FaqBlock block={block as any} />;
    case 'socialLinks': return <SocialLinksBlock block={block as any} />;
    case 'progressBar': return <ProgressBarBlock block={block as any} />;
    case 'codeBlock': return <CodeBlock block={block as any} />;
    case 'navLinks': return <NavLinksBlock block={block as any} />;
    case 'footer': return <FooterBlock block={block as any} />;
    case 'featureList': return <FeatureListBlock block={block as any} />;
    case 'hero': return <HeroBlock block={block as any} />;
    case 'testimonial': return <TestimonialBlock block={block as any} />;
    case 'pricing': return <PricingBlock block={block as any} />;
    case 'stats': return <StatsBlock block={block as any} />;
    case 'contactForm': return <ContactFormBlock block={block as any} />;
    case 'ctaBanner': return <CtaBannerBlock block={block as any} />;
    case 'textDivider': return <TextDividerBlock block={block as any} />;
    case 'table': return <TableBlock block={block as any} />;
    case 'announcementBar': return <AnnouncementBarBlock block={block as any} />;
    case 'teamMember': return <TeamMemberBlock block={block as any} />;
    case 'alert': return <AlertBlock block={block as any} />;
    case 'logoCloud': return <LogoCloudBlock block={block as any} />;
    case 'timeline': return <TimelineBlock block={block as any} />;
    case 'rating': return <RatingBlock block={block as any} />;
    case 'businessHours': return <BusinessHoursBlock block={block as any} />;
    case 'contactDetails': return <ContactDetailsBlock block={block as any} />;
    case 'imageLink': return <ImageLinkBlock block={block as any} />;
    case 'newsletter': return <NewsletterBlock block={block as any} />;
    case 'map': return <MapBlock block={block as any} />;
    case 'whatsappButton': return <WhatsappButtonBlock block={block as any} />;
    case 'downloadButton': return <DownloadButtonBlock block={block as any} />;
    case 'badge': return <BadgeBlock block={block as any} />;
    case 'sectionTitle': return <SectionTitleBlock block={block as any} />;
    case 'profileCard': return <ProfileCardBlock block={block as any} />;
    case 'servicesList': return <ServicesListBlock block={block as any} />;
    case 'imageSlider': return <ImageSliderBlock block={block as any} />;
    case 'comparisonTable': return <ComparisonTableBlock block={block as any} />;
    case 'counter': return <CounterBlock block={block as any} />;
    case 'callout': return <CalloutBlock block={block as any} />;
    case 'pdfEmbed': return <PdfEmbedBlock block={block as any} />;
    case 'cookieNotice': return <CookieNoticeBlock block={block as any} />;
    case 'banner': return <BannerBlock block={block as any} />;
    case 'splitSection': return <SplitSectionBlock block={block as any} />;
    case 'featureGrid': return <FeatureGridBlock block={block as any} />;
    case 'callNowButton': return <CallNowButtonBlock block={block as any} />;
    case 'emailButton': return <EmailButtonBlock block={block as any} />;
    case 'eventCard': return <EventCardBlock block={block as any} />;
    case 'skillBars': return <SkillBarsBlock block={block as any} />;
    case 'portfolioCard': return <PortfolioCardBlock block={block as any} />;
    case 'blogPostCard': return <BlogPostCardBlock block={block as any} />;
    case 'authorBox': return <AuthorBoxBlock block={block as any} />;
    case 'quoteWithPhoto': return <QuoteWithPhotoBlock block={block as any} />;
    case 'couponBanner': return <CouponBannerBlock block={block as any} />;
    case 'backToTop': return <BackToTopBlock block={block as any} />;
    case 'whatsappFloat': return <WhatsappFloatBlock block={block as any} />;
    case 'directionsButton': return <DirectionsButtonBlock block={block as any} />;
    case 'shareButtons': return <ShareButtonsBlock block={block as any} />;
    case 'priceMenu': return <PriceMenuBlock block={block as any} />;
    case 'infoList': return <InfoListBlock block={block as any} />;
    default: return <GenericWidgetBlock block={block as any} />;
  }
}

export default function BlockWrapper({ block, isSelected }: Props) {
  const selectBlock = useEditorStore((s) => s.selectBlock);
  const removeBlock = useEditorStore((s) => s.removeBlock);
  const resizeBlock = useEditorStore((s) => s.resizeBlock);
  const autoLayout = useEditorStore(s => !!s.page.layout && s.page.layout !== 'free');
  const moveLater = useEditorStore(s => s.bringBlockForward);
  const moveEarlier = useEditorStore(s => s.sendBlockBackward);
  const setBlockMotion = useEditorStore((s) => s.setBlockMotion);
  const recordingMotionBlockId = useEditorStore((s) => s.recordingMotionBlockId);
  const isRecordingThis = recordingMotionBlockId === block.id;
  const startWidthRef = useRef<{ startX: number; width: number } | null>(null);
  const motionRecRef = useRef<{ startX: number; startY: number; originX: number; originY: number; startT: number; points: MotionPoint[]; pointerId:number } | null>(null);
  const [isRecDragging, setIsRecDragging] = useState(false);
  const [recordedPoints, setRecordedPoints] = useState<MotionPoint[]>([]);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [blockHeight, setBlockHeight] = useState(0);
  const dragPreview = useEditorStore(s => s.dragPreview);
  const layer = useEditorStore(s => s.blocks.findIndex(b => b.id === block.id));
  const pages = useEditorStore(s => s.pages);
  const broken = brokenPageLinks(block.props, pages);

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: block.id,
    data: { from: 'canvas-block', type: 'block' },
    disabled: isRecordingThis || autoLayout,
  });

  const setWrapperRef = useCallback((node: HTMLDivElement | null) => {
    wrapperRef.current = node;
    setNodeRef(node);
  }, [setNodeRef]);

  useEffect(() => {
    const node = wrapperRef.current;
    if (!node) return;
    const measure = () => setBlockHeight(node.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isRecordingThis && isSelected) return;
    motionRecRef.current = null;
    setIsRecDragging(false);
    setRecordedPoints([]);
  }, [isRecordingThis, isSelected]);

  // playback motion in editor
  const [playOffset, setPlayOffset] = useState({dx:0,dy:0});
  useEffect(() => {
    const m = (block as any).motion;
     if (!m || (block.type === 'button' && (block.props as any).motionTrigger === 'click') || !Array.isArray(m.points) || m.points.length < 2 || isRecordingThis || isRecDragging) {
      setPlayOffset({dx:0,dy:0});
      return;
    }
    const duration = Math.max(300, Number(m.durationMs) || 1000);
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = ((now - start) % duration);
      // find segment
      const pts = m.points;
      let p1 = pts[0], p2 = pts[pts.length-1];
      for (let i=0;i<pts.length-1;i++){
        if (elapsed >= pts[i].t && elapsed <= pts[i+1].t){ p1=pts[i]; p2=pts[i+1]; break; }
      }
      const span = Math.max(1, (p2.t - p1.t));
      const ratio = Math.min(1, Math.max(0, (elapsed - p1.t) / span));
      setPlayOffset({ dx: p1.dx + (p2.dx - p1.dx) * ratio, dy: p1.dy + (p2.dy - p1.dy) * ratio });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [JSON.stringify((block as any).motion || null), isRecordingThis, isRecDragging]);

  const recordOffset = recordedPoints[recordedPoints.length - 1] || { dx: 0, dy: 0 };
  const style: CSSProperties = {
    position: 'absolute',
    left: block.x + (isRecDragging ? recordOffset.dx : playOffset.dx),
    top: block.y + (isRecDragging ? recordOffset.dy : playOffset.dy),
    width: block.width,
    gridColumn: block.layoutSpan === 'full' ? '1 / -1' : undefined,
    ...(autoLayout ? { translate: `${isRecDragging ? recordOffset.dx : playOffset.dx}px ${isRecDragging ? recordOffset.dy : playOffset.dy}px` } : {}),
    transform: dragPreview?.ids.includes(block.id) ? `translate3d(${dragPreview.dx}px, ${dragPreview.dy}px, 0)` : undefined,
    zIndex: isDragging || isRecDragging ? 100000 : layer + 1,
    opacity: isDragging ? 0.85 : 1,
  };

  const onResizePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.preventDefault();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    startWidthRef.current = { startX: e.clientX, width: block.width };
    useEditorStore.getState().beginHistoryGroup();
  };

  const onResizePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!startWidthRef.current) return;
    const dx = (e.clientX - startWidthRef.current.startX) / canvasScale();
    let width = Math.max(120, startWidthRef.current.width + dx);
    const canvas = wrapperRef.current!.parentElement!;
    if (!autoLayout) {
      const result = snap({ x: block.x, y: block.y, width, height: blockHeight }, canvasBoxes().filter(b => b.id !== block.id), canvas.clientWidth, canvas.clientHeight, true);
      width = Math.max(120, width + result.dx);
      useEditorStore.setState({ guides: result.guides });
    }
    resizeBlock(block.id, width);
  };

  const onResizePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!startWidthRef.current) return;
    startWidthRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    useEditorStore.getState().endHistoryGroup();
    useEditorStore.setState({ guides: [] });
  };

  // Pointer coordinates are screen pixels; the recorded path uses canvas pixels.
  const canvasPoint = (e: Pick<PointerEvent, 'clientX' | 'clientY'>) => {
    const canvas = wrapperRef.current!.parentElement!;
    const rect = canvas.getBoundingClientRect();
    const scale = rect.width / canvas.offsetWidth || 1;
    return { x: (e.clientX - rect.left) / scale, y: (e.clientY - rect.top) / scale };
  };

  const onRecordPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isRecordingThis) return;
    if (e.button !== 0 || !e.isPrimary) return;
    if ((e.target as HTMLElement).closest('.block-action-btn') || (e.target as HTMLElement).closest('.resize-handle')) return;
    e.stopPropagation();
    e.preventDefault();
    selectBlock(block.id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const point = canvasPoint(e);
    motionRecRef.current = {
      startX: point.x,
      startY: point.y,
      originX: autoLayout ? e.currentTarget.offsetLeft : block.x,
      originY: autoLayout ? e.currentTarget.offsetTop : block.y,
      startT: performance.now(),
      points: [{dx:0, dy:0, t:0}],
      pointerId: e.pointerId,
    };
    setRecordedPoints([{ dx: 0, dy: 0, t: 0 }]);
    setIsRecDragging(true);
  };

  const onRecordPointerMove = (e: Pick<PointerEvent, 'clientX' | 'clientY' | 'pointerId'>) => {
    const rec = motionRecRef.current;
    if (!rec || !isRecordingThis || rec.pointerId !== e.pointerId) return;
    const point = canvasPoint(e);
    const dx = Math.max(0, Math.round(rec.originX + point.x - rec.startX)) - rec.originX;
    const dy = Math.max(0, Math.round(rec.originY + point.y - rec.startY)) - rec.originY;
    const t = Math.max(0, performance.now() - rec.startT);
    rec.points.push({dx: Math.round(dx), dy: Math.round(dy), t: Math.round(t)});
    setRecordedPoints([...rec.points]);
  };

  const onRecordPointerUp = (e: Pick<PointerEvent, 'clientX' | 'clientY' | 'pointerId' | 'stopPropagation'>) => {
    const rec = motionRecRef.current;
    if (!rec || !isRecordingThis || rec.pointerId !== e.pointerId) return;
    e.stopPropagation();
    onRecordPointerMove(e);
    const wrapper = wrapperRef.current;
    if (wrapper?.hasPointerCapture(e.pointerId)) wrapper.releasePointerCapture(e.pointerId);
    const durationMs = Math.max(300, Math.round(performance.now() - rec.startT));
    if (rec.points.some(point => point.dx !== 0 || point.dy !== 0)) {
      const points = [...rec.points];
      points[points.length - 1] = { ...points[points.length - 1], t: durationMs };
      setBlockMotion(block.id, { points, durationMs });
    }
    motionRecRef.current = null;
    setIsRecDragging(false);
    setRecordedPoints([]);
  };

  const cancelRecordingDrag = () => {
    motionRecRef.current = null;
    setIsRecDragging(false);
    setRecordedPoints([]);
  };

  // Native capture may be unavailable (and fast moves can leave a short widget
  // between frames). Keep a recording gesture alive outside its content box.
  useEffect(() => {
    if (!isRecDragging) return;
    const move = (event: PointerEvent) => { onRecordPointerMove(event); event.stopPropagation(); };
    const up = (event: PointerEvent) => onRecordPointerUp(event);
    const cancel = () => cancelRecordingDrag();
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointercancel', cancel, true);
    window.addEventListener('blur', cancel);
    return () => {
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', cancel, true);
      window.removeEventListener('blur', cancel);
    };
  }, [isRecDragging, isRecordingThis]);

  const trailPoints = isRecDragging ? recordedPoints : block.motion?.points || [];
  const trail = trailPoints.map(point => ({
    x: (autoLayout ? wrapperRef.current?.offsetLeft || 0 : block.x) + (autoLayout ? wrapperRef.current?.offsetWidth || block.width : block.width) / 2 + point.dx,
    y: (autoLayout ? wrapperRef.current?.offsetTop || 0 : block.y) + blockHeight / 2 + point.dy,
  }));
  const trailPath = trail.map(point => `${point.x},${point.y}`).join(' ');
  const anim = (block as any).animation && (block as any).animation !== 'none' ? String((block as any).animation) : '';
  return (
    <>
      {isSelected && trail.length > 0 && <svg className={`motion-trail ${isRecordingThis ? 'is-recording' : ''}`}
        aria-hidden="true" style={{ transform: style.transform }}>
        <polyline className="motion-trail-outline" points={trailPath} />
        <polyline className="motion-trail-line" points={trailPath} />
        <circle className="motion-trail-start" cx={trail[0].x} cy={trail[0].y} r={5} />
        <circle className="motion-trail-end" cx={trail[trail.length - 1].x} cy={trail[trail.length - 1].y} r={4} />
      </svg>}
    <div
      ref={setWrapperRef}
      data-block-id={block.id}
      style={style}
      className={`block-wrapper freeform ${isSelected ? 'is-selected' : ''} ${isDragging ? 'is-dragging' : ''} ${anim && !isDragging && !isRecordingThis ? `sb-anim-${anim}` : ''} ${isRecordingThis ? 'is-recording-motion' : ''}`}
      onMouseDown={(e) => {
        e.stopPropagation();
        if (e.shiftKey) useEditorStore.getState().toggleSelection(block.id);
        else if (!useEditorStore.getState().selectedIds.includes(block.id)) selectBlock(block.id);
      }}
      onPointerDown={isRecordingThis ? onRecordPointerDown : undefined}
      onPointerMove={isRecordingThis ? onRecordPointerMove : undefined}
      onPointerUp={isRecordingThis ? onRecordPointerUp : undefined}
      onPointerCancel={cancelRecordingDrag}
    >
      <div className="block-actions">
        {!isRecordingThis && !autoLayout && (
          <button
            className="block-action-btn drag-handle"
            type="button"
             title="Drag to move"
             aria-label="Drag to move"
            {...attributes}
            {...listeners}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
             <Icon name="grip" />
          </button>
        )}
        {autoLayout && <>
          <button type="button" className="block-action-btn" aria-label="Move earlier" title="Move earlier" onClick={event => { event.stopPropagation(); moveEarlier(block.id); }}><Icon name="up" /></button>
          <button type="button" className="block-action-btn" aria-label="Move later" title="Move later" onClick={event => { event.stopPropagation(); moveLater(block.id); }}><Icon name="down" /></button>
        </>}
        {isRecordingThis && <span className="block-rec-badge">● REC</span>}
         <button
          className="block-action-btn delete"
          type="button"
           title="Delete block"
           aria-label="Delete block"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            if (isSelected) useEditorStore.getState().removeSelection();
            else removeBlock(block.id);
          }}
         >
           <Icon name="trash" />
         </button>
          <span className="block-type-label">{block.type}</span>
          {block.type === 'customCode' && <span className="broken-link-badge"><Icon name="shield" />Custom code · sandboxed</span>}
          {broken.length > 0 && <span className="broken-link-badge" title="A linked page has been removed. Choose a replacement in Properties.">⚠ Broken link</span>}
      </div>
      <SiteWidgetBlock block={block} />
      <div
        className="resize-handle"
        title="Drag to resize width"
        onMouseDown={(e) => e.stopPropagation()}
        onPointerDown={onResizePointerDown}
        onPointerMove={onResizePointerMove}
         onPointerUp={onResizePointerUp}
         onPointerCancel={onResizePointerUp}
         onLostPointerCapture={() => {
           if (startWidthRef.current) {
             startWidthRef.current = null;
             useEditorStore.getState().endHistoryGroup();
             useEditorStore.setState({ guides: [] });
           }
         }}
      />
    </div>
    </>
  );
}
