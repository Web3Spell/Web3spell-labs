'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowUpRight, ChevronDown, Printer } from 'lucide-react'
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

async function readReport(hash: string, signal: AbortSignal): Promise<Report> {
  const match = /^#report=([a-f0-9]{32})\.([A-Za-z0-9_-]{43})$/.exec(hash)
  if (!match) throw new Error('Invalid link')
  const response = await fetch('/benchmark-reports/' + match[1] + '.bin', { signal, cache: 'no-store' })
  if (!response.ok) throw new Error('Unavailable')
  const bytes = new Uint8Array(await response.arrayBuffer())
  const rawKey = atob(match[2].replaceAll('-', '+').replaceAll('_', '/') + '=')
  const key = await crypto.subtle.importKey('raw', Uint8Array.from(rawKey, c => c.charCodeAt(0)), 'AES-GCM', false, ['decrypt'])
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, key, bytes.slice(12))
  return JSON.parse(new TextDecoder().decode(plain))
}

function Source({ url }: { url: string }) {
  if (!/^https?:\/\//i.test(url) || !URL.canParse(url)) return null
  return <a href={url} target="_blank" rel="noreferrer">{new URL(url).hostname} ↗</a>
}

export default function Viewer({ example }: { example: Report }) {
  const [report, setReport] = useState<Report | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let request: AbortController
    function load() {
      request?.abort()
      request = new AbortController()
      const { signal } = request
      setFailed(false)
      if (!location.hash.startsWith('#report')) {
        setReport(example)
        return
      }
      setReport(null)
      readReport(location.hash, signal).then(data => {
        if (!signal.aborted) setReport(data)
      }).catch(() => {
        if (!signal.aborted) setFailed(true)
      })
    }
    load()
    window.addEventListener('hashchange', load)
    return () => {
      request.abort()
      window.removeEventListener('hashchange', load)
    }
  }, [example])

  if (!report) return (
    <div role="status" className={styles.message}>
      {failed ? <>Report unavailable. Check the full link or <Link href="/contact">contact Labs</Link>.</> : 'Opening report…'}
    </div>
  )

  const { topics, names, answers, pages } = report
  const count = topics?.filter(row => row.evidence[0]?.length).length
  const sample = report === example
  return (
    <article className={styles.report}>
      <header>
        <div>
          <div className={styles.label}>{sample ? 'Sample report' : 'Report'} · {new Date(report.date).toLocaleDateString('en-GB', { timeZone: 'UTC', dateStyle: 'medium' })}</div>
          <h1>{sample ? 'AI Search' : names[0]}<br /><em>{sample ? 'Benchmark' : 'AI Search Benchmark'}</em></h1>
          <p>{sample ? 'Explore how well our own website answers the questions buyers ask. Open each topic to check the evidence.' : report.headline}</p>
          <div className={styles.actions}>
            <Link className="hero-primary" href={sample ? '/ai-growth#request-audit' : '/contact'}>{sample ? 'Request your audit' : 'Discuss findings'} <ArrowUpRight size={16} /></Link>
            <button className="hero-secondary" onClick={() => window.print()}><Printer size={16} /> Print / PDF</button>
          </div>
        </div>
        <aside>
          <div className={styles.label}>{names[0]}</div>
          <strong>{topics ? count : answers.filter(a => a.answer).length}<small> / {topics?.length ?? answers.length}</small></strong>
          <p>{topics ? 'Buyer topics with a phrase match' : 'Recorded responses with an answer'}</p>
          <div className={styles.bars} aria-hidden="true">
            {(topics?.map(row => !!row.evidence[0]?.length) ?? answers.map(a => !!a.answer)).map((hit, index) =>
              <span key={index} data-hit={hit} />)}
          </div>
          <div>{topics ? pages?.[0] + ' readable pages · Website review' : 'AI answer review'}</div>
        </aside>
      </header>
      <section>
        {topics && <>
          <h2>Buyer questions</h2>
          <p>Matches show where a phrase appeared in the sampled pages. They can include navigation text and unrelated examples. AI mentions and citations require separate answer tests.</p>
          {sample && <blockquote>{report.headline}</blockquote>}
          {topics.map(row => (
            <details key={row.topic}>
              <summary>{row.topic}<span>{row.evidence[0]?.length ? 'Matched' : 'No match'}</span><ChevronDown size={18} /></summary>
              <h3>{row.question}</h3>
              {row.evidence.map((hits, index) => (
                <div key={index}>
                  <b>{names[index]}</b>
                  {hits.length === 0 && <p>{pages?.[index] ? 'No matching phrase in this sample.' : 'No readable pages.'}</p>}
                  {hits.map((hit, i) => <p key={i}>“{hit.excerpt.trim()}” <Source url={hit.url} /></p>)}
                </div>
              ))}
              <p><b>Suggested edit</b> · {row.edit}</p>
            </details>
          ))}
        </>}
        {answers.length > 0 && <>
          <h2>AI answers</h2>
          {answers.map((item, index) => (
            <details key={index}>
              <summary>{item.prompt}<span>{item.provider}</span><ChevronDown size={18} /></summary>
              <p>{item.date}</p>
              <p>{item.answer || 'No answer recorded.'}</p>
              {item.urls?.map((url, i) => <Source key={i} url={url} />)}
            </details>
          ))}
        </>}
        {!!report.fixes?.length && <h2>Recommended changes</h2>}
        {report.fixes?.map((fix, i) => <div key={i}><h3>{fix.title}</h3><p>{fix.evidence}</p><p>{fix.draft}</p></div>)}
      </section>
    </article>
  )
}
