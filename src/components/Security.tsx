import {
  ShieldCheck,
  BookOpen,
  EyeOff,
  KeyRound,
  Fingerprint,
  Lock,
} from 'lucide-react'
import type { ReactNode } from 'react'

interface SecurityItem {
  icon: ReactNode
  title: string
  description: string
}

const items: SecurityItem[] = [
  {
    icon: <BookOpen className="w-5 h-5" />,
    title: 'Libro Mayor de Doble Entrada',
    description:
      'Cada transacción genera débitos y créditos cuya suma es estrictamente cero. El saldo se deriva de asientos inmutables, nunca se edita.',
  },
  {
    icon: <EyeOff className="w-5 h-5" />,
    title: 'Montos Ocultos en el Muro',
    description:
      'El muro social NUNCA muestra montos ni moneda. Solo quién pagó a quién, el mensaje, emojis y reacciones. Privacidad absoluta.',
  },
  {
    icon: <KeyRound className="w-5 h-5" />,
    title: 'PIN Transaccional Hasheado',
    description:
      'Cada movimiento de dinero requiere tu PIN de 6 dígitos. Se almacena con hash seguro, nunca en texto plano.',
  },
  {
    icon: <Fingerprint className="w-5 h-5" />,
    title: 'Idempotencia Obligatoria',
    description:
      'Cada petición que mueve dinero exige una clave única para evitar dobles cobros por fallos de red o doble toque.',
  },
  {
    icon: <Lock className="w-5 h-5" />,
    title: 'Sin Saldos Negativos',
    description:
      'Restricciones a nivel de base de datos impiden cualquier operación que deje un saldo por debajo de cero.',
  },
  {
    icon: <ShieldCheck className="w-5 h-5" />,
    title: 'Regla de Cuatro Ojos',
    description:
      'Retiros que superan cierto umbral requieren aprobación de un Supervisor. Doble validación para operaciones sensibles.',
  },
]

export default function Security() {
  return (
    <section id="security" className="py-24 relative">
      {/* Subtle divider glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-px bg-gradient-to-r from-transparent via-sun-500/25 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-16 items-start">
          {/* Left – intro */}
          <div className="lg:w-[380px] lg:sticky lg:top-24 shrink-0">
            <p className="text-sun-500 text-sm font-semibold uppercase tracking-wider mb-3">
              Seguridad Fintech
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-cloud-100 mb-4">
              Construida para{' '}
              <span className="text-sun-500">
                Venezuela
              </span>
            </h2>
            <p className="text-cloud-400 text-base leading-relaxed mb-6">
              No es solo encriptación. Vaivén fue diseñada entendiendo las amenazas
              reales del contexto venezolano: extorsión digital, ingeniería social y
              exposición de datos financieros.
            </p>

            {/* Highlight card */}
            <div className="p-5 surface-sun">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-sun-500/20 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-sun-500" />
                </div>
                <div>
                  <p className="text-sm font-bold text-cloud-100">Blindaje Social</p>
                  <p className="text-[11px] text-sun-300">Regla #1 del PRD</p>
                </div>
              </div>
              <p className="text-xs text-cloud-300 leading-relaxed">
                El muro social está detrás de un <span className="text-sun-500 font-medium">feature flag</span> independiente. 
                Si se detecta riesgo, se desactiva sin afectar los pagos. La visibilidad por defecto
                es "Solo amigos" y una transacción publicada solo puede hacerse
                <span className="text-cloud-100 font-medium"> más privada</span>, nunca más pública.
              </p>
            </div>
          </div>

          {/* Right – security items grid */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {items.map((item, i) => (
              <div
                key={i}
                className="group p-5 surface hover:bg-navy-800 transition-all duration-300 hover:border-sun-500/20"
              >
                <div className="w-10 h-10 rounded-xl bg-sun-500/10 text-sun-500 flex items-center justify-center mb-3 group-hover:bg-sun-500/20 transition-colors">
                  {item.icon}
                </div>
                <h3 className="text-sm font-bold text-cloud-100 mb-1.5">{item.title}</h3>
                <p className="text-xs text-cloud-400 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
