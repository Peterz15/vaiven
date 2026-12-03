import { useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Features from './components/Features'
import Security from './components/Security'
import Footer from './components/Footer'
import BetaModal from './components/BetaModal'

export default function App() {
  const [betaOpen, setBetaOpen] = useState(false)
  const openBeta = () => setBetaOpen(true)

  return (
    <div id="top" className="min-h-screen bg-obsidian-900 text-cloud-100 overflow-x-clip">
      {/* Subtle radial glows (no heavy blur filter for mobile performance) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(640px circle at 82% 14%, rgba(59, 130, 246, 0.08), transparent 68%), radial-gradient(520px circle at 18% 42%, rgba(59, 130, 246, 0.04), transparent 70%)',
        }}
      />

      <div className="relative z-10">
        <Navbar />
        <main>
          <Hero onJoinBeta={openBeta} />
          <Features onJoinBeta={openBeta} />
          <Security />
        </main>
        <Footer onJoinBeta={openBeta} />
      </div>

      <BetaModal open={betaOpen} onClose={() => setBetaOpen(false)} />
    </div>
  )
}
