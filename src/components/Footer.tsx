const CURRENT_YEAR = new Date().getFullYear()

const phases = [
  { label: 'Fase 0', title: 'Landing & Pitch', status: 'current' as const },
  { label: 'Fase 1', title: 'Backend Core & Ledger', status: 'upcoming' as const },
  { label: 'Fase 2', title: 'Auth, P2P & Admin', status: 'upcoming' as const },
  { label: 'Fase 3', title: 'Frontend PWA', status: 'upcoming' as const },
  { label: 'Fase 4', title: 'Beta Cerrada', status: 'upcoming' as const },
]

export default function Footer() {
  return (
    <footer className="py-16 relative bg-navy-950/60">
      {/* Divider */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Roadmap */}
        <div className="mb-16">
          <p className="text-center text-sm font-semibold text-cloud-400 uppercase tracking-wider mb-8">
            Roadmap del Proyecto
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {phases.map((phase, i) => (
              <div key={i} className="flex items-center gap-3">
                <div
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                    phase.status === 'current'
                      ? 'bg-sun-500/15 text-sun-500 ring-1 ring-sun-500/35 shadow-lg shadow-sun-500/10'
                      : 'surface text-cloud-400'
                  }`}
                >
                  <span className="font-bold">{phase.label}</span>
                  <span className="hidden sm:inline text-cloud-300 ml-1.5">— {phase.title}</span>
                </div>
                {i < phases.length - 1 && (
                  <div className="w-6 h-px bg-white/10 hidden sm:block" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-8 border-t border-white/[0.08]">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sun-500 flex items-center justify-center shadow-lg shadow-sun-500/20">
              <span className="text-base font-extrabold text-navy-900 leading-none">V</span>
            </div>
            <span className="text-lg font-bold tracking-tight text-cloud-100">
              Vai<span className="text-sun-500">vén</span>
            </span>
          </div>

          {/* Status */}
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sun-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-sun-500" />
            </span>
            <span className="text-xs text-cloud-400">
              Fase 0: Pre-Desarrollo — Construyendo el futuro de los pagos en Venezuela
            </span>
          </div>

          {/* Copyright */}
          <p className="text-xs text-cloud-400">
            © {CURRENT_YEAR} Vaivén. Hecho en 🇻🇪
          </p>
        </div>
      </div>
    </footer>
  )
}
