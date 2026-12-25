// What the setup script adds to Storyblok: blocks, fields, images and the text from the design.

export const SPACE_ID = '1015545';

export const HOME_SLUG = 'home';

const text = (options) => ({ type: 'text', ...options });
const image = () => ({ filetypes: ['images'], type: 'asset' });
const blocks = (...names) => ({ component_whitelist: names, restrict_components: true, type: 'bloks' });

/** The animated drawings, by the still image each one replaces. The values are the names in src/components/Drawings. */
export const ANIMATIONS = {
  'project-booking-calendar.svg': { name: 'Booking date picker', value: 'date-picker' },
  'project-claude-shopify.svg': { name: 'Claude connected to Shopify', value: 'claude-shopify' },
  'project-jira-automation.svg': { name: 'Pull requests that update Jira', value: 'jira' },
  'project-quick-add.svg': { name: 'Quick add', value: 'quick-add' },
  'project-redirects.svg': { name: 'Redirects for 11 markets', value: 'redirects' },
  'project-this-website.svg': { name: 'This website', value: 'website' },
  'service-ai-automation.svg': { name: 'AI and automation', value: 'ai-automation' },
  'service-integrations.svg': { name: 'Integrations', value: 'integrations' },
  'service-react-sites.svg': { name: 'React sites', value: 'react-sites' },
  'service-shopify-themes.svg': { name: 'Shopify themes', value: 'shopify-themes' }
};

/** The first drawings, as the size and name in their address. The new ones are larger, but some have the same name. */
export const OLD_DRAWING_SIZE = '360x240';
export const NEW_DRAWING_NAMES = {
  'project-date-picker.svg': 'project-booking-calendar.svg',
  'project-jira.svg': 'project-jira-automation.svg',
  'project-website.svg': 'project-this-website.svg'
};

const animation = () => ({
  description: 'Animated drawing shown instead of the image. Leave empty to show the image.',
  options: Object.values(ANIMATIONS),
  type: 'option'
});

/** Fields by block. A block that doesn't exist yet is created with these fields. */
export const BLOCKS = {
  assistant: {
    suggestions: { description: 'One question per line', type: 'textarea' },
    title: text()
  },
  card: { short_title: text({ description: 'Shown under the image, e.g. "Shopify themes"' }) },
  certificates: { title: text() },
  experience: { steps: blocks('step') },
  hero: { intro: text(), links: blocks('button') },
  project: {
    animation: animation(),
    image: image(),
    link_label: text(),
    stack: text(),
    title: text(),
    url: { type: 'multilink' }
  },
  projects: { items: blocks('project'), title: text() },
  service: { animation: animation(), description: text({ max_length: 40 }), image: image(), title: text() },
  services: { items: blocks('service'), title: text() },
  showcase: { tools: blocks('tool'), tools_title: text() },
  step: { image: image(), note: text(), title: text() },
  tool: { title: text() }
};

/** Blocks from Launch 1 that must be there already. They are changed, never created. */
export const EXISTING_BLOCKS = ['button', 'card', 'certificates', 'contact', 'experience', 'hero', 'page', 'showcase'];

/** New sections, which the page's `body` field has to allow. */
export const NEW_SECTIONS = ['services', 'projects', 'assistant'];

/** Images in public/illustrations, with their alt text. */
export const IMAGES = {
  'project-booking-calendar.svg': 'A calendar with one day selected',
  'project-claude-shopify.svg': 'A chat message, set material to linen, filling in the material field of a product',
  'project-jira-automation.svg': 'A ticket moving across a board from in progress to testing',
  'project-quick-add.svg': 'A product card with sizes to pick and an add to cart button',
  'project-redirects.svg': 'Eleven old addresses all leading to one new store',
  'project-this-website.svg': 'Storyblok blocks matched to the sections of this website',
  'service-ai-automation.svg': 'A chat message turning into a finished checklist',
  'service-integrations.svg': 'A store connected to email, delivery, payments and reports',
  'service-react-sites.svg': 'Code becoming a web page on a laptop and a phone',
  'service-shopify-themes.svg': 'A store page with one section being moved into place',
  'step-react.png': 'React',
  'step-shopify.svg': 'Shopping bag',
  'step-wordpress.png': 'WordPress'
};

/** Alt texts that no longer fit, with the new ones. Any other text is kept. */
export const ALT_REPLACEMENTS = {
  'Content blocks on the left filling a web page on the right': IMAGES['service-react-sites.svg']
};

const LINKEDIN = 'https://www.linkedin.com/in/johncarlomenorias/';
const EMAIL = 'mailto:menoriasjcarlo@gmail.com';

// { $image } becomes the uploaded file, and { $link } a Storyblok link
const $image = (name) => ({ $image: name });
const $link = (url) => ({ $link: url });

const service = (title, description, file) => ({
  animation: ANIMATIONS[file].value,
  component: 'service',
  description,
  image: $image(file),
  title
});
const project = (title, stack, file) => ({
  animation: ANIMATIONS[file].value,
  component: 'project',
  image: $image(file),
  stack,
  title
});
const step = (title, note, file) => ({ component: 'step', image: $image(file), note, title });
const button = (label, url) => ({ component: 'button', label, url: $link(url) });

