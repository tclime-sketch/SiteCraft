import { useEffect, useMemo, useRef } from 'react';
import type { AnyBlock } from '../../../types/blocks';
import { renderRichWidget } from '../../../editor/richWidgets';
import { initRichWidgets } from '../../../editor/richWidgetRuntime';
import { initHabitationRun } from '../../../editor/habitationRun';
import { initAuroraPortal } from '../../../editor/auroraPortal';
import { initSurpriseWidgets } from '../../../editor/surpriseWidgets';
import '../../../styles/richWidgets.css';
import '../../../styles/surpriseWidgets.css';

export default function RichWidgetBlock({ block }: { block: AnyBlock }) {
  const ref = useRef<HTMLDivElement>(null);
  const html = useMemo(() => renderRichWidget(block), [block.type, block.props]);
  useEffect(() => {
    if (!ref.current) return;
    const cleanups = [initRichWidgets(ref.current, false), initHabitationRun(ref.current), initAuroraPortal(ref.current), initSurpriseWidgets(ref.current)];
    return () => cleanups.forEach(cleanup => cleanup());
  }, [html]);
  return <div className="rich-widget-host" ref={ref} dangerouslySetInnerHTML={{ __html: html }} />;
}
