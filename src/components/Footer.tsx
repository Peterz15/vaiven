import { ArrowRight } from 'lucide-react'
import logoVaiven from '../assets/images/logo-vaiven.png'
import Button from './ui/Button'

interface FooterProps {
  onJoinBeta: () => void
}

const CURRENT_YEAR = new Date().getFullYear()

type PhaseStatus = 'current' | 'upcoming'

const PHASES: readonly { label: string; title: string; status: PhaseStatus }[] = [
  { label: 'Hoy', title: 'Demo interactiva', status: 'current' },
  { label: 'Próximo', title: 'Lista de espera', status: 'upcoming' },
  { label: 'Luego', title: 'Beta cerrada', status: 'upcoming' },
  { label: 'Después', title: 'Comercios y bancos', status: 'upcoming' },
]

export default function Footer({ onJoinBeta }: FooterProps) {
  return (
    <footer className="relative border-t border-white/[0.08] bg-obsidian-950/60">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24 lg:py-28">
        {/* Closing CTA */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-end md:gap-10">
          <h2 className="text-3xl font-extrabold leading-[1.06] tracking-[-0.03em] text-balance text-cloud-100 sm:text-4xl md:col-span-8 lg:text-5xl xl:text-6xl">
            La beta abre por invitación. <span className="text-cloud-300">Guarda tu lugar.</span>
          </h2>
          <div className="md:col-span-4 md:justify-self-end">
            <Button className="w-full sm:w-auto" onClick={onJoinBeta}>
              Reserva tu @usuario
              <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </Button>
          </div>
        </div>

        {/* Roadmap timeline: vertical on mobile/sm, 4-col horizontal on tablet (md) & desktop */}
        <div className="mt-16 sm:mt-20 lg:mt-24">
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-cloud-300">Hoja de ruta</h3>
          <ol className="mt-8 grid grid-cols-1 md:grid-cols-4">
            {PHASES.map((phase) => {
              const current = phase.status === 'current'
              return (
                <li
                  key={phase.label}
                  aria-current={current ? 'step' : undefined}
                  className={`relative border-l pb-8 pl-6 last:pb-0 md:border-t md:border-l-0 md:pt-6 md:pr-6 md:pb-0 md:pl-0 ${current ? 'border-electric-500' : 'border-white/10'
                    }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-0 -left-[5px] h-2.5 w-2.5 rounded-full md:-top-[5px] md:left-0 ${current ? 'bg-electric-500 ring-4 ring-electric-500/20' : 'bg-obsidian-600'
                      }`}
                  />
                  <p
                    className={`text-xs font-semibold uppercase tracking-[0.16em] ${current ? 'text-electric-400' : 'text-cloud-400'
                      }`}
                  >
                    {phase.label}
                  </p>
                  <p className="mt-2 text-base font-semibold text-cloud-100">{phase.title}</p>
                </li>
              )
            })}
          </ol>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 flex flex-col items-start gap-5 border-t border-white/[0.08] pt-8 sm:mt-20 md:flex-row md:items-center md:justify-between">
          <a
            href="#top"
            aria-label="Vaivén, volver arriba"
            className="inline-flex min-h-10 items-center rounded-lg opacity-90 transition-opacity duration-150 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400"
          >
            <img src={logoVaiven} alt="Vaivén" className="h-6 w-auto object-contain" />
          </a>
          <p className="text-xs text-cloud-300">En construcción — La red social de pagos de Venezuela</p>
          <p className="text-xs text-cloud-300">© {CURRENT_YEAR} Vaivén. Hecho en 🇻🇪</p>
        </div>
      </div>
    </footer>
  )
}
