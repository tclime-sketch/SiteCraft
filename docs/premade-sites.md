# 100 premade websites

Open **Premade sites** on the top bar. Every selection creates an independent,
editable four-page widget project: Home, a subject-specific detail page, About,
and Contact. The original six sites remain at the start of the library.

## Find a site

- Search by brand, subject, theme or composition name.
- Filter by site family, light/dark appearance or one/two/three-column and
  hero/cards layout.
- Browse 12 results at a time. The 100 entries are paginated rather than
  crowding a single panel.
- Choose a preview page and Desktop, Tablet or Mobile width.
- **Use this website** loads the project as an unsaved draft. If the current
  project has unsaved changes, confirm before replacing it. Save a portable
  project file first when you need a backup.

When filters hide the selected preview, it remains visible with an explanatory
message, but insertion is disabled until the selection matches the filters again.

## More than recolours

The 94 new brands have original names, taglines, introductions, offerings and
editorial perspectives. Their copy covers consulting, architecture, craft,
photography, food, accommodation, retail, teaching, conferences, local initiatives,
travel, software and publications. Four additional specialist concepts cover pet
services, a hair studio, wedding stationery and furniture.

Twenty reusable composition recipes deliberately provide a shared design
vocabulary, not 100 unrelated rendering systems:

- Editorial column, quiet journal, reading room and long-form narrative
- Split story, story panels and wide visual showcase
- Three-column showcase, service grid and compact directory
- Hero/features, gallery-first, gallery grid and immersive feature
- Process-led studio, workshop programme and community board
- Bold manifesto, product catalogue and open house

Together with the original layouts, the library has 22 named composition
variants and uses 35 of the project's 40 themes. Illustrations are generated
locally as geometric SVG artwork matched to each palette, with product,
technical, botanical, editorial, geometric and landscape motifs. These are
decorative illustrations, not stock photographs or representations of real work.

Sections use the existing widgets, skins and export renderer: navigation,
headings, buttons, split sections, cards, galleries, timelines, callouts,
spotlight panels and FAQs. Major sections span grid rows; smaller cards flow
through the selected layout and stack using the existing responsive rules.
Detail-page section links remain internal and work in exported HTML and Preview.

## Before publishing

Every brand is fictional and labelled as a demonstration. There are no fabricated
client endorsements, confirmed events, live stock, service guarantees or actual
bookings. The sites do not accept payments, collect subscriptions, create accounts
or transmit enquiries.

Replace business identity, contact details, operational information and any
illustrative pricing with verified information. Configure a real contact
destination or service integration if needed. Health, legal and outdoor concepts
are not professional advice or safety guidance.

The pages export with the existing HTML/CSS/JavaScript format and editable
`project.json` manifest. All illustrations are inline data URLs; no remote image
host or new runtime dependency is needed.

## Checks

```sh
node tests/premade-sites.mjs
node tests/premade-browser.mjs
node tests/super.mjs
```

The catalogue test validates all 100 projects, unique IDs, assets, internal page
links and section anchors. The browser test renders every homepage at desktop
and mobile widths and all 400 pages at mobile width, checking overflow, missing
illustrations, FAQ text, key text/button contrast and uncaught errors. It also
follows an actual native cross-page section link. The UI test exercises pagination through all
100 entries, search, preview page selection and project insertion.
