import { useState, useEffect } from 'react'
import { Menu, X } from 'lucide-react'
import logoVaiven from '../assets/images/logo-vaiven.png'
import { useScrollSpy, type NavSectionId } from '../hooks/use-scroll-spy'

const NAV_LINKS: readonly { id: NavSectionId; href: string; label: string }[] = [
  { id: 'simulator', href: '#simulator', label: 'Demo' },
  { id: 'features', href: '#features', label: 'Características' },
  { id: 'security', href: '#security', label: 'Seguridad' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { activeSection, selectSection } = useScrollSpy()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  return (
    <nav
      aria-label="Navegación principal"
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-obsidian-900/80 backdrop-blur-md border-b border-white/[0.08] shadow-lg shadow-black/20'
          : 'bg-transparent'
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <a
            href="#top"
            aria-label="Vaivén, inicio"
            onClick={() => {
              selectSection(null)
              setMenuOpen(false)
            }}
            className="flex shrink-0 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400"
          >
            <img src={logoVaiven} alt="Vaivén" className="h-8 w-auto object-contain md:h-9" />
          </a>

          {/* Desktop Nav */}
          <div className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id
              return (
                <a
                  key={link.id}
                  href={link.href}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => selectSection(link.id)}
                  className={`relative inline-flex min-h-10 items-center rounded px-1 text-sm font-medium transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 ${
                    isActive
                      ? 'text-electric-500'
                      : 'text-cloud-400 hover:text-cloud-100 active:text-white'
                  }`}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute right-1 bottom-1 left-1 h-[2px] rounded-full bg-electric-500 transition-all duration-150 ease-out ${
                      isActive ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                    }`}
                  />
                </a>
              )
            })}
          </div>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-cloud-300 transition-colors duration-150 ease-out hover:bg-white/[0.06] hover:text-cloud-100 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" strokeWidth={1.75} /> : <Menu className="h-5 w-5" strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          id="mobile-nav-menu"
          className="animate-slide-up border-t border-white/[0.08] bg-obsidian-900/95 backdrop-blur-md md:hidden"
        >
          <div className="space-y-1 px-5 py-4 sm:px-8">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id
              return (
                <a
                  key={link.id}
                  href={link.href}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => {
                    selectSection(link.id)
                    setMenuOpen(false)
                  }}
                  className={`flex min-h-11 items-center justify-between rounded-lg px-2 text-sm font-medium transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 ${
                    isActive
                      ? 'bg-electric-tint text-electric-500'
                      : 'text-cloud-300 hover:bg-white/[0.05] hover:text-cloud-100 active:text-white'
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive && <span className="h-1.5 w-1.5 rounded-full bg-electric-500" aria-hidden="true" />}
                </a>
              )
            })}
          </div>
        </div>
      )}
    </nav>
  )
}
