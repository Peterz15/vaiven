import {
  Banknote,
  ArrowRightLeft,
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
  accent: 'menta' | 'dorado' | 'white'
}

const features: Feature[] = [
  {
    icon: <Banknote className="w-6 h-6" />,
    title: '0% Comisión P2P',
    description:
      'Envía Bolívares o Dólares a cualquier @usuario sin pagar comisión. Más barato que el Pago Móvil bancario.',
    accent: 'menta',
  },
  {
    icon: <ArrowRightLeft className="w-6 h-6" />,
    title: 'Billetera Dual',
    description:
      'Dos cuentas independientes: Bolívares y USD. Convierte entre ambas con tasa BCV y spread transparente.',
    accent: 'dorado',
  },
  {
    icon: <Zap className="w-6 h-6" />,
    title: 'Pagos Instantáneos',
    description:
      'El dinero llega al instante. Sin esperas, sin intermediarios. Transacciones atómicas con doble entrada contable.',
    accent: 'menta',
  },
  {
    icon: <ShieldCheck className="w-6 h-6" />,
    title: 'Blindaje Total',
    description:
      'PIN transaccional de 6 dígitos, montos ocultos en el muro social y libro mayor inmutable. Tu plata, tu privacidad.',
    accent: 'white',
  },
  {
    icon: <Smartphone className="w-6 h-6" />,
    title: 'PWA Instalable',
    description:
      'Instálala como app desde el navegador. Funciona offline y está optimizada para redes lentas en Venezuela.',
    accent: 'menta',
  },
  {
    icon: <Globe className="w-6 h-6" />,
    title: 'Preparada para Escalar',
    description:
      'Fase 2 incluye cuentas comerciales, QR, Split Bill y conexión con APIs bancarias. Hoy P2P, mañana ecosistema.',
    accent: 'dorado',
  },
]

const accentMap = {
  menta: {
    iconBg: 'bg-menta-500/15',
    iconText: 'text-menta-400',
    border: 'hover:border-menta-500/20',
    glow: 'group-hover:shadow-menta-500/5',
  },
  dorado: {
    iconBg: 'bg-dorado/15',
    iconText: 'text-dorado-light',
    border: 'hover:border-dorado/20',
    glow: 'group-hover:shadow-dorado/5',
  },
  white: {
    iconBg: 'bg-white/10',
    iconText: 'text-white',
    border: 'hover:border-white/15',
    glow: 'group-hover:shadow-white/5',
  },
}

export default function Features() {
  return (
    <section id="features" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-menta-400 text-sm font-semibold uppercase tracking-wider mb-3">
            ¿Por qué Vaivén?
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
            Todo lo que necesitas,{' '}
            <span className="bg-gradient-to-r from-menta-400 to-menta-600 bg-clip-text text-transparent">
              nada que no
            </span>
          </h2>
          <p className="text-white/45 text-base leading-relaxed">
            Diseñada para la realidad venezolana: redes lentas, economía dual y
            necesidad de privacidad real.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => {
            const a = accentMap[f.accent]
            return (
              <div
                key={i}
                className={`group rounded-2xl p-6 glass transition-all duration-300 ${a.border} hover:bg-white/[0.06] ${a.glow} hover:shadow-xl`}
              >
                <div
                  className={`w-12 h-12 rounded-xl ${a.iconBg} ${a.iconText} flex items-center justify-center mb-4`}
                >
                  {f.icon}
                </div>
                <h3 className="text-base font-bold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-white/45 leading-relaxed">{f.description}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
