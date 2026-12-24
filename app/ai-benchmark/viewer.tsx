'use client'

import Link from 'next/link'
import LabsLoader from '@/components/labs-loader'
import { Fragment, useEffect, useState, type CSSProperties } from 'react'
import { ArrowUpRight, ChevronDown, Printer, Check, Minus, ArrowDown, ChartNoAxesColumn, PieChart } from 'lucide-react'
import styles from './viewer.module.css'

type Report = {
  names: string[]
  date: string
  headline: string
  pages?: number[]
  topics?: {
    topic: string
    question: string
    edit: string
    evidence: { url: string, excerpt: string }[][]
  }[]
  answers: { provider: string, prompt: string, answer?: string, urls?: string[], date?: string }[]
  fixes?: { title: string, evidence?: string, draft?: string }[]
}

async function readReport(hash: string, signal: AbortSignal, onDownload: () => void): Promise<Report> {
  const match = /^#report=([a-f0-9]{32})\.([A-Za-z0-9_-]{43})$/.exec(hash)
  if (!match) throw new Error('Invalid link')
  const response = await fetch('/benchmark-reports/' + match[1] + '.bin', { signal, cache: 'no-store' })
  if (!response.ok) throw new Error('Unavailable')
  const bytes = new Uint8Array(await response.arrayBuffer())
  signal.throwIfAborted()
  onDownload()
  const rawKey = atob(match[2].replaceAll('-', '+').replaceAll('_', '/') + '=')
  const key = await crypto.subtle.importKey('raw', Uint8Array.from(rawKey, c => c.charCodeAt(0)), 'AES-GCM', false, ['decrypt'])
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, key, bytes.slice(12))
  // Older snapshots included the internal model label in narrative text.
  return JSON.parse(new TextDecoder().decode(plain), (field, value) => {
    if (typeof value !== 'string' || field === 'url' || /^https?:/.test(value)) return value
    return value.replace(/Gemma selections/gi, 'AI selections')
      .replace(/using Gemma 4/gi, 'using one AI model')
      .replace(/Gemma 4 26B A4B through Cloudflare Workers AI/gi, 'the same AI model')
      .replace(/\bGemma(?: 4)?\b/gi, 'The model')
  })
}

function Source({ url }: { url: string }) {
  if (!/^https?:\/\//i.test(url) || !URL.canParse(url)) return null
  return <a href={url} target="_blank" rel="noreferrer">{new URL(url).hostname.replace(/^www\./, '')}<span className={styles.path}>{new URL(url).pathname} ↗</span></a>
}

export default function Viewer({ example }: { example: Report }) {
  const [report, setReport] = useState<Report | null>(null)
  const [failed, setFailed] = useState(false)
  const [status, setStatus] = useState('Opening benchmark')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let request: AbortController
    let timeout: number
    function load() {
      window.clearTimeout(timeout)
      request?.abort()
      request = new AbortController()
      const { signal } = request
      setFailed(false)
      if (!location.hash.startsWith('#report')) {
        setReport(example)
        return
      }
      setReport(null)
      setStatus('Fetching encrypted report')
      timeout = window.setTimeout(() => {
        request.abort()
        setFailed(true)
      }, 30000)
      readReport(location.hash, signal, () => setStatus('Decrypting report')).then(data => {
        if (!signal.aborted) setReport(data)
      }).catch(() => {
        if (!signal.aborted) setFailed(true)
      }).finally(() => {
        if (!signal.aborted) window.clearTimeout(timeout)
      })
    }
    load()
    window.addEventListener('hashchange', load)
    return () => {
      window.clearTimeout(timeout)
      request.abort()
      window.removeEventListener('hashchange', load)
    }
  }, [example, retry])

  if (failed) return (
    <div role="status" className={styles.message}>
      <p>Report unavailable. Check the full link or <Link href="/contact">contact Labs</Link>.</p>
      <button className="hero-primary mt-6 cursor-pointer" onClick={() => setRetry(value => value + 1)}>Try again</button>
    </div>
  )

  if (!report) return <LabsLoader status={status} />
  return <Dashboard key={location.hash} report={report} sample={report === example} />
}

