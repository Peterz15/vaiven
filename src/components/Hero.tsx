import { ArrowRight } from 'lucide-react'
import PhoneSimulator from './PhoneSimulator'
import Button from './ui/Button'

interface HeroProps {
  onJoinBeta: () => void
}

export default function Hero({ onJoinBeta }: HeroProps) {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative pt-24 pb-20 sm:pt-28 sm:pb-24 md:pt-32 lg:pt-36 lg:pb-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-12 md:gap-14 lg:grid-cols-12 lg:gap-10">
          {/* ── Copy ── */}
          <div className="max-w-2xl lg:col-span-7 lg:max-w-none">
            <p className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-cloud-400">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-electric-500 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-electric-500" />
              </span>
              Beta cerrada
              <span className="h-px w-8 bg-white/20" aria-hidden="true" />
              Venezuela
            </p>

            <h1
              id="hero-title"
              className="mt-6 text-[2.125rem] font-extrabold leading-[1.04] tracking-[-0.035em] text-balance text-cloud-100 sm:mt-8 sm:text-5xl md:text-[3.5rem] lg:text-[4rem] xl:text-[4.5rem]"
            >
              Envía dinero a tus amigos <span className="text-electric-500">al instante</span>.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-pretty text-cloud-300 sm:mt-8 sm:text-lg lg:text-xl">
              Olvídate de pedir datos bancarios, perder tiempo y convierte cada pago en una historia en tu muro.
            </p>

            <div className="mt-8 flex items-center sm:mt-10">
              <Button className="w-full sm:w-auto" onClick={onJoinBeta}>
                Reserva tu @usuario
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </Button>
            </div>
          </div>

          {/* ── Live product ── */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <PhoneSimulator />
          </div>
        </div>
      </div>
    </section>
  )
}
