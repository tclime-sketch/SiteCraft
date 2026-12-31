import { getCatalogWidget, NEW_WIDGETS } from './widgetCatalog';
import { improvedWidgetDefaults } from './widgetDefaults';
import type {
  BlockType,
  ButtonProps,
  HeadingProps,
  ImageProps,
  TextProps,
  VideoProps,
  DividerProps,
  SpacerProps,
  RevealContent,
  ButtonRevealType,
} from '../types/blocks';

export type WidgetDef = {
  type: BlockType;
  label: string;
  icon: string;
  description: string;
};

export const WIDGETS: WidgetDef[] = [
  { type: 'customCode', label: 'Custom Code', icon: '<>', description: 'Sandboxed HTML, CSS and JavaScript' },
  { type: 'heading', label: 'Heading', icon: 'H', description: 'Big title text' },
  { type: 'text', label: 'Text', icon: 'T', description: 'A paragraph of text' },
  { type: 'animatedText', label: 'Animated Text', icon: '✨', description: 'Text with animation' },
  { type: 'image', label: 'Image', icon: '🖼', description: 'A picture' },
  { type: 'video', label: 'Video', icon: '▶', description: 'A video or embed' },
  { type: 'audio', label: 'Audio', icon: '♫', description: 'An audio player' },
  { type: 'button', label: 'Button', icon: '⬚', description: 'A clickable button' },
  { type: 'link', label: 'Link', icon: '🔗', description: 'A clickable link' },
  { type: 'list', label: 'List', icon: '≡', description: 'Bullet or numbered list' },
  { type: 'quote', label: 'Quote', icon: '❝', description: 'A quote or testimonial' },
  { type: 'box', label: 'Box', icon: '▢', description: 'A highlighted box' },
  { type: 'card', label: 'Card', icon: '🃏', description: 'Image + text card' },
  { type: 'iconText', label: 'Icon + Text', icon: '✪', description: 'Icon with title and text' },
  { type: 'imageCaption', label: 'Image+Caption', icon: '🖼', description: 'Image with caption' },
  { type: 'gallery', label: 'Gallery', icon: '▦', description: 'Multiple images' },
  { type: 'faq', label: 'FAQ', icon: '?', description: 'Questions and answers' },
  { type: 'socialLinks', label: 'Social Links', icon: '@', description: 'Row of links' },
  { type: 'progressBar', label: 'Progress Bar', icon: '%', description: 'A progress bar' },
  { type: 'codeBlock', label: 'Code Block', icon: '<>', description: 'Code snippet' },
  { type: 'navLinks', label: 'Nav Links', icon: '☰', description: 'Simple navigation links' },
  { type: 'footer', label: 'Footer', icon: '⬇', description: 'Footer section' },
  { type: 'featureList', label: 'Feature List', icon: '✓', description: 'Checklist / features' },
  { type: 'hero', label: 'Hero', icon: '★', description: 'Big hero section' },
  { type: 'testimonial', label: 'Testimonial', icon: '💬', description: 'Customer testimonial' },
  { type: 'pricing', label: 'Pricing', icon: '$', description: 'Pricing card' },
  { type: 'stats', label: 'Stats', icon: '#', description: 'Key numbers' },
  { type: 'contactForm', label: 'Contact Form', icon: '✉', description: 'Contact form (mailto)' },
  { type: 'ctaBanner', label: 'CTA Banner', icon: '!', description: 'Call to action banner' },
  { type: 'textDivider', label: 'Text Divider', icon: '÷', description: 'Divider with text' },
  { type: 'table', label: 'Table', icon: '▦', description: 'Simple table' },
  { type: 'announcementBar', label: 'Announcement', icon: '📣', description: 'Announcement bar' },
  { type: 'teamMember', label: 'Team Member', icon: '👤', description: 'Team member card' },
  { type: 'alert', label: 'Alert', icon: '!', description: 'Info/success/warning box' },
  { type: 'logoCloud', label: 'Logo Cloud', icon: '◌', description: 'Brand/logo names row' },
  { type: 'timeline', label: 'Timeline', icon: '⋮', description: 'Timeline / steps' },
  { type: 'rating', label: 'Rating', icon: '★', description: 'Star rating' },
  { type: 'businessHours', label: 'Hours', icon: '🕒', description: 'Business hours' },
  { type: 'contactDetails', label: 'Contact Info', icon: '☎', description: 'Contact details' },
  { type: 'imageLink', label: 'Image Link', icon: '🖼', description: 'Clickable image' },
  { type: 'newsletter', label: 'Newsletter', icon: '✉', description: 'Newsletter signup' },
  { type: 'map', label: 'Map', icon: '🗺', description: 'Embedded map' },
  { type: 'whatsappButton', label: 'WhatsApp', icon: '☎', description: 'WhatsApp button' },
  { type: 'downloadButton', label: 'Download', icon: '⬇', description: 'Download button' },
  { type: 'badge', label: 'Badge', icon: '●', description: 'Small badge/label' },
  { type: 'sectionTitle', label: 'Section Title', icon: '§', description: 'Section title + subtitle' },
  { type: 'profileCard', label: 'Profile Card', icon: '👤', description: 'Profile card' },
  { type: 'servicesList', label: 'Services', icon: '☰', description: 'Services list' },
  { type: 'imageSlider', label: 'Image Slider', icon: '🖼', description: 'Simple image slider' },
  { type: 'comparisonTable', label: 'Compare Table', icon: '▦', description: 'Comparison table' },
  { type: 'counter', label: 'Counter', icon: '#', description: 'Big number highlight' },
  { type: 'callout', label: 'Callout', icon: '!', description: 'Callout box with button' },
  { type: 'pdfEmbed', label: 'PDF Embed', icon: '📄', description: 'Embed a PDF' },
  { type: 'cookieNotice', label: 'Cookie Notice', icon: '🍪', description: 'Cookie notice bar' },
  { type: 'banner', label: 'Banner', icon: '▣', description: 'Image background banner' },
  { type: 'splitSection', label: 'Split Section', icon: '◧', description: 'Image + text section' },
  { type: 'featureGrid', label: 'Feature Grid', icon: '▦', description: 'Grid of features' },
  { type: 'callNowButton', label: 'Call Button', icon: '☎', description: 'Call now button' },
  { type: 'emailButton', label: 'Email Button', icon: '✉', description: 'Email button' },
  { type: 'eventCard', label: 'Event Card', icon: '📅', description: 'Event details card' },
  { type: 'skillBars', label: 'Skill Bars', icon: '%', description: 'Skill bars' },
  { type: 'portfolioCard', label: 'Portfolio', icon: '🖼', description: 'Portfolio project card' },
  { type: 'blogPostCard', label: 'Blog Post', icon: '✎', description: 'Blog post card' },
  { type: 'authorBox', label: 'Author Box', icon: '👤', description: 'Author box' },
  { type: 'quoteWithPhoto', label: 'Quote+Photo', icon: '❝', description: 'Testimonial with photo' },
  { type: 'couponBanner', label: 'Coupon', icon: '%', description: 'Promo coupon banner' },
  { type: 'backToTop', label: 'Back to Top', icon: '↑', description: 'Back to top button' },
  { type: 'whatsappFloat', label: 'WA Floating', icon: '💬', description: 'Floating WhatsApp button' },
  { type: 'directionsButton', label: 'Directions', icon: '📍', description: 'Google Maps directions' },
  { type: 'shareButtons', label: 'Share', icon: '↗', description: 'Social share buttons' },
  { type: 'priceMenu', label: 'Price Menu', icon: '€', description: 'Menu / price list' },
  { type: 'infoList', label: 'Info List', icon: 'ℹ', description: 'Icon + info rows' },
  { type: 'emoji', label: 'Emoji', icon: '😊', description: 'A big emoji/icon' },
  { type: 'marquee', label: 'Marquee', icon: '↔', description: 'Scrolling text' },
  { type: 'embed', label: 'Embed', icon: '</>', description: 'Custom HTML/embed code' },
  { type: 'divider', label: 'Divider', icon: '—', description: 'A horizontal line' },
  { type: 'spacer', label: 'Spacer', icon: '↕', description: 'Empty space' },
  ...NEW_WIDGETS.map((w) => ({ type: w.type, label: w.label, icon: w.icon, description: w.description })),
];

