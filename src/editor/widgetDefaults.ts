import { WIDGET_DESIGNS, WIDGET_TOKENS, widgetArtwork } from './widgetFoundation';

const copy: Record<string, [string, string, string, string?]> = {
  containerBlock: ['A space for your next idea', 'CONTENT CONTAINER', 'Bring a focused group of content together.'],
  sectionBlock: ['Good work starts with a clear point of view.', 'OUR APPROACH', 'We turn ambitious ideas into useful, lasting experiences.'],
  centeredContent: ['Less noise. More meaning.', 'A MOMENT TO PAUSE', 'A considered place for the message that matters most.'],
  heroSplit: ['Made for the way you live.', 'THE EVERYDAY COLLECTION', 'Thoughtful objects. Honest materials. Designed to be kept.', 'Explore the collection'],
  personalHero: ['Alex Morgan.\nIndependent by design.', 'DESIGNER & CREATIVE PARTNER', 'Building identities and digital experiences for people doing things differently.', 'Start a conversation'],
  featuredPost: ['The art of leaving things out', 'FIELD NOTES · 6 MIN READ', 'Why the most useful design decision is often the one you do not make.', 'Read the story'],
  productCard: ['The everyday cup', '€28 · STONEWARE', 'Hand-finished stoneware. A generous handle and a glaze that makes each piece different.', 'View the cup'],
  bundleOffer: ['Better together', 'THE MORNING SET', 'Cup, pour-over and serving tray. Three everyday essentials, one considered set.', 'Explore the set'],
  productPrice: ['€28', '€35', 'Save 20% on your first piece.'],
  caseStudyCard: ['A small change. A measurable difference.', 'STUDIO NORTH · CASE STUDY', 'A clearer onboarding journey helped people reach their first useful result faster.', 'Explore the case study'],
  projectCaseCard: ['Northline identity', 'BRAND STRATEGY / DIGITAL DESIGN', 'A complete visual language for a new generation of independent businesses.', 'View the project'],
  metricTrend: ['4.2%', 'CONVERSION RATE', '+0.4 percentage points this month'],
  socialProofCounter: ['2,400+', 'A GROWING COMMUNITY', 'People making room for more meaningful work.'],
  contentNote: ['A note on the process', 'EDITORIAL NOTE', 'Good results take iteration. Leave room to test, learn and change your mind.'],
  pullQuote: ['“The details are not the details. They make the design.”', 'CHARLES EAMES', 'A reminder to give small decisions the attention they deserve.'],
  reviewCard: ['Jordan Lee', '★★★★★ · CUSTOMER NOTE', 'The care in the details is what made the difference. Clear communication from start to finish.'],
  authorProfile: ['Morgan Ellis', 'WRITER & RESEARCHER', 'Writing about the places where design, culture and everyday life meet.', 'Read more stories'],
  speakerCard: ['Dr. Avery Chen', 'KEYNOTE SPEAKER · DESIGN RESEARCH', 'Exploring how small, intentional decisions can shape better public spaces.'],
  instructorBio: ['Meet Riley', 'YOUR INSTRUCTOR', 'A practicing designer sharing a practical, thoughtful approach to the craft.'],
  linkedinCard: ['Alex Morgan', 'INDEPENDENT DESIGNER', 'Brand identities and digital experiences. Lisbon, Portugal.', 'Connect on LinkedIn'],
  resumeSection: ['Alex Morgan', 'DESIGNER / LISBON', 'Independent designer working across brand, product and digital experiences.'],
  courseCard: ['Design with intention', 'BEGINNER · 4 WEEKS', 'A practical introduction to visual systems, from first principles to your own finished project.', 'Explore the course'],
  workshopDetails: ['From idea to prototype', '12 JUNE 2027 · 3 HOURS · ALL LEVELS', 'A hands-on session to turn a rough concept into something you can test.', 'Reserve a place'],
  locationCard: ['Find us in Alfama', 'LISBON, PORTUGAL', 'Rua dos Remédios, Lisbon\nA short walk from the waterfront.', 'Get directions'],
  venueInfo: ['An extraordinary place to meet', 'THE OLD ASSEMBLY ROOMS', 'Lisbon, Portugal\nDoors open 30 minutes before the first session.', 'View the venue'],
  mapPlaceholder: ['Your next stop', 'LOCATION', 'Add your address and link a map to help visitors find you.', 'Open directions'],
  contactCard: ['Let’s talk about your next project.', 'GET IN TOUCH', 'hello@example.com\nLisbon · Working worldwide', 'Send an email'],
  phoneCopy: ['+351 210 000 000', 'PHONE', 'Monday–Friday · 09:00–18:00', 'Copy number'],
  emailCopy: ['hello@example.com', 'EMAIL', 'For projects, partnerships and good questions.', 'Copy address'],
  codeWithCopy: ['Quick start', 'TERMINAL', 'npm create vite@latest my-site', 'Copy command'],
  codeSnippetCaption: ['A small beginning', 'JAVASCRIPT', 'const ideas = ["observe", "make", "refine"];\nideas.forEach(idea => console.log(idea));'],
  promoCodeBox: ['A little something for your first order.', 'WELCOME OFFER', 'FIRST15', 'Copy code'],
  freeTrialCta: ['Your next good idea starts here.', 'TRY A DIFFERENT APPROACH', 'Take the tools for a spin. Build something useful at your own pace.', 'Start your trial'],
  communityJoinCta: ['Good ideas travel further together.', 'THE COMMUNITY', 'Meet people who care about the same things you do.', 'Find your people'],
  discordInviteCard: ['The conversation continues.', 'COMMUNITY / DISCORD', 'Share your work, exchange ideas and get a second pair of eyes.', 'Join the conversation'],
  whatsappCommunityCard: ['Stay close to what’s new.', 'COMMUNITY / WHATSAPP', 'Updates and conversations, in a place you already know.', 'Open WhatsApp'],
  careersCard: ['Do work you can stand behind.', 'JOIN THE TEAM', 'Curious minds. Clear thinkers. People who make things better.', 'Explore open roles'],
  loginCta: ['Back to your workspace.', 'MEMBER ACCESS', 'Sign in to pick up where you left off.', 'Sign in'],
  registerCta: ['Make a little room for possibility.', 'CREATE AN ACCOUNT', 'One place to start, organize and share your next project.', 'Create account'],
  supportTicketCta: ['Let’s work it out.', 'SUPPORT DESK', 'Tell us what happened and include the details that might help.', 'Open a support request'],
  contactSupportCard: ['A real person. A useful answer.', 'HOW CAN WE HELP?', 'Share your question with the team.', 'Contact support'],
  leadCaptureForm: ['A useful note, now and then.', 'THE STUDIO LETTER', 'Ideas, references and work in progress. No daily noise.', 'Join the list'],
  emailSignupIncentive: ['Your first piece, a little less.', 'WELCOME TO THE COLLECTION', 'Leave your email to request your welcome offer.', 'Request the offer'],
  newsletterInlineCta: ['Keep a good thing going.', 'IN THE MARGIN', 'New essays and useful references, delivered occasionally.', 'Subscribe'],
  newsletterPopup: ['Something worth opening.', 'THE OCCASIONAL LETTER', 'Thoughtful updates, only when there is something to share.', 'Keep me posted'],
  reservationForm: ['A seat at the table.', 'RESERVATIONS', 'Choose your date, time and party size.', 'Request a table'],
  quoteRequestForm: ['Tell us what you have in mind.', 'PROJECT ENQUIRY', 'A few details help us give you a useful starting point.', 'Request an estimate'],
  feedbackForm: ['Your perspective matters.', 'FEEDBACK', 'What worked well? What could we do better?', 'Share feedback'],
  appointmentRequestForm: ['Make time for a conversation.', 'APPOINTMENTS', 'Choose a service and your preferred date.', 'Request an appointment'],
  rsvpForm: ['We’d love to see you there.', 'YOU’RE INVITED', 'Let us know whether you can make it.', 'Send RSVP'],
  callbackRequest: ['We can call you.', 'REQUEST A CALLBACK', 'Leave your number and a convenient time.', 'Request a call'],
  formSuccessMessage: ['Message received', 'CONFIRMATION MESSAGE TEMPLATE', 'Thanks for getting in touch. Edit this text to match your form workflow.'],
  formErrorMessage: ['Something needs a second look.', 'FORM MESSAGE TEMPLATE', 'Check the highlighted information and try again.'],
  maintenanceNotice: ['A short pause for something better.', 'SCHEDULED MAINTENANCE', 'We are making a few improvements. Please check back soon.'],
  notFoundBlock: ['You’ve reached a quiet corner.', '404 / PAGE NOT FOUND', 'The page may have moved. Let’s find your way back.', 'Back to the beginning'],
  successMessageBlock: ['All set.', 'CONFIRMATION TEMPLATE', 'Use this block to describe the next step after a completed action.', 'Continue'],
  openingSoonBanner: ['Something good is taking shape.', 'OPENING SOON', 'A new space for considered ideas. More soon.'],
  screenshotFrame: ['A closer look at the workspace.', 'PRODUCT PREVIEW', 'A focused view of the tools that move your work forward.'],
  deviceMockup: ['Thoughtfully small.', 'DESIGNED FOR EVERY SCREEN', 'A familiar experience, wherever you are.'],
  privacyPolicySection: ['Your privacy, clearly explained.', 'POLICY TEMPLATE', 'Describe what information you collect, why you need it and how visitors can contact you. Review before publishing.'],
  termsSection: ['A shared understanding.', 'TERMS TEMPLATE', 'Describe the conditions of using your service. Replace this sample with terms reviewed for your business.'],
  refundPolicy: ['A straightforward returns process.', 'RETURNS POLICY TEMPLATE', 'Set out your eligibility rules, time limits and the steps customers need to follow.'],
  shippingPolicy: ['From our hands to yours.', 'DELIVERY POLICY TEMPLATE', 'Explain destinations, delivery estimates, costs and how customers can track an order.'],
  accessibilityStatement: ['A better experience for everyone.', 'ACCESSIBILITY TEMPLATE', 'Describe your accessibility work and provide a way to report barriers. Do not claim conformance without verification.'],
};

