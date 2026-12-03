import { useCallback, useEffect, useRef, useState } from 'react'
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
  const prevOverflowRef = useRef<string | null>(null)
  const { activeSection, selectSection } = useScrollSpy()

  const unlockBodyScroll = useCallback(() => {
    if (prevOverflowRef.current !== null) {
      document.body.style.overflow = prevOverflowRef.current
      prevOverflowRef.current = null
    }
  }, [])

  const closeMenu = useCallback(() => {
    unlockBodyScroll()
    setMenuOpen(false)
  }, [unlockBodyScroll])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    prevOverflowRef.current = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenu()
    }
    const onResize = () => {
      if (window.innerWidth >= 768) closeMenu()
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onResize)

    return () => {
      unlockBodyScroll()
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onResize)
    }
  }, [menuOpen, closeMenu, unlockBodyScroll])

  return (
    <>
      <nav
        aria-label="Navegación principal"
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          menuOpen
            ? 'bg-obsidian-900 border-b border-white/[0.08]'
            : scrolled
              ? 'bg-obsidian-900/85 backdrop-blur-md border-b border-white/[0.08] shadow-lg shadow-black/20'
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
                closeMenu()
              }}
              className="flex min-h-11 shrink-0 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400"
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
                    className={`relative inline-flex min-h-11 items-center rounded px-1 text-sm font-medium transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 ${
                      isActive
                        ? 'text-electric-500'
                        : 'text-cloud-300 hover:text-white active:text-white'
                    }`}
                  >
                    {link.label}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute right-1 bottom-1.5 left-1 h-[2px] rounded-full bg-electric-500 transition-all duration-150 ease-out ${
                        isActive ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                      }`}
                    />
                  </a>
                )
              })}
            </div>

            {/* Mobile hamburger (44x44 touch target) */}
            <button
              type="button"
              onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-cloud-100 transition-colors duration-150 ease-out hover:bg-white/[0.08] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 md:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" strokeWidth={1.75} /> : <Menu className="h-5 w-5" strokeWidth={1.75} />}
            </button>
          </div>
        </div>

        {/* Mobile menu panel */}
        {menuOpen && (
          <div
            id="mobile-nav-menu"
            className="animate-slide-up border-t border-white/[0.08] bg-obsidian-900 md:hidden"
          >
            <div className="space-y-1.5 px-5 py-5 sm:px-8">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={() => {
                      selectSection(link.id)
                      closeMenu()
                    }}
                    className={`flex min-h-12 items-center justify-between rounded-xl px-3 text-base font-medium transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 ${
                      isActive
                        ? 'bg-electric-tint text-electric-500'
                        : 'text-cloud-100 hover:bg-white/[0.06] active:bg-white/[0.08]'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && <span className="h-2 w-2 rounded-full bg-electric-500" aria-hidden="true" />}
                  </a>
                )
              })}
            </div>
          </div>
        )}
      </nav>

      {/* Uniform dark backdrop isolating mobile menu from the demo underneath */}
      {menuOpen && (
        <div
          aria-hidden="true"
          onClick={closeMenu}
          className="animate-fade-in fixed inset-0 top-16 z-40 bg-obsidian-950/90 backdrop-blur-md md:hidden"
        />
      )}
    </>
  )
}