function originalRevealProps(type: string): Record<string, any> {
  switch (type) {
    case 'heading':
      return { text: 'New heading', level: 2, align: 'left', color: '#1f2937' } satisfies HeadingProps;
    case 'text':
      return { text: 'Write something here...', align: 'left', color: '#374151', fontSize: 16 } satisfies TextProps;
    case 'image':
      return { src: '', fileName: '', alt: 'Image', width: 80, align: 'center' } satisfies ImageProps;
    case 'video':
      return { src: '', fileName: '', kind: 'file', title: 'Video' } satisfies VideoProps;
    case 'spacer':
      return { height: 40 } satisfies SpacerProps;
    case 'animatedText':
      return { text: 'Animated text!', animation: 'fade', align: 'left', color: '#2563eb', fontSize: 32 };
    case 'list':
      return { items: 'First item\nSecond item\nThird item', ordered: false, color: '#374151', fontSize: 16 };
    case 'quote':
      return { text: 'This is an inspiring quote.', author: 'Someone', color: '#374151' };
    case 'link':
      return { label: 'Visit my link', url: 'https://example.com', align: 'left', color: '#2563eb', fontSize: 18 };
    case 'box':
      return { title: 'Note', text: 'Write something important here.', bgColor: '#eff6ff', textColor: '#1e3a5f', borderColor: '#bfdbfe' };
    case 'emoji':
      return { emoji: '🚀', size: 64, align: 'center' };
    case 'audio':
      return { src: '', fileName: '', title: 'Audio' };
    case 'embed':
      return { code: '<p style="padding:16px;background:#f3f4f6;border-radius:8px;">Custom HTML here</p>', height: 160 };
    case 'marquee':
      return { text: 'Welcome to my website! ✨', color: '#2563eb', speed: 10, fontSize: 20 };
    case 'card':
      return { title: 'Card title', text: 'Write a short description here.', imageSrc: '', imageFileName: '', buttonLabel: 'Learn more', buttonUrl: 'https://example.com', bgColor: '#ffffff' };
    case 'iconText':
      return { icon: '⭐', title: 'Feature title', text: 'Describe this feature here.', align: 'left', color: '#1f2937' };
    case 'imageCaption':
      return { src: '', fileName: '', caption: 'Image caption', width: 100, align: 'center' };
    case 'gallery':
      return { images: [{src:'',fileName:'',alt:''},{src:'',fileName:'',alt:''},{src:'',fileName:'',alt:''}], columns: 3 };
    case 'faq':
      return { items: [{q:'What is this?', a:'Write your answer here.'},{q:'How does it work?', a:'Write your answer here.'}], color: '#1f2937' };
    case 'socialLinks':
      return { items: [{label:'Instagram', url:'https://instagram.com/'},{label:'YouTube', url:'https://youtube.com/'},{label:'Website', url:'https://example.com'}], align: 'center' };
    case 'progressBar':
      return { label: 'Progress', value: 70, color: '#2563eb', bgColor: '#e5e7eb' };
    case 'codeBlock':
      return { code: 'console.log("Hello world");', language: 'Code' };
    case 'navLinks':
      return { items: [{label:'Home', url:'#'},{label:'About', url:'#'},{label:'Contact', url:'#'}], align: 'center', bgColor: '#ffffff', textColor: '#1f2937' };
    case 'footer':
      return { text: '© 2026 My Site. All rights reserved.', links: [{label:'Privacy', url:'#'},{label:'Terms', url:'#'}], bgColor: '#111827', textColor: '#f9fafb' };
    case 'featureList':
      return { items: 'Fast and easy\nNo code needed\nExport ready', color: '#1f2937' };
    case 'hero':
      return { title: 'Build something amazing', subtitle: 'Create a beautiful website in minutes. No code needed.', buttonLabel: 'Get started', buttonUrl: '#', bgColor: '#1e40af', textColor: '#ffffff', align: 'center' };
    case 'testimonial':
      return { quote: 'This made building my site incredibly easy.', name: 'Happy Customer', role: 'Small business owner', color: '#1f2937' };
    case 'pricing':
      return { plan: 'Starter', price: '€9', period: '/month', features: '1 website\nBasic widgets\nEmail support', buttonLabel: 'Choose plan', buttonUrl: '#', highlight: true };
    case 'stats':
      return { items: [{value:'120+',label:'Clients'},{value:'5★',label:'Rating'},{value:'24/7',label:'Support'}], color: '#2563eb' };
    case 'contactForm':
      return { title: 'Contact us', emailTo: 'hello@example.com', buttonLabel: 'Send message', bgColor: '#f8fafc' };
    case 'ctaBanner':
      return { title: 'Ready to start?', text: 'Build your site today.', buttonLabel: 'Contact us', buttonUrl: '#', bgColor: '#2563eb', textColor: '#ffffff' };
    case 'textDivider':
      return { text: 'Section', color: '#6b7280' };
    case 'table':
      return { headers: 'Name, Role, Status', rows: 'Alice, Designer, Active\nBob, Developer, Active' };
    case 'announcementBar':
      return { text: 'New: our website is live!', linkLabel: 'Learn more', linkUrl: '#', bgColor: '#2563eb', textColor: '#ffffff' };
    case 'teamMember':
      return { name: 'Alex Smith', role: 'Founder', bio: 'Short bio goes here.', imageSrc: '', imageFileName: '' };
    case 'alert':
      return { type: 'info', title: 'Heads up', text: 'Write an important message here.' };
    case 'logoCloud':
      return { title: 'Trusted by', logos: 'Acme\nGlobex\nUmbrella\nStark' };
    case 'timeline':
      return { items: [{title:'Step 1', text:'Describe this step.'},{title:'Step 2', text:'Describe this step.'},{title:'Step 3', text:'Describe this step.'}], color:'#2563eb' };
    case 'rating':
      return { title: 'Great service', rating: 5, text: 'Write a short review here.' };
    case 'businessHours':
      return { title: 'Business hours', items: 'Mon-Fri: 9:00 - 18:00\nSaturday: 10:00 - 14:00\nSunday: Closed' };
    case 'contactDetails':
      return { title: 'Contact details', email: 'hello@example.com', phone: '+351 000 000 000', address: 'Street, City, Country' };
    case 'imageLink':
      return { src:'', fileName:'', url:'https://example.com', alt:'Image link', width:100, align:'center' };
    case 'newsletter':
      return { title:'Subscribe to our newsletter', text:'Get updates and news.', buttonLabel:'Subscribe', emailTo:'hello@example.com', bgColor:'#f8fafc' };
    case 'map':
      return { embedUrl:'https://www.google.com/maps?q=Lisbon&output=embed', height:320 };
    case 'whatsappButton':
      return { phone:'351000000000', message:'Hello!', label:'Chat on WhatsApp', align:'left' };
    case 'downloadButton':
      return { label:'Download file', url:'https://example.com/file.pdf', align:'left', bgColor:'#111827', textColor:'#ffffff' };
    case 'badge':
      return { text:'NEW', bgColor:'#dbeafe', textColor:'#1d4ed8', align:'left' };
    case 'sectionTitle':
      return { title:'Section title', subtitle:'A short subtitle goes here.', align:'center', color:'#111827' };
    case 'profileCard':
      return { name:'Your Name', bio:'Short bio about you.', imageSrc:'', imageFileName:'', buttonLabel:'Contact me', buttonUrl:'#' };
    case 'servicesList':
      return { items:[{title:'Service 1', text:'Describe this service.'},{title:'Service 2', text:'Describe this service.'},{title:'Service 3', text:'Describe this service.'}] };
    default:
      return {};
  }
}

