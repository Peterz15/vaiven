import { ArrowRight } from 'lucide-react'
import PhoneSimulator from './PhoneSimulator'

const benefits = [
  'Envío en menos de 1 segundo',
  '0% de comisión entre amigos',
  'Muro social sin mostrar montos',
] as const

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          {/* ── Left: Copy ── */}
          <div className="flex-1 text-center lg:text-left max-w-xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full badge-electric text-xs font-medium mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-electric-500 animate-pulse" />
              Beta cerrada · Venezuela
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.1] tracking-tight text-cloud-100 mb-6">
              Envía dinero a tus amigos{' '}
              <span className="text-electric-400">al instante</span> y sin comisiones.
            </h1>

            <p className="text-base sm:text-lg text-cloud-400 leading-relaxed mb-8 max-w-lg mx-auto lg:mx-0">
              Olvídate de pedir datos bancarios ni enviar captures. Eliges a tu amigo,
              escribes el monto y el dinero llega en menos de un segundo.
            </p>

            {/* Primary CTA only */}
            <div className="flex items-center justify-center lg:justify-start">
              <button className="w-full sm:w-auto btn-primary">
                Únete a la Beta
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* 3 short benefits */}
            <ul className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-sm text-cloud-300">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-electric-500" aria-hidden="true" />
                  {benefit}
                </li>
              ))}
            </ul>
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
