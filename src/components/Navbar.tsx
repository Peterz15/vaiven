import { useState, useEffect } from 'react'
import { Menu, X, Zap } from 'lucide-react'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'glass-strong shadow-lg shadow-black/20'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <a href="#" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-menta-500 to-menta-600 flex items-center justify-center shadow-lg shadow-menta-500/25 group-hover:shadow-menta-500/40 transition-shadow">
              <Zap className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-xl font-bold tracking-tight">
              Vai<span className="text-menta-400">vén</span>
            </span>
          </a>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-white/60 hover:text-white transition-colors">
              Características
            </a>
            <a href="#security" className="text-sm text-white/60 hover:text-white transition-colors">
              Seguridad
            </a>
            <a href="#simulator" className="text-sm text-white/60 hover:text-white transition-colors">
              Demo
            </a>
            <button className="px-5 py-2 rounded-full bg-menta-500 hover:bg-menta-400 text-petroleo-900 text-sm font-semibold transition-all hover:shadow-lg hover:shadow-menta-500/25 active:scale-95">
              Únete a la Beta
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 text-white/70 hover:text-white transition-colors"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden glass-strong animate-slide-up border-t border-white/5">
          <div className="px-4 py-4 space-y-3">
            <a href="#features" onClick={() => setMenuOpen(false)} className="block text-sm text-white/70 hover:text-white py-2">
              Características
            </a>
            <a href="#security" onClick={() => setMenuOpen(false)} className="block text-sm text-white/70 hover:text-white py-2">
              Seguridad
            </a>
            <a href="#simulator" onClick={() => setMenuOpen(false)} className="block text-sm text-white/70 hover:text-white py-2">
              Demo
            </a>
            <button className="w-full mt-2 px-5 py-2.5 rounded-full bg-menta-500 hover:bg-menta-400 text-petroleo-900 text-sm font-semibold transition-all active:scale-95">
              Únete a la Beta
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}
