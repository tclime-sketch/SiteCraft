import type { BlockType, CommonWidgetProps } from '../types/blocks';
import { improvedWidgetDefaults } from './widgetDefaults';
import { WIDGET_TOKENS } from './widgetFoundation';

export type WidgetKind = 'simple' | 'list' | 'embed' | 'form' | 'media' | 'cta';

export type WidgetDef = {
  type: BlockType;
  label: string;
  icon: string;
  description: string;
  category: 'Interactive' | 'Surprises' | 'Layout' | 'Navigation' | 'Marketing' | 'Commerce' | 'Content' | 'Media+' | 'Social' | 'Business' | 'Forms' | 'Data' | 'Trust' | 'Events' | 'Portfolio' | 'Utility';
  width: number;
  kind: WidgetKind;
  defaults: CommonWidgetProps;
};

const L = (type: BlockType, label: string, icon: string, description: string, category: WidgetDef['category'], width: number, kind: WidgetKind, defaults: CommonWidgetProps = {}): WidgetDef => ({
  type, label, icon, description, category, width, kind,
  defaults: improvedWidgetDefaults(type, {
    title: defaults.title ?? label,
    text: defaults.text ?? '',
    subtitle: defaults.subtitle ?? '',
    imageSrc: '', imageFileName: '',
    buttonLabel: defaults.buttonLabel ?? '',
    buttonUrl: defaults.buttonUrl ?? '',
    align: defaults.align ?? 'left',
    bgColor: defaults.bgColor ?? WIDGET_TOKENS.paper,
    textColor: defaults.textColor ?? WIDGET_TOKENS.ink,
    accentColor: defaults.accentColor ?? WIDGET_TOKENS.accent,
    items: defaults.items ?? [],
    ...defaults,
  }, label),
});

