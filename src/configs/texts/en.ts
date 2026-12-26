const en = {
  assistant: {
    ask: 'Ask',
    error: 'Sorry, that did not work. Please try again, or use the contact section below.',
    errorTooMany: 'You have asked a lot of questions. Please try again in 10 minutes.',
    field: 'Your question',
    noAnswer: "I can't answer that one. You can ask Carlo directly through the contact section below.",
    note: 'AI by Claude. It can be wrong, so keep private details out.',
    placeholder: 'Type a question',
    waiting: 'Looking for an answer'
  },
  blog: {
    after: 'After',
    all: 'All articles',
    before: 'Before',
    client: 'Client',
    code: 'Code',
    /** Shown above the list, as the articles exist in English only. */
    inEnglish: '',
    kinds: {
      project: 'Project story',
      technical: 'Technical post'
    },
    none: 'No articles yet.',
    role: 'Role'
  },
  certificates: {
    all: 'All',
    filter: 'Filter',
    filterGroup: 'Filter certificates',
    perRow: (columns: number) => `${columns} per row`,
    perRowGroup: 'Certificates per row',
    showMore: (shown: number, total: number) => `Show more (${shown} of ${total})`,
    shown: (filter: string, shown: number, total: number) => `${filter}: ${shown} of ${total} certificates shown`
  },
  cms: {
    block: 'Storyblok block',
    fields: 'Fields',
    hide: 'Hide the CMS blocks',
    note: 'Runs on Storyblok and Next.js',
    show: 'Show the CMS blocks'
  },
  /** For screen readers. In English the image's text in Storyblok comes first. */
  drawings: {
    'ai-automation': 'A chat message turning into a finished checklist',
    'claude-shopify': 'A chat message, set material to linen, filling in the material field of a product',
    'date-picker': 'A calendar with one day selected',
    integrations: 'A store connected to email, delivery, payments and reports',
    jira: 'A ticket moving across a board from in progress to testing',
    'quick-add': 'A product card with sizes to pick and an add to cart button',
    'react-sites': 'Code becoming a web page on a laptop and a phone',
    redirects: 'Eleven old addresses all leading to one new store',
    'shopify-themes': 'A store page with one section being moved into place',
    website: 'Storyblok blocks matched to the sections of this website'
  },
  errors: {
    back: 'Back to homepage',
    notFound: '404 - Page Not Found',
    server: '500 - Something Went Wrong'
  },
  menu: {
    blog: 'Blog',
    close: 'Close',
    language: 'Language',
    /** By block name. */
    links: {
      assistant: 'Ask',
      certificates: 'Certificates',
      contact: 'Contact',
      projects: 'Work',
      services: 'Services',
      showcase: 'Skills'
    },
    main: 'Main',
    open: 'Menu',
    /** Names of the sections that aren't in the automatic menu, for screen readers. By block name. */
    sections: {
      article_list: 'Articles',
      experience: 'Experience'
    }
  },
  photo: 'Carlo Menorias smiling in a black suit and bow tie',
  seo: {
    description:
      'Frontend engineer with 9+ years of experience, from WordPress to React.js. Open to working with companies, teams and startups.',
    /** The picture that apps show with a shared link, made by `npm run share-card`. */
    shareImage: '/share/en.jpg',
    title: 'John Carlo Menorias | Frontend Engineer / Developer'
  },
  /** The names of the icons in the toggle for light and dark mode. */
  theme: {
    dark: 'Dark',
    device: 'Device',
    group: 'Colors',
    light: 'Light'
  }
};

export type TextsType = typeof en;

export default en;