export function defaultReveal(type: ButtonRevealType | string): RevealContent {
  return { type: type as ButtonRevealType, props: defaultRevealProps(type) };
}

function originalDefaults(type: BlockType): Record<string, any> {
  switch (type) {
    case 'heading':
      return { text: 'Your heading', level: 1, align: 'left', color: '#1f2937' } satisfies HeadingProps;
    case 'text':
      return {
        text: 'Write your text here. You can change this in the properties panel.',
        align: 'left',
        color: '#374151',
        fontSize: 16,
      } satisfies TextProps;
    case 'image':
      return { src: '', fileName: '', alt: 'Image description', width: 80, align: 'center' } satisfies ImageProps;
    case 'video':
      return { src: '', fileName: '', kind: 'file', title: 'Video' } satisfies VideoProps;
    case 'button':
      return {
        label: 'Click me',
        align: 'left',
        action: 'link',
        url: 'https://example.com',
        bgColor: '#2563eb',
        textColor: '#ffffff',
        clickAnimation: 'none',
        motionTrigger: 'loop',
        reveal: defaultReveal('text'),
      } satisfies ButtonProps;
    case 'divider':
      return { color: '#d1d5db', thickness: 2 } satisfies DividerProps;
    case 'spacer':
      return { height: 40 } satisfies SpacerProps;
    case 'animatedText':
      return { text: 'Animated text!', animation: 'fade', align: 'left', color: '#2563eb', fontSize: 32 };
    case 'list':
      return { items: 'First item\nSecond item\nThird item', ordered: false, color: '#374151', fontSize: 16 };
    case 'quote':
      return { text: 'This is an inspiring quote.', author: 'Someone', color: '#374151' };
    case 'link':
      return { label: 'Visit my link', url: 'https://example.com', align: 'left', color: '#2563eb', fontSize: 18 };
    case 'box':
      return { title: 'Note', text: 'Write something important here.', bgColor: '#eff6ff', textColor: '#1e3a5f', borderColor: '#bfdbfe' };
    case 'emoji':
      return { emoji: '🚀', size: 64, align: 'center' };
    case 'audio':
      return { src: '', fileName: '', title: 'Audio' };
    case 'embed':
      return { code: '<p style="padding:16px;background:#f3f4f6;border-radius:8px;">Custom HTML here</p>', height: 160 };
    case 'marquee':
      return { text: 'Welcome to my website! ✨', color: '#2563eb', speed: 10, fontSize: 20 };
    case 'card':
      return { title: 'Card title', text: 'Write a short description here.', imageSrc: '', imageFileName: '', buttonLabel: 'Learn more', buttonUrl: 'https://example.com', bgColor: '#ffffff' };
    case 'iconText':
      return { icon: '⭐', title: 'Feature title', text: 'Describe this feature here.', align: 'left', color: '#1f2937' };
    case 'imageCaption':
      return { src: '', fileName: '', caption: 'Image caption', width: 100, align: 'center' };
    case 'gallery':
      return { images: [{src:'',fileName:'',alt:''},{src:'',fileName:'',alt:''},{src:'',fileName:'',alt:''}], columns: 3 };
    case 'faq':
      return { items: [{q:'What is this?', a:'Write your answer here.'},{q:'How does it work?', a:'Write your answer here.'}], color: '#1f2937' };
    case 'socialLinks':
      return { items: [{label:'Instagram', url:'https://instagram.com/'},{label:'YouTube', url:'https://youtube.com/'},{label:'Website', url:'https://example.com'}], align: 'center' };
    case 'progressBar':
      return { label: 'Progress', value: 70, color: '#2563eb', bgColor: '#e5e7eb' };
    case 'codeBlock':
      return { code: 'console.log("Hello world");', language: 'Code' };
    case 'navLinks':
      return { items: [{label:'Home', url:'#'},{label:'About', url:'#'},{label:'Contact', url:'#'}], align: 'center', bgColor: '#ffffff', textColor: '#1f2937' };
    case 'footer':
      return { text: '© 2026 My Site. All rights reserved.', links: [{label:'Privacy', url:'#'},{label:'Terms', url:'#'}], bgColor: '#111827', textColor: '#f9fafb' };
    case 'featureList':
      return { items: 'Fast and easy\nNo code needed\nExport ready', color: '#1f2937' };
    case 'hero':
      return { title: 'Build something amazing', subtitle: 'Create a beautiful website in minutes. No code needed.', buttonLabel: 'Get started', buttonUrl: '#', bgColor: '#1e40af', textColor: '#ffffff', align: 'center' };
    case 'testimonial':
      return { quote: 'This made building my site incredibly easy.', name: 'Happy Customer', role: 'Small business owner', color: '#1f2937' };
    case 'pricing':
      return { plan: 'Starter', price: '€9', period: '/month', features: '1 website\nBasic widgets\nEmail support', buttonLabel: 'Choose plan', buttonUrl: '#', highlight: true };
    case 'stats':
      return { items: [{value:'120+',label:'Clients'},{value:'5★',label:'Rating'},{value:'24/7',label:'Support'}], color: '#2563eb' };
    case 'contactForm':
      return { title: 'Contact us', emailTo: 'hello@example.com', buttonLabel: 'Send message', bgColor: '#f8fafc' };
    case 'ctaBanner':
      return { title: 'Ready to start?', text: 'Build your site today.', buttonLabel: 'Contact us', buttonUrl: '#', bgColor: '#2563eb', textColor: '#ffffff' };
    case 'textDivider':
      return { text: 'Section', color: '#6b7280' };
    case 'table':
      return { headers: 'Name, Role, Status', rows: 'Alice, Designer, Active\nBob, Developer, Active' };
    case 'announcementBar':
      return { text: 'New: our website is live!', linkLabel: 'Learn more', linkUrl: '#', bgColor: '#2563eb', textColor: '#ffffff' };
    case 'teamMember':
      return { name: 'Alex Smith', role: 'Founder', bio: 'Short bio goes here.', imageSrc: '', imageFileName: '' };
    case 'alert':
      return { type: 'info', title: 'Heads up', text: 'Write an important message here.' };
    case 'logoCloud':
      return { title: 'Trusted by', logos: 'Acme\nGlobex\nUmbrella\nStark' };
    case 'timeline':
      return { items: [{title:'Step 1', text:'Describe this step.'},{title:'Step 2', text:'Describe this step.'},{title:'Step 3', text:'Describe this step.'}], color:'#2563eb' };
    case 'rating':
      return { title: 'Great service', rating: 5, text: 'Write a short review here.' };
    case 'businessHours':
      return { title: 'Business hours', items: 'Mon-Fri: 9:00 - 18:00\nSaturday: 10:00 - 14:00\nSunday: Closed' };
    case 'contactDetails':
      return { title: 'Contact details', email: 'hello@example.com', phone: '+351 000 000 000', address: 'Street, City, Country' };
    case 'imageLink':
      return { src:'', fileName:'', url:'https://example.com', alt:'Image link', width:100, align:'center' };
    case 'newsletter':
      return { title:'Subscribe to our newsletter', text:'Get updates and news.', buttonLabel:'Subscribe', emailTo:'hello@example.com', bgColor:'#f8fafc' };
    case 'map':
      return { embedUrl:'https://www.google.com/maps?q=Lisbon&output=embed', height:320 };
    case 'whatsappButton':
      return { phone:'351000000000', message:'Hello!', label:'Chat on WhatsApp', align:'left' };
    case 'downloadButton':
      return { label:'Download file', url:'https://example.com/file.pdf', align:'left', bgColor:'#111827', textColor:'#ffffff' };
    case 'badge':
      return { text:'NEW', bgColor:'#dbeafe', textColor:'#1d4ed8', align:'left' };
    case 'sectionTitle':
      return { title:'Section title', subtitle:'A short subtitle goes here.', align:'center', color:'#111827' };
    case 'profileCard':
      return { name:'Your Name', bio:'Short bio about you.', imageSrc:'', imageFileName:'', buttonLabel:'Contact me', buttonUrl:'#' };
    case 'servicesList':
      return { items:[{title:'Service 1', text:'Describe this service.'},{title:'Service 2', text:'Describe this service.'},{title:'Service 3', text:'Describe this service.'}] };
    case 'imageSlider':
      return { images:[{src:'',fileName:'',caption:'Slide 1'},{src:'',fileName:'',caption:'Slide 2'},{src:'',fileName:'',caption:'Slide 3'}] };
    case 'comparisonTable':
      return { headers:'Feature, Basic, Pro', rows:'Support, Email, Priority\nPrice, €9, €29\nUsers, 1, 10' };
    case 'counter':
      return { value:'100+', label:'Happy customers', color:'#2563eb' };
    case 'callout':
      return { icon:'💡', title:'Need help?', text:'We are here to help you.', buttonLabel:'Contact us', buttonUrl:'#', bgColor:'#f0f9ff' };
    case 'pdfEmbed':
      return { url:'https://example.com/file.pdf', height:500 };
    case 'cookieNotice':
      return { text:'This website uses cookies to improve your experience.', buttonLabel:'OK', bgColor:'#111827', textColor:'#ffffff' };
    case 'banner':
      return { title:'Your headline here', subtitle:'A short subtitle over a background image.', buttonLabel:'Learn more', buttonUrl:'#', imageSrc:'', imageFileName:'', height:360, textColor:'#ffffff' };
    case 'splitSection':
      return { title:'About us', text:'Write something about your business here.', buttonLabel:'Read more', buttonUrl:'#', imageSrc:'', imageFileName:'', imageSide:'left', bgColor:'#ffffff' };
    case 'featureGrid':
      return { items:[{icon:'⚡',title:'Fast',text:'Quick and easy.'},{icon:'🎨',title:'Beautiful',text:'Looks professional.'},{icon:'📱',title:'Responsive',text:'Works on mobile.'}], columns:3 };
    case 'callNowButton':
      return { label:'Call now', phone:'+351000000000', align:'left', bgColor:'#16a34a', textColor:'#ffffff' };
    case 'emailButton':
      return { label:'Send email', email:'hello@example.com', subject:'Hello', align:'left', bgColor:'#2563eb', textColor:'#ffffff' };
    case 'eventCard':
      return { title:'Event name', date:'2026-01-01', time:'18:00', location:'Lisbon', description:'Event description here.', buttonLabel:'Register', buttonUrl:'#' };
    case 'skillBars':
      return { items:[{label:'Design',value:90},{label:'Development',value:80},{label:'Marketing',value:70}], color:'#2563eb' };
    case 'portfolioCard':
      return { title:'Project name', category:'Web Design', description:'Short project description.', imageSrc:'', imageFileName:'', url:'#' };
    case 'blogPostCard':
      return { title:'Blog post title', excerpt:'A short excerpt of the post goes here.', date:'2026-01-01', imageSrc:'', imageFileName:'', url:'#' };
    case 'authorBox':
      return { name:'Author Name', bio:'Short author bio goes here.', imageSrc:'', imageFileName:'' };
    case 'quoteWithPhoto':
      return { quote:'Amazing service and great results.', name:'Client Name', role:'CEO', imageSrc:'', imageFileName:'' };
    case 'couponBanner':
      return { text:'Use this code for 10% off:', code:'SAVE10', bgColor:'#fef3c7', textColor:'#92400e' };
    case 'backToTop':
      return { label: '↑ Back to top', bgColor: '#111827', textColor: '#ffffff' };
    case 'whatsappFloat':
      return { phone: '351000000000', message: 'Hello!', label: 'WhatsApp' };
    case 'directionsButton':
      return { label: 'Get directions', address: 'Lisbon, Portugal', align: 'left', bgColor: '#2563eb', textColor: '#ffffff' };
    case 'shareButtons':
      return { title: 'Share this page', url: 'https://example.com', align: 'left' };
    case 'priceMenu':
      return { title: 'Menu', items: [{ name: 'Item one', price: '€10', description: 'Short description' }, { name: 'Item two', price: '€14', description: 'Short description' }, { name: 'Item three', price: '€8', description: 'Short description' }] };
    case 'infoList':
      return { title: 'Info', items: [{ icon: '📍', label: 'Address', value: 'Your address' }, { icon: '📞', label: 'Phone', value: '+351 000 000 000' }, { icon: '✉️', label: 'Email', value: 'hello@example.com' }] };
    default: {
      const widget = getCatalogWidget(type);
      return widget ? structuredClone(widget.defaults) : {};
    }
  }
}

export function defaultRevealProps(type: string): Record<string, any> {
  return improvedWidgetDefaults(type, originalRevealProps(type));
}

export function defaultProps(type: BlockType): Record<string, any> {
  if (type === 'customCode') return { html: '<h2>Hello from your code</h2><button id="hello">Try me</button>', css: 'body { font: 16px system-ui; padding: 24px; }', js: 'document.getElementById("hello").onclick = () => { document.getElementById("hello").textContent = "It works!"; };', height: 260 };
  return improvedWidgetDefaults(type, originalDefaults(type));
}
