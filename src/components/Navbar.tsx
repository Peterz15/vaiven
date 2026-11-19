import { useState, useEffect } from 'react'
import { Menu, X } from 'lucide-react'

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
          ? 'bg-obsidian-900/80 backdrop-blur-md border-b border-white/[0.08] shadow-lg shadow-black/20'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <a
            href="#top"
            aria-label="Vaivén, inicio"
            className="flex items-center gap-2.5 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 rounded-lg"
          >
            <div className="w-9 h-9 rounded-xl bg-electric-500 flex items-center justify-center shadow-lg shadow-electric-500/20 group-hover:bg-electric-600 transition-colors">
              <span className="text-lg font-extrabold text-white leading-none">V</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-cloud-100">
              Vai<span className="text-electric-400">vén</span>
            </span>
          </a>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <a
              href="#features"
              className="text-sm text-cloud-400 hover:text-cloud-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 rounded"
            >
              Características
            </a>
            <a
              href="#security"
              className="text-sm text-cloud-400 hover:text-cloud-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 rounded"
            >
              Seguridad
            </a>
            <a
              href="#simulator"
              className="text-sm text-cloud-400 hover:text-cloud-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 rounded"
            >
              Demo
            </a>
            <button className="px-5 py-2 rounded-full bg-electric-600 hover:bg-electric-700 active:bg-electric-700 text-white text-sm font-bold transition-all shadow-lg shadow-electric-500/20 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400">
              Únete a la Beta
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuOpen}
            className="md:hidden p-2 text-cloud-300 hover:text-cloud-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 rounded-lg"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-obsidian-900/95 backdrop-blur-md animate-slide-up border-t border-white/[0.08]">
          <div className="px-4 py-4 space-y-3">
            <a
              href="#features"
              onClick={() => setMenuOpen(false)}
              className="block text-sm text-cloud-300 hover:text-cloud-100 py-2"
            >
              Características
            </a>
            <a
              href="#security"
              onClick={() => setMenuOpen(false)}
              className="block text-sm text-cloud-300 hover:text-cloud-100 py-2"
            >
              Seguridad
            </a>
            <a
              href="#simulator"
              onClick={() => setMenuOpen(false)}
              className="block text-sm text-cloud-300 hover:text-cloud-100 py-2"
            >
              Demo
            </a>
            <button className="w-full mt-2 px-5 py-2.5 rounded-full bg-electric-600 hover:bg-electric-700 active:bg-electric-700 text-white text-sm font-bold transition-all active:scale-95">
              Únete a la Beta
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}