// Keep the full registry for opening, editing and exporting older projects.
export const LEGACY_ONLY = new Set<BlockType>([
  'fileUploadPlaceholder','mapPlaceholder','multiStepForm','searchFilterBar',
  'spacerPreset','formSuccessMessage','formErrorMessage',
  'phoneCopy','emailCopy','eventCountdown','businessFaq','eventFaq',
]);
export const NEW_WIDGETS: WidgetDef[] = [
  L('paletteLab','Palette Lab','◐','Generate, lock and copy colour swatches','Interactive',960,'list',{
    title:'Mix a palette',subtitle:'Colour workshop',text:'Lock a favourite, then shuffle the rest.',
    items:['#14213d','#ed6a5a','#ffbf46','#b7e4c7','#7353ba'].map((color,i)=>({color,title:['Ink','Coral','Honey','Mint','Iris'][i]})),
  }),
  L('snippetStudio','Snippet Studio','{}','Code samples with theme switching, copy and download','Interactive',900,'list',{
    title:'A responsive grid',subtitle:'Code samples',items:[
      {title:'layout.css',text:'.cards {\n  display: grid;\n  gap: 1rem;\n  grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr));\n}'},
      {title:'index.html',text:'<section class="cards">\n  <article>Morning</article>\n  <article>Evening</article>\n</section>'},
    ],
  }),
  L('guideFinder','Guide Finder','⌕','Search and expand answers in a local knowledge base','Interactive',800,'list',{
    title:'How can we help?',items:[{title:'Start a project',text:'Choose a blank page or a starter, then give your project a name.'},{title:'Add content',text:'Drag a widget onto the page. Select it to change its text and appearance.'},{title:'Preview your work',text:'Switch between desktop, tablet and mobile widths before exporting.'}],
  }),
  L('terrainAtlas','Terrain Atlas','△','Explore an illustrated landscape with selectable map notes','Interactive',1000,'list',{
    title:'Explore the valley',items:[{title:'Alder inlet',text:'A quiet curve where the river meets the trees.',x:19,y:68},{title:'North saddle',text:'The narrow divide between two valleys.',x:52,y:32},{title:'High meadow',text:'Open grassland above the last stand of pine.',x:81,y:57}],
  }),
  L('learningPath','Learning Path','✓','Expandable roadmap with a progress checklist','Interactive',820,'list',{
    title:'Your first website',items:[{title:'Structure',text:'Write the page title and a short introduction.'},{title:'Style',text:'Choose a readable type scale and contrasting colours.'},{title:'Test',text:'Check links and keyboard navigation at two screen sizes.'}],
  }),
  L('collectionBrowser','Collection Browser','▦','Filter an image gallery by category and inspect details','Interactive',1000,'list',{
    title:'Selected work',items:['Paper studies','Blue hour','New shapes','Soft light'].map((title,i)=>({title,subtitle:i%2?'Light':'Form',text:'Study '+(i+1),imageSrc:'',imageFileName:'',imageAlt:''})),
  }),
  L('orbitalDeck','Orbital Deck','◉','Explore a 3D gallery with arrows, keyboard or swipe','Surprises',900,'list',{title:'Ideas in orbit.',subtitle:'A DIFFERENT PERSPECTIVE',text:'Swipe through your next possibilities.',bgColor:'#0b1026',textColor:'#f8fafc',accentColor:'#a78bfa',items:[{title:'Imagine',subtitle:'01 · DREAM',text:'Every great adventure starts with a little curiosity.',color:'#a78bfa'},{title:'Create',subtitle:'02 · BUILD',text:'Turn that spark into something only you could make.',color:'#22d3ee'},{title:'Explore',subtitle:'03 · DISCOVER',text:'There is always another world waiting.',color:'#fb7185'}]}),
  L('prismCards','Prism Cards','◇','Tap luminous 3D cards to reveal their hidden side','Surprises',900,'list',{title:'There is more to the story.',text:'Tap a prism. Discover what is behind it.',items:[{title:'Dream',subtitle:'A spark of curiosity',text:'Start small. Ask the question nobody else is asking.',color:'#8b5cf6'},{title:'Build',subtitle:'A little courage',text:'Your first attempt is not the final chapter. Make it anyway.',color:'#0891b2'},{title:'Become',subtitle:'A new perspective',text:'The extraordinary is often an ordinary idea you did not give up on.',color:'#db2777'}]}),
  L('neonSketch','Neon Sketch','✎','Paint glowing, mirrored art, undo strokes and save a PNG','Surprises',900,'simple',{title:'Leave a little light.',text:'Draw with a mouse, pen or finger. Make it yours.',bgColor:'#10152b',textColor:'#f8fafc',accentColor:'#22d3ee',inkColor:'#22d3ee',brushSize:4,mirror:true,glow:true}),
  L('focusGarden','Focus Garden','❀','A quiet focus timer with a growing garden and breathing guide','Surprises',650,'simple',{title:'Make room to grow.',text:'Five minutes for one thing that matters.',bgColor:'#0c2321',textColor:'#ecfdf5',accentColor:'#34d399',focusMinutes:5}),
  L('luckyWheel','Lucky Wheel','✺','Spin your own wheel of ideas and discover a random choice','Surprises',650,'list',{title:'What will you make today?',text:'Let a little chance spark your next idea.',buttonLabel:'Spin for inspiration',bgColor:'#11162d',textColor:'#f8fafc',accentColor:'#818cf8',items:[{title:'Make something bold',color:'#6366f1'},{title:'Try a new color',color:'#0891b2'},{title:'Tell your story',color:'#db2777'},{title:'Keep it simple',color:'#7c3aed'},{title:'Surprise yourself',color:'#059669'},{title:'Start an adventure',color:'#d97706'}]}),
  // Layout / Structure (20)
  L('containerBlock','Container','▢','Group content in a container','Layout',760,'simple',{text:'Container content...', bgColor:'#f8fafc'}),
  L('twoColumns','2 Columns','▥','Two-column layout','Layout',900,'list',{items:[{title:'Column 1',text:'Text...'},{title:'Column 2',text:'Text...'}]}),
  L('threeColumns','3 Columns','▦','Three-column layout','Layout',980,'list',{items:[{title:'Column 1',text:'Text...'},{title:'Column 2',text:'Text...'},{title:'Column 3',text:'Text...'}]}),
  L('fourColumns','4 Columns','▩','Four-column layout','Layout',1100,'list',{items:[{title:'Col 1',text:'...'},{title:'Col 2',text:'...'},{title:'Col 3',text:'...'},{title:'Col 4',text:'...'}]}),
  L('gridBlock','Grid','▦','Flexible grid block','Layout',980,'list',{items:[{title:'Item 1',text:'Description'},{title:'Item 2',text:'Description'},{title:'Item 3',text:'Description'}]}),
  L('sectionBlock','Section','§','Section with heading and content','Layout',1000,'simple',{subtitle:'Section subtitle',text:'Section content goes here.'}),
  L('stickyBar','Sticky Bar','▬','Fixed top/bottom bar','Layout',1100,'cta',{title:'Limited offer',buttonLabel:'Learn more',buttonUrl:'https://example.com',bgColor:'#111827',textColor:'#ffffff'}),
  L('sidebarLayout','Sidebar Layout','▤','Content with sidebar','Layout',1000,'list',{items:[{title:'Sidebar',text:'Links / notes'},{title:'Main content',text:'Your main content here.'}]}),
  L('cardGrid','Card Grid','▦','Grid of cards','Layout',1000,'list',{items:[{title:'Card 1',text:'Description',buttonLabel:'Open',buttonUrl:'#'},{title:'Card 2',text:'Description',buttonLabel:'Open',buttonUrl:'#'},{title:'Card 3',text:'Description',buttonLabel:'Open',buttonUrl:'#'}]}),
  L('masonryGallery','Masonry Gallery','▧','Masonry-style gallery','Layout',980,'media',{items:[{title:'Image 1',imageSrc:'',caption:''},{title:'Image 2',imageSrc:'',caption:''},{title:'Image 3',imageSrc:'',caption:''}]}),
  L('carouselBlock','Carousel','◔','Sliding carousel','Layout',900,'list',{items:[{title:'Slide 1',text:'Slide text'},{title:'Slide 2',text:'Slide text'},{title:'Slide 3',text:'Slide text'}]}),
  L('tabsBlock','Tabs','▣','Tabbed content','Layout',900,'list',{items:[{title:'Tab 1',text:'Tab content 1'},{title:'Tab 2',text:'Tab content 2'},{title:'Tab 3',text:'Tab content 3'}]}),
  L('accordionBlock','Accordion','≡','Expandable accordion','Layout',800,'list',{items:[{title:'Item 1',text:'Answer/content 1'},{title:'Item 2',text:'Answer/content 2'},{title:'Item 3',text:'Answer/content 3'}]}),
  L('modalPopup','Modal / Popup','◻','Button that opens modal content','Layout',420,'cta',{buttonLabel:'Open popup',title:'Popup title',text:'Popup content goes here.'}),
  L('drawerBlock','Drawer','▯','Button that opens side drawer','Layout',420,'cta',{buttonLabel:'Open drawer',title:'Drawer',text:'Drawer content...'}),
  L('heroSplit','Hero Split','◧','Hero with image and text','Layout',1000,'simple',{title:'Hero Split',subtitle:'A strong headline with an image beside it.',buttonLabel:'Get started',buttonUrl:'#',text:'Extra supporting text.'}),
  L('fullWidthBanner','Full Width Banner','▬','Full-width banner section','Layout',1100,'cta',{title:'Big banner title',subtitle:'Supporting text',buttonLabel:'Learn more',buttonUrl:'#',bgColor:'#2563eb',textColor:'#ffffff'}),
  L('centeredContent','Centered Content','▣','Centered content block','Layout',900,'simple',{title:'Centered title',text:'Centered content text.',align:'center'}),
  L('stackBlock','Stack','☰','Stacked content items','Layout',700,'list',{items:[{title:'Item 1',text:'...'},{title:'Item 2',text:'...'},{title:'Item 3',text:'...'}]}),
  L('responsiveSpacer','Responsive Spacer','↕','Spacer with preset sizes','Layout',400,'simple',{title:'Spacer',text:'Use this to add space.'}),

  // Navigation (15)
  L('navbar','Navbar','☰','Navigation bar','Navigation',1100,'list',{title:'Brand',items:[{label:'Home',url:'page:'},{label:'About',url:'#'},{label:'Contact',url:'#'}],buttonLabel:'Get started',buttonUrl:'#'}),
  L('logoBlock','Logo','◆','Logo text or image','Navigation',240,'simple',{title:'SiteCraft',text:'Logo text'}),
  L('breadcrumbs','Breadcrumbs','›','Breadcrumb navigation','Navigation',700,'list',{items:[{label:'Home',url:'page:'},{label:'Section',url:'#'},{label:'Page',url:'#'}]}),
  L('anchorLink','Anchor Link','⚓','Link to page section/anchor','Navigation',260,'simple',{buttonLabel:'Go to section',buttonUrl:'#section'}),
  L('tableOfContents','Table of Contents','☰','List of section links','Navigation',420,'list',{title:'On this page',items:[{label:'Section 1',url:'#s1'},{label:'Section 2',url:'#s2'},{label:'Section 3',url:'#s3'}]}),
  L('pagination','Pagination','«»','Pagination links','Navigation',500,'list',{items:[{label:'1',url:'#'},{label:'2',url:'#'},{label:'3',url:'#'}]}),
  L('prevNextLinks','Previous / Next','↔','Previous and next links','Navigation',700,'simple',{title:'Previous',text:'Next',buttonLabel:'Previous',buttonUrl:'#',secondaryLabel:'Next',secondaryUrl:'#'}),
  L('languageSwitcher','Language Switcher','🌐','Language links','Navigation',320,'list',{items:[{label:'EN',url:'#'},{label:'PT',url:'#'},{label:'ES',url:'#'}]}),
  L('searchBar','Google Search','⌕','Search the web with Google','Navigation',700,'form',{title:'Search the web',text:'Find what you are looking for.',placeholder:'Search Google…',buttonLabel:'Search',newTab:true}),
  L('sideMenu','Side Menu','☰','Vertical side menu','Navigation',320,'list',{title:'Menu',items:[{label:'Home',url:'#'},{label:'Services',url:'#'},{label:'Contact',url:'#'}]}),
  L('mobileMenuButton','Mobile Menu Button','≡','Mobile menu button','Navigation',180,'cta',{buttonLabel:'Menu'}),
  L('quickLinks','Quick Links','↗','Quick list of links','Navigation',420,'list',{title:'Quick links',items:[{label:'Link 1',url:'#'},{label:'Link 2',url:'#'},{label:'Link 3',url:'#'}]}),
  L('footerColumns','Footer Columns','▤','Footer with columns','Navigation',1100,'list',{title:'Company',text:'© 2026 Company',items:[{title:'Company',text:'About\nCareers\nBlog'},{title:'Support',text:'Help\nContact\nFAQ'},{title:'Legal',text:'Privacy\nTerms'}],bgColor:'#111827',textColor:'#f9fafb'}),
  L('backButton','Back Button','←','Back button','Navigation',180,'simple',{buttonLabel:'← Back',buttonUrl:'#'}),
  L('pageJumpMenu','Page Jump Menu','⇣','Jump links to sections','Navigation',700,'list',{title:'Jump to',items:[{label:'Overview',url:'#overview'},{label:'Features',url:'#features'},{label:'Contact',url:'#contact'}]}),

  // Marketing / Conversion (20)
  L('leadCaptureForm','Lead Capture Form','✉','Capture leads form','Marketing',520,'form',{title:'Get updates',subtitle:'Join our list',buttonLabel:'Sign up',text:'No spam. Unsubscribe anytime.'}),
  L('emailSignupIncentive','Email Signup + Offer','🎁','Signup with incentive','Marketing',520,'form',{title:'Get 10% off',subtitle:'Sign up and get a discount code',buttonLabel:'Get discount'}),
  L('countdownTimer','Countdown Timer','⏳','Countdown to a date/time','Marketing',700,'simple',{title:'Offer ends in',text:'2026-12-31T23:59:59',subtitle:'Days / Hours / Minutes / Seconds'}),
  L('limitedOfferBanner','Limited Offer Banner','🔥','Limited offer banner','Marketing',1000,'cta',{title:'Limited offer: 20% off this week',buttonLabel:'Claim offer',buttonUrl:'#',bgColor:'#f97316',textColor:'#ffffff'}),
  L('promoCodeBox','Promo Code Box','🏷','Promo code box','Marketing',520,'cta',{title:'Use promo code',text:'SAVE20',buttonLabel:'Copy code'}),
  L('beforeAfterSlider','Before / After','◧','Before/after comparison','Marketing',800,'media',{title:'Before & After',items:[{label:'Before',imageSrc:''},{label:'After',imageSrc:''}]}),
  L('featureComparison','Feature Comparison','⚖','Compare features/plans','Marketing',900,'list',{title:'Compare',items:[{title:'Feature A',text:'Basic: Yes / Pro: Yes'},{title:'Feature B',text:'Basic: No / Pro: Yes'},{title:'Feature C',text:'Basic: No / Pro: Yes'}]}),
  L('trustBadges','Trust Badges','🛡','Trust badges row','Marketing',900,'list',{title:'Why trust us',items:[{title:'Secure',text:'Safe payments'},{title:'Fast',text:'Quick delivery'},{title:'Support',text:'24/7 help'}]}),
  L('moneyBackGuarantee','Money-Back Guarantee','✓','Guarantee block','Marketing',700,'simple',{title:'Money-back guarantee',text:'Try it risk-free for 30 days.',bgColor:'#ecfdf5'}),
  L('uspList','USP List','★','Unique selling points','Marketing',900,'list',{title:'Why choose us',items:[{title:'Quality',text:'Top quality products'},{title:'Speed',text:'Fast turnaround'},{title:'Care',text:'Friendly support'}]}),
  L('caseStudyCard','Case Study Card','📈','Case study summary','Marketing',700,'simple',{title:'Case study',subtitle:'Client name',text:'Problem → Solution → Result'}),
  L('resultsStats','Results / ROI Stats','📊','Impact results stats','Marketing',900,'list',{title:'Results',items:[{title:'+120%',text:'More leads'},{title:'3x',text:'ROI'},{title:'24h',text:'Response time'}]}),
  L('clientLogosSlider','Client Logos Slider','◔','Client logos slider','Marketing',1000,'list',{title:'Trusted by',items:[{title:'Client 1'},{title:'Client 2'},{title:'Client 3'},{title:'Client 4'}]}),
  L('leadMagnetCard','Lead Magnet Card','📘','Freebie/download card','Marketing',520,'cta',{title:'Free guide',text:'Download our free guide.',buttonLabel:'Download',buttonUrl:'#'}),
  L('webinarSignup','Webinar Signup','🎥','Webinar signup block','Marketing',700,'cta',{title:'Join our webinar',subtitle:'Date and time here',buttonLabel:'Register',buttonUrl:'#'}),
  L('freeTrialCta','Free Trial CTA','🚀','Free trial call to action','Marketing',900,'cta',{title:'Start your free trial',subtitle:'No credit card required.',buttonLabel:'Start free',buttonUrl:'#',bgColor:'#1e40af',textColor:'#ffffff'}),
  L('demoRequestButton','Demo Request Button','▶','Request demo button','Marketing',280,'simple',{buttonLabel:'Request a demo',buttonUrl:'#'}),
  L('pricingToggle','Pricing Toggle','⇄','Monthly/yearly pricing','Marketing',1000,'list',{title:'Pricing',items:[{title:'Basic',text:'Monthly €9 / Yearly €90'},{title:'Pro',text:'Monthly €29 / Yearly €290'},{title:'Business',text:'Monthly €79 / Yearly €790'}]}),
  L('stickyCtaButton','Sticky CTA Button','📌','Sticky call-to-action button','Marketing',260,'cta',{buttonLabel:'Book now',buttonUrl:'#',bgColor:'#2563eb',textColor:'#ffffff'}),
  L('exitIntentPopup','Promo Popup','◻','Promotional popup (config)','Marketing',420,'cta',{title:'Wait! Get 10% off',text:'Use code SAVE10',buttonLabel:'Get offer',buttonUrl:'#'}),

  // E-commerce / Sales (20)
  L('productCard','Product Card','🛍','Product card','Commerce',340,'simple',{title:'Product name',text:'Short product description.',subtitle:'€29',buttonLabel:'Buy now',buttonUrl:'#'}),
  L('productGrid','Product Grid','▦','Grid of products','Commerce',1000,'list',{items:[{title:'Product 1',text:'€19',buttonLabel:'Buy',buttonUrl:'#'},{title:'Product 2',text:'€29',buttonLabel:'Buy',buttonUrl:'#'},{title:'Product 3',text:'€39',buttonLabel:'Buy',buttonUrl:'#'}]}),
  L('productPrice','Product Price','€','Price with discount','Commerce',260,'simple',{title:'€29',subtitle:'€49',text:'Save 40%'}),
  L('addToCartButton','Add to Cart (Link)','🛒','Add to cart / checkout link','Commerce',260,'simple',{buttonLabel:'Add to cart',buttonUrl:'#'}),
  L('buyNowButton','Buy Now Button','💳','Buy now button','Commerce',260,'simple',{buttonLabel:'Buy now',buttonUrl:'#'}),
  L('productBadge','Product Badge','🏷','Product badge','Commerce',160,'simple',{title:'NEW',bgColor:'#dcfce7',textColor:'#166534'}),
  L('productRating','Product Rating','★','Product rating','Commerce',260,'simple',{title:'4.8/5',text:'Based on 120 reviews'}),
  L('stockStatus','Stock Status','●','Stock availability status','Commerce',260,'simple',{title:'In stock',text:'Ready to ship'}),
  L('shippingInfo','Shipping Info','🚚','Shipping information','Commerce',700,'list',{title:'Shipping',items:[{title:'Free shipping',text:'Orders over €50'},{title:'Delivery',text:'2-5 business days'},{title:'Returns',text:'30-day returns'}]}),
  L('paymentMethods','Payment Methods','💳','Payment method icons/list','Commerce',700,'list',{title:'Payment methods',items:[{title:'Visa'},{title:'Mastercard'},{title:'PayPal'},{title:'MB WAY'}]}),
  L('orderSteps','Order Steps','1-2-3','Purchase steps','Commerce',900,'list',{title:'How to order',items:[{title:'1. Choose',text:'Pick your product'},{title:'2. Pay',text:'Checkout securely'},{title:'3. Receive',text:'Fast delivery'}]}),
  L('productFeatures','Product Features','✓','Product features list','Commerce',420,'list',{title:'Features',items:[{title:'Feature 1'},{title:'Feature 2'},{title:'Feature 3'}]}),
  L('variantSelector','Variant Selector','▤','Choose one product option locally','Commerce',420,'list',{title:'Size',items:[{label:'S'},{label:'M'},{label:'L'},{label:'XL'}]}),
  L('quantitySelector','Quantity Selector','±','Increase or decrease a local quantity','Commerce',260,'simple',{title:'Quantity',text:'1'}),
  L('cartSummary','Cart Summary','🧾','Cart summary (static)','Commerce',520,'list',{title:'Cart summary',items:[{title:'Product A',text:'1 × €19'},{title:'Product B',text:'2 × €10'}],subtitle:'Total: €39',buttonLabel:'Checkout',buttonUrl:'#'}),
  L('discountBanner','Discount Banner','%','Discount banner','Commerce',1000,'cta',{title:'Get 15% off your first order',text:'Code: FIRST15',buttonLabel:'Shop now',buttonUrl:'#',bgColor:'#fef3c7',textColor:'#92400e'}),
  L('bundleOffer','Bundle Offer','📦','Bundle offer','Commerce',700,'simple',{title:'Bundle & save',text:'Get 3 products for €59 (was €79)',buttonLabel:'Get bundle',buttonUrl:'#'}),
  L('crossSellProducts','Related Products','↗','Related/cross-sell products','Commerce',1000,'list',{title:'You may also like',items:[{title:'Product A',text:'€19'},{title:'Product B',text:'€25'},{title:'Product C',text:'€12'}]}),
  L('recentlyViewed','Recently Viewed','👁','Previously visited pages on this site','Commerce',600,'simple',{title:'Recently viewed',text:'Pages you visit will appear here.',limit:5,buttonLabel:'Clear history'}),
  L('storePolicies','Store Policies','📜','Store policy highlights','Commerce',900,'list',{title:'Store policies',items:[{title:'Shipping',text:'Fast worldwide shipping'},{title:'Returns',text:'30 days return'},{title:'Support',text:'We are here to help'}]}),

  // Content / Blog (15)
  L('blogPostList','Blog Post List','📰','List of blog posts','Content',1000,'list',{title:'Latest posts',items:[{title:'Post title 1',text:'Short excerpt...',subtitle:'Jan 1, 2026'},{title:'Post title 2',text:'Short excerpt...',subtitle:'Jan 5, 2026'}]}),
  L('featuredPost','Featured Post','★','Featured blog post','Content',900,'simple',{title:'Featured post title',subtitle:'Category · 5 min read',text:'Post excerpt goes here.',buttonLabel:'Read more',buttonUrl:'#'}),
  L('postMeta','Post Meta','i','Author/date/category meta','Content',600,'simple',{title:'By Author Name',text:'Jan 1, 2026 · Category · 5 min read'}),
  L('categoryTags','Category Tags','#','Category tags','Content',700,'list',{items:[{label:'Design',url:'#'},{label:'Business',url:'#'},{label:'Tips',url:'#'}]}),
  L('authorProfile','Author Profile','👤','Author profile card','Content',700,'simple',{title:'Author Name',subtitle:'Writer',text:'Short author bio goes here.',buttonLabel:'View posts',buttonUrl:'#'}),
  L('relatedPosts','Related Posts','↗','Related posts','Content',900,'list',{title:'Related posts',items:[{title:'Related post 1',url:'#'},{title:'Related post 2',url:'#'},{title:'Related post 3',url:'#'}]}),
  L('articleSummary','Article Summary','∑','Article summary box','Content',700,'list',{title:'Summary',items:[{title:'Point 1'},{title:'Point 2'},{title:'Point 3'}]}),
  L('pullQuote','Pull Quote','❝','Highlighted quote','Content',700,'simple',{title:'“This is a powerful quote.”',text:'— Author'}),
  L('footnoteBlock','Footnote','*','Footnote text','Content',700,'simple',{text:'* Footnote or small note text.'}),
  L('codeSnippetCaption','Code + Caption','</>','Code snippet with caption','Content',700,'simple',{title:'Example',text:'console.log("Hello");',subtitle:'JavaScript example'}),
  L('readingTime','Reading Time','⏱','Reading time label','Content',220,'simple',{title:'5 min read'}),
  L('blogSidebar','Blog Sidebar','▤','Blog sidebar block','Content',320,'list',{title:'Sidebar',items:[{title:'Categories',text:'Design, News, Tips'},{title:'Popular',text:'Post A, Post B'}]}),
  L('newsletterInlineCta','Inline Newsletter CTA','✉','Inline newsletter CTA','Content',700,'cta',{title:'Subscribe to our newsletter',text:'Get the latest posts in your inbox.',buttonLabel:'Subscribe'}),
  L('contentNote','Content Note','!','Editorial note/warning','Content',700,'simple',{title:'Note',text:'Important note for readers.',bgColor:'#fff7ed'}),
  L('quoteCarousel','Quote Carousel','❞','Carousel of quotes','Content',800,'list',{items:[{title:'“Great service!”',text:'— Alex'},{title:'“Loved it.”',text:'— Sam'},{title:'“Highly recommend.”',text:'— Jo'}]}),


  // Media / Visual (20)
  L('imageComparisonGrid','Comparison Grid','▦','Comparison image grid','Media+',900,'media',{items:[{title:'Item 1',imageSrc:'',text:'Before'},{title:'Item 2',imageSrc:'',text:'After'}]}),
  L('videoGallery','Video Gallery','🎬','Gallery of videos','Media+',1000,'media',{items:[{title:'Video 1',url:''},{title:'Video 2',url:''}]}),
  L('audioPlaylist','Audio Playlist','🎵','Audio playlist','Media+',700,'media',{items:[{title:'Track 1',text:'Artist',url:''},{title:'Track 2',text:'Artist',url:''}]}),
  L('podcastEpisode','Podcast Episode','🎙','Podcast episode card','Media+',700,'simple',{title:'Episode 1',subtitle:'Podcast name',text:'Episode description...',url:'',buttonLabel:'Listen',buttonUrl:'#'}),
  L('youtubeEmbed','YouTube Embed','▶','YouTube embed','Media+',800,'embed',{title:'YouTube video',url:'https://www.youtube.com/watch?v=dQw4w9WgXcQ'}),
  L('vimeoEmbed','Vimeo Embed','▶','Vimeo embed','Media+',800,'embed',{title:'Vimeo video',url:'https://vimeo.com/'}),
  L('backgroundVideoSection','Background Video Section','🎥','Section with video background look','Media+',1000,'simple',{title:'Video section',subtitle:'Powerful message over media',url:'',buttonLabel:'Learn more',buttonUrl:'#'}),
  L('lottieEmbed','Animation Embed','✨','Animation/Lottie embed','Media+',700,'embed',{title:'Animation',url:''}),
  L('imageHotspots','Image Hotspots','📍','Image with hotspots (static)','Media+',800,'media',{title:'Hotspots',imageSrc:'',items:[{title:'Point 1',text:'Description'},{title:'Point 2',text:'Description'}]}),
  L('viewer360','360 Viewer (Embed)','360','360 viewer embed','Media+',800,'embed',{title:'360 view',url:''}),
  L('logoCarousel','Logo Carousel','◔','Logos carousel','Media+',1000,'list',{title:'Our partners',items:[{title:'Logo 1'},{title:'Logo 2'},{title:'Logo 3'},{title:'Logo 4'}]}),
  L('screenshotFrame','Screenshot Frame','🖥','Screenshot in frame','Media+',800,'media',{title:'App screenshot',imageSrc:'',text:'Caption'}),
  L('deviceMockup','Device Mockup','📱','Device mockup','Media+',700,'media',{title:'App preview',imageSrc:'',text:'Mobile preview'}),
  L('beforeAfterGallery','Before/After Gallery','◧','Before/after gallery','Media+',1000,'media',{items:[{title:'Case 1',text:'Before/After'},{title:'Case 2',text:'Before/After'}]}),
  L('imageGridCaptions','Image Grid + Captions','▦','Image grid with captions','Media+',1000,'media',{items:[{title:'Image 1',imageSrc:'',caption:'Caption 1'},{title:'Image 2',imageSrc:'',caption:'Caption 2'},{title:'Image 3',imageSrc:'',caption:'Caption 3'}]}),
  L('lightboxGallery','Lightbox Gallery','🔍','Gallery with lightbox feel','Media+',1000,'media',{items:[{title:'Image 1',imageSrc:''},{title:'Image 2',imageSrc:''},{title:'Image 3',imageSrc:''}]}),
  L('audioPlayerCover','Audio + Cover','🎧','Audio player with cover and playback controls','Media+',700,'simple',{title:'Track title',subtitle:'Artist',text:'Audio description',url:''}),
  L('videoThumbnailLink','Video Thumbnail Link','▶','Thumbnail linking to video','Media+',700,'simple',{title:'Watch video',text:'Video description',buttonLabel:'Watch',buttonUrl:'https://youtube.com/'}),
  L('mediaCaption','Media Caption','📝','Reusable media caption','Media+',700,'simple',{text:'Caption text for media.'}),

  // Social / Community (15)
  L('instagramFeed','Instagram Feed','📸','Instagram feed/embed link','Social',700,'embed',{title:'Instagram',url:'https://instagram.com/'}),
  L('twitterEmbed','X / Twitter Embed','X','X/Twitter post embed','Social',700,'embed',{title:'X post',url:'https://x.com/'}),
  L('tiktokEmbed','TikTok Embed','♪','TikTok embed','Social',500,'embed',{title:'TikTok',url:'https://tiktok.com/'}),
  L('facebookEmbed','Facebook Embed','f','Facebook page embed','Social',700,'embed',{title:'Facebook',url:'https://facebook.com/'}),
  L('linkedinCard','LinkedIn Card','in','LinkedIn profile card','Social',420,'simple',{title:'Your Name',subtitle:'Role / Company',buttonLabel:'View LinkedIn',buttonUrl:'https://linkedin.com/'}),
  L('youtubeChannelCard','YouTube Channel Card','▶','YouTube channel card','Social',520,'simple',{title:'Channel name',text:'Channel description',buttonLabel:'Visit channel',buttonUrl:'https://youtube.com/'}),
  L('socialProofCounter','Social Proof Counter','#','Social proof counter','Social',320,'simple',{title:'10,000+',text:'Happy customers'}),
  L('communityJoinCta','Community Join CTA','👥','Join community CTA','Social',800,'cta',{title:'Join our community',text:'Connect with people like you.',buttonLabel:'Join now',buttonUrl:'#'}),
  L('discordInviteCard','Discord Invite Card','💬','Discord invite card','Social',520,'cta',{title:'Join our Discord',text:'Chat with the community.',buttonLabel:'Join Discord',buttonUrl:'#'}),
  L('whatsappCommunityCard','WhatsApp Community','💬','WhatsApp community card','Social',520,'cta',{title:'Join our WhatsApp community',text:'Get updates and chat.',buttonLabel:'Join',buttonUrl:'https://wa.me/'}),
  L('testimonialsSlider','Testimonials Slider','❝','Testimonials slider','Social',900,'list',{title:'What people say',items:[{title:'Alex',text:'Amazing service!'},{title:'Sam',text:'Very professional.'},{title:'Jo',text:'Highly recommended.'}]}),
  L('reviewCard','Review Card','★','Single review card','Social',420,'simple',{title:'Jane Doe',subtitle:'★★★★★',text:'Great experience, would recommend!'}),
  L('ratingSummary','Rating Summary','★','Ratings summary','Social',420,'simple',{title:'4.9 out of 5',text:'Based on 238 reviews'}),
  L('avatarGroup','Avatar Group','👥','Group of avatars','Social',420,'list',{title:'Trusted by our community',items:[{title:'A'},{title:'B'},{title:'C'},{title:'D'}]}),
  L('shareSection','Share Section','↗','Share current section/page','Social',700,'simple',{title:'Share this',text:'Share with your friends',buttonLabel:'Copy link',buttonUrl:'#'}),

  // Business / Local (20)
  L('openingHoursToday','Opening Hours + Today','🕒','Hours with today highlight','Business',520,'list',{title:'Opening hours',items:[{title:'Mon-Fri',text:'09:00 - 18:00'},{title:'Saturday',text:'10:00 - 14:00'},{title:'Sunday',text:'Closed'}]}),
  L('locationCard','Location Card','📍','Business location card','Business',520,'simple',{title:'Our location',text:'123 Main Street, City',buttonLabel:'Get directions',buttonUrl:'https://maps.google.com/'}),
  L('mapDirectionsCombo','Map + Directions','🗺','Map embed plus directions','Business',900,'embed',{title:'Find us',text:'123 Main Street, City',url:'https://www.google.com/maps?q=Lisbon&output=embed',buttonLabel:'Directions',buttonUrl:'https://www.google.com/maps/search/?api=1&query=Lisbon'}),
  L('serviceAreaList','Service Areas','📌','Areas served','Business',700,'list',{title:'Areas we serve',items:[{title:'Lisbon'},{title:'Porto'},{title:'Coimbra'},{title:'Faro'}]}),
  L('bookingButton','Booking Button','📅','Booking button','Business',260,'simple',{buttonLabel:'Book now',buttonUrl:'#'}),
  L('reservationForm','Reservation Form','📝','Reservation form','Business',620,'form',{title:'Book a table',buttonLabel:'Reserve',text:'Name, phone, date, time, guests'}),
  L('menuCategories','Menu Categories','🍽','Menu categories','Business',900,'list',{title:'Menu',items:[{title:'Starters',text:'Soup, Salad, Bruschetta'},{title:'Mains',text:'Pasta, Steak, Fish'},{title:'Desserts',text:'Cake, Ice cream'}]}),
  L('dailySpecials','Daily Specials','⭐','Daily specials','Business',700,'list',{title:'Today\'s specials',items:[{title:'Special 1',text:'Description — €12'},{title:'Special 2',text:'Description — €15'}]}),
  L('simplePriceList','Simple Price List','€','Simple price list','Business',700,'list',{title:'Price list',items:[{title:'Service A',text:'€20'},{title:'Service B',text:'€35'},{title:'Service C',text:'€50'}]}),
  L('teamGrid','Team Grid','👥','Team members grid','Business',1000,'list',{title:'Our team',items:[{title:'Alice',text:'CEO'},{title:'Bob',text:'Designer'},{title:'Carol',text:'Developer'}]}),
  L('careersCard','Careers Card','💼','Careers / hiring card','Business',700,'cta',{title:'We\'re hiring',text:'Join our team and build great things.',buttonLabel:'See open roles',buttonUrl:'#'}),
  L('jobListing','Job Listing','📄','Job listing','Business',700,'simple',{title:'Job title',subtitle:'Full-time · Remote',text:'Short job description...',buttonLabel:'Apply now',buttonUrl:'#'}),
  L('certificationsBadges','Certifications','🏅','Certifications/badges','Business',900,'list',{title:'Certifications',items:[{title:'ISO 9001',text:'Quality certified'},{title:'Top Rated',text:'Customer choice'}]}),
  L('awardsList','Awards List','🏆','Awards list','Business',700,'list',{title:'Awards',items:[{title:'2026',text:'Best Local Business'},{title:'2025',text:'Customer Excellence Award'}]}),
  L('partnerLogos','Partner Logos','🤝','Partner logos','Business',1000,'list',{title:'Partners',items:[{title:'Partner 1'},{title:'Partner 2'},{title:'Partner 3'}]}),
  L('branchLocations','Branch Locations','🏢','Multiple branch locations','Business',900,'list',{title:'Our branches',items:[{title:'Lisbon',text:'123 Main St · +351 000 000 000'},{title:'Porto',text:'456 River Rd · +351 000 000 001'}]}),
  L('contactCard','Contact Card','📇','Compact contact card','Business',420,'simple',{title:'Contact us',text:'Email: hello@example.com\nPhone: +351 000 000 000',buttonLabel:'Send message',buttonUrl:'mailto:hello@example.com'}),
  L('clickToCallBar','Click-to-Call Bar','📞','Call now bar','Business',900,'cta',{title:'Need help? Call us now',buttonLabel:'Call now',buttonUrl:'tel:+351000000000',bgColor:'#16a34a',textColor:'#ffffff'}),
  L('whatsappChatCta','WhatsApp Chat CTA','💬','WhatsApp chat CTA','Business',700,'cta',{title:'Chat with us on WhatsApp',text:'Fast replies during business hours.',buttonLabel:'Open WhatsApp',buttonUrl:'https://wa.me/351000000000'}),
  L('businessFaq','Business FAQ','?','Business FAQ block','Business',800,'list',{title:'Frequently asked questions',items:[{title:'Do you deliver?',text:'Yes, we deliver locally.'},{title:'What are your hours?',text:'Mon-Fri 9:00-18:00.'}]}),

  // Forms / Interaction (20)
  L('contactFormAdvanced','Advanced Contact Form','✉','Contact form with more fields','Forms',700,'form',{title:'Contact us',text:'Name, email, phone, subject, message',buttonLabel:'Send'}),
  L('quoteRequestForm','Quote Request Form','🧾','Request a quote','Forms',700,'form',{title:'Request a quote',text:'Tell us about your project',buttonLabel:'Request quote'}),
  L('feedbackForm','Feedback Form','💭','Feedback form','Forms',700,'form',{title:'Feedback',text:'How was your experience?',buttonLabel:'Send feedback'}),
  L('pollBlock','Local Poll','📊','Try a vote locally without sending results','Forms',600,'list',{title:'What do you prefer?',items:[{title:'Option A'},{title:'Option B'},{title:'Option C'}],buttonLabel:'Vote'}),
  L('surveyCta','Survey CTA','📝','Survey call to action','Forms',700,'cta',{title:'Help us improve',text:'Take a quick survey.',buttonLabel:'Take survey',buttonUrl:'#'}),
  L('appointmentRequestForm','Appointment Request','📅','Appointment request form','Forms',700,'form',{title:'Request an appointment',text:'Name, service, date, time',buttonLabel:'Request'}),
  L('fileUploadPlaceholder','File Upload (UI)','📎','File upload placeholder','Forms',600,'form',{title:'Upload file',text:'Accepted: PDF, JPG, PNG (visual placeholder)',buttonLabel:'Upload'}),
  L('checkboxAgreement','Checkbox Agreement','☑','Terms agreement checkbox','Forms',600,'simple',{title:'I agree to the Terms and Privacy Policy',text:'Checkbox/consent text'}),
  L('formSuccessMessage','Form Success Message','✅','Success message block','Forms',600,'simple',{title:'Thank you!',text:'Your message was sent successfully.',bgColor:'#ecfdf5',textColor:'#166534'}),
  L('formErrorMessage','Form Error Message','⚠','Error message block','Forms',600,'simple',{title:'Something went wrong',text:'Please try again.',bgColor:'#fef2f2',textColor:'#991b1b'}),
  L('multiStepForm','Multi-step Form (UI)','1›2','Multi-step form visual','Forms',800,'list',{title:'Multi-step form',items:[{title:'Step 1',text:'Your details'},{title:'Step 2',text:'Preferences'},{title:'Step 3',text:'Confirm'}]}),
  L('searchFilterBar','Search + Filter (UI)','⌕','Search and filter bar','Forms',900,'form',{title:'Search',text:'Filter by category, price, etc.',buttonLabel:'Apply'}),
  L('newsletterPopup','Newsletter Popup','✉','Newsletter popup','Forms',420,'cta',{title:'Subscribe',text:'Get updates in your inbox.',buttonLabel:'Subscribe'}),
  L('rsvpForm','RSVP Form','📩','RSVP form','Forms',620,'form',{title:'RSVP',text:'Name, email, attending yes/no',buttonLabel:'Send RSVP'}),
  L('loginCta','Login CTA','🔐','Login call to action','Forms',420,'cta',{title:'Welcome back',text:'Sign in to your account.',buttonLabel:'Log in',buttonUrl:'#'}),
  L('registerCta','Register CTA','🆕','Register call to action','Forms',420,'cta',{title:'Create account',text:'Join us today.',buttonLabel:'Register',buttonUrl:'#'}),
  L('callbackRequest','Callback Request','📞','Request a callback','Forms',620,'form',{title:'Request a callback',text:'Phone number and preferred time',buttonLabel:'Call me back'}),
  L('supportTicketCta','Support Ticket CTA','🎫','Support ticket CTA','Forms',620,'cta',{title:'Need support?',text:'Open a support ticket and we’ll help.',buttonLabel:'Open ticket',buttonUrl:'#'}),
  L('consentBanner','Consent Banner','🍪','Custom consent banner','Forms',1000,'cta',{title:'Cookie consent',text:'We use cookies to improve your experience.',buttonLabel:'Accept',buttonUrl:'#'}),

  // Data / Tables / Info (15)
  L('dataTableAdvanced','Advanced Table','▦','Advanced data table','Data',900,'list',{title:'Table',items:[{title:'Row 1',text:'Value A | Value B'},{title:'Row 2',text:'Value A | Value B'}]}),
  L('comparisonMatrix','Comparison Matrix','⚖','Comparison matrix','Data',1000,'list',{title:'Comparison matrix',items:[{title:'Feature',text:'Option A / Option B / Option C'},{title:'Price',text:'€ / €€ / €€€'}]}),
  L('specSheet','Spec Sheet','📋','Specification sheet','Data',700,'list',{title:'Specifications',items:[{title:'Size',text:'120 x 60 cm'},{title:'Weight',text:'2.5 kg'},{title:'Material',text:'Aluminum'}]}),
  L('featureChecklist','Feature Checklist','☑','Feature checklist','Data',520,'list',{title:'Checklist',items:[{title:'Feature 1',text:'✓'},{title:'Feature 2',text:'✓'},{title:'Feature 3',text:'✓'}]}),
  L('prosCons','Pros & Cons','±','Pros and cons','Data',800,'list',{title:'Pros & Cons',items:[{title:'Pros',text:'Easy to use, Fast, Affordable'},{title:'Cons',text:'Limited advanced options'}]}),
  L('timelineHorizontal','Horizontal Timeline','—','Horizontal timeline','Data',1000,'list',{title:'Timeline',items:[{title:'2024',text:'Started'},{title:'2025',text:'Grew'},{title:'2026',text:'Expanded'}]}),
  L('roadmap','Roadmap','🛣','Roadmap','Data',900,'list',{title:'Roadmap',items:[{title:'Phase 1',text:'Launch MVP'},{title:'Phase 2',text:'Add features'},{title:'Phase 3',text:'Scale'}]}),
  L('milestones','Milestones','🏁','Milestones','Data',900,'list',{title:'Milestones',items:[{title:'100 customers',text:'Q1 2026'},{title:'1,000 customers',text:'Q4 2026'}]}),
  L('kpiCards','KPI Cards','📈','KPI cards','Data',1000,'list',{title:'KPIs',items:[{title:'Revenue',text:'€12,000'},{title:'Users',text:'1,240'},{title:'Conversion',text:'4.2%'}]}),
  L('metricTrend','Metric + Trend','📊','Metric with trend','Data',320,'simple',{title:'4.2%',subtitle:'Conversion rate',text:'▲ +0.4% this month'}),
  L('priceTable','Price Table','€','Price table','Data',800,'list',{title:'Prices',items:[{title:'Basic',text:'€10'},{title:'Standard',text:'€20'},{title:'Premium',text:'€35'}]}),
  L('faqByCategory','FAQ by Category','?','FAQ grouped by category','Data',900,'list',{title:'FAQ',items:[{title:'General',text:'Q: ... A: ...'},{title:'Billing',text:'Q: ... A: ...'}]}),
  L('glossary','Glossary','📚','Glossary list','Data',800,'list',{title:'Glossary',items:[{title:'Term 1',text:'Definition 1'},{title:'Term 2',text:'Definition 2'}]}),
  L('definitionList','Definition List','📖','Definition list','Data',800,'list',{title:'Definitions',items:[{title:'Term',text:'Definition'}]}),
  L('sitemapLinks','Sitemap Links','🗺','Sitemap links','Data',900,'list',{title:'Sitemap',items:[{title:'Main',text:'Home, About, Contact'},{title:'Resources',text:'Blog, FAQ'}]}),


  // Trust / Legal / Support (15)
  L('privacyPolicySection','Privacy Policy','🔒','Privacy policy section','Trust',900,'simple',{title:'Privacy Policy',text:'Add your privacy policy text here.',subtitle:'Last updated: 2026-01-01'}),
  L('termsSection','Terms & Conditions','📜','Terms and conditions section','Trust',900,'simple',{title:'Terms & Conditions',text:'Add your terms here.',subtitle:'Last updated: 2026-01-01'}),
  L('cookiePolicySection','Cookie Policy','🍪','Cookie policy section','Trust',900,'simple',{title:'Cookie Policy',text:'Explain how cookies are used.'}),
  L('refundPolicy','Refund Policy','↩','Refund policy','Trust',900,'simple',{title:'Refund Policy',text:'Explain your refund policy.'}),
  L('shippingPolicy','Shipping Policy','🚚','Shipping policy','Trust',900,'simple',{title:'Shipping Policy',text:'Explain shipping times and costs.'}),
  L('disclaimerSection','Disclaimer','⚠','Disclaimer section','Trust',900,'simple',{title:'Disclaimer',text:'Add your disclaimer text here.'}),
  L('accessibilityStatement','Accessibility Statement','♿','Accessibility statement','Trust',900,'simple',{title:'Accessibility Statement',text:'Describe your accessibility efforts.'}),
  L('supportHours','Support Hours','🕒','Support hours','Trust',700,'list',{title:'Support hours',items:[{title:'Mon-Fri',text:'09:00 - 18:00'},{title:'Saturday',text:'10:00 - 13:00'},{title:'Sunday',text:'Closed'}]}),
  L('helpCenterLinks','Help Center Links','❓','Help center links','Trust',700,'list',{title:'Help center',items:[{title:'Getting started',url:'#'},{title:'Billing',url:'#'},{title:'Contact support',url:'#'}]}),
  L('contactSupportCard','Contact Support Card','🎧','Support contact card','Trust',520,'simple',{title:'Need help?',text:'Our support team is here for you.',buttonLabel:'Contact support',buttonUrl:'#'}),
  L('securityBadges','Security Badges','🔐','Security badges','Trust',900,'list',{title:'Secure & trusted',items:[{title:'SSL Secure',text:'Encrypted connection'},{title:'Safe Payments',text:'Trusted providers'}]}),
  L('complianceBadges','Compliance Badges','✅','Compliance badges','Trust',900,'list',{title:'Compliance',items:[{title:'GDPR',text:'Compliant'},{title:'ISO',text:'Certified'}]}),
  L('guaranteeBadge','Guarantee Badge','🛡','Guarantee badge','Trust',320,'simple',{title:'100% Guarantee',text:'Satisfaction guaranteed'}),
  L('testimonialsRatings','Testimonials + Ratings','★','Testimonials with ratings','Trust',900,'list',{title:'Customer reviews',items:[{title:'Alice — ★★★★★',text:'Excellent!'},{title:'Bob — ★★★★☆',text:'Very good.'}]}),
  L('aboutCompany','About Company','🏢','About company section','Trust',900,'simple',{title:'About our company',text:'Tell your company story here.',buttonLabel:'Learn more',buttonUrl:'#'}),

  // Events / Bookings / Education (20)
  L('eventList','Event List','📅','List of events','Events',900,'list',{title:'Upcoming events',items:[{title:'Event 1',text:'Jan 10, 2026 · Lisbon'},{title:'Event 2',text:'Feb 5, 2026 · Porto'}]}),
  L('eventCountdown','Event Countdown','⏳','Countdown to event','Events',700,'simple',{title:'Event starts in',text:'2026-12-31T18:00:00',buttonLabel:'Register',buttonUrl:'#'}),
  L('eventSchedule','Event Schedule','🕘','Event schedule','Events',800,'list',{title:'Schedule',items:[{title:'09:00',text:'Opening'},{title:'10:00',text:'Keynote'},{title:'12:00',text:'Lunch'}]}),
  L('speakerCard','Speaker Card','🎤','Speaker card','Events',420,'simple',{title:'Speaker Name',subtitle:'Role / Company',text:'Short bio...'}),
  L('speakersGrid','Speakers Grid','👥','Speakers grid','Events',1000,'list',{title:'Speakers',items:[{title:'Speaker 1',text:'Role'},{title:'Speaker 2',text:'Role'},{title:'Speaker 3',text:'Role'}]}),
  L('venueInfo','Venue Info','📍','Venue information','Events',700,'simple',{title:'Venue',text:'Venue name, address, city',buttonLabel:'View map',buttonUrl:'https://maps.google.com/'}),
  L('ticketPricing','Ticket Pricing','🎟','Ticket pricing tiers','Events',1000,'list',{title:'Tickets',items:[{title:'Basic',text:'€29'},{title:'Pro',text:'€59'},{title:'VIP',text:'€99'}]}),
  L('registerEventButton','Register Button','✅','Event registration button','Events',260,'simple',{buttonLabel:'Register now',buttonUrl:'#'}),
  L('classSchedule','Class Schedule','📚','Class schedule','Events',900,'list',{title:'Class schedule',items:[{title:'Monday',text:'Yoga · 18:00'},{title:'Wednesday',text:'Pilates · 19:00'}]}),
  L('courseCard','Course Card','🎓','Course card','Events',420,'simple',{title:'Course name',subtitle:'Beginner · 4 weeks',text:'Course description...',buttonLabel:'Enroll',buttonUrl:'#'}),
  L('lessonList','Lesson List','📝','Lesson list','Events',700,'list',{title:'Lessons',items:[{title:'Lesson 1',text:'Introduction'},{title:'Lesson 2',text:'Basics'},{title:'Lesson 3',text:'Practice'}]}),
  L('curriculumAccordion','Curriculum','≡','Curriculum accordion','Events',800,'list',{title:'Curriculum',items:[{title:'Module 1',text:'3 lessons'},{title:'Module 2',text:'4 lessons'},{title:'Module 3',text:'2 lessons'}]}),
  L('instructorBio','Instructor Bio','👤','Instructor bio','Events',700,'simple',{title:'Instructor Name',subtitle:'Expert in ...',text:'Instructor bio goes here.'}),
  L('certificateHighlight','Certificate Highlight','📜','Certificate highlight','Events',700,'simple',{title:'Certificate included',text:'Complete the course and earn a certificate.'}),
  L('workshopDetails','Workshop Details','🛠','Workshop details','Events',700,'simple',{title:'Workshop title',subtitle:'Date · Duration · Level',text:'Workshop description...',buttonLabel:'Join workshop',buttonUrl:'#'}),
  L('webinarReplayCard','Webinar Replay','▶','Webinar replay card','Events',700,'simple',{title:'Webinar replay',text:'Watch the recording.',buttonLabel:'Watch replay',buttonUrl:'#'}),
  L('agendaDayTabs','Agenda Day Tabs','▣','Agenda by day tabs','Events',900,'list',{title:'Agenda',items:[{title:'Day 1',text:'Talks and workshops'},{title:'Day 2',text:'Panels and networking'}]}),
  L('eventSponsors','Event Sponsors','🤝','Event sponsors','Events',1000,'list',{title:'Sponsors',items:[{title:'Sponsor 1'},{title:'Sponsor 2'},{title:'Sponsor 3'}]}),
  L('venueMap','Venue Map','🗺','Venue map','Events',900,'embed',{title:'Venue map',url:'https://www.google.com/maps?q=Lisbon&output=embed'}),
  L('eventFaq','Event FAQ','?','Event FAQ','Events',800,'list',{title:'Event FAQ',items:[{title:'Where is it?',text:'Lisbon, Portugal.'},{title:'Is it online?',text:'Hybrid.'}]}),

  // Portfolio / Personal / Branding (15)
  L('portfolioGrid','Portfolio Grid','▦','Portfolio grid','Portfolio',1000,'list',{title:'Portfolio',items:[{title:'Project 1',text:'Category',url:'#'},{title:'Project 2',text:'Category',url:'#'},{title:'Project 3',text:'Category',url:'#'}]}),
  L('projectCaseCard','Project Case Card','📁','Project case card','Portfolio',700,'simple',{title:'Project name',subtitle:'Category',text:'Short case study summary...',buttonLabel:'View project',buttonUrl:'#'}),
  L('resumeSection','Resume Section','📄','Resume section','Portfolio',800,'simple',{title:'Your Name',subtitle:'Job title',text:'Professional summary...'}),
  L('experienceTimeline','Experience Timeline','⏱','Experience timeline','Portfolio',800,'list',{title:'Experience',items:[{title:'2024–Now',text:'Role at Company'},{title:'2022–2024',text:'Role at Company'}]}),
  L('skillsTags','Skills Tags','#','Skills tags','Portfolio',700,'list',{title:'Skills',items:[{title:'React'},{title:'TypeScript'},{title:'Design'},{title:'SEO'}]}),
  L('awardsPress','Awards & Press','🏆','Awards and press','Portfolio',800,'list',{title:'Awards & Press',items:[{title:'Award',text:'2026 — Best project'},{title:'Press',text:'Featured in Magazine'}]}),
  L('personalHero','Personal Hero','👋','Personal hero section','Portfolio',1000,'simple',{title:'Hi, I\'m Alex',subtitle:'Designer & Developer',text:'I build beautiful websites.',buttonLabel:'Contact me',buttonUrl:'#'}),
  L('aboutMeCard','About Me Card','👤','About me card','Portfolio',700,'simple',{title:'About me',text:'Short bio about yourself.',buttonLabel:'Learn more',buttonUrl:'#'}),
  L('signatureBlock','Signature','✍','Signature block','Portfolio',420,'simple',{title:'Best regards,',text:'Alex Smith\nFounder'}),
  L('freelancerTestimonials','Freelancer Reviews','❝','Freelancer testimonials','Portfolio',900,'list',{title:'Client reviews',items:[{title:'Client A',text:'Great work!'},{title:'Client B',text:'Delivered on time.'}]}),
  L('freelancerServices','Freelancer Services','🧰','Freelance services','Portfolio',900,'list',{title:'Services',items:[{title:'Web Design',text:'From €500'},{title:'Development',text:'From €800'}]}),
  L('availabilityStatus','Availability Status','●','Availability status','Portfolio',420,'simple',{title:'Available for projects',text:'Open for new work this month.',bgColor:'#ecfdf5',textColor:'#166534'}),
  L('downloadCvButton','Download CV Button','⬇','Download CV button','Portfolio',260,'simple',{buttonLabel:'Download CV',buttonUrl:'#'}),
  L('clientList','Client List','📋','Client list','Portfolio',800,'list',{title:'Clients',items:[{title:'Client 1'},{title:'Client 2'},{title:'Client 3'}]}),
  L('pressMentions','Press Mentions','📰','Press mentions','Portfolio',900,'list',{title:'Press mentions',items:[{title:'Magazine A',text:'“Amazing product”'},{title:'Blog B',text:'“Worth trying”'}]}),

  // Utility / Technical / UX (20)
  L('anchorSectionLabel','Anchor Label','⚓','Section anchor label','Utility',700,'simple',{title:'Section anchor',text:'Use as a labeled anchor target.'}),
  L('scrollIndicator','Scroll Indicator','↓','Scroll indicator','Utility',200,'simple',{title:'Scroll',text:'↓'}),
  L('sectionDividerLabel','Divider + Label','—','Divider with label','Utility',800,'simple',{title:'Section name'}),
  L('spacerPreset','Spacer Preset','↕','Spacer preset','Utility',400,'simple',{title:'Spacer',text:'Adds space'}),
  L('copyToClipboard','Copy to Clipboard','⎘','Copy text/value button','Utility',520,'simple',{title:'Copy this',text:'PROMO-CODE-123',buttonLabel:'Copy'}),
  L('codeWithCopy','Code + Copy','</>','Code block with copy button','Utility',700,'simple',{title:'Code',text:'npm install sitecraft',buttonLabel:'Copy'}),
  L('phoneCopy','Phone Copy','📞','Phone number copy','Utility',420,'simple',{title:'Phone',text:'+351 000 000 000',buttonLabel:'Copy phone'}),
  L('emailCopy','Email Copy','✉','Email copy','Utility',420,'simple',{title:'Email',text:'hello@example.com',buttonLabel:'Copy email'}),
  L('qrCodeBlock','QR Code','▣','QR code block','Utility',320,'simple',{title:'Scan me',text:'https://example.com',subtitle:'QR code'}),
  L('vcardDownload','vCard Download','👤','Contact/vCard download','Utility',420,'simple',{title:'Contact card',text:'Name, phone, email',buttonLabel:'Download contact'}),
  L('fileDownloadCard','File Download Card','⬇','Downloadable file card','Utility',520,'simple',{title:'Download file',text:'File description',buttonLabel:'Download',buttonUrl:'#'}),
  L('mapPlaceholder','Map Placeholder','🗺','Map placeholder card','Utility',700,'simple',{title:'Map',text:'Address / location placeholder',buttonLabel:'Open map',buttonUrl:'https://maps.google.com/'}),
  L('openingSoonBanner','Opening Soon','⏰','Opening soon banner','Utility',900,'cta',{title:'Opening soon',text:'We are launching soon. Stay tuned!',bgColor:'#111827',textColor:'#ffffff'}),
  L('maintenanceNotice','Maintenance Notice','🛠','Maintenance notice','Utility',700,'simple',{title:'Under maintenance',text:'We’ll be back shortly.',bgColor:'#fff7ed'}),
  L('notFoundBlock','404 Message','404','404 message block','Utility',700,'simple',{title:'Page not found',text:'The page you’re looking for doesn’t exist.',buttonLabel:'Go home',buttonUrl:'page:'}),
  L('successMessageBlock','Success Message','✅','Success page message','Utility',700,'simple',{title:'Success!',text:'Your action was completed.',buttonLabel:'Continue',buttonUrl:'page:'}),
  L('cookieSettingsButton','Cookie Settings','🍪','Cookie settings button','Utility',260,'simple',{buttonLabel:'Cookie settings',buttonUrl:'#'}),
  L('languageRegionNotice','Language Notice','🌐','Language/region notice','Utility',900,'cta',{title:'Language',text:'You are viewing the English version.',buttonLabel:'Change'}),
  L('printPageButton','Print Page Button','🖨','Print page button','Utility',220,'simple',{buttonLabel:'Print page'}),
  L('toggleSwitch','Toggle Switch','◐','Interactive on/off switch','Utility',360,'simple',{title:'Settings',text:'Enable notifications',buttonLabel:'On',secondaryLabel:'Off',defaultOn:false}),
  L('barChart','Bar Chart','▥','Horizontal bars with editable data','Data',760,'list',{title:'Performance',unit:'%',items:[{title:'January',value:65},{title:'February',value:82},{title:'March',value:48}]}),
  L('columnChart','Column Chart','▥','Vertical columns with automatic scale','Data',720,'list',{title:'Monthly revenue',unit:'€',items:[{title:'Jan',value:2400},{title:'Feb',value:3800},{title:'Mar',value:3100},{title:'Apr',value:5200}]}),
  L('lineChart','Line Chart','⌁','Trend chart with accessible data','Data',720,'list',{title:'Your growth',unit:'',items:[{title:'Jan',value:20},{title:'Feb',value:45},{title:'Mar',value:38},{title:'Apr',value:80}]}),
  L('donutChart','Donut Chart','◉','Donut chart with legend and percentages','Data',620,'list',{title:'Your audience',unit:'',items:[{title:'Desktop',value:55,color:'#6366f1'},{title:'Mobile',value:35,color:'#06b6d4'},{title:'Tablet',value:10,color:'#f59e0b'}]}),
  L('vinylPlayer','Vinyl Player','◉','Spinning vinyl with real audio playback','Media+',600,'media',{title:'Late night sessions',subtitle:'Your artist',url:'',accentColor:'#a78bfa',bgColor:'#151525',textColor:'#f5f3ff'}),
  L('soundboard','Soundboard','♫','Upload sounds and play them from interactive pads','Media+',620,'media',{title:'Sound studio',items:[{title:'Rain',url:''},{title:'Ocean',url:''},{title:'Forest',url:''},{title:'Fireplace',url:''}]}),
  L('spotlightCard','Spotlight 3D','✦','Interactive 3D card with a cursor-following glow','Marketing',700,'cta',{title:'Make something extraordinary.',subtitle:'BEYOND THE ORDINARY',text:'Move your cursor. Watch the light follow.',buttonLabel:'Explore →',buttonUrl:'#',bgColor:'#0b1021',textColor:'#f8fafc',accentColor:'#818cf8',tilt:10}),
  L('dinosaurGame','Habitation Run','🏃','A city runner: clear 30 houses and earn €300,000','Utility',820,'simple',{title:'Habitation Run',text:'Your first home is 30 jumps away.',difficulty:'normal',scenery:'sunset',doubleJump:true,sound:false,runnerColor:'#6366f1'})
  ,L('auroraPortal','Cosmic Portal','✧','Interactive starfield with cursor constellations and touch ripples','Marketing',900,'cta',{title:'A universe of possibilities.',subtitle:'WELCOME TO YOUR NEXT CHAPTER',text:'Move through the stars. Tap to send a ripple.',buttonLabel:'Begin exploring →',buttonUrl:'#',bgColor:'#080d24',textColor:'#f8fafc',accentColor:'#818cf8',particles:70,speed:1})
  ,L('calendarWidget','Calendar','▦','Monthly calendar with events','Utility',620,'list',{title:'Calendar',date:'2026-12-01',items:[{title:'Project meeting',date:'2026-12-10',text:'10:00'},{title:'Launch day',date:'2026-12-18',text:'All day'}]})

];

const catalogByType = new Map([...NEW_WIDGETS,
  // Keep old saved projects readable; this widget is no longer offered in the palette.
  L('passwordlessSignup','Passwordless Signup','✉','Legacy email signup','Forms',520,'form',{title:'Sign up with email',text:'We’ll send you a magic link.',buttonLabel:'Continue'}),
].map((widget) => [widget.type, widget]));

export function getCatalogWidget(type: BlockType): WidgetDef | undefined {
  return catalogByType.get(type);
}
