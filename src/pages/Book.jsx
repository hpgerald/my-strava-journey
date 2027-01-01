import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { numOf, CHAPTERS } from '../lib/chapters.js'
import { MOUNTAINS } from '../lib/mountainList.js'
import Ngong from './Ngong.jsx'
import DetailFrame from '../components/DetailFrame.jsx'
import { BookContext } from '../components/BookContext.js'
import Home from './Home.jsx'
import YearInSport from './YearInSport.jsx'
import Sports from './Sports.jsx'
import Records from './Records.jsx'
import Where from './Where.jsx'
import Timeline from './Timeline.jsx'
import Goals from './Goals.jsx'
import Environment from './Environment.jsx'
import WhatItMeans from './WhatItMeans.jsx'
import Evidence, { EvidenceMethods } from './Evidence.jsx'
import Kilimanjaro from './Kilimanjaro.jsx'
import Hanang from './Hanang.jsx'
import Uluguru from './Uluguru.jsx'
import { useTable } from '../context/DataContext.jsx'
import { useSectionPaging } from '../lib/sections.js'
import { buildBookFacts } from '../lib/bookFacts.js'
import { assignLessons, LESSONS } from '../lib/vizLessons.jsx'
import { BOOK_INTROS } from '../lib/bookIntros.js'
import { BookIntro } from '../components/BookStory.jsx'
import { chem } from '../lib/chem.jsx'

// My Book: the whole site set as one sports memoir. Every chapter is the real
// page rendered in book mode (no site chrome, every chart at its final state),
// framed by a cover, a title page, contents, a prologue, six part openers, an
// epilogue and a note on the data. The same page prints to an A4 book; a PDF of
// it is rendered at deploy time and offered for download.
export const BOOK_TITLE = 'Showing Up'
export const BOOK_SUB = 'Seven years on foot, from my own log'
export const PDF_PATH = 'book/showing-up-gerald-tesha.pdf'

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const n0 = (v) => Math.round(v || 0).toLocaleString('en-US')
const fmtDay = (iso) => (iso ? `${parseInt(iso.slice(8, 10), 10)} ${MONTH[parseInt(iso.slice(5, 7), 10) - 1]} ${iso.slice(0, 4)}` : '')
const fmtShort = (iso) => (iso ? `${parseInt(iso.slice(8, 10), 10)} ${MON[parseInt(iso.slice(5, 7), 10) - 1]} ${iso.slice(0, 4)}` : '')
const fmtMonth = (iso) => (iso ? `${MONTH[parseInt(iso.slice(5, 7), 10) - 1]} ${iso.slice(0, 4)}` : '')
const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
const word = (n) => WORD[n] || String(n)

// the parts of the book and the chapters inside each, in the order of the site:
// the story, the mountains, the lessons, then the Record and its proof
const ch = (route) => { const c = CHAPTERS.find((x) => x.route === route); return [c.n, c.title] }
const PARTS = [
  { n: 'I', name: 'Part one', title: 'The story', line: 'Seven years in the order they happened, from the quiet first months to the year with no zero day.', chapters: [ch('/')] },
  { n: 'II', name: 'Part two', title: 'The mountains', line: 'Four mountains, told from my memory and from the line my watch drew on each.', chapters: MOUNTAINS.map((m) => ch(m.to)) },
  { n: 'III', name: 'Part three', title: 'The lessons', line: 'What I think seven years of logging have taught me.', chapters: [ch('/what-it-means')] },
  { n: 'IV', name: 'Part four', title: 'The Record', line: 'Each year on its own, my sports, my records, the places I went, the timeline, my goals and the climate.', chapters: ['/year-in-sport', '/sports', '/records', '/where', '/timeline', '/goals', '/environment'].map(ch) },
  { n: 'V', name: 'Part five', title: 'The proof', line: 'Thirteen things I believe about my habit, each one tested against the log.', chapters: [ch('/on-trial')] },
]

// glossary terms for measures this book never uses
const SKIP_TERMS = new Set(['Cadence', 'Heart-rate zones', 'Pace zones', 'Relative Effort score', 'Power zones'])

