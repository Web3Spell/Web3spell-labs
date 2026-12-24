import { PageShell } from '@/components/site-shell'
import { pageMetadata } from '@/lib/seo'
import Viewer from './viewer'
import example from './example.json'

export const metadata = pageMetadata({
  title: 'AI Search Benchmark | Web3Spell Labs',
  description: 'Explore buyer questions, inspect the source evidence and see where a website could give clearer answers.',
  path: '/ai-benchmark',
  image: '/images/og/art/core-infra.jpg',
})

export default function BenchmarkPage() {
  return (
    <PageShell dark>
      <Viewer example={example} />
    </PageShell>
  )
}
