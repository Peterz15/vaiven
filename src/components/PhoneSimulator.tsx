import { useState, useCallback, useEffect, type ReactNode } from 'react'
import {
  Home,
  SendHorizontal,
  Users,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  Check,
  ChevronRight,
  Wifi,
  Battery,
  Signal,
  Heart,
  MessageCircle,
} from 'lucide-react'

/* ─────────────────── Types ────────────────────── */
type Tab = 'wallet' | 'send' | 'wall'
type SendStep = 'form' | 'confirm' | 'success'
type Currency = 'BS' | 'USD'

interface WallPost {
  id: number
  from: string
  to: string
  note: string
  emoji: string
  time: string
  likes: number
  liked: boolean
  avatar: string
}

/* ─────────────────── Data ─────────────────────── */
const BASE_WALL: WallPost[] = [
  {
    id: 1,
    from: '@maria',
    to: '@jose',
    note: 'Compartimos la cena 🍝',
    emoji: '🍕',
    time: '5 min',
    likes: 3,
    liked: false,
    avatar: '👩‍🎨',
  },
  {
    id: 2,
    from: '@jose',
    to: '@ana',
    note: '¡Feliz cumpleaños! 🎂',
    emoji: '🎁',
    time: '22 min',
    likes: 7,
    liked: true,
    avatar: '👨‍🍳',
  },
  {
    id: 3,
    from: '@pedro',
    to: '@luisa',
    note: 'Uber de vuelta 🚗',
    emoji: '🚕',
    time: '1 h',
    likes: 2,
    liked: false,
    avatar: '🧑‍💼',
  },
]

/* ─────────────────── Helpers ──────────────────── */
function formatBs(cents: number): string {
  return (cents / 100).toLocaleString('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}
function formatUsd(cents: number): string {
  return (cents / 100).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

/* ─────────────────── Component ────────────────── */
export default function PhoneSimulator() {
  const [tab, setTab] = useState<Tab>('wallet')
  const [sendStep, setSendStep] = useState<SendStep>('form')
  const [currency, setCurrency] = useState<Currency>('USD')
  const [wallPosts, setWallPosts] = useState<WallPost[]>(BASE_WALL)

  // Reset send step when switching away from send tab
  useEffect(() => {
    if (tab !== 'send') setSendStep('form')
  }, [tab])

  const handleSend = useCallback(() => {
    setSendStep('confirm')
  }, [])

  const handleConfirm = useCallback(() => {
    setSendStep('success')

    // Auto-navigate to wall after 1.5s
    setTimeout(() => {
      // Add new post to wall
      setWallPosts((prev) => [
        {
          id: 0,
          from: 'Tú',
          to: '@carlos',
          note: 'Por las empanadas 🫓',
          emoji: '💸',
          time: 'Ahora',
          likes: 1,
          liked: false,
          avatar: '😎',
        },
        ...prev,
      ])
      setTab('wall')
      setSendStep('form')
    }, 1800)
  }, [])

  const toggleLike = useCallback((id: number) => {
    setWallPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
          : p,
      ),
    )
  }, [])

  /* ──────── Main render ──────── */
  return (
    <div
      id="simulator"
      role="region"
      aria-label="Demo interactiva de Vaivén"
      className="relative"
    >
      {/* Phone frame */}
      <div className="relative w-[300px] h-[590px] rounded-[44px] bg-gradient-to-b from-navy-700 to-navy-800 p-[3px] shadow-2xl shadow-black/60">
        {/* Inner bezel */}
        <div className="w-full h-full rounded-[42px] bg-navy-950 overflow-hidden flex flex-col relative">
          {/* Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120px] h-[28px] bg-black rounded-b-2xl z-20 flex items-center justify-center">
            <div className="w-[10px] h-[10px] rounded-full bg-navy-800 border border-navy-700" />
          </div>

          {/* Screen content */}
          <StatusBar />
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* App header */}
            <div className="px-4 pt-1 pb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 rounded-md bg-sun-500 flex items-center justify-center">
                  <span className="text-[9px] font-black text-navy-900">V</span>
                </div>
                <span className="text-xs font-bold tracking-tight text-cloud-100">
                  Vai<span className="text-sun-500">vén</span>
                </span>
              </div>
              <div
                aria-hidden="true"
                className="w-6 h-6 rounded-full bg-navy-800 flex items-center justify-center text-xs"
              >
                😎
              </div>
            </div>

            {/* Active screen */}
            {tab === 'wallet' && <WalletScreen />}
            {tab === 'send' && (
              <SendScreen
                sendStep={sendStep}
                currency={currency}
                setCurrency={setCurrency}
                onSend={handleSend}
                onConfirm={handleConfirm}
              />
            )}
            {tab === 'wall' && (
              <WallScreen wallPosts={wallPosts} toggleLike={toggleLike} />
            )}
          </div>

          <BottomTabs tab={tab} setTab={setTab} />
        </div>
      </div>

      {/* Glow behind phone (float applied only to decorative glow per audit A6) */}
      <div className="absolute inset-0 -z-10 blur-[80px] opacity-35 bg-gradient-to-b from-sun-500/25 via-transparent to-sun-500/10 rounded-full scale-75 animate-float pointer-events-none" />
    </div>
  )
}

