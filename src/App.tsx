import { MotionConfig } from 'motion/react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { BrandMark } from './components/BrandMark'
import { Layout } from './components/Layout'
import { ScrollToTop } from './components/ScrollToTop'
import { DiaryProvider, useDiary } from './context/DiaryContext'
import { needsOnboarding } from './lib/onboardingGate'
import { Diary } from './pages/Diary'
import { Landing } from './pages/Landing'
import { Onboarding } from './pages/Onboarding'
import { Progress } from './pages/Progress'
import { ThisWeek } from './pages/ThisWeek'
import { Vision } from './pages/Vision'
import { WeekDetail } from './pages/WeekDetail'

function BootScreen() {
  return (
    <div className="boot">
      <BrandMark />
      <p className="muted">Opening your pages…</p>
    </div>
  )
}

function Gate() {
  const { ready, meta, vision } = useDiary()
  const startNeeded = needsOnboarding(meta, vision)

  return (
    <Routes>
      <Route path="/welcome" element={<Landing />} />
      {!ready ? (
        <Route path="*" element={<BootScreen />} />
      ) : (
        <>
          <Route path="/onboarding" element={<Onboarding />} />
          {startNeeded ? (
            <>
              <Route path="/" element={<Landing />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </>
          ) : (
            <>
              <Route element={<Layout />}>
                <Route path="/" element={<ThisWeek />} />
                <Route path="/diary" element={<Diary />} />
                <Route path="/diary/:weekId" element={<WeekDetail />} />
                <Route path="/progress" element={<Progress />} />
                <Route path="/vision" element={<Vision />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </>
          )}
        </>
      )}
    </Routes>
  )
}

export default function App() {
  return (
    <DiaryProvider>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <ScrollToTop />
          <Gate />
        </BrowserRouter>
      </MotionConfig>
    </DiaryProvider>
  )
}
