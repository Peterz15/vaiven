import { ArrowRight, Play } from 'lucide-react'
import PhoneSimulator from './PhoneSimulator'

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          {/* ── Left: Copy ── */}
          <div className="flex-1 text-center lg:text-left max-w-xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs text-menta-400 font-medium mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-menta-500 animate-pulse" />
              Fase 0 — Pre-lanzamiento Venezuela
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.1] tracking-tight mb-6">
              Pago Móvil, pero con{' '}
              <span className="bg-gradient-to-r from-dorado-light via-dorado to-dorado-dark bg-clip-text text-transparent">
                dólares
              </span>{' '}
              y con tus{' '}
              <span className="bg-gradient-to-r from-menta-400 to-menta-600 bg-clip-text text-transparent">
                amigos
              </span>
              .
            </h1>

            <p className="text-base sm:text-lg text-white/50 leading-relaxed mb-8 max-w-lg mx-auto lg:mx-0">
              Billetera dual Bs&nbsp;+&nbsp;USD. Envía dinero a cualquier{' '}
              <span className="text-menta-400 font-medium">@usuario</span> al instante con{' '}
              <span className="text-white font-semibold">0% de comisión</span>. Tu plata,
              tu control, tu privacidad.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center gap-3 justify-center lg:justify-start">
              <button className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-gradient-to-r from-menta-500 to-menta-600 text-petroleo-950 font-bold text-sm hover:brightness-110 active:scale-[0.97] transition-all shadow-lg shadow-menta-500/25 flex items-center justify-center gap-2">
                Únete a la Beta
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#simulator"
                className="w-full sm:w-auto px-7 py-3.5 rounded-full glass hover:bg-white/[0.08] text-sm font-medium transition-all flex items-center justify-center gap-2 text-white/70 hover:text-white"
              >
                <Play className="w-4 h-4" />
                Probar demo
              </a>
            </div>

            {/* Social proof */}
            <div className="flex items-center gap-4 mt-8 justify-center lg:justify-start">
              <div className="flex -space-x-2">
                {['😎', '👩‍🎨', '👨‍💻', '👨‍🍳'].map((e, i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full bg-white/10 border-2 border-petroleo-900 flex items-center justify-center text-xs"
                  >
                    {e}
                  </div>
                ))}
              </div>
              <div>
                <p className="text-sm font-semibold text-white">+200 pre-inscritos</p>
                <p className="text-xs text-white/40">esperando la beta</p>
              </div>
            </div>
          </div>

          {/* ── Right: Phone Simulator ── */}
          <div className="flex-shrink-0">
            <PhoneSimulator />
          </div>
        </div>
      </div>
    </section>
  )
}