type Row = {
  label: string
  hits: (boolean | null)[]
  topic?: NonNullable<Report['topics']>[number]
  response?: Report['answers'][number]
}

function answerRow(response: Report['answers'][number], names: string[]): Row {
  // Only count the actual answer. Analyst commentary can name a missing brand.
  const [answer] = (response.answer || '').split('\n\nWeb3Spell review')
  const text = answer.replace(/https?:\/\/\S+/g, '').toLowerCase()
  // In structured shortlists the product may itself name a different provider.
  const selections = text.startsWith('ai selections, in answer order\n')
    ? text.split('\n').filter(line => line.startsWith('• ')).map(line => line.slice(2).split(' — ')[0].trim())
    : []
  const hits = names.map(name => {
    if (!text.trim()) return null
    const needle = name.toLowerCase().trim()
    if (!needle) return false
    if (selections.length) return selections.includes(needle)
    let start = text.indexOf(needle)
    while (start >= 0) {
      const before = text[start - 1] || ''
      const after = text[start + needle.length] || ''
      if (!/[\p{L}\p{N}]/u.test(before + after)) return true
      start = text.indexOf(needle, start + 1)
    }
    return false
  })
  return { label: response.prompt, response, hits }
}

function Evidence({ row, names }: { row: Row, names: string[] }) {
  const { topic, response } = row
  if (topic) return (
    <div className={styles.evidence}>
      <div>
        <h3>{topic.question}</h3>
        {topic.evidence.map((hits, i) => (
          <div key={i}>
            <b>{names[i]}</b>
            {!hits.length && <p>{row.hits[i] === null ? 'No readable pages.' : 'No phrase match in this sample.'}</p>}
            {hits.map((hit, index) => <p key={index}>“{hit.excerpt.trim()}” <Source url={hit.url} /></p>)}
          </div>
        ))}
      </div>
      <div><h3>Suggested edit</h3><p>{topic.edit}</p></div>
    </div>
  )
  if (!response) return null
  const [answer, review] = (response.answer || 'No answer recorded.').split('\n\nWeb3Spell review\n')
  return (
    <div className={styles.evidence}>
      <div>
        <h3>AI answer</h3>
        <p>{answer.replace(/^AI selections, in answer order\n/, '')}</p>
        {review && <><h3>Web3Spell review</h3><p>{review}</p></>}
      </div>
      <div>
        <h3>Sources in this answer</h3>
        {response.urls?.length ? response.urls.map((url, i) => <Source key={i} url={url} />) : <p>No links recorded.</p>}
      </div>
    </div>
  )
}