/* ─────────────── Sub-components ──────────────── */

function StatusBar() {
  return (
    <div className="flex items-center justify-between px-5 pt-2 pb-1 text-[11px] text-cloud-400">
      <span className="font-semibold">9:41</span>
      <div className="flex items-center gap-1" aria-hidden="true">
        <Signal className="w-3 h-3" />
        <Wifi className="w-3 h-3" />
        <Battery className="w-3.5 h-3.5" />
      </div>
    </div>
  )
}

function BottomTabs({
  tab,
  setTab,
}: {
  tab: Tab
  setTab: (t: Tab) => void
}) {
  return (
    <div
      role="tablist"
      aria-label="Navegación de la demo"
      className="flex items-center justify-around py-2 px-4 border-t border-white/[0.08] bg-navy-950/90 backdrop-blur-md"
    >
      {(
        [
          { key: 'wallet' as Tab, icon: Home, label: 'Inicio' },
          { key: 'send' as Tab, icon: SendHorizontal, label: 'Enviar' },
          { key: 'wall' as Tab, icon: Users, label: 'Muro' },
        ] as const
      ).map(({ key, icon: Icon, label }) => (
        <button
          key={key}
          role="tab"
          aria-selected={tab === key}
          onClick={() => setTab(key)}
          className={`flex flex-col items-center gap-0.5 px-4 py-1 rounded-xl transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun-300 ${
            tab === key
              ? 'text-sun-500'
              : 'text-cloud-400 hover:text-cloud-100'
          }`}
        >
          <Icon className="w-5 h-5" strokeWidth={tab === key ? 2.2 : 1.5} />
          <span className="text-[11px] font-medium">{label}</span>
        </button>
      ))}
    </div>
  )
}

function WalletScreen() {
  return (
    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
      {/* Greeting */}
      <div>
        <p className="text-cloud-400 text-xs font-medium">Buenos días</p>
        <p className="text-base font-bold text-cloud-100">María V. 👋</p>
      </div>

      {/* Balance Cards — differentiated by icon + label + flag per audit 2.3 */}
      <div className="space-y-2.5">
        {/* Bolívares */}
        <div className="p-4 surface relative overflow-hidden border-l-2 border-l-cloud-300">
          <div className="flex items-center justify-between relative">
            <div>
              <p className="text-[11px] font-semibold text-cloud-400 uppercase tracking-wider">
                🇻🇪 Bolívares
              </p>
              <p className="text-2xl font-bold text-cloud-100 mt-0.5">
                Bs {formatBs(145_000)}
              </p>
            </div>
            <div
              aria-hidden="true"
              className="w-10 h-10 rounded-full bg-navy-700/70 flex items-center justify-center"
            >
              <span className="text-lg">🇻🇪</span>
            </div>
          </div>
          <div className="flex gap-2.5 mt-3">
            <MiniBtn icon={<ArrowUpRight className="w-3 h-3" />} label="Enviar" />
            <MiniBtn icon={<ArrowDownLeft className="w-3 h-3" />} label="Recibir" />
            <MiniBtn icon={<RefreshCw className="w-3 h-3" />} label="Convertir" />
          </div>
        </div>

        {/* Dólares */}
        <div className="p-4 surface relative overflow-hidden border-l-2 border-l-sun-500">
          <div className="flex items-center justify-between relative">
            <div>
              <p className="text-[11px] font-semibold text-cloud-400 uppercase tracking-wider">
                💵 Dólares USD
              </p>
              <p className="text-2xl font-bold text-cloud-100 mt-0.5">
                $ {formatUsd(12_000)}
              </p>
            </div>
            <div
              aria-hidden="true"
              className="w-10 h-10 rounded-full bg-navy-700/70 flex items-center justify-center"
            >
              <span className="text-lg">💵</span>
            </div>
          </div>
          <div className="flex gap-2.5 mt-3">
            <MiniBtn icon={<ArrowUpRight className="w-3 h-3" />} label="Enviar" />
            <MiniBtn icon={<ArrowDownLeft className="w-3 h-3" />} label="Recibir" />
            <MiniBtn icon={<RefreshCw className="w-3 h-3" />} label="Convertir" />
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div>
        <p className="text-[11px] font-semibold text-cloud-400 uppercase tracking-wider mb-2">
          Actividad reciente
        </p>
        <div className="space-y-1.5">
          <ActivityRow emoji="👨‍💻" label="Carlos M." sub="Enviaste" amount="- $5.00" negative />
          <ActivityRow emoji="👩‍🎨" label="María G." sub="Recibiste" amount="+ Bs 200.00" positive />
          <ActivityRow emoji="🔄" label="Conversión" sub="Bs → USD" amount="+ $12.50" positive />
        </div>
      </div>
    </div>
  )
}