/** The homepage in the order of the design. `fill` only goes into empty fields. */
export const SECTIONS = [
  {
    component: 'hero',
    fill: {
      intro: 'Shopify stores, React sites and AI automation.',
      links: [button('Email me', EMAIL), button('LinkedIn', LINKEDIN)]
    }
  },
  {
    component: 'services',
    fill: {
      items: [
        service('Shopify themes', 'Sections your team can edit', 'service-shopify-themes.svg'),
        service('AI and automation', 'Repeat jobs that run themselves', 'service-ai-automation.svg'),
        service('React sites', 'Fast pages on a headless CMS', 'service-react-sites.svg'),
        service('Integrations', 'Email, delivery and tracking', 'service-integrations.svg')
      ],
      title: 'What I do'
    }
  },
  {
    component: 'projects',
    fill: {
      items: [
        project('Redirects for 11 markets', 'Python, Shopify', 'project-redirects.svg'),
        project('Claude connected to Shopify', 'Claude Code, MCP', 'project-claude-shopify.svg'),
        project('Pull requests that update Jira', 'GitHub Actions', 'project-jira-automation.svg'),
        project('Quick add', 'Liquid, web components', 'project-quick-add.svg'),
        project('Booking date picker', 'JavaScript', 'project-booking-calendar.svg'),
        {
          ...project('This website', '', 'project-this-website.svg'),
          link_label: 'See the code',
          url: $link('https://github.com/menoriascarlo13/next-profile')
        }
      ],
      title: "Things I've built"
    }
  },
  {
    component: 'showcase',
    fill: {
      tools: ['Claude Code', 'MCP', 'GitHub Actions', 'Shopify Flow', 'Klaviyo'].map((title) => ({
        component: 'tool',
        title
      })),
      tools_title: 'AI and automation'
    }
  },
  {
    component: 'experience',
    fill: {
      steps: [
        step('WordPress', 'Creative developer', 'step-wordpress.png'),
        step('React', 'Frontend developer', 'step-react.png'),
        step('Shopify', 'ROIROI, since 2019', 'step-shopify.svg')
      ],
      title: '9+ years of experience'
    }
  },
  {
    component: 'assistant',
    fill: {
      suggestions: 'What has Carlo built?\nHow does he use AI?\nDoes he know React?',
      title: 'Ask about my work'
    }
  },
  { component: 'certificates', fill: { title: '15 certificates' } },
  { component: 'contact', fill: {} }
];

/**
 * Launch 1 text that the design words differently. A field only changes while it still says exactly this, so text
 * edited since then is kept. The first text is the old one, the second the new one.
 */
export const REPLACEMENTS = {
  contact: {
    description: [
      "Whether you're a Company  or a Team in need of support or a startup company looking to have an insight or help for development, I'd love to talk about it! 💜",
      ''
    ],
    title: ['Send me a message or say Hi! on social networks', "Let's work together"]
  },
  experience: { title: ['9+ Years of XP', '9+ years of experience'] },
  hero: { title: ['FRONTEND ENGINEER / DEVELOPER', "I'm Carlo, a frontend engineer"] },
  showcase: {
    description: ['Developing different functions using this technologies', ''],
    title: ["Over the last +9 years, I've garnered skills that can impact development", 'Skills']
  }
};

/** The same for the labels of the contact links. */
export const LABEL_REPLACEMENTS = {
  button: ['Let’s collaborate together ✨ ', 'Email me'],
  social: ['linkedIn', 'LinkedIn']
};

export const PHOTO_ALT = 'Carlo Menorias smiling in a black suit and bow tie';

/** Names of the skill logos, by a part of the file name. */
export const LOGO_NAMES = {
  'css-3': 'CSS',
  graphql: 'GraphQL',
  'html-5': 'HTML',
  javascript: 'JavaScript',
  jquery: 'jQuery',
  next_js: 'Next.js',
  nodejs: 'Node.js',
  reactjs: 'React',
  'sass-': 'Sass',
  svelte: 'Svelte',
  tailwindcss: 'Tailwind CSS',
  wordpress: 'WordPress'
};

/** Short names of the certificates, by their title. */
export const SHORT_TITLES = {
  'Accelerated ES6 JavaScript Training': 'JavaScript ES6',
  'GitHub Actions - The Complete Guide': 'GitHub Actions',
  'GraphQL by Example': 'GraphQL',
  'MERN From Scratch 2023 | eCommerce Platform': 'MERN stack',
  'Next JS ChatGPT clone with Next.JS & OpenAI (NextJS 13 2023)': 'Next.js and OpenAI',
  'Next.js & React - The Complete Guide (incl. Two Paths!)': 'Next.js and React',
  'Next.js by Example': 'Next.js',
  'NodeJS - The Complete Guide (MVC, REST APIs, GraphQL, Deno)': 'Node.js',
  'React & TypeScript - The Practical Guide': 'React and TypeScript',
  'React - The Complete Guide 2023 (incl. React Router & Redux)': 'React',
  'Remix.js - The Practical Guide': 'Remix',
  'Shopify Development - Learn Shopify Liquid Programming': 'Shopify Liquid',
  'Shopify Theme Development: Online Store 2.0 + TailwindCSS': 'Shopify themes',
  'Tailwind CSS - Zero to Hero tailwind css - tailwind v3 2023': 'Tailwind CSS',
  'Understanding TypeScript': 'TypeScript'
};

/** Certificate links that point to the wrong certificate. */
export const LINK_FIXES = [
  {
    from: 'https://www.udemy.com/certificate/UC-81bb6512-07fa-48e5-8cf7-9bc8306952d5/',
    title: 'Tailwind CSS - Zero to Hero tailwind css - tailwind v3 2023',
    to: 'https://www.udemy.com/certificate/UC-c9818be4-5d2d-4872-ab9b-6d319e994165/'
  }
];
