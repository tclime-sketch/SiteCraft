export type BlockType =
  | 'customCode'
  | 'orbitalDeck'
  | 'prismCards'
  | 'neonSketch'
  | 'focusGarden'
  | 'luckyWheel'
  | 'auroraPortal'
  | 'paletteLab' | 'snippetStudio' | 'guideFinder' | 'terrainAtlas' | 'learningPath' | 'collectionBrowser'
  | 'vinylPlayer'
  | 'soundboard'
  | 'columnChart'
  | 'lineChart'
  | 'donutChart'
  | 'spotlightCard'
  | 'heading'
  | 'text'
  | 'image'
  | 'video'
  | 'button'
  | 'divider'
  | 'spacer'
  | 'animatedText'
  | 'list'
  | 'quote'
  | 'link'
  | 'box'
  | 'emoji'
  | 'audio'
  | 'embed'
  | 'marquee'
  | 'card'
  | 'iconText'
  | 'imageCaption'
  | 'gallery'
  | 'faq'
  | 'socialLinks'
  | 'progressBar'
  | 'codeBlock'
  | 'navLinks'
  | 'footer'
  | 'featureList'
  | 'hero'
  | 'testimonial'
  | 'pricing'
  | 'stats'
  | 'contactForm'
  | 'ctaBanner'
  | 'textDivider'
  | 'table'
  | 'announcementBar'
  | 'teamMember'
  | 'alert'
  | 'logoCloud'
  | 'timeline'
  | 'rating'
  | 'businessHours'
  | 'contactDetails'
  | 'imageLink'
  | 'newsletter'
  | 'map'
  | 'whatsappButton'
  | 'downloadButton'
  | 'badge'
  | 'sectionTitle'
  | 'profileCard'
  | 'servicesList'
  | 'imageSlider'
  | 'comparisonTable'
  | 'counter'
  | 'callout'
  | 'pdfEmbed'
  | 'cookieNotice'
  | 'banner'
  | 'splitSection'
  | 'featureGrid'
  | 'callNowButton'
  | 'emailButton'
  | 'eventCard'
  | 'skillBars'
  | 'portfolioCard'
  | 'blogPostCard'
  | 'authorBox'
  | 'quoteWithPhoto'
  | 'couponBanner'
  | 'backToTop'
  | 'whatsappFloat'
  | 'directionsButton'
  | 'shareButtons'
  | 'priceMenu'
  | 'infoList'
  | 'containerBlock'
  | 'twoColumns'
  | 'threeColumns'
  | 'fourColumns'
  | 'gridBlock'
  | 'sectionBlock'
  | 'stickyBar'
  | 'sidebarLayout'
  | 'cardGrid'
  | 'masonryGallery'
  | 'carouselBlock'
  | 'tabsBlock'
  | 'accordionBlock'
  | 'modalPopup'
  | 'drawerBlock'
  | 'heroSplit'
  | 'fullWidthBanner'
  | 'centeredContent'
  | 'stackBlock'
  | 'responsiveSpacer'
  | 'navbar'
  | 'logoBlock'
  | 'breadcrumbs'
  | 'anchorLink'
  | 'tableOfContents'
  | 'pagination'
  | 'prevNextLinks'
  | 'languageSwitcher'
  | 'searchBar'
  | 'sideMenu'
  | 'mobileMenuButton'
  | 'quickLinks'
  | 'footerColumns'
  | 'backButton'
  | 'pageJumpMenu'
  | 'leadCaptureForm'
  | 'emailSignupIncentive'
  | 'countdownTimer'
  | 'limitedOfferBanner'
  | 'promoCodeBox'
  | 'beforeAfterSlider'
  | 'featureComparison'
  | 'trustBadges'
  | 'moneyBackGuarantee'
  | 'uspList'
  | 'caseStudyCard'
  | 'resultsStats'
  | 'clientLogosSlider'
  | 'leadMagnetCard'
  | 'webinarSignup'
  | 'freeTrialCta'
  | 'demoRequestButton'
  | 'pricingToggle'
  | 'stickyCtaButton'
  | 'exitIntentPopup'
  | 'productCard'
  | 'productGrid'
  | 'productPrice'
  | 'addToCartButton'
  | 'buyNowButton'
  | 'productBadge'
  | 'productRating'
  | 'stockStatus'
  | 'shippingInfo'
  | 'paymentMethods'
  | 'orderSteps'
  | 'productFeatures'
  | 'variantSelector'
  | 'quantitySelector'
  | 'cartSummary'
  | 'discountBanner'
  | 'bundleOffer'
  | 'crossSellProducts'
  | 'recentlyViewed'
  | 'storePolicies'
  | 'blogPostList'
  | 'featuredPost'
  | 'postMeta'
  | 'categoryTags'
  | 'authorProfile'
  | 'relatedPosts'
  | 'articleSummary'
  | 'pullQuote'
  | 'footnoteBlock'
  | 'codeSnippetCaption'
  | 'readingTime'
  | 'blogSidebar'
  | 'newsletterInlineCta'
  | 'contentNote'
  | 'quoteCarousel'
  | 'imageSlider'
  | 'imageComparisonGrid'
  | 'videoGallery'
  | 'audioPlaylist'
  | 'podcastEpisode'
  | 'youtubeEmbed'
  | 'vimeoEmbed'
  | 'backgroundVideoSection'
  | 'lottieEmbed'
  | 'imageHotspots'
  | 'viewer360'
  | 'logoCarousel'
  | 'screenshotFrame'
  | 'deviceMockup'
  | 'beforeAfterGallery'
  | 'imageGridCaptions'
  | 'lightboxGallery'
  | 'audioPlayerCover'
  | 'videoThumbnailLink'
  | 'mediaCaption'
  | 'instagramFeed'
  | 'twitterEmbed'
  | 'tiktokEmbed'
  | 'facebookEmbed'
  | 'linkedinCard'
  | 'youtubeChannelCard'
  | 'socialProofCounter'
  | 'communityJoinCta'
  | 'discordInviteCard'
  | 'whatsappCommunityCard'
  | 'testimonialsSlider'
  | 'reviewCard'
  | 'ratingSummary'
  | 'avatarGroup'
  | 'shareSection'
  | 'openingHoursToday'
  | 'locationCard'
  | 'mapDirectionsCombo'
  | 'serviceAreaList'
  | 'bookingButton'
  | 'reservationForm'
  | 'menuCategories'
  | 'dailySpecials'
  | 'simplePriceList'
  | 'teamGrid'
  | 'careersCard'
  | 'jobListing'
  | 'certificationsBadges'
  | 'awardsList'
  | 'partnerLogos'
  | 'branchLocations'
  | 'contactCard'
  | 'clickToCallBar'
  | 'whatsappChatCta'
  | 'businessFaq'
  | 'contactFormAdvanced'
  | 'quoteRequestForm'
  | 'feedbackForm'
  | 'pollBlock'
  | 'surveyCta'
  | 'appointmentRequestForm'
  | 'fileUploadPlaceholder'
  | 'checkboxAgreement'
  | 'formSuccessMessage'
  | 'formErrorMessage'
  | 'multiStepForm'
  | 'searchFilterBar'
  | 'newsletterPopup'
  | 'rsvpForm'
  | 'loginCta'
  | 'registerCta'
  | 'passwordlessSignup'
  | 'callbackRequest'
  | 'supportTicketCta'
  | 'consentBanner'
  | 'dataTableAdvanced'
  | 'comparisonMatrix'
  | 'specSheet'
  | 'featureChecklist'
  | 'prosCons'
  | 'timelineHorizontal'
  | 'roadmap'
  | 'milestones'
  | 'kpiCards'
  | 'metricTrend'
  | 'priceTable'
  | 'faqByCategory'
  | 'glossary'
  | 'definitionList'
  | 'sitemapLinks'
  | 'privacyPolicySection'
  | 'termsSection'
  | 'cookiePolicySection'
  | 'refundPolicy'
  | 'shippingPolicy'
  | 'disclaimerSection'
  | 'accessibilityStatement'
  | 'supportHours'
  | 'helpCenterLinks'
  | 'contactSupportCard'
  | 'securityBadges'
  | 'complianceBadges'
  | 'guaranteeBadge'
  | 'testimonialsRatings'
  | 'aboutCompany'
  | 'eventList'
  | 'eventCountdown'
  | 'eventSchedule'
  | 'speakerCard'
  | 'speakersGrid'
  | 'venueInfo'
  | 'ticketPricing'
  | 'registerEventButton'
  | 'classSchedule'
  | 'courseCard'
  | 'lessonList'
  | 'curriculumAccordion'
  | 'instructorBio'
  | 'certificateHighlight'
  | 'workshopDetails'
  | 'webinarReplayCard'
  | 'agendaDayTabs'
  | 'eventSponsors'
  | 'venueMap'
  | 'eventFaq'
  | 'portfolioGrid'
  | 'projectCaseCard'
  | 'resumeSection'
  | 'experienceTimeline'
  | 'skillsTags'
  | 'awardsPress'
  | 'personalHero'
  | 'aboutMeCard'
  | 'signatureBlock'
  | 'freelancerTestimonials'
  | 'freelancerServices'
  | 'availabilityStatus'
  | 'downloadCvButton'
  | 'clientList'
  | 'pressMentions'
  | 'anchorSectionLabel'
  | 'scrollIndicator'
  | 'sectionDividerLabel'
  | 'spacerPreset'
  | 'copyToClipboard'
  | 'codeWithCopy'
  | 'phoneCopy'
  | 'emailCopy'
  | 'qrCodeBlock'
  | 'vcardDownload'
  | 'pdfEmbed'
  | 'fileDownloadCard'
  | 'mapPlaceholder'
  | 'openingSoonBanner'
  | 'maintenanceNotice'
  | 'notFoundBlock'
  | 'successMessageBlock'
  | 'cookieSettingsButton'
  | 'languageRegionNotice'
   | 'printPageButton'
   | 'toggleSwitch'
   | 'barChart'
   | 'dinosaurGame'
   | 'calendarWidget';