function SendScreen({
  sendStep,
  currency,
  setCurrency,
  onSend,
  onConfirm,
}: {
  sendStep: SendStep
  currency: Currency
  setCurrency: (c: Currency) => void
  onSend: () => void
  onConfirm: () => void
}) {
  if (sendStep === 'success') return <SendSuccess />
  if (sendStep === 'confirm') return <SendConfirm onConfirm={onConfirm} currency={currency} />
  return <SendForm onSend={onSend} currency={currency} setCurrency={setCurrency} />
}

function WallScreen({
  wallPosts,
  toggleLike,
}: {
  wallPosts: WallPost[]
  toggleLike: (id: number) => void
}) {
  return (
    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
      <div className="flex items-center justify-between mb-1">
        <p className="text-sm font-bold text-cloud-100">Muro Social</p>
        <span className="text-[11px] text-sun-500 font-semibold px-2.5 py-0.5 rounded-full bg-sun-500/15">
          Solo amigos
        </span>
      </div>

      {wallPosts.map((post) => (
        <div
          key={post.id}
          className={`p-3.5 surface transition-all ${
            post.id === 0 ? 'ring-1 ring-sun-500/40 animate-slide-up' : ''
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              aria-hidden="true"
              className="w-9 h-9 rounded-full bg-navy-700/70 flex items-center justify-center text-base shrink-0"
            >
              {post.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs">
                <span className="font-semibold text-cloud-100">{post.from}</span>
                <span className="text-cloud-400"> le pagó a </span>
                <span className="font-semibold text-sun-500">{post.to}</span>
                <span className="ml-1.5" aria-hidden="true">{post.emoji}</span>
              </p>
              <p className="text-xs text-cloud-300 mt-0.5">{post.note}</p>

              {/* ⚠️ NO AMOUNT SHOWN — PRD Security Rule */}

              <div className="flex items-center gap-3 mt-2">
                <button
                  onClick={() => toggleLike(post.id)}
                  aria-label={`Me gusta (${post.likes})`}
                  className={`flex items-center gap-1 text-[11px] transition-colors ${
                    post.liked ? 'text-danger' : 'text-cloud-400 hover:text-cloud-100'
                  }`}
                >
                  <Heart
                    className="w-3.5 h-3.5"
                    fill={post.liked ? 'currentColor' : 'none'}
                  />
                  {post.likes}
                </button>
                <button
                  aria-label="Comentar"
                  className="flex items-center gap-1 text-[11px] text-cloud-400 hover:text-cloud-100 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] text-cloud-400 ml-auto">{post.time}</span>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Security badge */}
      <div className="flex items-center justify-center gap-1.5 py-2 text-[11px] text-cloud-400">
        <svg
          aria-hidden="true"
          className="w-3.5 h-3.5 text-sun-500 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
        Los montos nunca se muestran en el muro
      </div>
    </div>
  )
}

function MiniBtn({
  icon,
  label,
}: {
  icon: ReactNode
  label: string
}) {
  return (
    <button className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors bg-navy-700/70 text-cloud-300 hover:bg-navy-700 hover:text-cloud-100">
      {icon}
      {label}
    </button>
  )
}

function ActivityRow({
  emoji,
  label,
  sub,
  amount,
  positive,
  negative,
}: {
  emoji: string
  label: string
  sub: string
  amount: string
  positive?: boolean
  negative?: boolean
}) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 surface hover:bg-navy-800 transition-colors">
      <div
        aria-hidden="true"
        className="w-8 h-8 rounded-full bg-navy-700/70 flex items-center justify-center text-sm shrink-0"
      >
        {emoji}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-cloud-100 truncate">{label}</p>
        <p className="text-[11px] text-cloud-400">{sub}</p>
      </div>
      <p
        className={`text-xs font-semibold ${
          positive ? 'text-success' : negative ? 'text-danger' : 'text-cloud-300'
        }`}
      >
        {amount}
      </p>
    </div>
  )
}

/* ── Send: Form step ──────────────────────────── */
function SendForm({
  onSend,
  currency,
  setCurrency,
}: {
  onSend: () => void
  currency: Currency
  setCurrency: (c: Currency) => void
}) {
  return (
    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
      <p className="text-sm font-bold text-cloud-100">Enviar dinero</p>

      {/* Recipient */}
      <div>
        <p className="text-[11px] text-cloud-400 uppercase tracking-wider font-medium mb-1.5">Para</p>
        <div className="flex items-center gap-2 px-3 py-2 surface">
          <div
            aria-hidden="true"
            className="w-8 h-8 rounded-full bg-navy-700/70 flex items-center justify-center text-sm"
          >
            👨‍💻
          </div>
          <div>
            <p className="text-xs font-semibold text-cloud-100">Carlos M.</p>
            <p className="text-[11px] text-sun-500 font-medium">@carlos</p>
          </div>
          <ChevronRight className="w-4 h-4 text-cloud-400 ml-auto" />
        </div>
      </div>

      {/* Currency toggle */}
      <div>
        <p className="text-[11px] text-cloud-400 uppercase tracking-wider font-medium mb-1.5">Moneda</p>
        <div className="flex rounded-xl overflow-hidden surface p-0.5">
          {(['BS', 'USD'] as Currency[]).map((c) => (
            <button
              key={c}
              onClick={() => setCurrency(c)}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                currency === c
                  ? 'bg-sun-500/20 text-sun-500 shadow-sm'
                  : 'text-cloud-400 hover:text-cloud-100'
              }`}
            >
              {c === 'BS' ? '🇻🇪 Bolívares' : '💵 Dólares'}
            </button>
          ))}
        </div>
      </div>

      {/* Amount */}
      <div>
        <p className="text-[11px] text-cloud-400 uppercase tracking-wider font-medium mb-1.5">Monto</p>
        <div className="flex items-center justify-center py-4 surface">
          <span className="text-3xl font-bold text-sun-500">
            {currency === 'USD' ? '$' : 'Bs'}{' '}
          </span>
          <span className="text-3xl font-bold text-cloud-100">5.00</span>
        </div>
      </div>

      {/* Note */}
      <div>
        <p className="text-[11px] text-cloud-400 uppercase tracking-wider font-medium mb-1.5">Nota</p>
        <div className="flex items-center gap-2 px-3 py-2.5 surface text-xs text-cloud-300">
          Por las empanadas 🫓
        </div>
      </div>

      {/* Send button */}
      <button
        onClick={onSend}
        className="w-full py-3 rounded-2xl bg-sun-500 hover:bg-sun-400 active:bg-sun-600 text-sm font-bold text-navy-900 active:scale-[0.98] transition-all shadow-lg shadow-sun-500/20"
      >
        Continuar →
      </button>
    </div>
  )
}