const rowCopy: Record<string, string[][]> = {
  twoColumns: [['A clear point of view','Start with the problem worth solving.'],['Room to explore','Make space for a different answer.']],
  threeColumns: [['Discover','Understand the people and the problem.'],['Shape','Turn the strongest direction into a useful system.'],['Deliver','Build, test and refine the details.']],
  fourColumns: [['Observe','Pay attention.'],['Question','Find the right problem.'],['Make','Try something tangible.'],['Refine','Keep what works.']],
  productGrid: [['Everyday cup','€28'],['Serving bowl','€42'],['Pour-over set','€58']],
  cardGrid: [['A slower morning','Objects for everyday rituals.'],['A place to gather','Ideas for considered spaces.'],['Made to last','Materials with a story.']],
  portfolioGrid: [['Northline','Identity / Strategy'],['Fieldwork','Digital / Editorial'],['Common Ground','Product / Experience']],
  blogPostList: [['Designing for the long term','Why useful work outlasts trends.'],['The case for fewer things','An intentional approach to what we make.']],
  roadmap: [['Now','Build the essentials.'],['Next','Connect the pieces.'],['Later','Explore new possibilities.']],
  eventSchedule: [['09:00','Doors open · Coffee and conversation'],['10:00','Keynote · A different perspective'],['11:30','Workshop · Put ideas into practice']],
  ticketPricing: [['Day pass','€29'],['Full experience','€59'],['Studio circle','€99']],
  teamGrid: [['Alex Morgan','Strategy'],['Sam Rivera','Design'],['Jordan Lee','Development']],
  specSheet: [['Material','Hand-finished stoneware'],['Capacity','320 ml'],['Origin','Made in Portugal']],
  glossary: [['Hierarchy','The visual order that guides attention.'],['Rhythm','A recurring pattern that creates continuity.'],['Contrast','Difference that makes information distinguishable.']],
  definitionList: [['Purpose','The problem your work exists to solve.'],['Principle','A decision rule that keeps the work coherent.']],
  faqByCategory: [['Getting started','Choose a layout, add your content and preview the result.'],['Publishing','Export a self-contained site and upload it to your static host.']],
  resultsStats: [['+32%','Sample increase in enquiries'],['2.4×','Sample return on investment'],['18h','Sample response time']],
  kpiCards: [['Revenue','€12,480'],['Active members','1,240'],['Conversion','4.2%']],
  eventList: [['Design in Practice','12 June 2027 · Lisbon'],['An Evening of Ideas','18 September 2027 · Porto']],
  simplePriceList: [['Studio consultation','€45'],['Design review','€95'],['Project workshop','€180']],
  menuCategories: [['To begin','Seasonal soup · Garden salad'],['From the kitchen','Roasted vegetables · Catch of the day'],['Something sweet','Citrus tart · Chocolate mousse']],
  dailySpecials: [['Roasted tomato orzo','Basil, aged cheese · €14'],['Citrus & olive oil cake','Crème fraîche · €6']],
  awardsList: [['2026','Independent Design Award · Sample award'],['2025','Editorial Selection · Sample recognition']],
  lessonList: [['Start with observation','12 min · Video'],['Build a visual vocabulary','18 min · Exercise'],['Create a small system','24 min · Project']],
  prosCons: [['What works well','Simple setup\nPortable output\nFull creative control'],['What to consider','You provide hosting\nExternal services need configuration']],
  trustBadges: [['Thoughtfully made','Describe your quality process.'],['Human support','Add your actual support hours.'],['Clear policies','Link your published terms.']],
  complianceBadges: [['Privacy practice','Add verified policy information.'],['Certification','Add a certificate only if held.']],
  securityBadges: [['Secure connection','Verify HTTPS on your published host.'],['Payment provider','Name your configured payment provider.']],
};

