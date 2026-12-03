import { useCallback, useEffect, useRef, useState } from 'react'

export type NavSectionId = 'features' | 'security' | 'simulator'

const SECTION_IDS: readonly NavSectionId[] = ['features', 'security', 'simulator']
const HERO_TOP_THRESHOLD = 120

/**
 * Tracks the currently visible landing section via IntersectionObserver,
 * while keeping no link active at the top of the Hero until the user scrolls
 * into a section or explicitly clicks a navigation link (such as Demo).
 */
export function useScrollSpy() {
  const [activeSection, setActiveSection] = useState<NavSectionId | null>(null)
  const visibleRef = useRef<Set<NavSectionId>>(new Set())
  const manualLockRef = useRef<{ id: NavSectionId; until: number } | null>(null)

  const selectSection = useCallback((id: NavSectionId | null) => {
    if (id === null) {
      manualLockRef.current = null
      setActiveSection(null)
      return
    }
    manualLockRef.current = { id, until: Date.now() + 900 }
    setActiveSection(id)
  }, [])

  useEffect(() => {
    const computeActive = () => {
      const lock = manualLockRef.current
      if (lock && Date.now() < lock.until) return

      const visible = visibleRef.current
      if (visible.has('security')) {
        setActiveSection('security')
        return
      }
      if (visible.has('features')) {
        setActiveSection('features')
        return
      }

      // At the top of the Hero, keep no link active unless the user explicitly clicked Demo
      // (or on mobile where #simulator sits further down below the Hero copy).
      if (window.scrollY < HERO_TOP_THRESHOLD) {
        setActiveSection((current) => (current === 'simulator' && lock?.id === 'simulator' ? 'simulator' : null))
        return
      }

      if (visible.has('simulator') && window.innerWidth < 1024) {
        setActiveSection('simulator')
        return
      }

      setActiveSection((current) => (current === 'simulator' && lock?.id === 'simulator' ? 'simulator' : null))
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as NavSectionId
          if (entry.isIntersecting) visibleRef.current.add(id)
          else visibleRef.current.delete(id)
        }
        computeActive()
      },
      {
        rootMargin: '-22% 0px -58% 0px',
        threshold: 0,
      },
    )

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }

    const onScroll = () => {
      // Clear manual Demo lock once user scrolls back to the very top or down past Hero.
      const lock = manualLockRef.current
      if (lock && Date.now() >= lock.until) {
        if (window.scrollY < 40 && lock.id === 'simulator') {
          manualLockRef.current = null
        }
      }
      computeActive()
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return { activeSection, selectSection }
}
