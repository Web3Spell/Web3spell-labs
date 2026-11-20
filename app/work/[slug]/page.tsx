import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageShell } from '@/components/site-shell'
import { CaseStudyDossier } from '@/components/case-study-dossier'
import { caseStudies } from '@/lib/content'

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

  const url = `/work/${item.slug}`
  const title = `${item.title} · Case Study | web3spell labs`
  const description = item.body
  const image = item.ogImage ?? item.heroImage
  const images = image
    ? [{ url: image, width: 1200, height: 630, alt: `${item.title}: ${item.body}` }]
    : undefined

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: 'web3spell labs',
      type: 'article',
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: image ? [image] : undefined,
    },
  }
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