export type Align = 'left' | 'center' | 'right';

export type HeadingProps = {
  text: string;
  level: 1 | 2 | 3;
  align: Align;
  color: string;
};

export type TextProps = {
  text: string;
  align: Align;
  color: string;
  fontSize: number;
};

export type ImageProps = {
  src: string; // asset://filename or empty
  fileName: string;
  alt: string;
  width: number; // percent 10-100
  align: Align;
};

export type VideoProps = {
  src: string; // asset://filename or https://...
  fileName: string;
  kind: 'file' | 'embed';
  title: string;
};

export type ButtonRevealType = 'video' | 'image' | 'text' | 'heading' | 'spacer';

export type RevealContent = {
  type: ButtonRevealType;
  props: Record<string, string | number | boolean>;
};

export type ClickAnimation =
  | 'none'
  | 'explosion'
  | 'confetti'
  | 'sparkles'
  | 'ripple'
  | 'bounce'
  | 'shake'
  | 'pulse'
  | 'fireworks'
  | 'hearts'
  | 'stars'
  | 'shockwave'
  | 'glow';

export type ButtonProps = {
  label: string;
  align: Align;
  action: 'link' | 'reveal';
  url: string;
  bgColor: string;
  textColor: string;
  clickAnimation: ClickAnimation;
  motionTrigger?: 'loop' | 'click';
  reveal: RevealContent;
};

