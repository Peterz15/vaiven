import { ArrowUpRight, Check, Lock } from 'lucide-react'
import { formatMoney } from '../lib/money'

const FRAME = 'rounded-2xl border border-white/[0.08] bg-obsidian-850/60 p-5 sm:p-6 lg:p-8'

/** "0,42 s" from integer milliseconds (no floats). */
function formatSeconds(ms: number): string {
  const whole = Math.floor(ms / 1000)
  const hundredths = Math.floor((ms % 1000) / 10)
  return `${whole},${String(hundredths).padStart(2, '0')} s`
}

const SPEED_STEPS: readonly { ms: number; label: string }[] = [
  { ms: 0, label: 'Eliges a @jose' },
  { ms: 420, label: 'Escribes Bs. 300 y confirmas' },
  { ms: 810, label: 'Llegó. @jose ya lo tiene' },
]

export function SpeedVignette() {
  return (
    <div className={FRAME}>
      <ol className="relative space-y-6 before:absolute before:top-2 before:bottom-2 before:left-[5px] before:w-px before:bg-white/10">
        {SPEED_STEPS.map((step, i) => {
          const last = i === SPEED_STEPS.length - 1
          return (
            <li key={step.ms} className="relative flex items-baseline justify-between gap-4 pl-7">
              <span
                aria-hidden="true"
                className={`absolute top-1.5 left-0 h-[11px] w-[11px] rounded-full border-2 ${
                  last ? 'border-electric-500 bg-electric-500' : 'border-obsidian-600 bg-obsidian-900'
                }`}
              />
              <span className={`text-sm ${last ? 'font-semibold text-cloud-100' : 'text-cloud-300'}`}>{step.label}</span>
              <span className={`shrink-0 text-sm tabular-nums ${last ? 'font-semibold text-electric-400' : 'text-cloud-400'}`}>
                {formatSeconds(step.ms)}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

const FEE_EXAMPLE_MINOR = 1_450_00

export function FeeVignette() {
  return (
    <div className={FRAME}>
      <p className="text-6xl font-extrabold leading-none tracking-tighter tabular-nums text-cloud-100 sm:text-7xl">
        0<span className="text-electric-400">%</span>
      </p>
      <dl className="mt-8 divide-y divide-white/[0.08] border-t border-white/[0.08] text-sm">
        <div className="flex justify-between gap-4 py-3">
          <dt className="text-cloud-400">Envías</dt>
          <dd className="tabular-nums text-cloud-300">{formatMoney(FEE_EXAMPLE_MINOR)}</dd>
        </div>
        <div className="flex justify-between gap-4 py-3">
          <dt className="text-cloud-400">Comisión</dt>
          <dd className="tabular-nums font-semibold text-electric-400">{formatMoney(0)}</dd>
        </div>
        <div className="flex justify-between gap-4 py-3">
          <dt className="text-cloud-400">Recibe tu amigo</dt>
          <dd className="tabular-nums font-semibold text-cloud-100">{formatMoney(FEE_EXAMPLE_MINOR)}</dd>
        </div>
      </dl>
    </div>
  )
}

/* Privacy guarantee vignette — keeps the social wall experience reserved for the interactive demo. */
const PRIVACY_RULES: readonly { label: string; value: string }[] = [
  { label: 'Montos y moneda', value: 'Nunca visibles' },
  { label: 'Audiencia por defecto', value: 'Solo amigos en común' },
  { label: 'Modo privado', value: 'Disponible en cada envío' },
]

export function PrivacyVignette() {
  return (
    <div className={FRAME}>
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-electric-400">
        <Lock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        Privacidad por diseño
      </div>
      <dl className="mt-6 divide-y divide-white/[0.08] border-y border-white/[0.08] text-sm">
        {PRIVACY_RULES.map((rule) => (
          <div key={rule.label} className="flex items-baseline justify-between gap-4 py-3.5">
            <dt className="text-cloud-400">{rule.label}</dt>
            <dd className="inline-flex items-center gap-1.5 text-right font-semibold text-cloud-100">
              <Check className="h-3.5 w-3.5 text-electric-400" strokeWidth={2} aria-hidden="true" />
              {rule.value}
            </dd>
          </div>
        ))}
      </dl>
      <a
        href="#simulator"
        className="mt-5 inline-flex min-h-10 items-center gap-1.5 rounded-full text-xs font-semibold text-cloud-300 transition-colors duration-150 hover:text-cloud-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400"
      >
        Descúbrelo en la demo interactiva
        <ArrowUpRight className="h-3.5 w-3.5 text-electric-400" strokeWidth={2} aria-hidden="true" />
      </a>
    </div>
  )
}
