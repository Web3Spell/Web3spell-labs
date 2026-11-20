import type { Metadata } from 'next'
import { insightArticles } from '@/lib/insights-data'
import { richServices } from '@/lib/services-data'

export const SITE_URL = 'https://labs.web3spell.fun'
export const SITE_NAME = 'web3spell labs'

/** Content for one rendered link-preview card at /og/<key>.png */
export interface OgCard {
  kicker: string
  title: string
  accent: string
  description: string
  /** Path under /public, a 520×630 JPG */
  art: string
  path: string
}

const ART = {
  neonCat: '/images/og/art/neon-cat.jpg',
  labSculpture: '/images/og/art/lab-sculpture.jpg',
  coreInfra: '/images/og/art/core-infra.jpg',
  proofPrism: '/images/og/art/proof-prism.jpg',
  settlementRotor: '/images/og/art/settlement-rotor.jpg',
  spellcast: '/images/og/art/spellcast.jpg',
  mainstage: '/images/og/art/mainstage.jpg',
  event: '/images/og/art/event.jpg',
}

const serviceArt: Record<string, string> = {
  'ux-brand-strategy': ART.proofPrism,
  'product-engineering': ART.coreInfra,
  'ecosystem-devrel': ART.mainstage,
}

const pageCards: Record<string, OgCard> = {
  home: {
    kicker: 'WEB3SPELL LABS',
    title: 'Web3 Spells,',
    accent: 'engineered to work.',
    description:
      'Independent Web3 product engineering, smart contract architecture, and developer relations studio.',
    art: ART.neonCat,
    path: '/',
  },
  work: {
    kicker: 'SELECTED WORK · CASE STUDIES',
    title: 'Engineered for',
    accent: 'production.',
    description:
      'Case studies on GPU402, Zhi, Civitas, ChainPot, Divergence Router and Core Nexus, down to contracts, invariants and field results.',
    art: ART.settlementRotor,
    path: '/work',
  },
  portfolio: {
    kicker: 'BUILD ARCHIVE',
    title: 'Build',
    accent: 'archive.',
    description:
      'The index of shipped protocols, dApps, smart contract suites, and developer tools engineered by Web3Spell Labs.',
    art: ART.coreInfra,
    path: '/portfolio',
  },
  services: {
    kicker: 'SERVICES',
    title: 'Engineered from first',
    accent: 'whitepaper to mainnet.',
    description:
      'Protocol engineers, product designers, and developer advocates working as a single unit.',
    art: ART.coreInfra,
    path: '/services',
  },
  insights: {
    kicker: 'INSIGHTS & FIELD NOTES',
    title: 'Field notes on',
    accent: 'protocol systems.',
    description:
      'Architecture breakdowns, zero-knowledge circuit patterns, and developer ecosystem playbooks from our engineering and design bench.',
    art: ART.proofPrism,
    path: '/insights',
  },
  spellcast: {
    kicker: 'SPELLCAST BY WEB3SPELL',
    title: 'Real conversations.',
    accent: 'Web3 ideas.',
    description:
      'Founders, protocol architects, and DevRel operators on stablecoins, zero-knowledge systems, ecosystem scaling, and the people who use them.',
    art: ART.spellcast,
    path: '/spellcast',
  },
  lab: {
    kicker: 'THE CORE LAB',
    title: '10 builders.',
    accent: 'Built to ship.',
    description:
      'A 10-person engineering, product design, and developer relations studio led by two hands-on co-founders.',
    art: ART.labSculpture,
    path: '/lab',
  },
  careers: {
    kicker: 'CAREERS',
    title: 'Small team.',
    accent: 'Zero filler.',
    description:
      'Join a 10-person engineering, design, and developer relations studio shipping protocols and ecosystem programs.',
    art: ART.event,
    path: '/careers',
  },
  contact: {
    kicker: 'CONTACT',
    title: 'Bring us your',
    accent: 'hard problem.',
    description:
      'Tell us what you are building and where you are stuck. Senior principals reply within one business day.',
    art: ART.settlementRotor,
    path: '/contact',
  },
  faq: {
    kicker: 'HELP DESK',
    title: 'Good questions.',
    accent: 'Clear answers.',
    description:
      'Practical details about how Web3Spell scopes, designs, and ships product and ecosystem work.',
    art: ART.proofPrism,
    path: '/faq',
  },
}

function serviceCard(slug: string): OgCard | undefined {
  const service = richServices.find((item) => item.slug === slug)
  if (!service) return undefined
  return {
    kicker: `SERVICES · ${service.eyebrow}`.toUpperCase(),
    title: service.title,
    accent: service.titleAccent,
    description: service.description,
    art: serviceArt[service.parentSlug ?? service.slug] ?? ART.coreInfra,
    path: `/services/${service.slug}`,
  }
}

function insightCard(slug: string): OgCard | undefined {
  const article = insightArticles.find((item) => item.slug === slug)
  if (!article) return undefined
  return {
    kicker: `INSIGHTS · ${article.category}`.toUpperCase(),
    title: article.title,
    accent: '',
    description: article.subtitle,
    art: ART.proofPrism,
    path: `/insights/${article.slug}`,
  }
}

/** Every card key, used to prerender /og/<key>.png at build time */
export function allOgCardKeys(): string[] {
  return [
    ...Object.keys(pageCards),
    ...richServices.map((service) => `service-${service.slug}`),
    ...insightArticles.map((article) => `insight-${article.slug}`),
  ]
}

export function getOgCard(key: string): OgCard | undefined {
  if (key.startsWith('service-')) return serviceCard(key.slice('service-'.length))
  if (key.startsWith('insight-')) return insightCard(key.slice('insight-'.length))
  return pageCards[key]
}

function stripMarkup(text: string) {
  return text.replace(/\*\*(.*?)\*\*/g, '$1').replace(/`(.*?)`/g, '$1')
}

/**
 * Builds title, description, canonical URL, Open Graph and X card tags for a page.
 * `image` is either a path under /public or an /og/<key>.png card.
 */
export function pageMetadata({
  title,
  description,
  path,
  image,
  imageAlt,
  type = 'website',
}: {
  title: string
  description: string
  path: string
  image: string
  imageAlt?: string
  type?: 'website' | 'article'
}): Metadata {
  const cleanDescription = stripMarkup(description)
  const alt = imageAlt ?? title
  return {
    title,
    description: cleanDescription,
    alternates: { canonical: path },
    openGraph: {
      title,
      description: cleanDescription,
      url: path,
      siteName: SITE_NAME,
      type,
      images: [{ url: image, width: 1200, height: 630, alt }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: cleanDescription,
      images: [image],
    },
  }
}

/** Metadata for a page that has a card in `pageCards` */
export function cardPageMetadata(key: string, title: string): Metadata {
  const card = pageCards[key]
  return pageMetadata({
    title,
    description: card.description,
    path: card.path,
    image: `/og/${key}.png`,
    imageAlt: `${card.title} ${card.accent}`.trim(),
  })
}
