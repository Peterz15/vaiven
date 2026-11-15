import { Zap } from 'lucide-react'

const phases = [
  { label: 'Fase 0', title: 'Landing & Pitch', status: 'current' as const },
  { label: 'Fase 1', title: 'Backend Core & Ledger', status: 'upcoming' as const },
  { label: 'Fase 2', title: 'Auth, P2P & Admin', status: 'upcoming' as const },
  { label: 'Fase 3', title: 'Frontend PWA', status: 'upcoming' as const },
  { label: 'Fase 4', title: 'Beta Cerrada', status: 'upcoming' as const },
]

export default function Footer() {
  return (
    <footer className="py-16 relative">
      {/* Divider */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Roadmap */}
        <div className="mb-16">
          <p className="text-center text-sm font-semibold text-white/40 uppercase tracking-wider mb-8">
            Roadmap del Proyecto
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {phases.map((phase, i) => (
              <div key={i} className="flex items-center gap-3">
                <div
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                    phase.status === 'current'
                      ? 'bg-menta-500/20 text-menta-400 ring-1 ring-menta-500/30 shadow-lg shadow-menta-500/10'
                      : 'glass text-white/30'
                  }`}
                >
                  <span className="font-bold">{phase.label}</span>
                  <span className="hidden sm:inline text-white/40 ml-1.5">— {phase.title}</span>
                </div>
                {i < phases.length - 1 && (
                  <div className="w-6 h-px bg-white/10 hidden sm:block" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-8 border-t border-white/[0.06]">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-menta-500 to-menta-600 flex items-center justify-center shadow-lg shadow-menta-500/20">
              <Zap className="w-4 h-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-lg font-bold tracking-tight">
              Vai<span className="text-menta-400">vén</span>
            </span>
          </div>

          {/* Status */}
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-menta-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-menta-500" />
            </span>
            <span className="text-xs text-white/40">
              Fase 0: Pre-Desarrollo — Construyendo el futuro de los pagos en Venezuela
            </span>
          </div>

          {/* Copyright */}
          <p className="text-xs text-white/25">
            © {new Date().getFullYear()} Vaivén. Hecho en 🇻🇪
          </p>
        </div>
      </div>
    </footer>
  )
}
