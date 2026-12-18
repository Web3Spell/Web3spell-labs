import Link from 'next/link'
import { PageShell, RouteHero } from '@/components/site-shell'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'AI Search Research | Web3Spell Labs',
  description: 'Measurement plans for ChainPot and GPU402 AI search visibility experiments.',
  path: '/ai-growth/research',
  image: '/images/og/art/core-infra.jpg',
})

export default function GrowthResearchPage() {
  return (
    <PageShell dark>
      <div className="ai-growth">
        <RouteHero kicker="AI Search Research" title={<>How we test<br /><em>AI visibility.</em></>} intro="Two internal experiments. We’ll publish findings once we’ve collected and reviewed the evidence." />
        <section className="growth-section growth-paper">
          <h2>Two products, two questions.</h2>
          <div className="growth-grid">
            <article>
              <h3>ChainPot</h3>
              <p>Test whether AI search identifies the correct decentralized savings protocol and cites primary sources when buyers ask about rotating savings.</p>
              <Link className="growth-link" href="/work/chainpot">Read the engineering case study</Link>
            </article>
            <article>
              <h3>GPU402</h3>
              <p>Test whether developer queries about programmatic GPU rental surface GPU402, explain what it does, and cite its SDK or documentation.</p>
              <Link className="growth-link" href="/work/gpux402">Read the engineering case study</Link>
            </article>
          </div>
        </section>
        <section className="growth-section growth-split">
          <h2>What we’ll measure</h2>
          <ul className="growth-list">
            <li>Capture a baseline before changing product pages, using a fixed prompt set and repeated runs.</li>
            <li>Record correct mentions, citations, competitor mentions, and factual errors for each response.</li>
            <li>Repeat under comparable conditions and disclose changes in models, dates, and sample sizes.</li>
          </ul>
        </section>
      </div>
    </PageShell>
  )
}