const jump = (id) => (e) => {
  e.preventDefault()
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// The cover's number column, set faint as part of the cover art: four
// numbers with their words, right-aligned, and "My Strava Journey" running
// down beside them on a hairline. Drawn as one image so it can sit back as far
// as the cover needs; its words are given in full to screen readers.
export function CoverSide({ rows }) {
  const pitch = 50.5
  return (
    <svg className="bk-cover__side" viewBox="0 0 160 190" role="img"
      aria-label={`${rows.map(([v, l]) => `${v} ${l}`).join(', ')}. My Strava Journey.`}>
      {rows.map(([v, l], i) => (
        <g key={l}>
          <text x="126" y={i * pitch + 20} textAnchor="end" className="bk-cover__sv">{v}</text>
          <text x="126" y={i * pitch + 36.5} textAnchor="end" className="bk-cover__sl">{l}</text>
        </g>
      ))}
      <line x1="136.5" x2="136.5" y1="3.5" y2="190" className="bk-cover__sr" />
      <text transform="translate(141.5 4) rotate(90)" className="bk-cover__sl bk-cover__sd">My Strava Journey</text>
    </svg>
  )
}

// The cover: every day from the first upload to the latest, wound into a spiral
// of one turn per year with 1 January at the top. A day out is a mark pointing
// outward, longer for more distance on foot; a day without leaves the thin
// calendar track bare, so the long silence reads as an empty stretch of track.
// The run of days still going is the only colour on the page.
const SP = { c: 540, r0: 66, ring: 48, min: 5, max: 29 }
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
const turnOf = (iso, y0) => {
  const y = +iso.slice(0, 4)
  const doy = (Date.parse(iso + 'T00:00:00Z') - Date.UTC(y, 0, 1)) / 86400000
  return (y - y0) + doy / (isLeap(y) ? 366 : 365)
}
const DAYMS = 86400000
const isoDay = (i) => new Date(i * DAYMS).toISOString().slice(0, 10)
const polar = (t, r) => {
  const a = 2 * Math.PI * t
  return [SP.c + r * Math.sin(a), SP.c - r * Math.cos(a)]
}
const radius = (t) => SP.r0 + SP.ring * t
const f1 = (v) => v.toFixed(1)

function track(t0, t1) {
  let d = ''
  const steps = Math.max(2, Math.ceil((t1 - t0) * 360))
  for (let k = 0; k <= steps; k++) {
    const t = t0 + ((t1 - t0) * k) / steps
    const [x, y] = polar(t, radius(t))
    d += `${k ? 'L' : 'M'}${f1(x)} ${f1(y)}`
  }
  return d
}

function SpiralYears({ F }) {
  const y0 = +F.firstISO.slice(0, 4)
  const y1 = +F.lastISO.slice(0, 4)
  const maxKm = Math.max(1, ...F.days.map((d) => d.km))
  const n = F.days.length
  const rings = {}
  let hot = ''
  F.days.forEach((d, k) => {
    if (!d.on) return
    const iso = isoDay(d.i)
    const t = turnOf(iso, y0)
    const r = radius(t)
    const len = SP.min + (SP.max - SP.min) * Math.sqrt(d.km / maxKm)
    const [xa, ya] = polar(t, r)
    const [xb, yb] = polar(t, r + len)
    const seg = `M${f1(xa)} ${f1(ya)}L${f1(xb)} ${f1(yb)}`
    if (k >= n - F.streak) hot += seg
    else {
      const ring = Math.floor(t)
      rings[ring] = (rings[ring] || '') + seg
    }
  })
  const tA = turnOf(F.firstISO, y0)
  const tB = turnOf(F.lastISO, y0)
  const tS0 = turnOf(F.silence.from, y0)
  const tS1 = turnOf(F.silence.to, y0)
  const [sx, sy] = polar(tA, radius(tA))
  const [ex, ey] = polar(tB, radius(tB))
  // mark width follows the length of one day of track on each turn
  const w = (ring) => Math.min(3.2, Math.max(0.7, (0.62 * 2 * Math.PI * radius(ring + 0.5)) / 365.25))
  const years = []
  for (let y = y0 + 1; y <= y1; y++) years.push(y)
  const months = [['Jan', 0], ['Apr', 0.25], ['Jul', 0.5], ['Oct', 0.75]]
  const rOut = radius(y1 - y0 + 1) + 12
  return (
    <svg className="bk-spiral" viewBox="0 0 1080 1080" role="img"
      aria-label={`A spiral of every day from ${fmtShort(F.firstISO)} to ${fmtShort(F.lastISO)}, one turn per year. ${n0(F.n)} outings, a ${n0(F.silence.len)} day gap with none, and the last ${n0(F.streak)} days all out.`}>
      <path d={track(tA, tB)} className="bk-spiral__track" />
      <path d={track(tS0 + 0.004, tS1 - 0.004)} id="bk-silence" className="bk-spiral__gap" />
      {Object.entries(rings).map(([ring, d]) => (
        <path key={ring} d={d} className="bk-spiral__ink" style={{ strokeWidth: w(+ring) }} />
      ))}
      <path d={hot} className="bk-spiral__hot" style={{ strokeWidth: w(y1 - y0) }} />
      {years.map((y) => {
        const r = radius(y - y0)
        return <text key={y} x={SP.c} y={SP.c - r + 16} textAnchor="middle" className="bk-spiral__yr">{y}</text>
      })}
      {months.map(([m, t]) => {
        const [x, y] = polar(t, rOut + 26)
        return <text key={m} x={f1(x)} y={f1(y + 6)} textAnchor="middle" className="bk-spiral__mo">{m}</text>
      })}
      <text className="bk-spiral__note" dy="-9">
        <textPath href="#bk-silence" startOffset="34%" textAnchor="middle">{n0(F.silence.len)}-day layoff</textPath>
      </text>
      <circle cx={f1(sx)} cy={f1(sy)} r="5" className="bk-spiral__dot" />
      <text x={f1(sx + 12)} y={f1(sy + 5)} className="bk-spiral__lab">{fmtShort(F.firstISO)}</text>
      <circle cx={f1(ex)} cy={f1(ey)} r="6" className="bk-spiral__end" />
    </svg>
  )
}

function Cover({ F }) {
  return (
    <section className="bk-cover" aria-label="Cover">
      <div className="bk-cover__top">
        <p className="bk-cover__a">Gerald Tesha</p>
        <p className="bk-cover__k">A data-driven memoir</p>
      </div>
      <figure className="bk-cover__fig">
        <SpiralYears F={F} />
        <figcaption className="bk-cover__cap">
          Every day since my first upload, one turn per year. A mark is a day out, longer for more km on foot.
          <span> Orange: the {n0(F.streak)}-day streak, still going.</span>
        </figcaption>
      </figure>
      <div className="bk-cover__base">
        <div className="bk-cover__tw"><h2 className="bk-cover__t">Showing up<span>.</span></h2></div>
        <CoverSide rows={[[n0(F.n), 'outings'], [n0(F.footKm), 'km on foot'], [n0(F.footElev), 'metres climbed'], [n0(F.streak), 'day streak']]} />
      </div>
    </section>
  )
}

// The title page: the title alone on its page, set on the golden section,
// with the author under it. The edition details have their own page after it.
function TitlePage() {
  return (
    <section className="bk-page bk-title" aria-label="Title page">
      <div className="bk-title__main">
        <p className="bk-title__t">Showing up<b>.</b></p>
        <p className="bk-title__s">{BOOK_SUB}</p>
      </div>
      <p className="bk-title__a">Gerald Tesha</p>
    </section>
  )
}

// The edition page: what this edition covers, where the numbers come from,
// how it was set, and the rights, in one quiet block at the foot of the page.
export function EditionPage({ rows, rights }) {
  return (
    <section className="bk-page bk-edition" aria-label="About this edition">
      <dl className="bk-edition__list">
        {rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <p className="bk-edition__c">{rights}</p>
    </section>
  )
}
const editionRows = (F) => [
  ['This edition', String(F.lastISO).slice(5) === '12-31' ? `The ${F.lastISO.slice(0, 4)} edition, closed on the last day of the year. It holds every activity I logged on Strava from ${fmtDay(F.firstISO)} to ${fmtDay(F.lastISO)}: ${n0(F.n)} of them.` : `Every activity I logged on Strava from ${fmtDay(F.firstISO)} to ${fmtDay(F.lastISO)}: ${n0(F.n)} of them. I print a new edition each time the data is refreshed.`],
  ['The numbers', 'Every number in this book comes from that log, and every chart is drawn from it. Distance and climb count only my four sports on foot: runs, walks, trail runs and hikes.'],
  ['Privacy', 'Activity names, Strava IDs and exact GPS points were taken out before publishing. Places are kept to country and region.'],
  ['The book', 'This book is my website, My Strava Journey, set as one volume. Annex A explains how it was made, and my contact details are on the page before the back cover.'],
  ['Type', 'Set in Archivo and Inter, both under the SIL Open Font License. A4, printed from the site with headless Chromium.'],
]
const RIGHTS = (y) => `© ${y} Gerald Tesha. All rights reserved. No part of this book may be copied or shared for sale without my written permission. Strava is a trademark of Strava, Inc. This is a personal project, not affiliated with or endorsed by Strava.`

function Contents() {
  return (
    <section className="bk-page bk-toc" aria-labelledby="bk-toc-t">
      <h2 id="bk-toc-t" className="bk-head">Contents</h2>
      <ol className="bk-toc__list">
        <li className="bk-toc__front"><a href="#/book" data-target="bk-howto" onClick={jump('bk-howto')}>How to read this book</a></li>
        <li className="bk-toc__front"><a href="#/book" data-target="bk-prologue" onClick={jump('bk-prologue')}>Prologue</a></li>
        {PARTS.map((p) => (
          <li key={p.n} className="bk-toc__part">
            <a href="#/book" data-target={`bk-part-${p.n}`} onClick={jump(`bk-part-${p.n}`)} className="bk-toc__pl"><span className="bk-toc__pn">{p.n}</span>{p.title}</a>
            <ol>
              {p.chapters.map(([num, t]) => (
                <li key={num}><a href="#/book" data-target={`bk-ch-${num}`} onClick={jump(`bk-ch-${num}`)}><span className="bk-toc__cn">{num}</span>{t}</a></li>
              ))}
            </ol>
          </li>
        ))}
        <li className="bk-toc__front"><a href="#/book" data-target="bk-epilogue" onClick={jump('bk-epilogue')}>Epilogue</a></li>
        <li className="bk-toc__front"><a href="#/book" data-target="bk-made" onClick={jump('bk-made')}><span className="bk-toc__an">Annex A</span>How this book was made</a></li>
        <li className="bk-toc__front"><a href="#/book" data-target="bk-notes" onClick={jump('bk-notes')}><span className="bk-toc__an">Annex B</span>About the data</a></li>
        <li className="bk-toc__front"><a href="#/book" data-target="bk-design" onClick={jump('bk-design')}><span className="bk-toc__an">Annex C</span>How the charts were drawn</a></li>
        <li className="bk-toc__front"><a href="#/book" data-target="bk-methods" onClick={jump('bk-methods')}><span className="bk-toc__an">Annex D</span>The methods behind the tests</a></li>
        <li className="bk-toc__front"><a href="#/book" data-target="bk-contact" onClick={jump('bk-contact')}>Get in touch</a></li>
      </ol>
    </section>
  )
}

function Prologue({ F }) {
  return (
    <section className="bk-page bk-prose" id="bk-prologue" aria-labelledby="bk-pro-t">
      <h2 id="bk-pro-t" className="bk-head">Prologue</h2>
      <p className="bk-lead">
        This habit nearly ended before it started. In my first months I logged {n0(F.beforeSilence)} outings, most of them runs on a treadmill.
        Then I stopped for {n0(F.silence.len)} days, from {fmtMonth(F.silence.from)} to {fmtMonth(F.silence.to)}.
      </p>
      <p>
        I had heard about Strava and wanted to give it a try, and the push to move came from Jocko Willink and his words, discipline equals freedom.
        The silence came when I changed jobs and moved from Arusha to Kilimanjaro, in the time of COVID-19. A medical check-up brought me back:
        it reminded me to move about 30 minutes a day.
      </p>
      <p>
        When I started again, I did not stop. Since {fmtMonth(F.habitISO)} I have been out on {n0(F.habitActive)} of {n0(F.habitDays)} days, and my longest layoff has been {word(F.maxAfter)} days.
        As I finish this edition, I am on a {n0(F.streak)}-day streak.
      </p>
      <p>
        This book is me going back through that record, all {n0(F.n)} activities of it.
      </p>
      <p>
        There are five parts: the story of the seven years, the four mountains, what I think it all means, the record in full, and last, the tests that check whether it is true.
        To everyone who gave me kudos along the way, <span lang="sw">asanteni sana</span>, thank you very much.
      </p>
    </section>
  )
}

// How to read this book: a short note before the prologue on how the pages
// work, what counts, and where the technical material sits.
function HowToRead({ F }) {
  return (
    <section className="bk-page bk-prose bk-howto" id="bk-howto" aria-labelledby="bk-howto-t">
      <h2 id="bk-howto-t" className="bk-head">How to read this book</h2>
      <p className="bk-lead">
        Each section opens with what I learned, in a few words. Then come the numbers that show it, the charts, and the longer story.
      </p>
      <p>
        Under most charts there is a short reading note that says what the chart shows and where to look first. How each chart was designed is
        gathered at the back, in Annex C, and the methods behind the tests in Part Five are in Annex D, so the story can be read without them.
      </p>
      <p>
        Distance and climb count only my four sports on foot: runs, walks, trail runs and hikes. Everything else I count as others. Those
        outings still count as outings and as days out, but they add no distance and no climb. A week runs from Sunday to Saturday, and a day
        out is any day with at least one outing.
      </p>
      <p>
        The numbers stop on {fmtDay(F.lastISO)}. The log keeps growing, and each new edition of this book is drawn again from the latest data,
        so a number here can differ a little from the one on the site a week later.
      </p>
    </section>
  )
}

function PartOpener({ p }) {
  return (
    <section className="bk-part" id={`bk-part-${p.n}`} aria-labelledby={`bk-part-${p.n}-t`}>
      <div className="bk-part__top">
        <p className="bk-part__k">{p.name}</p>
        <p className="bk-part__n" aria-hidden="true">{p.n}</p>
      </div>
      <div className="bk-part__foot">
        <h2 id={`bk-part-${p.n}-t`} className="bk-part__t">{p.title}</h2>
        <p className="bk-part__l">{p.line}</p>
        <ul className={`bk-part__ch${p.chapters.length > 6 ? ' bk-part__ch--cols' : ''}`}>
          {p.chapters.map(([num, t]) => <li key={num}><span>{num}</span>{t}</li>)}
        </ul>
      </div>
    </section>
  )
}

// a chapter opener for the pages that do not carry their own frame
function Opener({ number, title, subtitle, lede }) {
  return (
    <header className="bk-open">
      <p className="bk-open__k">Chapter <b>{Number(number)}</b></p>
      <span className="bk-open__n" aria-hidden="true">{number}</span>
      <h2 id={`bk-ch-${number}-t`} className="bk-open__t">{title}</h2>
      {lede ? <p className="bk-open__lede">{lede}</p> : null}
    </header>
  )
}

function Epilogue({ F }) {
  return (
    <section className="bk-page bk-prose" id="bk-epilogue" aria-labelledby="bk-epi-t">
      <h2 id="bk-epi-t" className="bk-head">Epilogue</h2>
      <p className="bk-lead">
        The last activity in this edition is from {fmtDay(F.lastISO)}. I am on a {n0(F.streak)}-day streak, and the habit that started in {F.habitISO.slice(0, 4)} has now lasted {n0(F.habitDays)} days.
      </p>
      <p>
        None of these totals came from one big effort. They came from {n0(F.n)} ordinary outings, most of them short, early in the morning or in the evening, on days like any other.
        The log will keep growing, and the next edition will have the new numbers.
      </p>
      <p>
        Added together, those outings come to {n0(F.hours)} hours on the move, {n0(F.footKm)} km on foot and {n0(F.footElev)} m of climbing,
        in {word(F.countries)} African countries and {n0(F.regions)} regions of Tanzania.
      </p>
      <p>
        <span lang="sw">Mvumilivu hula mbivu</span>, the patient one eats the ripe fruit. The biggest lesson in this book is a plain one: the days
        matter more than the distance. When the distance came back, the days were already there to build on.
        {F.goal && F.goal.met ? ' I reached my first target for this streak, 31 December 2026, without a zero day. The next is 31 December 2028.' : F.lastISO < '2027-01-01' ? ' My first target for this streak is 31 December 2026, without a zero day.' : ''}
      </p>
      <p>I will be out tomorrow.</p>
      <p className="bk-sign">Gerald Tesha</p>
    </section>
  )
}

// the weekly pipeline, step by step, as drawn in Annex A
const PIPE = [
  ['Strava', 'Every outing I record lands in my Strava account.'],
  ['MCP pull', 'Each week the latest activities come out through an MCP server, as one raw CSV.'],
  ['Build', 'Python scripts rebuild the activity log and every table derived from it.'],
  ['Privacy', 'Names, Strava IDs and exact GPS points are removed, and places are kept to country and region.'],
  ['Checks', 'The data rules, tests, accessibility and phone layouts are checked.'],
  ['Site', 'The site reads the tables in the browser and draws every chart from them.'],
  ['Book', 'The same pages print as this book, and I make a new PDF with each refresh.'],
]
const STACK = [
  ['Data source', 'My Strava activity history, pulled weekly through an MCP server'],
  ['Pipeline', 'Python, standard library only: rebuild, foot-only totals, derived tables, privacy pass'],
  ['Data store', `${32} CSV tables that every number comes from`],
  ['Site', 'React 18 and Vite 5, React Router with hash links, PapaParse to read the CSVs'],
  ['Charts', 'Drawn by hand in SVG and canvas, without a chart library'],
  ['Type and colour', 'Archivo and Inter on a simple grid, with Strava orange kept for the data'],
  ['Quality', 'Data validation, tests, an axe accessibility audit and layout checks at phone widths'],
  ['Hosting', 'GitHub Pages, from the repository github.com/hpgerald/my-strava-journey'],
  ['Book', 'The site printed through headless Chromium to an A4 PDF'],
]

function HowMade({ F }) {
  return (
    <section className="bk-page bk-made" id="bk-made" aria-labelledby="bk-made-t">
      <p className="bk-annex">Annex A</p>
      <h2 id="bk-made-t" className="bk-head">How this book was made</h2>
      <p className="bk-lead">
        This book started as a website, My Strava Journey, where I laid out my Strava history so anyone could read it. None of the figures are typed in by hand. They are all worked out from my activity log, which I refresh every week.
      </p>
      <div className="bk-made__cols">
        <div className="bk-prose">
          <p>
            Each week I pull my latest activities from Strava through an MCP server. MCP, the Model Context Protocol, is an open standard that lets an AI assistant connect to other tools and data. Here it connects to my Strava account and gives back every activity in one raw CSV file.
          </p>
          <p>
            A set of Python scripts then rebuilds everything from that file: the activity log, the totals on foot, the places, the streaks, the records and the tables behind each chart. Before anything is published, activity names, Strava IDs and exact GPS points are taken out. Then the checks run and the site goes live with the new numbers. This edition has {n0(F.n)} activities, up to {fmtDay(F.lastISO)}.
          </p>
          <p>
            I built it with Claude, Anthropic&rsquo;s AI model, helping with the code and the analysis. I decided the questions, the design and how it should read. Claude wrote the code, dug through the data and checked each number against the log before it went into the text.
          </p>
        </div>
        <dl className="bk-stack">
          {STACK.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </div>
      <h3 className="bk-made__h">The weekly pipeline</h3>
      <ol className="bk-pipe">
        {PIPE.map(([k, v], i) => (
          <li key={k}><span className="bk-pipe__n">{String(i + 1).padStart(2, '0')}</span><b>{k}</b><span>{v}</span></li>
        ))}
      </ol>
    </section>
  )
}

const CONTACTS = [
  ['Email', 'hpgerald@gmail.com', 'mailto:hpgerald@gmail.com'],
  ['Phone', '+255 763 453 400', 'tel:+255763453400'],
  ['LinkedIn', 'linkedin.com/in/gtesha', 'https://www.linkedin.com/in/gtesha/'],
  ['Strava', 'strava.com/athletes/gtesha', 'https://www.strava.com/athletes/gtesha'],
  ['GitHub', 'github.com/hpgerald', 'https://github.com/hpgerald'],
  ['Website', 'hpgerald.github.io/my-strava-journey', 'https://hpgerald.github.io/my-strava-journey/'],
]

function Contact() {
  return (
    <section className="bk-page bk-contact" id="bk-contact" aria-labelledby="bk-contact-t">
      <p className="bk-annex">The author</p>
      <h2 id="bk-contact-t" className="bk-contact__t">Get in touch.</h2>
      <p className="bk-lead">
        I am Gerald Tesha. I work in monitoring, evaluation and data, and this book is what I did with my own numbers.
        If you would like something like this made from your own data, or would like to work together, I will be happy to hear from you.
      </p>
      <dl className="bk-contact__list">
        {CONTACTS.map(([k, v, href]) => (
          <div key={k}><dt>{k}</dt><dd><a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}>{v}</a></dd></div>
        ))}
      </dl>
      <p className="bk-contact__note">Strava is a trademark of Strava, Inc. This is a personal project, not affiliated with or endorsed by Strava.</p>
    </section>
  )
}

function Notes({ glossary }) {
  return (
    <section className="bk-page bk-notes" id="bk-notes" aria-labelledby="bk-notes-t">
      <p className="bk-annex">Annex B</p>
      <h2 id="bk-notes-t" className="bk-head">About the data</h2>
      <div className="bk-notes__cols">
        <div>
          <h3>Where the numbers come from</h3>
          <p>Every activity comes from my Strava export: the date and time, sport, distance, moving and elapsed time, climb, heart-rate effort, kudos and PRs. Places come from each activity&rsquo;s GPS start point, kept only to country and region.</p>
          <p>Distance and climb only count the four sports on foot: runs, walks, trail runs and hikes. Everything else counts as other activities. Those still count as outings and days out, but they add no distance or climb, and I do not name them.</p>
          <p>A treadmill run is one that Strava marks as done indoors. Those have no GPS, so they never show up on a map and set almost no segment records.</p>
        </div>
        <dl className="bk-gloss">
          {glossary.filter((g) => !SKIP_TERMS.has(g.term)).map((g) => (
            <div key={g.term}><dt>{chem(g.term)}</dt><dd>{chem(g.definition)}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  )
}

// Annex C: how the charts were drawn. The chapter design notes and the design
// lesson under each chart are kept out of the story and gathered here, chapter
// by chapter, in the order they would have appeared. The lessons are read from
// the book itself once it has drawn, so the annex lists exactly the charts in it.
const chapterNote = (id) => { const n = id.replace('bk-ch-', ''); const c = CHAPTERS.find((x) => x.n === n); return c && BOOK_INTROS[c.route] ? BOOK_INTROS[c.route].design : '' }
function DesignNotes({ root }) {
  const [rows, setRows] = useState([])
  useEffect(() => {
    const el = root.current
    if (!el) return undefined
    let t = 0
    const read = () => {
      // every chapter in book order, with the lessons its charts carry
      const next = [...el.querySelectorAll('section.bk-ch')].map((sec) => {
        const keys = []
        sec.querySelectorAll('.bk-lesson > [data-k]:not([hidden])').forEach((o) => { if (!keys.includes(o.dataset.k)) keys.push(o.dataset.k) })
        return { id: sec.id, title: sec.querySelector('.bk-open__t')?.textContent || '', keys }
      }).filter((r) => r.keys.length || chapterNote(r.id))
      setRows((p) => (JSON.stringify(p) === JSON.stringify(next) ? p : next))
    }
    const run = () => { clearTimeout(t); t = setTimeout(read, 400) }
    const mo = new MutationObserver(run)
    mo.observe(el, { attributes: true, attributeFilter: ['hidden'], subtree: true, childList: true })
    run()
    return () => { mo.disconnect(); clearTimeout(t) }
  }, [root])
  return (
    <section className="bk-page bk-design" id="bk-design" aria-labelledby="bk-design-t">
      <p className="bk-annex">Annex C</p>
      <h2 id="bk-design-t" className="bk-head">How the charts were drawn</h2>
      <p className="bk-lead">
        The charts in this book follow a few plain rules. They are gathered here, chapter by chapter, with the reason behind each one and how
        to use it in your own work.
      </p>
      {rows.map((r) => (
        <div key={r.id} className="bk-design__ch">
          <h3 className="bk-design__h">{r.id ? <span>{Number(r.id.replace('bk-ch-', ''))}</span> : null}{r.title}</h3>
          {chapterNote(r.id) ? <p className="bk-design__intro">{chapterNote(r.id)}</p> : null}
          {r.keys.filter((k) => LESSONS[k]).map((k) => (
            <div key={k} className="bk-design__item">
              <h4 className="bk-design__lt">{LESSONS[k][0]}</h4>
              <div className="bk-design__lb"><p>{LESSONS[k][1]}</p><p className="bk-design__u"><b>In your own work.</b> {LESSONS[k][2]}</p></div>
            </div>
          ))}
        </div>
      ))}
    </section>
  )
}

function YearOpener({ y, partial }) {
  return (
    <div className="bk-year" id={`bk-year-${y}`}>
      <p className="bk-year__n">{y}</p>
      {partial ? <p className="bk-year__t">still running</p> : null}
    </div>
  )
}

export default function Book() {
  const activities = useTable('activities')
  const geo = useTable('activity_geo')
  const glossary = useTable('glossary')
  const { prev, next } = useSectionPaging('/book')
  const F = useMemo(() => (activities.length ? buildBookFacts(activities, geo) : null), [activities, geo])
  const years = useMemo(() => [...new Set(activities.map((a) => Number(a.year)).filter(Boolean))].sort((a, b) => a - b), [activities])
  const [pdf, setPdf] = useState(null)
  const bookRef = useRef(null)
  const pdfUrl = `${import.meta.env.BASE_URL}${PDF_PATH}`

  useEffect(() => {
    document.title = `My Book · ${BOOK_TITLE} · My Strava Journey`
    let live = true
    fetch(pdfUrl, { method: 'HEAD' }).then((r) => { if (live) setPdf(r.ok && !/text\/html/.test(r.headers.get('content-type') || '')) }).catch(() => live && setPdf(false))
    return () => { live = false }
  }, [pdfUrl])

  const frame = {
    crumbs: [{ label: 'Home', to: '/' }, { label: 'My Book' }],
    number: numOf('/book'),
    title: 'My Book',
    subtitle: 'The whole story, as a book',
    prev,
    next,
  }
  // each design lesson is taught once, under the first chart that can teach
  // it; the chapters fill in as their data arrives, so look again on change
  useEffect(() => {
    const root = bookRef.current
    if (!root) return undefined
    let t = 0
    const run = () => { clearTimeout(t); t = setTimeout(() => assignLessons(root), 120) }
    const mo = new MutationObserver((list) => { if (list.some((m) => [...m.addedNodes, ...m.removedNodes].some((n) => n.nodeType === 1 && !n.closest?.('.bk-lesson')))) run() })
    mo.observe(root, { childList: true, subtree: true })
    assignLessons(root)
    return () => { mo.disconnect(); clearTimeout(t) }
  }, [F])

  if (!F) return <DetailFrame {...frame} />

  return (
    <DetailFrame {...frame}>
      <div className="bk-bar">
        {pdf ? (
          <a className="bk-btn bk-btn--main" href={pdfUrl} download>Download the PDF</a>
        ) : null}
        <button type="button" className={`bk-btn${pdf ? '' : ' bk-btn--main'}`} onClick={() => window.print()}>{pdf ? 'Print this book' : 'Print or save as PDF'}</button>
        <p className="bk-bar__note">A4 book{pdf ? '' : ': choose Save as PDF in the print dialog'}. Figures to {fmtDay(F.lastISO)}.</p>
        <p className="bk-bar__note bk-bar__years">One year at a time: {years.map((y, i) => <span key={y}>{i ? ' · ' : ''}<Link to={`/book/${y}`}>{y}</Link></span>)}</p>
      </div>

      <BookContext.Provider value={{ bare: false }}>
        <article ref={bookRef} className="book" aria-label={`${BOOK_TITLE}, a book`}>
          <Cover F={F} />
          <TitlePage />
          <EditionPage rows={editionRows(F)} rights={RIGHTS(F.lastISO.slice(0, 4))} />
          <Contents />
          <HowToRead F={F} />
          <Prologue F={F} />

          <PartOpener p={PARTS[0]} />
          <section className="bk-ch bk-ch--parts" id={`bk-ch-${numOf('/')}`} aria-labelledby={`bk-ch-${numOf('/')}-t`}>
            <div className="container">
              <Opener number={numOf('/')} title="The Journey" subtitle="Seven years of one habit" />
              <BookIntro number={numOf('/')} />
            </div>
            <Home />
          </section>

          <PartOpener p={PARTS[1]} />
          <Kilimanjaro />
          <Hanang />
          <Uluguru />
          <Ngong />

          <PartOpener p={PARTS[2]} />
          <WhatItMeans />

          <PartOpener p={PARTS[3]} />
          <section className="bk-ch" id={`bk-ch-${numOf('/year-in-sport')}`} aria-labelledby={`bk-ch-${numOf('/year-in-sport')}-t`}>
            <div className="container">
              <Opener number={numOf('/year-in-sport')} title="Year in Sport" subtitle="One year at a time" />
              <BookIntro number={numOf('/year-in-sport')} />
            </div>
            {years.map((y) => (
              <div key={y} className="bk-yr">
                <YearOpener y={y} partial={y === years[years.length - 1] && F.lastISO.slice(5) < '12-31'} />
                <BookContext.Provider value={{ bare: true }}>
                  <YearInSport year={y} />
                </BookContext.Provider>
              </div>
            ))}
          </section>
          <Sports />
          <Records />
          <Where />
          <Timeline />
          <Goals />
          <Environment />

          <PartOpener p={PARTS[4]} />
          <BookContext.Provider value={{ bare: false, methodsApart: true }}>
            <Evidence />
          </BookContext.Provider>

          <Epilogue F={F} />
          <HowMade F={F} />
          <Notes glossary={glossary} />
          <DesignNotes root={bookRef} />
          <EvidenceMethods />
          <Contact />
          <section className="bk-back" aria-label="Back cover">
            <p className="bk-back__q"><span>{n0(F.n)} outings.</span> <span>{n0(F.footKm)} km on foot.</span> <span>One habit.</span></p>
            <p className="bk-back__a">{BOOK_TITLE} · Gerald Tesha</p>
          </section>
        </article>
      </BookContext.Provider>
    </DetailFrame>
  )
}
