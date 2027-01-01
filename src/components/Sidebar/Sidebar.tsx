import { useState } from 'react';
import { WIDGETS } from '../../editor/blockRegistry';
import { NEW_WIDGETS, LEGACY_ONLY } from '../../editor/widgetCatalog';
import WidgetItem from './WidgetItem';
import type { BlockType } from '../../types/blocks';
import { AUDIO_WIDGETS } from '../../editor/richWidgets';
import Icon from '../UI/Icon';
import ComponentLibrary, { ComponentEditorHost } from '../Components/ComponentLibrary';

type Group = {
  id: string;
  label: string;
  icon: string;
  items: BlockType[];
  children?: { id: string; label: string; items: BlockType[] }[];
};

const extraCats = (() => {
  const order = ['Interactive','Surprises','Layout','Navigation','Marketing','Commerce','Content','Social','Business','Forms','Data','Trust','Events','Portfolio','Utility'];
  const icons: Record<string,string> = {Surprises:'grid',Layout:'layers',Navigation:'navigation',Marketing:'megaphone',Commerce:'cart',Content:'file','Media+':'image',Social:'message',Business:'briefcase',Forms:'mail',Data:'chart',Trust:'shield',Events:'calendar',Portfolio:'user',Utility:'settings'};
  return order.map((name) => ({
    id: 'new-' + name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),
    label: name,
    icon: icons[name] || 'grid',
    items: NEW_WIDGETS.filter(w=>w.category===name&&!LEGACY_ONLY.has(w.type)).map(w=>w.type),
  })).filter((c)=>c.items.length>0);
})();

const GROUPS: Group[] = [
  {
    id: 'text',
    label: 'Text',
    icon: 'text',
    items: ['heading', 'text', 'animatedText', 'list', 'quote', 'link', 'marquee', 'featureList', 'codeBlock', 'customCode', 'sectionTitle', 'badge'],
  },
  {
    id: 'media',
    label: 'Media',
    icon: 'image',
    items: [],
    children: [
      { id: 'visual', label: 'Images & documents', items: ['image', 'imageCaption', 'imageLink', 'gallery', 'imageSlider', 'map', 'pdfEmbed', 'video', ...NEW_WIDGETS.filter(widget => widget.category === 'Media+' && !AUDIO_WIDGETS.includes(widget.type)).map(widget => widget.type)] },
      { id: 'audio', label: 'áudio', items: ['audio', ...NEW_WIDGETS.filter(widget => AUDIO_WIDGETS.includes(widget.type)).map(widget => widget.type)] },
    ],
  },
  {
    id: 'elements',
    label: 'Elements',
    icon: 'grid',
    items: ['button', 'whatsappButton', 'downloadButton', 'callNowButton', 'emailButton', 'directionsButton', 'backToTop', 'whatsappFloat', 'shareButtons', 'hero', 'banner', 'splitSection', 'ctaBanner', 'announcementBar', 'cookieNotice', 'couponBanner', 'testimonial', 'quoteWithPhoto', 'pricing', 'stats', 'counter', 'teamMember', 'profileCard', 'authorBox', 'servicesList', 'featureGrid', 'skillBars', 'callout', 'contactForm', 'newsletter', 'contactDetails', 'businessHours', 'eventCard', 'portfolioCard', 'blogPostCard', 'box', 'card', 'iconText', 'alert', 'logoCloud', 'timeline', 'rating', 'emoji', 'faq', 'socialLinks', 'navLinks', 'progressBar', 'table', 'comparisonTable', 'textDivider', 'priceMenu', 'infoList', 'embed', 'footer', 'divider', 'spacer'],
  },
  ...extraCats,
];

function getWidget(type: BlockType) {
  return WIDGETS.find((w) => w.type === type);
}

export default function Sidebar() {
  const [activeGroup, setActiveGroup] = useState('text');
  const [activeChild, setActiveChild] = useState('visual');
  const [q, setQ] = useState('');

  const renderItems = (types: BlockType[]) => {
    const query = q.trim().toLowerCase();
    const filtered = query ? types.filter((type) => {
      const w = getWidget(type);
      if (!w) return false;
      return w.label.toLowerCase().includes(query) || w.type.toLowerCase().includes(query) || (w.description||'').toLowerCase().includes(query);
    }) : types;
    if (filtered.length === 0) return <p className="sidebar-empty" role="status">No widgets found</p>;
    return (
      <div className="widget-list">
        {filtered.map((type) => {
          const w = getWidget(type);
          return w ? <WidgetItem key={w.type} widget={w} /> : null;
        })}
      </div>
    );
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-heading">
          <h2 className="sidebar-title">Insert</h2>
          <p className="sidebar-hint">Drag a widget to the page</p>
        </div>
        <input className="prop-input sidebar-search" aria-label="Search widgets" placeholder="Search widgets…" value={q} onChange={(e)=>setQ(e.target.value)} />
      </div>

      <div className="sidebar-groups">
        <button className={`sidebar-group-header ${activeGroup === 'components' ? 'is-active' : ''}`} onClick={() => { setQ(''); setActiveGroup('components'); }}><Icon name="layers" />Components</button>
        {GROUPS.map((group) => {
          const hasAny = (group.items.some((type)=>{ const w=getWidget(type); const query=q.trim().toLowerCase(); return !query || (w && (w.label.toLowerCase().includes(query) || w.type.toLowerCase().includes(query) || (w.description||'').toLowerCase().includes(query))); })) || (group.children||[]).some((c)=>c.items.some((type)=>{ const w=getWidget(type); const query=q.trim().toLowerCase(); return !query || (w && (w.label.toLowerCase().includes(query) || w.type.toLowerCase().includes(query) || (w.description||'').toLowerCase().includes(query))); }));
          if (!hasAny) return null;
          return (
            <button
              type="button"
              className={`sidebar-group-header ${activeGroup === group.id ? 'is-active' : ''}`}
              key={group.id}
              onClick={() => setActiveGroup(group.id)}
              aria-pressed={activeGroup === group.id}
            >
                <span className="sidebar-group-icon"><Icon name={group.icon} /></span>
                <span className="sidebar-group-label">{group.label}</span>
            </button>
          );
        })}
      </div>

      <div className="sidebar-widgets">
        {activeGroup === 'components' && !q.trim() && <ComponentLibrary />}
        {q.trim() ? (
          renderItems(GROUPS.flatMap((group) => [...group.items, ...(group.children || []).flatMap((child) => child.items)]))
        ) : (
          <>
            {(GROUPS.find((group) => group.id === activeGroup)?.items || []).length > 0 &&
              renderItems(GROUPS.find((group) => group.id === activeGroup)!.items)}
            {GROUPS.find((group) => group.id === activeGroup)?.children?.length ? (
              <>
                <div className="sidebar-subgroups">
                  {GROUPS.find((group) => group.id === activeGroup)!.children!.map((child) => (
                    <button
                      type="button"
                      key={child.id}
                      className={`sidebar-subgroup-header ${activeChild === child.id ? 'is-active' : ''}`}
                      onClick={() => setActiveChild(child.id)}
                      aria-pressed={activeChild === child.id}
                    >
                      {child.label}
                    </button>
                  ))}
                </div>
                {renderItems(GROUPS.find((group) => group.id === activeGroup)!.children!.find((child) => child.id === activeChild)?.items || [])}
              </>
            ) : null}
          </>
        )}
      </div>
      <ComponentEditorHost />
    </aside>
  );
}
