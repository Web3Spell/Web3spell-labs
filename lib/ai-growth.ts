export const aiGrowthFocus = {
  audit: 'Free AI Visibility Audit',
  accelerator: 'AI Growth Accelerator',
  automation: 'AI Agents & Automation',
  managed: 'Managed AI Growth',
  discover: 'AI Visibility Audit',
}

export function growthEnquiry(focus: string) {
  return '/contact?' + new URLSearchParams({ focus }).toString()
}

export const growthServices = [
  {
    slug: 'ai-search-optimization',
    name: 'AI Search Optimization',
    title: 'See what AI tells your buyers.',
    description: 'Measure how AI search describes and cites your product, then improve the pages and evidence buyers depend on.',
    focus: aiGrowthFocus.audit,
    cta: 'Request a free visibility audit',
    deliverables: [
      'Buyer-intent prompts grouped by discovery, comparison, and brand questions.',
      'A record of answers and cited sources, with competitor coverage and factual errors flagged.',
      'A prioritized implementation plan for crawlability, product explanations, documentation, and supporting evidence.',
    ],
  },
  {
    slug: 'ai-agents-automation',
    name: 'AI Agents & Automation',
    title: 'Give repetitive work a reliable workflow.',
    description: 'We build AI workflows for prospect research, inbound qualification, CRM updates, and internal operations.',
    focus: aiGrowthFocus.automation,
    cta: 'Scope an automation pilot',
    deliverables: [
      'One workflow mapped around its inputs, owners, and current manual effort.',
      'An integrated pilot with structured outputs, human approval where needed, and a failure path.',
      'An evaluation against real examples, with a handoff guide and clear success criteria.',
    ],
  },
  {
    slug: 'ai-advertising',
    name: 'AI Advertising',
    title: 'Connect paid discovery to qualified leads.',
    description: 'Set up measurable acquisition tests on eligible channels, from audience and creative hypotheses to conversion tracking.',
    focus: aiGrowthFocus.accelerator,
    cta: 'Discuss paid acquisition',
    deliverables: [
      'Channel and account eligibility review.',
      'Campaign structure, tracking plan, and creative test brief.',
      'A budget and launch plan for approval. Media spend is separate.',
    ],
  },
  {
    slug: 'growth-intelligence',
    name: 'Growth Intelligence',
    title: 'Know which channels earn their budget.',
    description: 'Track how buyers discover you, which sources shape their decisions, and which enquiries turn into pipeline.',
    focus: aiGrowthFocus.managed,
    cta: 'Discuss growth reporting',
    deliverables: [
      'A baseline for brand visibility, competitor mentions, and high-intent sources.',
      'A reporting view connecting channel activity with enquiries and qualified calls.',
      'A prioritized experiment backlog with owners and decision criteria.',
    ],
  },
]

export const foundingOfferEnd = '2027-01-01T00:00:00+05:30'
export const foundingOfferPrice = '$1,499'