export type DividerProps = {
  color: string;
  thickness: number;
};

export type SpacerProps = {
  height: number;
};

export type AnimatedTextProps = {
  text: string;
  animation: 'fade' | 'slide' | 'bounce' | 'typewriter' | 'rainbow' | 'pulse' | 'zoom';
  align: Align;
  color: string;
  fontSize: number;
};

export type ListProps = {
  items: string; // one per line
  ordered: boolean;
  color: string;
  fontSize: number;
};

export type QuoteProps = {
  text: string;
  author: string;
  color: string;
};

export type LinkProps = {
  label: string;
  url: string;
  align: Align;
  color: string;
  fontSize: number;
};

export type BoxProps = {
  title: string;
  text: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
};

export type EmojiProps = {
  emoji: string;
  size: number;
  align: Align;
};

export type AudioProps = {
  src: string;
  fileName: string;
  title: string;
};

export type EmbedProps = {
  code: string;
  height: number;
};

export type MarqueeProps = {
  text: string;
  color: string;
  speed: number;
  fontSize: number;
};

export type CardProps = {
  title: string;
  text: string;
  imageSrc: string;
  imageFileName: string;
  buttonLabel: string;
  buttonUrl: string;
  bgColor: string;
};

export type IconTextProps = { icon: string; title: string; text: string; align: Align; color: string; };
export type ImageCaptionProps = { src: string; fileName: string; caption: string; width: number; align: Align; };
export type GalleryProps = { images: { src: string; fileName: string; alt: string }[]; columns: number; };
export type FaqProps = { items: { q: string; a: string }[]; color: string; };
export type SocialLinksProps = { items: { label: string; url: string }[]; align: Align; };
export type ProgressBarProps = { label: string; value: number; color: string; bgColor: string; };
export type CodeBlockProps = { code: string; language: string; };
export type NavLinksProps = { items: { label: string; url: string }[]; align: Align; bgColor: string; textColor: string; };
export type FooterProps = { text: string; links: { label: string; url: string }[]; bgColor: string; textColor: string; };
export type FeatureListProps = { items: string; color: string; };
export type HeroProps = { title: string; subtitle: string; buttonLabel: string; buttonUrl: string; bgColor: string; textColor: string; align: Align; };
export type TestimonialProps = { quote: string; name: string; role: string; color: string; };
export type PricingProps = { plan: string; price: string; period: string; features: string; buttonLabel: string; buttonUrl: string; highlight: boolean; };
export type StatsProps = { items: { value: string; label: string }[]; color: string; };
export type ContactFormProps = { title: string; emailTo: string; buttonLabel: string; bgColor: string; namePlaceholder?: string; emailPlaceholder?: string; messagePlaceholder?: string };
export type CtaBannerProps = { title: string; text: string; buttonLabel: string; buttonUrl: string; bgColor: string; textColor: string; };
export type TextDividerProps = { text: string; color: string; };
export type TableProps = { headers: string; rows: string; };
export type AnnouncementBarProps = { text: string; linkLabel: string; linkUrl: string; bgColor: string; textColor: string; };
export type TeamMemberProps = { name: string; role: string; bio: string; imageSrc: string; imageFileName: string; };
export type AlertProps = { type: 'info'|'success'|'warning'|'error'; title: string; text: string; };
export type LogoCloudProps = { title: string; logos: string; };
export type TimelineProps = { items: { title: string; text: string }[]; color: string; };
export type RatingProps = { title: string; rating: number; text: string; };
export type BusinessHoursProps = { title: string; items: string; };
export type ContactDetailsProps = { title: string; email: string; phone: string; address: string; };
export type ImageLinkProps = { src: string; fileName: string; url: string; alt: string; width: number; align: Align; };
export type NewsletterProps = { title: string; text: string; buttonLabel: string; emailTo: string; bgColor: string; emailPlaceholder?: string };
export type MapProps = { embedUrl: string; height: number; };
export type WhatsappButtonProps = { phone: string; message: string; label: string; align: Align; };
export type DownloadButtonProps = { label: string; url: string; fileName?: string; align: Align; bgColor: string; textColor: string; };
export type BadgeProps = { text: string; bgColor: string; textColor: string; align: Align; };
export type SectionTitleProps = { title: string; subtitle: string; align: Align; color: string; };
export type ProfileCardProps = { name: string; bio: string; imageSrc: string; imageFileName: string; buttonLabel: string; buttonUrl: string; };
export type ServicesListProps = { items: { title: string; text: string }[]; };
export type ImageSliderProps = { images: { src: string; fileName: string; caption: string }[]; };
export type ComparisonTableProps = { headers: string; rows: string; };
export type CounterProps = { value: string; label: string; color: string; };
export type CalloutProps = { icon: string; title: string; text: string; buttonLabel: string; buttonUrl: string; bgColor: string; };
export type PdfEmbedProps = { url: string; height: number; };
export type CookieNoticeProps = { text: string; buttonLabel: string; bgColor: string; textColor: string; };
export type BannerProps = { title:string; subtitle:string; buttonLabel:string; buttonUrl:string; imageSrc:string; imageFileName:string; height:number; textColor:string; };
export type SplitSectionProps = { title:string; text:string; buttonLabel:string; buttonUrl:string; imageSrc:string; imageFileName:string; imageSide:'left'|'right'; bgColor:string; };
export type FeatureGridProps = { items:{icon:string; title:string; text:string}[]; columns:number; };
export type CallNowButtonProps = { label:string; phone:string; align:Align; bgColor:string; textColor:string; };
export type EmailButtonProps = { label:string; email:string; subject:string; align:Align; bgColor:string; textColor:string; };
export type EventCardProps = { title:string; date:string; time:string; location:string; description:string; buttonLabel:string; buttonUrl:string; };
export type SkillBarsProps = { items:{label:string; value:number}[]; color:string; };
export type PortfolioCardProps = { title:string; category:string; description:string; imageSrc:string; imageFileName:string; url:string; linkLabel?: string };
export type BlogPostCardProps = { title:string; excerpt:string; date:string; imageSrc:string; imageFileName:string; url:string; linkLabel?: string };
export type AuthorBoxProps = { name:string; bio:string; imageSrc:string; imageFileName:string; };
export type QuoteWithPhotoProps = { quote:string; name:string; role:string; imageSrc:string; imageFileName:string; };
export type CouponBannerProps = { text:string; code:string; bgColor:string; textColor:string; };

