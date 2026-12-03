import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { SpeedVignette, FeeVignette, PrivacyVignette } from './ChapterVignettes'
import Button from './ui/Button'

interface FeaturesProps {
  onJoinBeta: () => void
}

interface Chapter {
  id: string
  index: string
  kicker: string
  title: string
  body: string
  vignette: ReactNode
}

const CHAPTERS: readonly Chapter[] = [
  {
    id: 'instantaneo',
    index: '01',
    kicker: 'Instantáneo',
    title: 'Eliges a tu amigo, escribes el monto y ya llegó.',
    body: 'Sin números de cuenta, sin captures, sin esperar a que el banco confirme. El envío entre usuarios de Vaivén se asienta en menos de un segundo.',
    vignette: <SpeedVignette />,
  },
  {
    id: 'sin-comision',
    index: '02',
    kicker: 'Sin comisión',
    title: 'Lo que envías es exactamente lo que recibe.',
    body: 'Entre personas dentro de Vaivén, transferir no cuesta nada. Ni porcentaje, ni tarifa fija, ni letra pequeña.',
    vignette: <FeeVignette />,
  },
  {
    id: 'muro',
    index: '03',
    kicker: 'Privacidad social',
    title: 'Tus amigos ven la pizza. Nunca cuánto costó.',
    body: 'El muro social está reservado para la experiencia dentro de la app: muestra quién pagó a quién y la nota, jamás montos ni moneda.',
    vignette: <PrivacyVignette />,
  },
]

const ALSO: readonly { title: string; body: string }[] = [
  {
    title: 'Recarga y retira a tu banco',
    body: 'Cada operación se valida con un operador dedicado; las referencias duplicadas se rechazan solas.',
  },
  {
    title: 'Hecha para datos móviles',
    body: 'Liviana con conexión inestable. Si la red se cae a mitad de un pago, nunca se cobra dos veces.',
  },
  {
    title: 'Preparada para crecer',
    body: 'Hoy, pagos entre amigos en Beta cerrada. Después: dividir cuentas, pagar en comercios y conexión con bancos.',
  },
]

export default function Features({ onJoinBeta }: FeaturesProps) {
  return (
    <section
      id="features"
      aria-labelledby="features-title"
      className="relative scroll-mt-16 border-t border-white/[0.08] py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Editorial header */}
        <header className="grid grid-cols-1 gap-5 md:grid-cols-12 md:items-end md:gap-8 lg:gap-10">
          <div className="md:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric-400">
              Beta cerrada · ¿Por qué Vaivén?
            </p>
            <h2
              id="features-title"
              className="mt-3 text-3xl font-extrabold leading-[1.06] tracking-[-0.03em] text-balance text-cloud-100 sm:mt-4 sm:text-4xl lg:text-5xl"
            >
              Compartir con amigos no debería sentirse como un trámite.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-cloud-400 sm:text-base md:col-span-5 lg:col-span-4 lg:col-start-9">
            Estás explorando nuestra etapa de <span className="font-medium text-cloud-100">Beta cerrada</span>: tres
            decisiones de producto diseñadas para probarlas primero con tu círculo cercano.
          </p>
        </header>

        {/* Chapters: 1 col mobile, 6/6 tablet (md), 2/4/5 desktop (lg) */}
        <ol className="mt-12 sm:mt-16 lg:mt-20">
          {CHAPTERS.map((chapter) => (
            <li
              key={chapter.id}
              id={chapter.id}
              className="grid scroll-mt-24 grid-cols-1 gap-6 border-t border-white/[0.08] py-10 sm:gap-8 sm:py-16 md:grid-cols-12 md:items-center md:gap-8 lg:items-start lg:gap-10 lg:py-20"
            >
              <p
                aria-hidden="true"
                className="hidden text-6xl font-extrabold leading-none tracking-tighter tabular-nums text-white/[0.09] lg:col-span-2 lg:block lg:text-8xl"
              >
                {chapter.index}
              </p>
              <div className="md:col-span-6 lg:col-span-4">
                <div className="flex items-baseline gap-3">
                  <span
                    aria-hidden="true"
                    className="text-sm font-bold tabular-nums text-white/25 lg:hidden"
                  >
                    {chapter.index}
                  </span>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric-400">
                    {chapter.kicker}
                  </p>
                </div>
                <h3 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-balance text-cloud-100 sm:text-3xl">
                  {chapter.title}
                </h3>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-cloud-400 sm:mt-5 sm:text-base">
                  {chapter.body}
                </p>
              </div>
              <div className="md:col-span-6 lg:col-span-5 lg:col-start-8">{chapter.vignette}</div>
            </li>
          ))}
        </ol>

        {/* Secondary benefits as a quiet text row */}
        <div className="grid grid-cols-1 gap-6 border-t border-white/[0.08] pt-10 sm:gap-8 sm:pt-12 lg:grid-cols-12 lg:gap-10">
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-cloud-400 lg:col-span-2 lg:pt-1">
            Y además
          </h3>
          <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:col-span-10 lg:grid-cols-3">
            {ALSO.map((item) => (
              <div key={item.title}>
                <dt className="text-base font-semibold text-cloud-100">{item.title}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-cloud-400">{item.body}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Closed beta bridge CTA */}
        <div className="mt-12 flex flex-col items-start justify-between gap-6 border-t border-white/[0.08] pt-8 sm:mt-16 sm:pt-10 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric-400">
              Acceso anticipado · Beta cerrada
            </p>
            <p className="mt-2 text-base font-semibold tracking-tight text-cloud-100 sm:text-lg">
              Abrimos cupos por lotes para los primeros grupos de amigos en Venezuela.
            </p>
          </div>
          <Button className="w-full shrink-0 sm:w-auto" onClick={onJoinBeta}>
            Únete a la Beta
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  )
}
