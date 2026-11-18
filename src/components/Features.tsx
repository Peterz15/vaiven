import {
  Banknote,
  Landmark,
  Zap,
  ShieldCheck,
  Smartphone,
  Globe,
} from 'lucide-react'
import type { ReactNode } from 'react'

interface Feature {
  icon: ReactNode
  title: string
  description: string
  accent: 'sun' | 'cloud'
}

const features: Feature[] = [
  {
    icon: <Banknote className="w-6 h-6" />,
    title: '0% Comisión P2P',
    description:
      'Envía Bolívares a cualquier @usuario sin pagar comisión. Entre usuarios de Vaivén, mover dinero es gratis.',
    accent: 'sun',
  },
  {
    icon: <Landmark className="w-6 h-6" />,
    title: 'Recarga y Retira por Pago Móvil',
    description:
      'Recarga tu saldo en Bolívares con un Pago Móvil y retíralo a tu banco cuando quieras. Un operador valida cada operación.',
    accent: 'cloud',
  },
  {
    icon: <Zap className="w-6 h-6" />,
    title: 'Pagos Instantáneos',
    description:
      'El dinero llega al instante. Sin esperas, sin intermediarios. Transacciones atómicas con doble entrada contable.',
    accent: 'sun',
  },
  {
    icon: <ShieldCheck className="w-6 h-6" />,
    title: 'Blindaje Total',
    description:
      'PIN transaccional de 6 dígitos, montos ocultos en el muro social y libro mayor inmutable. Tu dinero, tu privacidad.',
    accent: 'cloud',
  },
  {
    icon: <Smartphone className="w-6 h-6" />,
    title: 'Hecha para Datos Móviles',
    description:
      'Liviana y rápida incluso con conexión inestable. Si la red se cae a mitad de un pago, nunca se cobra dos veces.',
    accent: 'sun',
  },
  {
    icon: <Globe className="w-6 h-6" />,
    title: 'Preparada para Escalar',
    description:
      'Hoy, pagos entre amigos. Mañana: cobros para comercios y conexión directa con los bancos.',
    accent: 'cloud',
  },
]

const accentMap = {
  sun: {
    iconBg: 'bg-sun-500/15',
    iconText: 'text-sun-500',
    border: 'hover:border-sun-500/25',
    glow: 'group-hover:shadow-sun-500/5',
  },
  cloud: {
    iconBg: 'bg-cloud-100/10',
    iconText: 'text-cloud-100',
    border: 'hover:border-cloud-100/20',
    glow: 'group-hover:shadow-cloud-100/5',
  },
}

export default function Features() {
  return (
    <section id="features" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sun-500 text-sm font-semibold uppercase tracking-wider mb-3">
            ¿Por qué Vaivén?
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-cloud-100 mb-4">
            Todo lo que necesitas,{' '}
            <span className="text-sun-500">
              nada que no
            </span>
          </h2>
          <p className="text-cloud-400 text-base leading-relaxed">
            Diseñada para la realidad venezolana: redes lentas, pagos entre panas
            y necesidad de privacidad real.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => {
            const a = accentMap[f.accent]
            return (
              <div
                key={i}
                className={`group p-6 surface transition-all duration-300 ${a.border} hover:bg-obsidian-800 ${a.glow} hover:shadow-xl`}
              >
                <div
                  className={`w-12 h-12 rounded-xl ${a.iconBg} ${a.iconText} flex items-center justify-center mb-4`}
                >
                  {f.icon}
                </div>
                <h3 className="text-base font-bold text-cloud-100 mb-2">{f.title}</h3>
                <p className="text-sm text-cloud-400 leading-relaxed">{f.description}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
