import type { TextsType } from './en';

const sv: TextsType = {
  assistant: {
    ask: 'Fråga',
    error: 'Det fungerade tyvärr inte. Försök igen, eller använd kontaktuppgifterna längre ner på sidan.',
    errorTooMany: 'Du har ställt många frågor. Försök igen om 10 minuter.',
    field: 'Din fråga',
    noAnswer: 'Den frågan kan jag inte svara på. Du kan fråga Carlo direkt via kontaktuppgifterna längre ner på sidan.',
    note: 'AI från Claude. Svaren kan bli fel, så skriv inga privata uppgifter.',
    placeholder: 'Skriv en fråga',
    waiting: 'Letar efter ett svar'
  },
  blog: {
    after: 'Efter',
    all: 'Alla artiklar',
    before: 'Före',
    client: 'Kund',
    code: 'Kod',
    inEnglish: 'Artiklarna är på engelska.',
    kinds: {
      project: 'Projektberättelse',
      technical: 'Teknisk artikel'
    },
    none: 'Inga artiklar än.',
    role: 'Roll'
  },
  certificates: {
    all: 'Alla',
    filter: 'Filtrera',
    filterGroup: 'Filtrera certifikat',
    perRow: (columns) => `${columns} per rad`,
    perRowGroup: 'Certifikat per rad',
    showMore: (shown, total) => `Visa fler (${shown} av ${total})`,
    shown: (filter, shown, total) => `${filter}: ${shown} av ${total} certifikat visas`
  },
  cms: {
    block: 'Storyblok-block',
    fields: 'Fält',
    hide: 'Dölj CMS-blocken',
    note: 'Byggd med Storyblok och Next.js',
    show: 'Visa CMS-blocken'
  },
  drawings: {
    'ai-automation': 'Ett chattmeddelande som blir en färdig checklista',
    'claude-shopify': 'Ett chattmeddelande om att ange linne som material, som fyller i materialfältet för en produkt',
    'date-picker': 'En kalender med en vald dag',
    integrations: 'En butik kopplad till e-post, leverans, betalningar och rapporter',
    jira: 'Ett ärende som flyttas över en tavla från pågående till test',
    'quick-add': 'Ett produktkort med storlekar att välja och en köpknapp',
    'react-sites': 'Kod som blir en webbsida på dator och mobil',
    redirects: 'Elva gamla adresser som alla leder till en ny butik',
    'shopify-themes': 'En butikssida där en sektion flyttas på plats',
    website: 'Storyblok-block kopplade till sektionerna på den här webbplatsen'
  },
  errors: {
    back: 'Till startsidan',
    notFound: '404 - Sidan hittades inte',
    server: '500 - Något gick fel'
  },
  menu: {
    blog: 'Blogg',
    close: 'Stäng',
    language: 'Språk',
    links: {
      assistant: 'Fråga',
      certificates: 'Certifikat',
      contact: 'Kontakt',
      projects: 'Projekt',
      services: 'Tjänster',
      showcase: 'Kompetens'
    },
    main: 'Huvudmeny',
    open: 'Meny',
    sections: {
      article_list: 'Artiklar',
      experience: 'Erfarenhet'
    }
  },
  photo: 'Carlo Menorias ler, klädd i svart kostym och fluga',
  seo: {
    description:
      'Frontendutvecklare med över 9 års erfarenhet, från WordPress till React.js. Öppen för samarbete med företag, team och startups.',
    shareImage: '/share/sv.jpg',
    title: 'John Carlo Menorias | Frontendutvecklare'
  },
  theme: {
    dark: 'Mörkt',
    device: 'Enhet',
    group: 'Färger',
    light: 'Ljust'
  }
};

export default sv;
