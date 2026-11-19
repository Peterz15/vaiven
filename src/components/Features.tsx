import {
  Banknote,
  Landmark,
  Zap,
  ShieldCheck,
  Smartphone,
  Globe,
  UtensilsCrossed,
  Clock3,
  Sparkles,
} from 'lucide-react'
import type { ReactNode } from 'react'

interface StoryAct {
  step: string
  tag: string
  icon: ReactNode
  text: string
  highlighted?: boolean
}

const storyActs: StoryAct[] = [
  {
    step: 'Acto 1',
    tag: 'El problema',
    icon: <UtensilsCrossed className="w-5 h-5" />,
    text: 'Terminas de cenar con tus amigos y toca cuadrar la cuenta. Empieza el ritual de siempre: pedir cédula, teléfono y banco, copiar datos de un chat, equivocarte en un número, pagar comisión y mandar un capture para demostrar que sí pagaste.',
  },
  {
    step: 'Acto 2',
    tag: 'La fricción',
    icon: <Clock3 className="w-5 h-5" />,
    text: 'Esa fricción arruina algo tan simple como compartir un café o dividir unas pizzas. La gente deja deudas pendientes por días por pereza o evita salir en grupo para no lidiar con el cobro incómodo. Mover tu propio dinero entre personas de confianza se volvió un trámite.',
  },
  {
    step: 'Acto 3',
    tag: 'La solución',
    icon: <Sparkles className="w-5 h-5" />,
    text: 'Con Vaivén, todo eso desaparece. Eliges a tu amigo, escribes el monto y el dinero llega al instante con 0% de comisión. Sin pedir datos bancarios y sin mandar comprobantes. Y lo mejor no es lo rápido que se mueve el dinero, sino lo que pasa en el muro privado de tus amigos justo cuando presionas enviar... sin que nadie pueda ver jamás cuánto pagaste.',
    highlighted: true,
  },
]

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
      'Envía dinero a tus amigos sin pagar comisión. Entre personas dentro de Vaivén, transferir es completamente gratis.',
    accent: 'sun',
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
    accent: 'sun',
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
    accent: 'sun',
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
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-sun-500 text-sm font-semibold uppercase tracking-wider mb-3">
            ¿Por qué Vaivén?
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-cloud-100 mb-4">
            Compartir con amigos no debería{' '}
            <span className="text-sun-500">sentirse como un trámite</span>
          </h2>
          <p className="text-cloud-400 text-base leading-relaxed">
            Diseñada para la vida real: pagos inmediatos entre amigos, cero fricción y
            privacidad absoluta en cada salida.
          </p>
        </div>

        {/* 3-Act Narrative Pitch */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-20">
          {storyActs.map((act) => (
            <article
              key={act.step}
              className={`p-7 rounded-2xl transition-all duration-300 flex flex-col justify-between ${
                act.highlighted
                  ? 'surface-sun ring-1 ring-sun-500/30 shadow-xl shadow-sun-500/5'
                  : 'surface hover:bg-obsidian-800'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <span
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      act.highlighted
                        ? 'bg-sun-500 text-obsidian-900'
                        : 'bg-cloud-100/10 text-cloud-300'
                    }`}
                  >
                    {act.step} · {act.tag}
                  </span>
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      act.highlighted
                        ? 'bg-sun-500/20 text-sun-500'
                        : 'bg-cloud-100/10 text-cloud-300'
                    }`}
                  >
                    {act.icon}
                  </div>
                </div>
                <p
                  className={`text-sm sm:text-base leading-relaxed ${
                    act.highlighted ? 'text-cloud-100 font-medium' : 'text-cloud-300'
                  }`}
                >
                  {act.text}
                </p>
              </div>
            </article>
          ))}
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