export type BackToTopProps = { label: string; bgColor: string; textColor: string; };
export type WhatsappFloatProps = { phone: string; message: string; label: string; };
export type DirectionsButtonProps = { label: string; address: string; align: Align; bgColor: string; textColor: string; };
export type ShareButtonsProps = { title: string; url: string; align: Align; };
export type PriceMenuProps = { title: string; items: { name: string; price: string; description: string }[]; };
export type InfoListProps = { title: string; items: { icon: string; label: string; value: string }[]; };

export type WidgetItemContent = {
  x?: number;
  y?: number;
  title?: string;
  label?: string;
  name?: string;
  text?: string;
  description?: string;
  value?: string | number;
  color?: string;
  date?: string;
  subtitle?: string;
  caption?: string;
  imageSrc?: string;
  imageFileName?: string;
  fileName?: string;
  imageAlt?: string;
  url?: string;
  buttonLabel?: string;
  buttonUrl?: string;
};

export type CommonWidgetProps = {
  title?: string;
  text?: string;
  subtitle?: string;
  imageSrc?: string;
  imageFileName?: string;
  imageAlt?: string;
  buttonLabel?: string;
  buttonUrl?: string;
  secondaryLabel?: string;
  secondaryUrl?: string;
  align?: Align;
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  items?: WidgetItemContent[];
  url?: string;
  [key: string]: any;
};

