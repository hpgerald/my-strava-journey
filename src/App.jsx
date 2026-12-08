import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useParams } from 'react-router-dom'

function OldYear() {
  const { year } = useParams()
  return <Navigate to={`/year-in-sport/${year}`} replace />
}
import ScrollToTop from './components/ScrollToTop.jsx'
import TitleManager from './components/TitleManager.jsx'
import SmoothScroll from './motion/SmoothScroll.jsx'
import Preloader from './motion/Preloader.jsx'
import PageTransition from './motion/PageTransition.jsx'
import Home from './pages/Home.jsx'

// The front page ships in the first script; every other chapter loads its own
// code when it is first opened, so the first visit downloads and runs less.
const YearInSport = lazy(() => import('./pages/YearInSport.jsx'))
const YearBook = lazy(() => import('./pages/YearBook.jsx'))
const Sports = lazy(() => import('./pages/Sports.jsx'))
const Records = lazy(() => import('./pages/Records.jsx'))
const Where = lazy(() => import('./pages/Where.jsx'))
const Timeline = lazy(() => import('./pages/Timeline.jsx'))
const Goals = lazy(() => import('./pages/Goals.jsx'))
const Environment = lazy(() => import('./pages/Environment.jsx'))
const WhatItMeans = lazy(() => import('./pages/WhatItMeans.jsx'))
const Evidence = lazy(() => import('./pages/Evidence.jsx'))
const Book = lazy(() => import('./pages/Book.jsx'))
const BookReader = lazy(() => import('./pages/BookReader.jsx'))
// an old link to a year's book opens that book in the reader
function YearToReader() { const { year } = useParams(); return <Navigate to={`/book?y=${year}`} replace /> }
const Kilimanjaro = lazy(() => import('./pages/Kilimanjaro.jsx'))
const Hanang = lazy(() => import('./pages/Hanang.jsx'))
const Uluguru = lazy(() => import('./pages/Uluguru.jsx'))
const Ngong = lazy(() => import('./pages/Ngong.jsx'))
const Data = lazy(() => import('./pages/Data.jsx'))
const About = lazy(() => import('./pages/About.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

export default function App() {
  return (
    <>
      <SmoothScroll />
      <ScrollToTop />
      <TitleManager />
      <Preloader />
      <PageTransition />
      <Suspense fallback={<div className="route-wait" />}>
      <Routes>
        <Route path="/" element={<Home />} />

        {/* Year in Sport report; /year-in-sport/:year deep-links a year. The old
            /numbers addresses still work, for links shared before the rename */}
        <Route path="/year-in-sport" element={<YearInSport />} />
        <Route path="/year-in-sport/:year" element={<YearInSport />} />
        <Route path="/numbers" element={<Navigate to="/year-in-sport" replace />} />
        <Route path="/numbers/:year" element={<OldYear />} />

        {/* Section detail pages (Phase 5) */}
        <Route path="/sports" element={<Sports />} />
        <Route path="/sports/:sportId" element={<Navigate to="/sports?s=sp-each" replace />} />
        <Route path="/records" element={<Records />} />
        <Route path="/where" element={<Where />} />
        <Route path="/where/:placeId" element={<Navigate to="/where?s=wh-places" replace />} />
        <Route path="/rhythm" element={<Navigate to="/" replace />} />
        <Route path="/gear" element={<Navigate to="/" replace />} />

        {/* Timeline + What it means (Phase 7) */}
        <Route path="/timeline" element={<Timeline />} />
        <Route path="/goals" element={<Goals />} />
        <Route path="/environment" element={<Environment />} />
        <Route path="/what-it-means" element={<WhatItMeans />} />
        <Route path="/on-trial" element={<Evidence />} />
        {/* My Book: the reader, and the full books the PDFs are printed from */}
        <Route path="/book" element={<BookReader />} />
        <Route path="/book/full" element={<Book />} />
        <Route path="/book/:year/full" element={<YearBook />} />
        <Route path="/book/:year" element={<YearToReader />} />

        {/* The mountain chapters */}
        <Route path="/kilimanjaro" element={<Kilimanjaro />} />
        <Route path="/hanang" element={<Hanang />} />
        <Route path="/uluguru" element={<Uluguru />} />
        <Route path="/ngong" element={<Ngong />} />

        {/* Data + About (Phase 8) */}
        <Route path="/data" element={<Data />} />
        <Route path="/about" element={<About />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
    </>
  )
}
