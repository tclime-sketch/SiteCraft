import { useEffect, useMemo, useRef } from 'react';
import type { AnyBlock } from '../../../types/blocks';
import { renderDesignedWidget } from '../../../editor/designedWidgets';
import { initWidgetFoundation } from '../../../editor/widgetFoundationRuntime';

export default function DesignedWidgetBlock({block}: {block: AnyBlock}) {
  const ref = useRef<HTMLDivElement>(null);
  const html = useMemo(()=>renderDesignedWidget(block),[block.type,block.props]);
  useEffect(()=>{
    if(ref.current) return initWidgetFoundation(ref.current);
  },[html]);
  return <div className="rich-widget-host" ref={ref} onClick={event => {
    if ((event.target as Element).closest('a')) event.preventDefault();
  }} dangerouslySetInnerHTML={{__html:html}} />;
}
