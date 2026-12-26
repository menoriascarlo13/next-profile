import type { TextsType } from './en';

const tl: TextsType = {
  assistant: {
    ask: 'Magtanong',
    error: 'Paumanhin, hindi iyon gumana. Pakisubukang muli, o gamitin ang seksyon ng kontak sa ibaba.',
    errorTooMany: 'Marami ka nang naitanong. Pakisubukang muli pagkalipas ng 10 minuto.',
    field: 'Ang tanong mo',
    noAnswer: 'Hindi ko masasagot iyan. Maaari mong tanungin si Carlo nang direkta sa seksyon ng kontak sa ibaba.',
    note: 'AI mula sa Claude. Maaari itong magkamali, kaya huwag maglagay ng pribadong detalye.',
    placeholder: 'Mag-type ng tanong',
    waiting: 'Naghahanap ng sagot'
  },
  blog: {
    after: 'Pagkatapos',
    all: 'Lahat ng artikulo',
    before: 'Bago',
    client: 'Kliyente',
    code: 'Code',
    inEnglish: 'Nasa Ingles ang mga artikulo.',
    kinds: {
      project: 'Kuwento ng proyekto',
      technical: 'Teknikal na artikulo'
    },
    none: 'Wala pang mga artikulo.',
    role: 'Tungkulin'
  },
  certificates: {
    all: 'Lahat',
    filter: 'Salain',
    filterGroup: 'Salain ang mga sertipiko',
    perRow: (columns) => `${columns} bawat hanay`,
    perRowGroup: 'Mga sertipiko bawat hanay',
    showMore: (shown, total) => `Magpakita pa (${shown} sa ${total})`,
    shown: (filter, shown, total) => `${filter}: ${shown} sa ${total} sertipiko ang ipinapakita`
  },
  cms: {
    block: 'Block ng Storyblok',
    fields: 'Mga field',
    hide: 'Itago ang mga CMS block',
    note: 'Pinapatakbo ng Storyblok at Next.js',
    show: 'Ipakita ang mga CMS block'
  },
  drawings: {
    'ai-automation': 'Isang mensahe sa chat na nagiging tapos na checklist',
    'claude-shopify':
      'Isang mensahe sa chat na gawing linen ang materyal, na pumupuno sa field ng materyal ng produkto',
    'date-picker': 'Isang kalendaryo na may isang napiling araw',
    integrations: 'Isang tindahan na nakakonekta sa email, delivery, bayad at mga ulat',
    jira: 'Isang ticket na lumilipat sa board mula sa ginagawa patungo sa pagsubok',
    'quick-add': 'Isang product card na may mga sukat na mapipili at button na pandagdag sa cart',
    'react-sites': 'Code na nagiging web page sa laptop at telepono',
    redirects: 'Labing-isang lumang address na papunta lahat sa isang bagong tindahan',
    'shopify-themes': 'Isang pahina ng tindahan na may seksyong inililipat sa tamang lugar',
    website: 'Mga block ng Storyblok na itinapat sa mga seksyon ng website na ito'
  },
  errors: {
    back: 'Bumalik sa homepage',
    notFound: '404 - Hindi nahanap ang pahina',
    server: '500 - Nagkaroon ng problema'
  },
  menu: {
    blog: 'Blog',
    close: 'Isara',
    language: 'Wika',
    links: {
      assistant: 'Magtanong',
      certificates: 'Sertipiko',
      contact: 'Kontak',
      projects: 'Gawa',
      services: 'Serbisyo',
      showcase: 'Kasanayan'
    },
    main: 'Pangunahing menu',
    open: 'Menu',
    sections: {
      article_list: 'Mga artikulo',
      experience: 'Karanasan'
    }
  },
  photo: 'Nakangiting si Carlo Menorias na nakasuot ng itim na amerikana at bow tie',
  seo: {
    description:
      'Frontend engineer na may mahigit 9 na taong karanasan, mula WordPress hanggang React.js. Bukas makipagtrabaho sa mga kumpanya, team at startup.',
    // The job title on the English card is the same
    shareImage: '/share/en.jpg',
    title: 'John Carlo Menorias | Frontend Engineer / Developer'
  },
  theme: {
    dark: 'Madilim',
    device: 'Device',
    group: 'Mga kulay',
    light: 'Maliwanag'
  }
};

export default tl;
