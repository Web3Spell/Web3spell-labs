import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { PageShell, RouteHero } from '@/components/site-shell'
import { growthEnquiry, type growthServices } from '@/lib/ai-growth'

export function GrowthServicePage({ service }: { service: (typeof growthServices)[number] }) {
  return (
    <PageShell dark>
      <div className="ai-growth">
        <RouteHero kicker={service.name} title={service.title} intro={service.description} />
        <section className="growth-section growth-split">
          <div>
            <h2>What you get</h2>
            <Link className="hero-primary" href={growthEnquiry(service.focus)}>
              {service.cta} <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <ul className="growth-list">{service.deliverables.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
        <section className="growth-section growth-paper">
          <h2>Start with one clear goal.</h2>
          <p>Tell us what your buyers look for or which workflow is slowing your team down. We’ll agree on scope, evidence, and how we’ll measure progress before work starts.</p>
          <Link className="growth-link" href="/ai-growth">Explore AI Growth &amp; Intelligence <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </section>
      </div>
    </PageShell>
  )
}
