import type { SVGProps } from 'react';

/* One 24px grid, 1.75 stroke, no icon font or runtime dependency. */
const paths = {
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  code: 'M8 6l-6 6 6 6 M16 6l6 6-6 6 M14 3l-4 18',
  text: 'M4 5h16 M12 5v15 M8 20h8',
  image: 'M3 3h18v18H3z M3 17l6-6 4 4 3-3 5 5 M15 7h.01',
  layers: 'M12 3L2 8l10 5 10-5z M2 12l10 5 10-5 M2 16l10 5 10-5',
  file: 'M5 3h9l5 5v13H5z M14 3v6h5 M8 13h8 M8 17h6',
  home: 'M3 10l9-7 9 7 M5 9v12h14V9 M9 21v-8h6v8',
  search: 'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  settings: 'M9 3h6l1 4 4 1v6l-4 1-1 4H9l-1-4-4-1V8l4-1z M15 11a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  chevron: 'M6 9l6 6 6-6',
  plus: 'M12 5v14 M5 12h14',
  minus: 'M5 12h14',
  record: 'M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
  stop: 'M5 5h14v14H5z',
  close: 'M6 6l12 12 M6 18L18 6',
  copy: 'M9 9h12v12H9z M15 9V3H3v12h6',
  left: 'M19 12H5 M11 6l-6 6 6 6',
  right: 'M5 12h14 M13 6l6 6-6 6',
  up: 'M12 19V5 M6 11l6-6 6 6',
  down: 'M12 5v14 M6 13l6 6 6-6',
  grip: 'M8 5h.01 M16 5h.01 M8 12h.01 M16 12h.01 M8 19h.01 M16 19h.01',
  trash: 'M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7',
  keyboard: 'M2 5h20v14H2z M6 9h.01 M10 9h.01 M14 9h.01 M18 9h.01 M6 13h.01 M10 13h.01 M14 13h.01 M18 13h.01 M7 16h10',
  info: 'M12 11v6 M12 7h.01 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  appearance: 'M12 2a10 10 0 1 0 0 20z M12 2a10 10 0 0 1 0 20',
  audio: 'M9 18V5l12-2v13 M9 18c0 3-6 3-6 0s6-3 6 0 M21 16c0 3-6 3-6 0s6-3 6 0',
  chart: 'M4 3v18h17 M8 16v-4 M13 16V8 M18 16V5',
  mail: 'M3 5h18v14H3z M3 5l9 8 9-8',
  calendar: 'M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18',
  briefcase: 'M3 7h18v14H3z M8 7V3h8v4 M3 12h18 M12 10v4',
  shield: 'M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6z M8 12l3 3 5-6',
  message: 'M3 3h18v14H9l-6 4z M7 8h10 M7 12h6',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-3a8 8 0 0 1 16 0v3',
  cart: 'M2 3h3l3 13h11l3-9H6 M10 21h.01 M18 21h.01',
  navigation: 'M3 6h18 M3 12h18 M3 18h18',
  megaphone: 'M3 9v6h5l12 5V4L8 9z M8 15l2 6',
} as const;

export type IconName = keyof typeof paths;
export default function Icon({ name = 'grid', ...props }: SVGProps<SVGSVGElement> & { name?: string }) {
  return <svg className="ui-icon" width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true" focusable="false" {...props}><path d={paths[name as IconName] || paths.grid} /></svg>;
}

export function paletteIcon(type: string): IconName {
  if (/code/i.test(type)) return 'code';
  if (/audio|sound|music|vinyl/i.test(type)) return 'audio';
  if (/image|gallery|video|media|slider|pdf/i.test(type)) return 'image';
  if (/text|heading|quote|marquee|list|code/i.test(type)) return 'text';
  if (/chart|stats|counter|progress|data/i.test(type)) return 'chart';
  if (/form|email|newsletter|contact/i.test(type)) return 'mail';
  if (/social|comment|chat/i.test(type)) return 'message';
  if (/nav|menu|link/i.test(type)) return 'navigation';
  if (/team|profile|author/i.test(type)) return 'user';
  return 'grid';
}