export type BlockPropsMap = {
  customCode: { html: string; css: string; js: string; height: number };
  orbitalDeck: CommonWidgetProps;
  prismCards: CommonWidgetProps;
  neonSketch: CommonWidgetProps;
  focusGarden: CommonWidgetProps;
  luckyWheel: CommonWidgetProps;
  auroraPortal: CommonWidgetProps;
  paletteLab: CommonWidgetProps;
  snippetStudio: CommonWidgetProps;
  guideFinder: CommonWidgetProps;
  terrainAtlas: CommonWidgetProps;
  learningPath: CommonWidgetProps;
  collectionBrowser: CommonWidgetProps;
  vinylPlayer: CommonWidgetProps;
  soundboard: CommonWidgetProps;
  columnChart: CommonWidgetProps;
  lineChart: CommonWidgetProps;
  donutChart: CommonWidgetProps;
  spotlightCard: CommonWidgetProps;
  heading: HeadingProps;
  text: TextProps;
  image: ImageProps;
  video: VideoProps;
  button: ButtonProps;
  divider: DividerProps;
  spacer: SpacerProps;
  animatedText: AnimatedTextProps;
  list: ListProps;
  quote: QuoteProps;
  link: LinkProps;
  box: BoxProps;
  emoji: EmojiProps;
  audio: AudioProps;
  embed: EmbedProps;
  marquee: MarqueeProps;
  card: CardProps;
  iconText: IconTextProps;
  imageCaption: ImageCaptionProps;
  gallery: GalleryProps;
  faq: FaqProps;
  socialLinks: SocialLinksProps;
  progressBar: ProgressBarProps;
  codeBlock: CodeBlockProps;
  navLinks: NavLinksProps;
  footer: FooterProps;
  featureList: FeatureListProps;
  hero: HeroProps;
  testimonial: TestimonialProps;
  pricing: PricingProps;
  stats: StatsProps;
  contactForm: ContactFormProps;
  ctaBanner: CtaBannerProps;
  textDivider: TextDividerProps;
  table: TableProps;
  announcementBar: AnnouncementBarProps;
  teamMember: TeamMemberProps;
  alert: AlertProps;
  logoCloud: LogoCloudProps;
  timeline: TimelineProps;
  rating: RatingProps;
  businessHours: BusinessHoursProps;
  contactDetails: ContactDetailsProps;
  imageLink: ImageLinkProps;
  newsletter: NewsletterProps;
  map: MapProps;
  whatsappButton: WhatsappButtonProps;
  downloadButton: DownloadButtonProps;
  badge: BadgeProps;
  sectionTitle: SectionTitleProps;
  profileCard: ProfileCardProps;
  servicesList: ServicesListProps;
  imageSlider: ImageSliderProps;
  comparisonTable: ComparisonTableProps;
  counter: CounterProps;
  callout: CalloutProps;
  pdfEmbed: PdfEmbedProps;
  cookieNotice: CookieNoticeProps;
  banner: BannerProps;
  splitSection: SplitSectionProps;
  featureGrid: FeatureGridProps;
  callNowButton: CallNowButtonProps;
  emailButton: EmailButtonProps;
  eventCard: EventCardProps;
  skillBars: SkillBarsProps;
  portfolioCard: PortfolioCardProps;
  blogPostCard: BlogPostCardProps;
  authorBox: AuthorBoxProps;
  quoteWithPhoto: QuoteWithPhotoProps;
  couponBanner: CouponBannerProps;
  backToTop: BackToTopProps;
  whatsappFloat: WhatsappFloatProps;
  directionsButton: DirectionsButtonProps;
  shareButtons: ShareButtonsProps;
  priceMenu: PriceMenuProps;
  infoList: InfoListProps;
  containerBlock: CommonWidgetProps;
  twoColumns: CommonWidgetProps;
  threeColumns: CommonWidgetProps;
  fourColumns: CommonWidgetProps;
  gridBlock: CommonWidgetProps;
  sectionBlock: CommonWidgetProps;
  stickyBar: CommonWidgetProps;
  sidebarLayout: CommonWidgetProps;
  cardGrid: CommonWidgetProps;
  masonryGallery: CommonWidgetProps;
  carouselBlock: CommonWidgetProps;
  tabsBlock: CommonWidgetProps;
  accordionBlock: CommonWidgetProps;
  modalPopup: CommonWidgetProps;
  drawerBlock: CommonWidgetProps;
  heroSplit: CommonWidgetProps;
  fullWidthBanner: CommonWidgetProps;
  centeredContent: CommonWidgetProps;
  stackBlock: CommonWidgetProps;
  responsiveSpacer: CommonWidgetProps;
  navbar: CommonWidgetProps;
  logoBlock: CommonWidgetProps;
  breadcrumbs: CommonWidgetProps;
  anchorLink: CommonWidgetProps;
  tableOfContents: CommonWidgetProps;
  pagination: CommonWidgetProps;
  prevNextLinks: CommonWidgetProps;
  languageSwitcher: CommonWidgetProps;
  searchBar: CommonWidgetProps;
  sideMenu: CommonWidgetProps;
  mobileMenuButton: CommonWidgetProps;
  quickLinks: CommonWidgetProps;
  footerColumns: CommonWidgetProps;
  backButton: CommonWidgetProps;
  pageJumpMenu: CommonWidgetProps;
  leadCaptureForm: CommonWidgetProps;
  emailSignupIncentive: CommonWidgetProps;
  countdownTimer: CommonWidgetProps;
  limitedOfferBanner: CommonWidgetProps;
  promoCodeBox: CommonWidgetProps;
  beforeAfterSlider: CommonWidgetProps;
  featureComparison: CommonWidgetProps;
  trustBadges: CommonWidgetProps;
  moneyBackGuarantee: CommonWidgetProps;
  uspList: CommonWidgetProps;
  caseStudyCard: CommonWidgetProps;
  resultsStats: CommonWidgetProps;
  clientLogosSlider: CommonWidgetProps;
  leadMagnetCard: CommonWidgetProps;
  webinarSignup: CommonWidgetProps;
  freeTrialCta: CommonWidgetProps;
  demoRequestButton: CommonWidgetProps;
  pricingToggle: CommonWidgetProps;
  stickyCtaButton: CommonWidgetProps;
  exitIntentPopup: CommonWidgetProps;
  productCard: CommonWidgetProps;
  productGrid: CommonWidgetProps;
  productPrice: CommonWidgetProps;
  addToCartButton: CommonWidgetProps;
  buyNowButton: CommonWidgetProps;
  productBadge: CommonWidgetProps;
  productRating: CommonWidgetProps;
  stockStatus: CommonWidgetProps;
  shippingInfo: CommonWidgetProps;
  paymentMethods: CommonWidgetProps;
  orderSteps: CommonWidgetProps;
  productFeatures: CommonWidgetProps;
  variantSelector: CommonWidgetProps;
  quantitySelector: CommonWidgetProps;
  cartSummary: CommonWidgetProps;
  discountBanner: CommonWidgetProps;
  bundleOffer: CommonWidgetProps;
  crossSellProducts: CommonWidgetProps;
  recentlyViewed: CommonWidgetProps;
  storePolicies: CommonWidgetProps;
  blogPostList: CommonWidgetProps;
  featuredPost: CommonWidgetProps;
  postMeta: CommonWidgetProps;
  categoryTags: CommonWidgetProps;
  authorProfile: CommonWidgetProps;
  relatedPosts: CommonWidgetProps;
  articleSummary: CommonWidgetProps;
  pullQuote: CommonWidgetProps;
  footnoteBlock: CommonWidgetProps;
  codeSnippetCaption: CommonWidgetProps;
  readingTime: CommonWidgetProps;
  blogSidebar: CommonWidgetProps;
  newsletterInlineCta: CommonWidgetProps;
  contentNote: CommonWidgetProps;
  quoteCarousel: CommonWidgetProps;
  imageComparisonGrid: CommonWidgetProps;
  videoGallery: CommonWidgetProps;
  audioPlaylist: CommonWidgetProps;
  podcastEpisode: CommonWidgetProps;
  youtubeEmbed: CommonWidgetProps;
  vimeoEmbed: CommonWidgetProps;
  backgroundVideoSection: CommonWidgetProps;
  lottieEmbed: CommonWidgetProps;
  imageHotspots: CommonWidgetProps;
  viewer360: CommonWidgetProps;
  logoCarousel: CommonWidgetProps;
  screenshotFrame: CommonWidgetProps;
  deviceMockup: CommonWidgetProps;
  beforeAfterGallery: CommonWidgetProps;
  imageGridCaptions: CommonWidgetProps;
  lightboxGallery: CommonWidgetProps;
  audioPlayerCover: CommonWidgetProps;
  videoThumbnailLink: CommonWidgetProps;
  mediaCaption: CommonWidgetProps;
  instagramFeed: CommonWidgetProps;
  twitterEmbed: CommonWidgetProps;
  tiktokEmbed: CommonWidgetProps;
  facebookEmbed: CommonWidgetProps;
  linkedinCard: CommonWidgetProps;
  youtubeChannelCard: CommonWidgetProps;
  socialProofCounter: CommonWidgetProps;
  communityJoinCta: CommonWidgetProps;
  discordInviteCard: CommonWidgetProps;
  whatsappCommunityCard: CommonWidgetProps;
  testimonialsSlider: CommonWidgetProps;
  reviewCard: CommonWidgetProps;
  ratingSummary: CommonWidgetProps;
  avatarGroup: CommonWidgetProps;
  shareSection: CommonWidgetProps;
  openingHoursToday: CommonWidgetProps;
  locationCard: CommonWidgetProps;
  mapDirectionsCombo: CommonWidgetProps;
  serviceAreaList: CommonWidgetProps;
  bookingButton: CommonWidgetProps;
  reservationForm: CommonWidgetProps;
  menuCategories: CommonWidgetProps;
  dailySpecials: CommonWidgetProps;
  simplePriceList: CommonWidgetProps;
  teamGrid: CommonWidgetProps;
  careersCard: CommonWidgetProps;
  jobListing: CommonWidgetProps;
  certificationsBadges: CommonWidgetProps;
  awardsList: CommonWidgetProps;
  partnerLogos: CommonWidgetProps;
  branchLocations: CommonWidgetProps;
  contactCard: CommonWidgetProps;
  clickToCallBar: CommonWidgetProps;
  whatsappChatCta: CommonWidgetProps;
  businessFaq: CommonWidgetProps;
  contactFormAdvanced: CommonWidgetProps;
  quoteRequestForm: CommonWidgetProps;
  feedbackForm: CommonWidgetProps;
  pollBlock: CommonWidgetProps;
  surveyCta: CommonWidgetProps;
  appointmentRequestForm: CommonWidgetProps;
  fileUploadPlaceholder: CommonWidgetProps;
  checkboxAgreement: CommonWidgetProps;
  formSuccessMessage: CommonWidgetProps;
  formErrorMessage: CommonWidgetProps;
  multiStepForm: CommonWidgetProps;
  searchFilterBar: CommonWidgetProps;
  newsletterPopup: CommonWidgetProps;
  rsvpForm: CommonWidgetProps;
  loginCta: CommonWidgetProps;
  registerCta: CommonWidgetProps;
  passwordlessSignup: CommonWidgetProps;
  callbackRequest: CommonWidgetProps;
  supportTicketCta: CommonWidgetProps;
  consentBanner: CommonWidgetProps;
  dataTableAdvanced: CommonWidgetProps;
  comparisonMatrix: CommonWidgetProps;
  specSheet: CommonWidgetProps;
  featureChecklist: CommonWidgetProps;
  prosCons: CommonWidgetProps;
  timelineHorizontal: CommonWidgetProps;
  roadmap: CommonWidgetProps;
  milestones: CommonWidgetProps;
  kpiCards: CommonWidgetProps;
  metricTrend: CommonWidgetProps;
  priceTable: CommonWidgetProps;
  faqByCategory: CommonWidgetProps;
  glossary: CommonWidgetProps;
  definitionList: CommonWidgetProps;
  sitemapLinks: CommonWidgetProps;
  privacyPolicySection: CommonWidgetProps;
  termsSection: CommonWidgetProps;
  cookiePolicySection: CommonWidgetProps;
  refundPolicy: CommonWidgetProps;
  shippingPolicy: CommonWidgetProps;
  disclaimerSection: CommonWidgetProps;
  accessibilityStatement: CommonWidgetProps;
  supportHours: CommonWidgetProps;
  helpCenterLinks: CommonWidgetProps;
  contactSupportCard: CommonWidgetProps;
  securityBadges: CommonWidgetProps;
  complianceBadges: CommonWidgetProps;
  guaranteeBadge: CommonWidgetProps;
  testimonialsRatings: CommonWidgetProps;
  aboutCompany: CommonWidgetProps;
  eventList: CommonWidgetProps;
  eventCountdown: CommonWidgetProps;
  eventSchedule: CommonWidgetProps;
  speakerCard: CommonWidgetProps;
  speakersGrid: CommonWidgetProps;
  venueInfo: CommonWidgetProps;
  ticketPricing: CommonWidgetProps;
  registerEventButton: CommonWidgetProps;
  classSchedule: CommonWidgetProps;
  courseCard: CommonWidgetProps;
  lessonList: CommonWidgetProps;
  curriculumAccordion: CommonWidgetProps;
  instructorBio: CommonWidgetProps;
  certificateHighlight: CommonWidgetProps;
  workshopDetails: CommonWidgetProps;
  webinarReplayCard: CommonWidgetProps;
  agendaDayTabs: CommonWidgetProps;
  eventSponsors: CommonWidgetProps;
  venueMap: CommonWidgetProps;
  eventFaq: CommonWidgetProps;
  portfolioGrid: CommonWidgetProps;
  projectCaseCard: CommonWidgetProps;
  resumeSection: CommonWidgetProps;
  experienceTimeline: CommonWidgetProps;
  skillsTags: CommonWidgetProps;
  awardsPress: CommonWidgetProps;
  personalHero: CommonWidgetProps;
  aboutMeCard: CommonWidgetProps;
  signatureBlock: CommonWidgetProps;
  freelancerTestimonials: CommonWidgetProps;
  freelancerServices: CommonWidgetProps;
  availabilityStatus: CommonWidgetProps;
  downloadCvButton: CommonWidgetProps;
  clientList: CommonWidgetProps;
  pressMentions: CommonWidgetProps;
  anchorSectionLabel: CommonWidgetProps;
  scrollIndicator: CommonWidgetProps;
  sectionDividerLabel: CommonWidgetProps;
  spacerPreset: CommonWidgetProps;
  copyToClipboard: CommonWidgetProps;
  codeWithCopy: CommonWidgetProps;
  phoneCopy: CommonWidgetProps;
  emailCopy: CommonWidgetProps;
  qrCodeBlock: CommonWidgetProps;
  vcardDownload: CommonWidgetProps;
  fileDownloadCard: CommonWidgetProps;
  mapPlaceholder: CommonWidgetProps;
  openingSoonBanner: CommonWidgetProps;
  maintenanceNotice: CommonWidgetProps;
  notFoundBlock: CommonWidgetProps;
  successMessageBlock: CommonWidgetProps;
  cookieSettingsButton: CommonWidgetProps;
  languageRegionNotice: CommonWidgetProps;
  printPageButton: CommonWidgetProps;
  toggleSwitch: CommonWidgetProps;
  barChart: CommonWidgetProps;
  dinosaurGame: CommonWidgetProps;
  calendarWidget: CommonWidgetProps;
};

