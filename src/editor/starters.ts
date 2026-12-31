import { nanoid } from 'nanoid';
import { defaultProps } from './blockRegistry';
import { defaultMeta } from './projectMeta';
import { darkTokens, lightTokens, type Tokens } from './designTokens';
import type { AnyBlock, BlockType } from '../types/blocks';
import { defaultPageSettings } from '../store/editorStore';

export const THEMES: { name: string; description: string; tokens: Tokens }[] = [
  { name: 'Studio', description: 'Indigo, cool neutrals, crisp system type', tokens: { ...lightTokens } },
  { name: 'Editorial', description: 'Warm paper, ink and classic serif headings', tokens: { ...lightTokens, primary: '#9a3412', secondary: '#57534e', background: '#faf7f0', surface: '#f5f0e5', text: '#292524', headingFont: 'Georgia, serif', radius: 4, shadow: 'none' } },
  { name: 'Botanical', description: 'Forest greens, generous space, soft shapes', tokens: { ...lightTokens, primary: '#166534', secondary: '#a16207', background: '#f7fee7', surface: '#ecfccb', text: '#1a2e05', radius: 24, spacing: 28 } },
  { name: 'Coastal', description: 'Ocean blue with airy surfaces', tokens: { ...lightTokens, primary: '#0369a1', secondary: '#0f766e', background: '#f0f9ff', surface: '#e0f2fe', text: '#0c4a6e', radius: 18 } },
  { name: 'Noir', description: 'High-contrast dark surfaces and violet accents', tokens: { ...darkTokens, primary: '#c4b5fd', secondary: '#f0abfc', radius: 8 } },
  { name: 'Terracotta', description: 'Earthy warmth for food and hospitality', tokens: { ...lightTokens, primary: '#b45309', secondary: '#3f6212', background: '#fffbeb', surface: '#fef3c7', text: '#451a03', headingFont: 'Georgia, serif', radius: 16 } },
];
export const STARTERS = [
  { id: 'portfolio', name: 'Portfolio', theme: 'Studio', title: 'Thoughtful work. Lasting impact.', subtitle: 'Independent designer & creative partner', cards: ['Brand identity', 'Digital experiences', 'Selected projects'] },
  { id: 'agency', name: 'Agency landing', theme: 'Noir', title: 'Big ideas. Built together.', subtitle: 'A creative studio for ambitious brands', cards: ['Strategy', 'Design', 'Development'] },
  { id: 'cafe', name: 'Restaurant / café', theme: 'Terracotta', title: 'Good food. Great company.', subtitle: 'Seasonal ingredients, made with care', cards: ['Our menu', 'Visit us', 'Book a table'] },
  { id: 'event', name: 'Event page', theme: 'Coastal', title: 'A day of ideas and connection.', subtitle: 'Meet the people shaping what comes next', cards: ['The programme', 'Our speakers', 'Reserve your place'] },
  { id: 'product', name: 'Product launch', theme: 'Studio', title: 'Make room for something better.', subtitle: 'Introducing a simpler way to get things done', cards: ['Meet the product', 'Why it matters', 'Get early access'] },
  { id: 'blog', name: 'Personal blog', theme: 'Editorial', title: 'Notes from a curious mind.', subtitle: 'Stories, ideas and things worth sharing', cards: ['Recent writing', 'Favourite places', 'About the author'] },
  { id: 'community', name: 'Community / nonprofit', theme: 'Botanical', title: 'Small actions. Meaningful change.', subtitle: 'Building a better future, together', cards: ['Our mission', 'Our impact', 'Get involved'] },
  { id: 'consultant', name: 'Consultant', theme: 'Coastal', title: 'Clarity for your next chapter.', subtitle: 'Practical guidance for growing organisations', cards: ['Advisory', 'Workshops', 'Book a conversation'] },
];
export function starterProject(id: string) {
  const starter = STARTERS.find(s => s.id === id)!;
  const theme = THEMES.find(t => t.name === starter.theme)!;
  const block = (type: BlockType, props: any = {}): AnyBlock => ({ id: nanoid(10), type, x: 32, y: 32, width: 900, props: { ...defaultProps(type), ...props } }) as AnyBlock;
  const meta = defaultMeta();
  meta.design = { enabled: true, active: starter.theme === 'Noir' ? 'dark' : 'light', both: true, light: { ...theme.tokens }, dark: { ...darkTokens, primary: theme.tokens.primary, headingFont: theme.tokens.headingFont } };
  if (starter.theme === 'Noir') meta.design.dark = { ...theme.tokens };
  const homeId = nanoid(10), aboutId = nanoid(10), contactId = nanoid(10);
  const page = (id: string, name: string, blocks: AnyBlock[]) => ({ id, name, blocks, page: { ...defaultPageSettings, layout: 'stack' as const } });
  return { version: 2, meta, activePageId: homeId, pages: [
    page(homeId, 'Home', [
      block('navLinks', { autoPages: true }),
      block('hero', { title: starter.title, text: starter.subtitle, buttonLabel: 'Get in touch', buttonUrl: `page:${contactId}` }),
      ...starter.cards.map((title, index) => block('card', { title, text: `Tell your story here. Replace this sample content with your own ${title.toLowerCase()} details.`, buttonLabel: 'Learn more', buttonUrl: `page:${aboutId}`, imageSrc: '' })),
      block('testimonial', { text: 'Replace this sample quote with a real testimonial you have permission to publish.', name: 'Sample client', role: 'Your future collaborator' }),
      block('footer', { text: starter.name, links: [{ label: 'Contact', url: `page:${contactId}` }] }),
    ]),
    page(aboutId, 'About', [block('navLinks', { autoPages: true }), block('heading', { text: 'A little about us', level: 1 }), block('text', { text: 'Introduce yourself, your team, or your project. All of these sections are editable SiteCraft widgets.' })]),
    page(contactId, 'Contact', [block('navLinks', { autoPages: true }), block('contactForm', { title: 'Let’s talk', fields: [{ id: 'name', label: 'Name', type: 'text', required: true }, { id: 'email', label: 'Email', type: 'email', required: true }, { id: 'message', label: 'Message', type: 'textarea', required: true }], endpoint: '', email: '' })]),
  ] };
}