let classicDefaults: Record<string, Record<string, any>> | undefined;

export function improvedWidgetDefaults(type: string, original: Record<string, any>, label?: string): Record<string, any> {
  const family = WIDGET_DESIGNS[type];
  const result = structuredClone(original);
  if (family) {
    result.bgColor = WIDGET_TOKENS.paper;
    result.textColor = WIDGET_TOKENS.ink;
    result.accentColor = WIDGET_TOKENS.accent;
    if (['bar','footer'].includes(family) && !['consentBanner','languageRegionNotice','discountBanner'].includes(type)) {
      result.bgColor = WIDGET_TOKENS.night; result.textColor = '#f6f7ed'; result.accentColor = '#bde0bf';
    }
    if (['coupon','note','guarantee'].includes(family)) result.bgColor = WIDGET_TOKENS.warm;
    const text = copy[type];
    if (text) {
      [result.title, result.subtitle, result.text] = text;
      if (text[3]) result.buttonLabel = text[3];
    } else {
      // Remove instructional filler from first-insert content, not saved projects.
      if (typeof result.text === 'string' && /(?:goes here|placeholder|^\.{3}$|^Text\.{3}$|description\.{3})/i.test(result.text)) result.text = '';
      if (result.title === label && ['cards','masonry','columns','tags','pagination','action','meta'].includes(family)) result.title = '';
    }
    if (rowCopy[type]) result.items = rowCopy[type].map(([title,text]) => ({title,text}));
    else if (Array.isArray(result.items)) {
      result.items = result.items.map((item: any, i: number) => ({
        ...item,
        ...(typeof item.text === 'string' && /^(?:\.{3}|Text\.{3}|Description|Short excerpt\.{3}|Q: \.{3} A: \.{3})$/i.test(item.text) ? {text:['Start with a clear idea.','Make it useful and considered.','Refine the details that matter.'][i%3]} : {}),
      }));
    }
    if (['hero','product','media','person'].includes(family) && !result.imageSrc) {
      result.imageSrc = widgetArtwork(type === 'bundleOffer' ? 'bundle' : type === 'courseCard' ? 'screen' : family === 'person' ? 'portrait' : family === 'product' ? 'product' : family === 'media' ? 'screen' : 'landscape');
      result.imageAlt = 'Editable sample illustration';
    }
    if (family === 'countdown') result.text = '2027-12-31T18:00:00';
    if (family === 'signup' || family === 'form') result.emailTo = result.emailTo || '';
    if (['masonry','cards','posts','beforeafter'].includes(family) && Array.isArray(result.items)) {
      result.items = result.items.map((item:any,i:number)=>({
        ...item,
        imageSrc: item.imageSrc || widgetArtwork(/team|speakers/i.test(type) ? 'portrait' : /product|crossSell/i.test(type) ? 'product' : 'landscape',i),
        imageAlt: item.imageAlt || 'Editable sample illustration',
      }));
    }
  }
  if(type === 'countdownTimer') result.text = '2027-12-31T23:59:59';
  // Classic widgets retain their own schemas, with better first-insert content.
  const classic = classicDefaults ??= {
    tabsBlock: {title:'One project. Three perspectives.',items:[{title:'The idea',text:'Start with a clear question and a useful purpose.'},{title:'The process',text:'Explore, test and refine the strongest direction.'},{title:'The outcome',text:'Put a considered result into the world.'}]},
    accordionBlock: {title:'Good questions. Clear answers.',items:[{title:'Where should I begin?',text:'Start with the message you want to share, then add the details people need.'},{title:'Can I make it my own?',text:'Change the content, colors and composition to suit your project.'},{title:'What happens when I publish?',text:'Export a self-contained website and upload it to your static host.'}]},
    carouselBlock: {title:'A change of perspective',items:[{title:'Observe the ordinary',text:'Pay attention to the details people often overlook.'},{title:'Make a useful connection',text:'Bring ideas together in a way that solves a real problem.'},{title:'Keep asking good questions',text:'Let what you learn shape what comes next.'}]},
    articleSummary: {title:'The essential ideas',items:[{title:'Start with intention',text:'Define what matters before deciding what to make.'},{title:'Give ideas a clear structure',text:'Help readers find their way through the information.'},{title:'Leave room to refine',text:'The first answer is a starting point, not the finish line.'}]},
    pollBlock: {title:'What would make your workday better?',items:[{title:'A quieter workspace'},{title:'More shared time'},{title:'A clearer plan'}]},
    qrCodeBlock: {title:'From print to page.',subtitle:'YOUR QR IMAGE',text:'https://example.com'},
    webinarSignup: {title:'A useful hour of new ideas.',subtitle:'LIVE SESSION',text:'A practical conversation about making thoughtful work.',buttonLabel:'Register your interest'},
    videoGallery: {title:'Stories in motion',items:[{title:'Inside the studio',url:'',imageSrc:widgetArtwork('screen'),imageAlt:'Editable video cover illustration'},{title:'A day in the making',url:'',imageSrc:widgetArtwork('landscape',1),imageAlt:'Editable video cover illustration'}]},
    jobListing: {title:'Product Designer',subtitle:'FULL-TIME · REMOTE',text:'Help turn complex ideas into clear, useful experiences. Share your work and tell us how you think.',buttonLabel:'Explore the role'},
    heading: {text:'A different way to see things.'},
    text: {text:'Good ideas deserve a clear expression. Start with what matters, make it useful, and give the details room to breathe.'},
    button: {label:'Explore the collection',bgColor:WIDGET_TOKENS.accent},
    quote: {text:'The details are not the details. They make the design.',author:'Charles Eames'},
    card: {title:'The art of everyday living',text:'Objects, spaces and ideas that bring a little more intention to the ordinary.',imageSrc:widgetArtwork(),buttonLabel:'Read the story'},
    hero: {title:'Make room for what matters.',subtitle:'Thoughtful design for a more considered everyday.',buttonLabel:'Discover our approach',bgColor:WIDGET_TOKENS.night},
    sectionTitle: {title:'Considered from every angle.',subtitle:'A closer look at the ideas behind the work.'},
    banner: {title:'A new perspective starts here.',subtitle:'Explore the next chapter.',imageSrc:widgetArtwork('landscape',1)},
    splitSection: {title:'Built on a simple belief.',text:'Useful things can be beautiful. Beautiful things should be useful.',imageSrc:widgetArtwork('landscape',2)},
    image: {src:widgetArtwork(),alt:'Abstract landscape illustration',width:100},
    imageCaption: {src:widgetArtwork('landscape',1),caption:'Field notes · An exploration of light and form.'},
    imageLink: {src:widgetArtwork('landscape',2),alt:'Explore the collection'},
    gallery: {images:[0,1,2].map(i=>({src:widgetArtwork('landscape',i),fileName:'',alt:`Study in landscape ${i+1}`}))},
    imageSlider: {images:[0,1,2].map(i=>({src:widgetArtwork('landscape',i),fileName:'',caption:['Morning light','A different horizon','The quiet hours'][i]}))},
    teamMember: {name:'Sam Rivera',role:'Design Director',bio:'Making thoughtful identities and useful digital experiences.',imageSrc:widgetArtwork('portrait')},
    profileCard: {name:'Alex Morgan',bio:'Independent designer. Lisbon based, working worldwide.',imageSrc:widgetArtwork('portrait',1)},
    authorBox: {name:'Morgan Ellis',bio:'Writing about design, culture and the spaces between.',imageSrc:widgetArtwork('portrait',2)},
    portfolioCard: {title:'Common Ground',category:'Brand / Digital',description:'A shared identity for a new creative community.',imageSrc:widgetArtwork('screen',1)},
    blogPostCard: {title:'The value of leaving space',excerpt:'A practical guide to creating hierarchy, rhythm and a little room to think.',date:'2027-01-12',imageSrc:widgetArtwork('landscape',2)},
    eventCard: {title:'Design in Practice',date:'2027-06-12',time:'10:00',location:'Lisbon · Assembly Rooms',description:'An independent gathering for people who care about the craft.'},
    priceMenu: {title:'From our kitchen',items:[{name:'Seasonal soup',price:'€8',description:'Garden vegetables, sourdough'},{name:'Roasted tomato orzo',price:'€14',description:'Basil, aged cheese'},{name:'Citrus tart',price:'€6',description:'Crème fraîche'}]},
    list: {items:'Start with a clear intention\nMake something useful\nRefine what matters'},
    faq: {items:[{q:'Where do I begin?',a:'Start with the message you want to share. Add the details that help people take the next step.'},{q:'Can I make it my own?',a:'Every element is editable. Change the content, colors and composition to fit your story.'}]},
    iconText: {icon:'↗',title:'A clear next step',text:'Turn a good idea into something people can use.',color:WIDGET_TOKENS.ink},
    box: {title:'Worth keeping in mind',text:'The most useful solution is often the simplest one.',bgColor:WIDGET_TOKENS.warm,textColor:WIDGET_TOKENS.ink,borderColor:WIDGET_TOKENS.line},
    testimonial: {quote:'They made a complex process feel clear. Every decision had a purpose, and every detail was considered.',name:'Jordan Lee',role:'Independent business owner'},
    pricing: {plan:'Studio',price:'€24',period:'/month',features:'Your own workspace\nUnlimited creative projects\nPersonal email support',buttonLabel:'Choose Studio'},
    stats: {items:[{value:'12',label:'Years of practice'},{value:'48',label:'Independent projects'},{value:'16',label:'Countries reached'}],color:WIDGET_TOKENS.accent},
    contactForm: {title:'Start a conversation',buttonLabel:'Send your enquiry',bgColor:WIDGET_TOKENS.paper},
    ctaBanner: {title:'Have something in mind?',text:'Let’s turn a useful idea into a considered experience.',buttonLabel:'Talk about your project',bgColor:WIDGET_TOKENS.accent},
    featureList: {items:'A clear point of view\nCare in the details\nMade for real people'},
    announcementBar: {text:'The new collection is here.',linkLabel:'Take a closer look',bgColor:WIDGET_TOKENS.night},
    alert: {type:'info',title:'A useful detail',text:'Check the information below before taking the next step.'},
    timeline: {items:[{title:'Discover',text:'Listen, observe and find the right question.'},{title:'Design',text:'Build a clear direction and test the essentials.'},{title:'Deliver',text:'Refine the details and put the work into the world.'}],color:WIDGET_TOKENS.accent},
    callout: {icon:'↗',title:'A little direction goes a long way.',text:'Find the right starting point for your next project.',buttonLabel:'Explore the possibilities',bgColor:WIDGET_TOKENS.warm},
    servicesList: {items:[{title:'Brand foundations',text:'Strategy and a visual language with a clear point of view.'},{title:'Digital experiences',text:'Useful, focused websites that help people take the next step.'},{title:'Ongoing collaboration',text:'A considered partner for what comes after launch.'}]},
    featureGrid: {items:[{icon:'01',title:'Purpose first',text:'Start with what needs to change.'},{icon:'02',title:'Thoughtfully made',text:'Bring care to every decision.'},{icon:'03',title:'Built to last',text:'Create something worth keeping.'}],columns:3},
    quoteWithPhoto: {quote:'A thoughtful collaboration, from the first question to the final detail.',name:'Taylor Reed',role:'Studio founder',imageSrc:widgetArtwork('portrait',1)},
    animatedText: {text:'Ideas worth bringing to life.',animation:'fade'},
    marquee: {text:'Considered ideas — Useful objects — Everyday inspiration',color:WIDGET_TOKENS.accent},
  };
  return {...result, ...structuredClone(classic[type] || {})};
}
