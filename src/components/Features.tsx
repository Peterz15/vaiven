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
  accent: 'electric' | 'cloud'
}

const features: Feature[] = [
  {
    icon: <Banknote className="w-6 h-6" />,
    title: '0% Comisión P2P',
    description:
      'Envía dinero a tus amigos sin pagar comisión. Entre personas dentro de Vaivén, transferir es completamente gratis.',
    accent: 'electric',
  },
  {
    icon: <Landmark className="w-6 h-6" />,
    title: 'Recarga y Retira a tu Banco',
    description:
      'Recarga tu saldo desde tu banco y retíralo cuando quieras con validación dedicada en cada operación.',
    accent: 'cloud',
  },
  {
    icon: <Zap className="w-6 h-6" />,
    title: 'Pagos Instantáneos',
    description:
      'El dinero llega en menos de un segundo. Sin esperas, sin intermediarios. Transacciones atómicas con doble entrada contable.',
    accent: 'electric',
  },
  {
    icon: <ShieldCheck className="w-6 h-6" />,
    title: 'Blindaje Total',
    description:
      'Envíos rápidos a tus amigos agendados, PIN de seguridad para nuevos destinatarios, montos ocultos en el muro social y libro mayor inmutable.',
    accent: 'cloud',
  },
  {
    icon: <Smartphone className="w-6 h-6" />,
    title: 'Hecha para Datos Móviles',
    description:
      'Liviana y rápida incluso con conexión inestable. Si la red se cae a mitad de un pago, nunca se cobra dos veces.',
    accent: 'electric',
  },
  {
    icon: <Globe className="w-6 h-6" />,
    title: 'Preparada para Escalar',
    description:
      'Hoy, pagos entre amigos. Mañana: división automática de cuentas, cobros en comercios y conexión directa con los bancos.',
    accent: 'cloud',
  },
]

const accentMap = {
  electric: {
    iconBg: 'bg-electric-tint',
    iconText: 'text-electric-400',
    border: 'hover:border-electric-line',
    glow: 'group-hover:shadow-electric-500/5',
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
      {/* Accent divider (same style as Security) */}
      <div className="divider-electric" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-electric-400 text-sm font-semibold uppercase tracking-wider mb-3">
            ¿Por qué Vaivén?
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-cloud-100 mb-4">
            Compartir con amigos no debería{' '}
            <span className="text-electric-400">sentirse como un trámite</span>
          </h2>
          <p className="text-cloud-400 text-base leading-relaxed">
            Diseñada para la vida real: pagos inmediatos entre amigos, cero fricción y
            privacidad absoluta en cada salida.
          </p>
        </div>

        {/* Features Grid */}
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
