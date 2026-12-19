import type { AnyBlock } from '../types/blocks';
import { isDarkColor } from './colorContrast';

/* Presentation only. No project schema changes and no editor theme dependency. */
export const WIDGET_TOKENS = {
  ink: '#24352f', paper: '#fffefa', accent: '#285e50', line: '#d8dfd8',
  warm: '#f5efe5', muted: '#596c62', night: '#18332e',
} as const;

const families: Record<string, string> = {
  columns: 'twoColumns threeColumns fourColumns gridBlock',
  cards: 'cardGrid productGrid crossSellProducts speakersGrid teamGrid',
  masonry: 'masonryGallery beforeAfterGallery imageGridCaptions lightboxGallery imageComparisonGrid',
  hero: 'heroSplit personalHero featuredPost backgroundVideoSection',
  section: 'containerBlock sectionBlock centeredContent aboutCompany aboutMeCard',
  sidebar: 'sidebarLayout blogSidebar',
  stack: 'stackBlock',
  bar: 'stickyBar fullWidthBanner limitedOfferBanner discountBanner clickToCallBar consentBanner languageRegionNotice openingSoonBanner',
  nav: 'navbar sideMenu quickLinks pageJumpMenu',
  crumbs: 'breadcrumbs',
  toc: 'tableOfContents sitemapLinks',
  pagination: 'pagination languageSwitcher',
  previous: 'prevNextLinks',
  footer: 'footerColumns',
  logo: 'logoBlock',
  action: 'anchorLink mobileMenuButton backButton demoRequestButton stickyCtaButton addToCartButton buyNowButton bookingButton registerEventButton cookieSettingsButton',
  signup: 'leadCaptureForm emailSignupIncentive newsletterInlineCta newsletterPopup passwordlessSignup',
  form: 'reservationForm contactFormAdvanced quoteRequestForm feedbackForm appointmentRequestForm rsvpForm callbackRequest',
  offer: 'freeTrialCta exitIntentPopup webinarSignup surveyCta communityJoinCta discordInviteCard whatsappCommunityCard careersCard jobListing whatsappChatCta loginCta registerCta supportTicketCta contactSupportCard',
  coupon: 'promoCodeBox',
  compare: 'featureComparison comparisonMatrix',
  table: 'dataTableAdvanced',
  seals: 'trustBadges certificationsBadges securityBadges complianceBadges',
  guarantee: 'moneyBackGuarantee guaranteeBadge certificateHighlight',
  checklist: 'uspList productFeatures featureChecklist articleSummary',
  case: 'caseStudyCard projectCaseCard',
  metrics: 'resultsStats kpiCards',
  logos: 'clientLogosSlider logoCarousel partnerLogos eventSponsors clientList',
  product: 'productCard bundleOffer courseCard',
  price: 'productPrice metricTrend socialProofCounter',
  badge: 'productBadge stockStatus availabilityStatus readingTime',
  rating: 'productRating ratingSummary',
  rows: 'shippingInfo storePolicies simplePriceList priceTable specSheet definitionList glossary supportHours openingHoursToday serviceAreaList branchLocations menuCategories dailySpecials',
  payments: 'paymentMethods',
  steps: 'orderSteps timelineHorizontal roadmap milestones experienceTimeline lessonList multiStepForm',
  variants: 'variantSelector',
  quantity: 'quantitySelector',
  receipt: 'cartSummary',
  posts: 'blogPostList relatedPosts eventList portfolioGrid pressMentions awardsPress',
  meta: 'postMeta mediaCaption footnoteBlock signatureBlock',
  tags: 'categoryTags skillsTags',
  person: 'authorProfile linkedinCard speakerCard instructorBio resumeSection',
  quote: 'pullQuote reviewCard testimonialsSlider quoteCarousel testimonialsRatings freelancerTestimonials',
  code: 'codeSnippetCaption codeWithCopy',
  note: 'contentNote formSuccessMessage formErrorMessage disclaimerSection maintenanceNotice successMessageBlock',
  policy: 'privacyPolicySection termsSection cookiePolicySection refundPolicy shippingPolicy accessibilityStatement',
  location: 'locationCard venueInfo mapPlaceholder',
  contact: 'contactCard phoneCopy emailCopy',
  awards: 'awardsList',
  faq: 'businessFaq faqByCategory curriculumAccordion eventFaq',
  poll: 'pollBlock',
  upload: 'fileUploadPlaceholder',
  consent: 'checkboxAgreement',
  filter: 'searchFilterBar',
  proscons: 'prosCons',
  schedule: 'eventSchedule classSchedule agendaDayTabs workshopDetails',
  tickets: 'ticketPricing pricingToggle',
  countdown: 'eventCountdown',
  media: 'screenshotFrame deviceMockup imageHotspots videoThumbnailLink webinarReplayCard youtubeChannelCard',
  share: 'shareSection',
  services: 'freelancerServices helpCenterLinks',
  anchor: 'anchorSectionLabel sectionDividerLabel',
  spacer: 'responsiveSpacer spacerPreset scrollIndicator',
  qr: 'qrCodeBlock',
  avatars: 'avatarGroup',
  beforeafter: 'beforeAfterSlider',
  missing: 'notFoundBlock',
};
export const WIDGET_DESIGNS: Record<string, string> = Object.fromEntries(
  Object.entries(families).flatMap(([family, types]) => types.split(' ').map(type => [type, family])),
);
export const hasWidgetDesign = (type: string) => Object.prototype.hasOwnProperty.call(WIDGET_DESIGNS, type);

