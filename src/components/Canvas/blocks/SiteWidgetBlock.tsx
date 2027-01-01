import { useEffect, useMemo, useRef } from 'react';
import type { CSSProperties } from 'react';
import type { AnyBlock } from '../../../types/blocks';
import { editorWidgetHtml } from '../../../editor/serialize';
import { foundationVariables } from '../../../editor/widgetFoundation';
import { initRichWidgets } from '../../../editor/richWidgetRuntime';
import { initHabitationRun } from '../../../editor/habitationRun';
import { initAuroraPortal } from '../../../editor/auroraPortal';
import { initSurpriseWidgets } from '../../../editor/surpriseWidgets';
import { initInteractive } from '../../../editor/interactiveWidgets';
import { initWidgetFoundation } from '../../../editor/widgetFoundationRuntime';
import { initEditorWidget } from '../../../editor/editorWidgetRuntime';
import { navigationBlock } from '../../../editor/pageLinks';
import { useEditorStore } from '../../../store/editorStore';
import { themedBlock, overrideVariables } from '../../../editor/designTokens';
import { initBuiltForms } from '../../../editor/forms';
import { initTimelines } from '../../../editor/timeline';

/** One content root, identical to .sb-placed in Preview/export. No extra boxes. */
export default function SiteWidgetBlock({block}: {block: AnyBlock}) {
  const ref = useRef<HTMLDivElement>(null);
  const pages = useEditorStore(s => s.pages);
  const design = useEditorStore(s => s.meta.design);
  const html = useMemo(() => editorWidgetHtml(themedBlock(navigationBlock(block, pages), design)), [block, pages, design]);
  useEffect(() => {
    if (!ref.current) return;
    const root = ref.current;
    const cleanups = [
      initRichWidgets(root, false), initHabitationRun(root), initAuroraPortal(root),
      initInteractive(root), initSurpriseWidgets(root), initWidgetFoundation(root), initEditorWidget(root, block), initBuiltForms(root, true), initTimelines(root),
    ];
    return () => cleanups.forEach(cleanup => cleanup());
  }, [html, block.id]);
  return <div ref={ref} className="site-widget-content sb-placed sc-widget-root"
    data-site-role={block.siteRole}
    data-widget={block.type} style={{ ...foundationVariables(block), ...overrideVariables(block) } as CSSProperties}
    dangerouslySetInnerHTML={{__html:html}} />;
}