/* ── Send: Confirm step ───────────────────────── */
function SendConfirm({
  onConfirm,
  currency,
}: {
  onConfirm: () => void
  currency: Currency
}) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 animate-fade-in">
      <div
        aria-hidden="true"
        className="w-14 h-14 rounded-full bg-navy-800 border border-white/[0.08] flex items-center justify-center text-2xl mb-4"
      >
        👨‍💻
      </div>
      <p className="text-xs text-cloud-400">Enviar a</p>
      <p className="text-sm font-bold text-sun-500">@carlos</p>

      <div className="my-5 text-center">
        <p className="text-4xl font-bold text-cloud-100">
          <span className="text-sun-500">{currency === 'USD' ? '$' : 'Bs'}</span> 5.00
        </p>
        <p className="text-xs text-cloud-300 mt-1">Por las empanadas 🫓</p>
      </div>

      <div className="w-full space-y-2.5">
        <button
          onClick={onConfirm}
          className="w-full py-3 rounded-2xl bg-sun-500 hover:bg-sun-400 active:bg-sun-600 text-sm font-bold text-navy-900 active:scale-[0.98] transition-all animate-pulse-sun"
        >
          Confirmar envío
        </button>
        <p className="text-center text-[11px] text-cloud-400">
          🔒 Protegido con tu PIN de 6 dígitos
        </p>
      </div>
    </div>
  )
}

/* ── Send: Success step ───────────────────────── */
function SendSuccess() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 animate-fade-in">
      <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mb-4 animate-pulse-sun">
        <Check className="w-8 h-8 text-success" strokeWidth={3} />
      </div>
      <p className="text-lg font-bold text-cloud-100 mb-1">¡Enviado!</p>
      <p className="text-xs text-cloud-300 text-center">
        Tu pago a <span className="text-sun-500 font-semibold">@carlos</span> se
        procesó al instante
      </p>
      <p className="text-[11px] text-cloud-400 mt-4">
        Redirigiendo al muro…
      </p>
    </div>
  )
}
