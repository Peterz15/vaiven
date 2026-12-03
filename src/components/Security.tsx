interface SecurityItem {
  title: string
  description: string
}

const ITEMS: readonly SecurityItem[] = [
  {
    title: 'Libro mayor de doble entrada',
    description:
      'Cada transacción genera débitos y créditos cuya suma es estrictamente cero. El saldo se deriva de asientos inmutables, nunca se edita.',
  },
  {
    title: 'Montos ocultos en el muro',
    description:
      'El muro social nunca muestra montos ni moneda. Solo quién pagó a quién, el mensaje, emojis y reacciones.',
  },
  {
    title: 'PIN inteligente y hasheado',
    description:
      'Envía al instante a tus amigos agendados y confirma con tu PIN de 6 dígitos cuando pagues a alguien nuevo o retires. Almacenado con hash seguro, nunca en texto plano.',
  },
  {
    title: 'Idempotencia obligatoria',
    description:
      'Cada petición que mueve dinero exige una clave única para evitar dobles cobros por fallos de red o doble toque.',
  },
  {
    title: 'Sin saldos negativos',
    description:
      'Restricciones a nivel de base de datos impiden cualquier operación que deje un saldo por debajo de cero.',
  },
  {
    title: 'Regla de cuatro ojos',
    description:
      'Las recargas y retiros por encima del equivalente a 50 USD (tasa BCV) necesitan dos operadores distintos o un administrador.',
  },
]

export default function Security() {
  return (
    <section
      id="security"
      aria-labelledby="security-title"
      className="relative scroll-mt-20 border-t border-white/[0.08] py-20 sm:py-24 lg:py-32"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
        {/* Intro + pull quote + beta access */}
        <div className="max-w-2xl lg:sticky lg:top-28 lg:col-span-4 lg:max-w-none lg:self-start">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric-400">
            Seguridad · Beta cerrada
          </p>
          <h2
            id="security-title"
            className="mt-3 text-3xl font-extrabold leading-[1.06] tracking-[-0.03em] text-balance text-cloud-100 sm:mt-4 sm:text-4xl lg:text-5xl"
          >
            Construida para Venezuela.
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-cloud-300 sm:mt-6 sm:text-base">
            Desde el primer día de la Beta cerrada, Vaivén opera con controles pensados para el contexto local:
            extorsión digital, ingeniería social y exposición de datos financieros.
          </p>

          <figure className="mt-8 border-l-2 border-electric-500 pl-5 sm:mt-10 sm:pl-6">
            <blockquote className="text-lg font-semibold leading-snug text-balance text-cloud-100 sm:text-2xl">
              El muro muestra quién le pagó a quién. <span className="text-electric-400">Nunca el monto.</span>
            </blockquote>
            <figcaption className="mt-3 text-sm leading-relaxed text-cloud-400 sm:mt-4">
              Por defecto solo lo ven amigos en común, y cualquier pago puede marcarse como privado antes de
              confirmarlo.
            </figcaption>
          </figure>
        </div>

        {/* Editorial index: 2-col stacked on mobile/sm, 3-col on tablet (md) & desktop (lg) */}
        <ol className="border-t border-white/[0.08] lg:col-span-7 lg:col-start-6">
          {ITEMS.map((item, i) => (
            <li
              key={item.title}
              className="group grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-4 gap-y-2 border-b border-white/[0.08] py-6 sm:py-7 md:grid-cols-[3rem_minmax(0,13rem)_minmax(0,1fr)] md:gap-x-8 md:py-8"
            >
              <span
                aria-hidden="true"
                className="pt-0.5 text-sm font-semibold tabular-nums text-cloud-400 transition-colors duration-150 group-hover:text-electric-400"
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="text-base font-semibold text-cloud-100">{item.title}</h3>
              <p className="col-start-2 text-sm leading-relaxed text-cloud-400 md:col-start-3">{item.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