export type BlockAnimation =
  | 'none'
  | 'fade-in'
  | 'slide-up'
  | 'slide-down'
  | 'slide-left'
  | 'slide-right'
  | 'zoom-in'
  | 'bounce'
  | 'pop'
  | 'blur-in'
  | 'flip-in'
  | 'float'
  | 'rotate-in'
  | 'wipe-in'
  | 'elastic-in'
  | 'swing'
  | 'breathe';

export type MotionPoint = { dx: number; dy: number; t: number };
export type MotionPath = { points: MotionPoint[]; durationMs: number };

export type Block<T extends BlockType = BlockType> = {
  id: string;
  type: T;
  x: number;
  y: number;
  width: number;
  layoutSpan?: 'full';
  siteRole?: string;
  animation?: BlockAnimation;
  appearAfterMs?: number;
  visibility?: { mobile?: boolean; tablet?: boolean };
  componentLink?: { masterId: string; instanceId: string; slotId: string };
  tokenOverrides?: Partial<import('../editor/designTokens').Tokens>;
  timeline?: import('../editor/timeline').Timeline;
  responsive?: Partial<Record<'mobile' | 'tablet', import('../editor/responsive').ResponsiveOverride>>;
  appearance?: WidgetAppearance;
  motion?: MotionPath;
  props: BlockPropsMap[T];
};

export type WidgetAppearance = {
  padding?: number;
  radius?: number;
  borderWidth?: number;
  borderColor?: string;
  background?: string;
  opacity?: number;
  shadow?: 'none' | 'soft' | 'lifted' | 'glow';
};

export type AnyBlock = Block;