function Matrix({ rows, names, website }: { rows: Row[], names: string[], website: boolean }) {
  const [expanded, expand] = useState<number[]>([])
  const [gaps, filter] = useState(false)
  const missed = rows.filter(row => row.hits[0] === false).length
  const positive = website ? 'Matched' : 'Mentioned'
  const negative = website ? 'No match' : 'Absent'
  return (
    <section className={styles.section}>
      <div className={styles.label}>Evidence matrix</div>
      <div className={styles.heading}>
        <h2>Buyer topic coverage</h2>
        <div className={styles.filters}>
          <button aria-pressed={!gaps} onClick={() => filter(false)}>All ({rows.length})</button>
          <button aria-pressed={gaps} disabled={!missed} onClick={() => filter(true)}>Gaps ({missed})</button>
        </div>
      </div>
      <p>{website ? 'A match means a phrase appeared on a sampled page. It may come from navigation or unrelated text.' : 'Each column tracks one brand. Open a question to inspect the answer and its sources.'}</p>
      <div className={styles.scroll}>
        <table style={{ '--columns': names.length } as CSSProperties}>
          <thead><tr><th scope="col">{website ? 'Buyer topic' : 'Buyer question'}</th>{names.map((name,i) => <th scope="col" key={i}>{name}</th>)}</tr></thead>
          <tbody>
            {rows.map((row, i) => {
              const open = expanded.includes(i)
              const hidden = gaps && row.hits[0] !== false
              return (
                <Fragment key={i}>
                  <tr data-hidden={hidden} className={styles.question} onClick={() => expand(open ? expanded.filter(k => k !== i) : [...expanded, i])}>
                    <th scope="row"><button aria-expanded={open}><ChevronDown size={16} />{row.label}</button></th>
                    {row.hits.map((hit, j) => {
                      const status = hit === null ? 'Unavailable' : hit ? positive : negative
                      return <td key={j} data-brand={names[j]}><span data-hit={hit} title={status}>
                        <span className="sr-only">{status}</span>
                        {hit === null ? '?' : hit ? <Check size={17} /> : <Minus size={16} />}
                      </span></td>
                    })}
                  </tr>
                  <tr data-hidden={hidden || !open}><td colSpan={names.length + 1}><Evidence row={row} names={names} /></td></tr>
                </Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className={styles.legend}><Check size={15} /> {positive} <Minus size={15} /> {negative} {rows.some(r => r.hits.includes(null)) && ' · ? Unavailable'}</div>
    </section>
  )
}

function SourceBreakdown({ answers }: { answers: Report['answers'] }) {
  const domains = new Map<string, Set<number>>()
  answers.forEach((answer, index) => {
    for (const url of answer.urls || []) {
      if (!/^https?:\/\//i.test(url) || !URL.canParse(url)) continue
      const domain = new URL(url).hostname.replace(/^www\./, '')
      if (!domains.has(domain)) domains.set(domain, new Set())
      domains.get(domain)?.add(index)
    }
  })
  const ranked = [...domains].sort((a, b) => b[1].size - a[1].size)
  if (!ranked.length) return null
  return (
    <section className={styles.section}>
      <div className={styles.label}>Citation analysis</div>
      <h2>Sources behind the answers</h2>
      <p>{ranked.length} domains appeared across the answers. Each domain counts once per answer, even when several pages were cited.</p>
      <div className={styles.domains}>
        {ranked.map(([domain, indices]) => (
          <details key={domain}>
            <summary><ChevronDown size={16} />{domain}<b>{indices.size} / {answers.length}</b></summary>
            {[...indices].map(i => <p key={i}>{answers[i].prompt}</p>)}
          </details>
        ))}
      </div>
    </section>
  )
}

function PrintEvidence({ rows, names }: { rows: Row[], names: string[] }) {
  // Keep short questions together, allowing longer answers to flow to the next sheet.
  const groupSize = 3
  const groups = Array.from({ length: Math.ceil(rows.length / groupSize) }, (_, i) =>
    rows.slice(i * groupSize, (i + 1) * groupSize)
  )
  return groups.map((group, page) => (
    <section key={page} className={styles.printEvidence}>
      <div className={styles.label}>{names[0]} · Evidence</div>
      <h2>{group[0].topic ? 'Website findings' : 'AI answers and sources'}</h2>
      {group.map((row, index) => (
        <div className={styles.entry} key={index}>
          <h3><span>{page * groupSize + index + 1}</span>{row.label}</h3>
          <Evidence row={row} names={names} />
        </div>
      ))}
    </section>
  ))
}

function Dashboard({ report, sample }: { report: Report, sample: boolean }) {
  const { topics, names, answers, pages, fixes = [] } = report
  const website = !!topics?.length
  const siteRows: Row[] = (topics || []).map(topic => ({
    label: topic.topic, topic,
    hits: names.map((_, i) => pages?.[i] === 0 ? null : !!topic.evidence[i]?.length),
  }))
  const aiRows = answers.map(response => answerRow(response, names))
  const rows = website ? siteRows : aiRows
  const results = names.map((name, i) => {
    const count = rows.filter(row => row.hits[i]).length
    const total = rows.filter(row => row.hits[i] !== null).length
    return { name, count, total, rate: total ? Math.round(100 * count / total) : 0 }
  })
  const primary = results[0]
  const links = new Set(answers.flatMap(a => a.urls || []))
  const methods = fixes.filter(item => item.title === 'How to read this benchmark')
  const recommendations = fixes.filter(item => !methods.includes(item))
  const date = new Date(report.date).toLocaleDateString('en-GB', { timeZone: 'UTC', dateStyle: 'medium' })
  return (
    <article className={styles.report}>
      <header>
        <div className={styles.meta}>
          <span className={styles.label}>{sample ? 'Sample report' : 'AI Search Benchmark'}</span>
          <time>{date}</time>
          <button onClick={() => window.print()}><Printer size={16} /> Export PDF</button>
        </div>
        <h1>{names[0]}<em>.</em></h1>
        <p>{report.headline}</p>
        <div className={styles.actions}>
          <button onClick={() => document.getElementById('coverage')?.scrollIntoView()}>Explore evidence <ArrowDown size={16} /></button>
          <Link href={sample ? '/ai-growth#request-audit' : '/contact'}>{sample ? 'Request your audit' : 'Discuss findings'} <ArrowUpRight size={16} /></Link>
        </div>
      </header>
      <div className={styles.charts}>
        <section>
          <h3><PieChart size={19} />{website ? 'Website coverage' : 'AI visibility'}</h3>
          <div className={styles.donutArea}>
            <div className={styles.donut} style={{ '--rate': primary.rate + '%' } as CSSProperties} aria-hidden>
              {Array.from({length: 19}, (_, i) => <i key={i} style={{ bottom: i }} />)}
              <strong>{primary.total ? primary.rate + '%' : '—'}</strong>
            </div>
            <div className={styles.key}>
              <div>{website ? 'Matched' : 'Mentioned'} <b>{primary.count}</b></div>
              <div>{website ? 'Unmatched' : 'Absent'} <b>{primary.total - primary.count}</b></div>
            </div>
          </div>
          <p>{primary.count} of {primary.total} {website ? 'topics matched' : 'answers mentioned'} {names[0]}{website ? ' page text' : ''}.</p>
        </section>
        <section>
          <h3><ChartNoAxesColumn size={20} />{results.length > 1 ? 'Brand comparison' : 'Coverage breakdown'}</h3>
          <div className={styles.barArea}>
            {(results.length > 1 ? results : [
              { ...primary, name: website ? 'Matched' : 'Mentioned' },
              { name: website ? 'Unmatched' : 'Absent', count: primary.total - primary.count, total: primary.total, rate: primary.total ? 100 - primary.rate : 0 },
            ]).map(({name,count,total,rate},i) => (
              <div className={styles.barRow} key={i}>
                <span>{name}</span>
                <div>{rate > 0 && <i style={{width: rate + '%'}} />}</div>
                <b>{total ? rate + '%' : '—'}</b><small>{count}/{total}</small>
              </div>
            ))}
          </div>
          <p>{website ? pages?.[0] + ' readable pages reviewed for ' + names[0] : links.size + ' unique source links'} · {results.length > 1 ? 'Each brand counts once per ' + (website ? 'topic' : 'answer') : rows.length + (website ? ' topics' : ' responses')}</p>
        </section>
      </div>
      <div id="coverage" className={styles.coverage}>
        {siteRows.length > 0 && <Matrix rows={siteRows} names={names} website />}
        {aiRows.length > 0 && <Matrix rows={aiRows} names={names} website={false} />}
      </div>
      {links.size > 0 && <div className={styles.online}><SourceBreakdown answers={answers} /></div>}
      <PrintEvidence rows={siteRows} names={names} />
      <PrintEvidence rows={aiRows} names={names} />
      {recommendations.length > 0 && <section className={[styles.section, styles.plan].join(' ')}>
        <div className={styles.label}>GEO action plan</div>
        <h2>Recommended changes</h2>
        {recommendations.map((fix,i) => <div className={styles.fix} key={i}>
          <h3>{fix.title}</h3><div><p>{fix.evidence}</p>{fix.draft && <blockquote>{fix.draft}</blockquote>}</div>
        </div>)}
      </section>}
      <section className={styles.section}>
        <h2>Methodology</h2>
        {methods.map((m,i) => <div key={i}><p>{m.evidence}</p><p>{m.draft}</p></div>)}
        {website && <p>Website coverage measures phrase matches across the sampled pages. It cannot establish AI recommendations or citations.</p>}
        {aiRows.length > 0 && <p>Visibility is the share of recorded, nonempty answers that name a tracked brand. In structured shortlists only the provider field counts. Analyst notes and URLs are excluded. Multiple brands can appear together, so percentages can add up to more than 100%.</p>}
      </section>
    </article>
  )
}
