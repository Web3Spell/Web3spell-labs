import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageShell } from '@/components/site-shell'
import { CaseStudyDossier } from '@/components/case-study-dossier'
import { caseStudies } from '@/lib/content'
import { pageMetadata } from '@/lib/seo'

export function generateStaticParams() {
  return caseStudies.map((item) => ({ slug: item.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const item = caseStudies.find((caseStudy) => caseStudy.slug === slug)
  if (!item) return {}

  return pageMetadata({
    title: `${item.title} · Case Study | Web3Spell Labs`,
    description: item.body,
    path: `/work/${item.slug}`,
    image: item.ogImage ?? item.heroImage ?? '/og/work.png',
    imageAlt: `${item.title}: ${item.body}`,
    type: 'article',
  })
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const currentIndex = caseStudies.findIndex((caseStudy) => caseStudy.slug === slug)
  if (currentIndex === -1) notFound()

  const item = caseStudies[currentIndex]
  const prevStudy = caseStudies[(currentIndex - 1 + caseStudies.length) % caseStudies.length]
  const nextStudy = caseStudies[(currentIndex + 1) % caseStudies.length]

  return (
    <PageShell>
      <CaseStudyDossier item={item} prevStudy={prevStudy} nextStudy={nextStudy} />
    </PageShell>
  )
}
