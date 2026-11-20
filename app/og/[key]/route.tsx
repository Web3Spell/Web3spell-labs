import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import { allOgCardKeys, getOgCard } from '@/lib/seo'

// Link-preview cards (Open Graph / X), prerendered at build time as /og/<key>.png
export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return allOgCardKeys().map((key) => ({ key: `${key}.png` }))
}

async function publicDataUrl(file: string, mime: string) {
  const data = await readFile(path.join(process.cwd(), 'public', file))
  return `data:${mime};base64,${data.toString('base64')}`
}

export async function GET(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params
  const card = getOgCard(key.replace(/\.png$/, ''))
  if (!card) return new Response('Not found', { status: 404 })

  const [art, logo] = await Promise.all([
    publicDataUrl(card.art, 'image/jpeg'),
    publicDataUrl('/icon.png', 'image/png'),
  ])

  const titleLength = card.title.length + card.accent.length
  const titleSize = titleLength > 60 ? 46 : titleLength > 34 ? 56 : 68
  const description =
    card.description.length > 130
      ? `${card.description.slice(0, 130).replace(/[\s,;:.]+\S*$/, '')}…`
      : card.description

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: '#090b0a',
          color: '#eef0eb',
        }}
      >
        <div
          style={{
            width: 680,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '56px 56px 52px 64px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} width={40} height={40} style={{ borderRadius: 8 }} alt="" />
            <div style={{ display: 'flex', fontSize: 24, letterSpacing: -0.5 }}>
              <span>web3spell</span>
              <span style={{ color: '#8b918a' }}>/labs</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div
              style={{
                display: 'flex',
                color: '#c7ff22',
                fontSize: 17,
                letterSpacing: 3,
              }}
            >
              {card.kicker}
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                fontSize: titleSize,
                lineHeight: 1.04,
                letterSpacing: -2,
              }}
            >
              <span>{card.title}</span>
              {card.accent && <span style={{ color: '#c7ff22' }}>{card.accent}</span>}
            </div>
            <div
              style={{
                display: 'flex',
                fontSize: 21,
                lineHeight: 1.4,
                color: '#a3a9a1',
              }}
            >
              {description}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              fontSize: 17,
              letterSpacing: 1,
              color: '#8b918a',
            }}
          >
            <div style={{ width: 9, height: 9, borderRadius: 9, background: '#c7ff22' }} />
            <span>{`labs.web3spell.fun${card.path === '/' ? '' : card.path}`}</span>
          </div>
        </div>

        <div style={{ width: 520, height: '100%', display: 'flex', position: 'relative' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={art} width={520} height={630} style={{ objectFit: 'cover' }} alt="" />
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 2,
              height: '100%',
              background: '#c7ff22',
            }}
          />
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  )
}
