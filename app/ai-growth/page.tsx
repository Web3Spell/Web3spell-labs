import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { PageShell } from '@/components/site-shell'
import { ProjectEnquiryForm } from '@/components/project-enquiry-form'
import { pageMetadata } from '@/lib/seo'
import { aiGrowthFocus, foundingOfferEnd, foundingOfferPrice, growthEnquiry, growthServices } from '@/lib/ai-growth'

export const metadata = pageMetadata({
  title: 'AI Growth & Intelligence | Web3Spell Labs',
  description: 'AI search optimization, competitive visibility research, and custom AI automation for technology teams.',
  path: '/ai-growth',
  image: '/images/og/art/core-infra.jpg',
})
export const dynamic = 'force-dynamic'

const questions = [
  ['What does the free audit cover?', 'A short review of your website and a sample of buyer questions, with evidence and one recommended next step. The paid Discover audit covers up to 50 buyer-intent prompts and a deeper competitor review.'],
  ['Can you guarantee AI mentions or rankings?', 'No. We report what appears in the tested responses, repeat the same checks after changes, and show the sources and limits of the comparison.'],
  ['Does advertising improve organic AI visibility?', 'Paid placement and organic visibility are measured separately. Campaign setup depends on channel eligibility, account access, and budget approval.'],
  ['Can we start with automation?', 'Yes. Bring a repeatable workflow and a few examples. We’ll scope a pilot around its accuracy, time saved, and failure handling.'],
]

export default function AiGrowthPage() {
  const offerOpen = Date.now() < Date.parse(foundingOfferEnd)
  return (
    <PageShell dark>
      <div className="ai-growth">
        <section className="growth-section growth-hero">
          <span className="section-kicker">AI Growth &amp; Intelligence</span>
          <h1>Your next customer is asking AI.<br /><em>Will it recommend you?</em></h1>
          <p>We help Web3, AI infrastructure, and B2B software teams see how buyers discover them, improve the sources AI draws from, and automate the work that turns interest into pipeline.</p>
          <div className="growth-actions">
            <Link className="hero-primary" href="#request-audit">Request a free visibility audit <ArrowUpRight size={16} aria-hidden="true" /></Link>
            <Link className="hero-secondary" href="#growth-services">Explore services</Link>
          </div>
        </section>

        <section className="growth-section growth-paper" id="growth-services">
          <h2>From discovery to qualified enquiries.</h2>
          <div className="growth-grid">
            {growthServices.map((service) => (
              <article key={service.slug}>
                <h3>{service.name}</h3>
                <p>{service.description}</p>
                <Link className="growth-link" href={`/services/${service.slug}`}>Explore {service.name.toLowerCase()} <ArrowUpRight size={16} aria-hidden="true" /></Link>
              </article>
            ))}
          </div>
        </section>

        <section className="growth-section growth-split">
          <div>
            <h2>Measure visibility with evidence.</h2>
            <p>We start with the questions buyers ask, record the responses and sources, then repeat the same checks after implementation.</p>
            <Link className="growth-link" href="/ai-benchmark">View the AI Search Benchmark <ArrowUpRight size={16} aria-hidden="true" /></Link><br />
            <Link className="growth-link" href="/ai-growth/research">Read the experiment plans <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
          <ul className="growth-list">
            <li><strong>ChainPot</strong><br />Can AI reliably distinguish the decentralized savings protocol from other uses of the name?</li>
            <li><strong>GPU402</strong><br />Do developer questions about agent GPU access surface the SDK and its documentation?</li>
          </ul>
        </section>

        <section className="growth-section" aria-labelledby="growth-packages-title">
          <h2 id="growth-packages-title">Choose your starting point.</h2>
          <div className="growth-grid growth-packages">
            <article>
              <h3>Discover</h3>
              <strong className="growth-price">$299</strong><p>One-time audit. Up to 50 buyer-intent prompts, competitor evidence, and a prioritized roadmap.</p>
              <Link className="growth-link" href={growthEnquiry(aiGrowthFocus.discover)}>Request Discover <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </article>
            <article className="growth-featured">
              <h3>Accelerate</h3>
              <strong className="growth-price">{offerOpen ? foundingOfferPrice : 'Custom scope'}</strong>
              {offerOpen && <p className="growth-deadline">Holiday founding-client pricing through December 31, 2026 (IST).</p>}
              <p>30 days covering the baseline, AI search implementation, reporting, and eligible paid campaign setup. Media spend is separate.</p>
              <Link className="growth-link" href={growthEnquiry(aiGrowthFocus.accelerator)}>Discuss Accelerate <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </article>
            <article>
              <h3>Managed Growth</h3>
              <strong className="growth-price">From $2,999</strong><p>Per month. Ongoing visibility checks, acquisition experiments, and reporting tied to qualified enquiries.</p>
              <Link className="growth-link" href={growthEnquiry(aiGrowthFocus.managed)}>Discuss managed growth <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </article>
          </div>
        </section>

        <section className="growth-section growth-paper growth-split">
          <h2>Common questions</h2>
          <div className="growth-questions">
            {questions.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
          </div>
        </section>

        <section className="growth-section growth-split" id="request-audit">
          <div>
            <h2>Get a first look at your AI visibility.</h2>
            <p>Share your product URL, the buyers you want to reach, and a competitor if you have one. We’ll use that context to review a sample of relevant queries.</p>
          </div>
          <ProjectEnquiryForm initialFocus={aiGrowthFocus.audit} audit />
        </section>
      </div>
    </PageShell>
  )
}
