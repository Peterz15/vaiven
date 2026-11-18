import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Features from './components/Features'
import Security from './components/Security'
import Footer from './components/Footer'

export default function App() {
  return (
    <div id="top" className="min-h-screen bg-obsidian-900 text-cloud-100 overflow-x-hidden">
      {/* Subtle radial glow (no heavy blur filter for mobile performance) */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(600px circle at 85% 10%, rgba(255, 192, 26, 0.06), transparent 70%)',
        }}
      />

      <div className="relative z-10">
        <Navbar />
        <Hero />
        <Features />
        <Security />
        <Footer />
      </div>
    </div>
  )
}