export function widgetColor(value: unknown, fallback: string) {
  return /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(String(value)) ? String(value) : fallback;
}

export function foundationVariables(block: AnyBlock): Record<string, string> {
  const p = block.props as Record<string, unknown>;
  return {
    '--sw-ink': widgetColor(p.textColor ?? p.color, WIDGET_TOKENS.ink),
    '--sw-paper': widgetColor(p.bgColor, WIDGET_TOKENS.paper),
    '--sw-accent': widgetColor(p.accentColor ?? p.color, WIDGET_TOKENS.accent),
    '--sw-on-accent': isDarkColor(widgetColor(p.accentColor ?? p.color, WIDGET_TOKENS.accent)) ? '#ffffff' : WIDGET_TOKENS.night,
  };
}
export const foundationCss = (block: AnyBlock) => Object.entries(foundationVariables(block)).map(([key, value]) => `${key}:${value}`).join(';');

/* Offline, editable sample artwork, not a remote stock-image dependency. */
export function widgetArtwork(kind = 'landscape', index = 0): string {
  const palettes = [['#ede8da','#94aa93','#335f52'],['#e7e5df','#a9b5c3','#37576c'],['#f5dfcc','#d49b7c','#6e4b43']];
  const [bg, mid, ink] = palettes[Math.abs(index) % palettes.length];
  const shape = kind === 'bundle'
    ? `<ellipse cx="320" cy="370" rx="240" ry="28" fill="${ink}" opacity=".18"/><rect x="95" y="215" width="140" height="140" rx="20" fill="${ink}"/><path d="M235 245c90-15 80 90-5 80" fill="none" stroke="${ink}" stroke-width="18"/><path d="M330 130h130l40 220H290Z" fill="${mid}"/><path d="M325 220h145" stroke="${ink}" stroke-width="6"/><ellipse cx="390" cy="350" rx="100" ry="22" fill="${ink}"/>`
    : kind === 'portrait'
    ? `<circle cx="320" cy="170" r="76" fill="${mid}"/><path d="M140 450Q145 270 320 270T500 450" fill="${ink}"/>`
    : kind === 'product'
      ? `<ellipse cx="320" cy="390" rx="170" ry="25" fill="${ink}" opacity=".15"/><path d="M220 130Q320 95 420 130L398 360Q320 390 242 360Z" fill="${ink}"/><path d="M420 165C530 145 510 300 406 290" fill="none" stroke="${ink}" stroke-width="24"/><path d="M240 155H400" stroke="${mid}" stroke-width="4"/>`
      : kind === 'screen'
        ? `<rect x="65" y="55" width="510" height="340" rx="16" fill="${ink}"/><rect x="80" y="90" width="480" height="290" rx="6" fill="${bg}"/><rect x="100" y="110" width="110" height="250" fill="${mid}"/><rect x="235" y="115" width="290" height="95" rx="6" fill="${mid}"/><path d="M235 245H480M235 275H510M235 305H420" stroke="${ink}" stroke-width="10" opacity=".3"/>`
        : `<circle cx="465" cy="118" r="48" fill="${mid}"/><path d="M0 330L180 140 360 340 485 220 640 360V450H0" fill="${mid}"/><path d="M0 390L230 280 450 450H0M340 450L530 310 640 370V450" fill="${ink}"/>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="450" viewBox="0 0 640 450"><rect width="640" height="450" fill="${bg}"/>${shape}</svg>`);
}
