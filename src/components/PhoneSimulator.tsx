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

  /* ── Status bar ──────────────────────────── */
  const StatusBar = () => (
    <div className="flex items-center justify-between px-5 pt-2 pb-1 text-[10px] text-white/60">
      <span className="font-semibold">9:41</span>
      <div className="flex items-center gap-1">
        <Signal className="w-3 h-3" />
        <Wifi className="w-3 h-3" />
        <Battery className="w-3.5 h-3.5" />
      </div>
    </div>
  )

  /* ── Bottom tabs ─────────────────────────── */
  const BottomTabs = () => (
    <div className="flex items-center justify-around py-2 px-4 border-t border-white/[0.06] bg-petroleo-950/80 backdrop-blur-md">
      {([
        { key: 'wallet' as Tab, icon: Home, label: 'Inicio' },
        { key: 'send' as Tab, icon: SendHorizontal, label: 'Enviar' },
        { key: 'wall' as Tab, icon: Users, label: 'Muro' },
      ]).map(({ key, icon: Icon, label }) => (
        <button
          key={key}
          onClick={() => setTab(key)}
          className={`flex flex-col items-center gap-0.5 px-4 py-1 rounded-xl transition-all ${
            tab === key
              ? 'text-menta-400'
              : 'text-white/30 hover:text-white/50'
          }`}
        >
          <Icon className="w-5 h-5" strokeWidth={tab === key ? 2.2 : 1.5} />
          <span className="text-[10px] font-medium">{label}</span>
        </button>
      ))}
    </div>
  )

  /* ── Wallet Screen ───────────────────────── */
  const WalletScreen = () => (
    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
      {/* Greeting */}
      <div>
        <p className="text-white/50 text-xs font-medium">Buenos días</p>
        <p className="text-base font-bold text-white">María V. 👋</p>
      </div>

      {/* Balance Cards */}
      <div className="space-y-2.5">
        {/* Bolívares */}
        <div className="rounded-2xl p-4 glass-menta relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-menta-500/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="flex items-center justify-between relative">
            <div>
              <p className="text-[10px] font-medium text-menta-300/70 uppercase tracking-wider">
                Bolívares
              </p>
              <p className="text-2xl font-bold text-white mt-0.5">
                Bs {formatBs(145_000)}
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-menta-500/20 flex items-center justify-center">
              <span className="text-lg">🇻🇪</span>
            </div>
          </div>
          <div className="flex gap-3 mt-3">
            <MiniBtn icon={<ArrowUpRight className="w-3 h-3" />} label="Enviar" />
            <MiniBtn icon={<ArrowDownLeft className="w-3 h-3" />} label="Recibir" />
            <MiniBtn icon={<RefreshCw className="w-3 h-3" />} label="Convertir" />
          </div>
        </div>

        {/* Dólares */}
        <div className="rounded-2xl p-4 relative overflow-hidden" style={{
          background: 'rgba(245, 158, 11, 0.06)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(245, 158, 11, 0.15)',
        }}>
          <div className="absolute top-0 right-0 w-24 h-24 bg-dorado/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="flex items-center justify-between relative">
            <div>
              <p className="text-[10px] font-medium text-dorado-light/70 uppercase tracking-wider">
                Dólares USD
              </p>
              <p className="text-2xl font-bold text-white mt-0.5">
                $ {formatUsd(12_000)}
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-dorado/20 flex items-center justify-center">
              <span className="text-lg">💵</span>
            </div>
          </div>
          <div className="flex gap-3 mt-3">
            <MiniBtn icon={<ArrowUpRight className="w-3 h-3" />} label="Enviar" accent="amber" />
            <MiniBtn icon={<ArrowDownLeft className="w-3 h-3" />} label="Recibir" accent="amber" />
            <MiniBtn icon={<RefreshCw className="w-3 h-3" />} label="Convertir" accent="amber" />
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div>
        <p className="text-[11px] font-semibold text-white/40 uppercase tracking-wider mb-2">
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

  /* ── Send Screen ─────────────────────────── */
  const SendScreen = () => {
    if (sendStep === 'success') return <SendSuccess />
    if (sendStep === 'confirm') return <SendConfirm onConfirm={handleConfirm} currency={currency} />
    return <SendForm onSend={handleSend} currency={currency} setCurrency={setCurrency} />
  }

  /* ── Wall Screen ─────────────────────────── */
  const WallScreen = () => (
    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
      <div className="flex items-center justify-between mb-1">
        <p className="text-sm font-bold text-white">Muro Social</p>
        <span className="text-[10px] text-menta-400 font-medium px-2 py-0.5 rounded-full bg-menta-500/10">
          Solo amigos
        </span>
      </div>

      {wallPosts.map((post) => (
        <div
          key={post.id}
          className={`rounded-2xl p-3.5 glass transition-all ${
            post.id === 0 ? 'ring-1 ring-menta-500/30 animate-slide-up' : ''
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-base shrink-0">
              {post.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs">
                <span className="font-semibold text-white">{post.from}</span>
                <span className="text-white/40"> le pagó a </span>
                <span className="font-semibold text-white">{post.to}</span>
                <span className="ml-1.5">{post.emoji}</span>
              </p>
              <p className="text-[11px] text-white/50 mt-0.5">{post.note}</p>

              {/* ⚠️ NO AMOUNT SHOWN — PRD Security Rule */}

              <div className="flex items-center gap-3 mt-2">
                <button
                  onClick={() => toggleLike(post.id)}
                  className={`flex items-center gap-1 text-[10px] transition-colors ${
                    post.liked ? 'text-red-400' : 'text-white/30 hover:text-white/50'
                  }`}
                >
                  <Heart
                    className="w-3.5 h-3.5"
                    fill={post.liked ? 'currentColor' : 'none'}
                  />
                  {post.likes}
                </button>
                <button className="flex items-center gap-1 text-[10px] text-white/30 hover:text-white/50 transition-colors">
                  <MessageCircle className="w-3.5 h-3.5" />
                </button>
                <span className="text-[10px] text-white/20 ml-auto">{post.time}</span>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Security badge */}
      <div className="flex items-center justify-center gap-1.5 py-2 text-[10px] text-white/25">
        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
        Los montos nunca se muestran en el muro
      </div>
    </div>
  )

  /* ──────── Main render ──────── */
  return (
    <div id="simulator" className="relative animate-float">
      {/* Phone frame */}
      <div className="relative w-[280px] h-[580px] rounded-[44px] bg-gradient-to-b from-zinc-700 to-zinc-800 p-[3px] shadow-2xl shadow-black/50">
        {/* Inner bezel */}
        <div className="w-full h-full rounded-[42px] bg-petroleo-950 overflow-hidden flex flex-col relative">
          {/* Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120px] h-[28px] bg-black rounded-b-2xl z-20 flex items-center justify-center">
            <div className="w-[10px] h-[10px] rounded-full bg-zinc-800 border border-zinc-700" />
          </div>

          {/* Screen content */}
          <StatusBar />
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* App header */}
            <div className="px-4 pt-1 pb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 rounded-md bg-gradient-to-br from-menta-500 to-menta-600 flex items-center justify-center">
                  <span className="text-[8px] font-black text-white">V</span>
                </div>
                <span className="text-xs font-bold tracking-tight">
                  Vai<span className="text-menta-400">vén</span>
                </span>
              </div>
              <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs">
                😎
              </div>
            </div>

            {/* Active screen */}
            {tab === 'wallet' && <WalletScreen />}
            {tab === 'send' && <SendScreen />}
            {tab === 'wall' && <WallScreen />}
          </div>

          <BottomTabs />
        </div>
      </div>

      {/* Glow behind phone */}
      <div className="absolute inset-0 -z-10 blur-[80px] opacity-40 bg-gradient-to-b from-menta-500/30 via-transparent to-dorado/20 rounded-full scale-75" />
    </div>
  )
}

/* ─────────────── Sub-components ──────────────── */

function MiniBtn({
  icon,
  label,
  accent = 'menta',
}: {
  icon: ReactNode
  label: string
  accent?: 'menta' | 'amber'
}) {
  const cls =
    accent === 'amber'
      ? 'bg-dorado/10 text-dorado-light/80 hover:bg-dorado/20'
      : 'bg-menta-500/10 text-menta-300/80 hover:bg-menta-500/20'
  return (
    <button className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-medium transition-colors ${cls}`}>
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
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl glass hover:bg-white/[0.06] transition-colors">
      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sm shrink-0">
        {emoji}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-semibold text-white truncate">{label}</p>
        <p className="text-[10px] text-white/40">{sub}</p>
      </div>
      <p
        className={`text-[11px] font-semibold ${
          positive ? 'text-menta-400' : negative ? 'text-red-400/80' : 'text-white/60'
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
      <p className="text-sm font-bold text-white">Enviar dinero</p>

      {/* Recipient */}
      <div>
        <p className="text-[10px] text-white/40 uppercase tracking-wider font-medium mb-1.5">Para</p>
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl glass">
          <div className="w-8 h-8 rounded-full bg-menta-500/20 flex items-center justify-center text-sm">
            👨‍💻
          </div>
          <div>
            <p className="text-xs font-semibold text-white">Carlos M.</p>
            <p className="text-[10px] text-menta-400">@carlos</p>
          </div>
          <ChevronRight className="w-4 h-4 text-white/20 ml-auto" />
        </div>
      </div>

      {/* Currency toggle */}
      <div>
        <p className="text-[10px] text-white/40 uppercase tracking-wider font-medium mb-1.5">Moneda</p>
        <div className="flex rounded-xl overflow-hidden glass p-0.5">
          {(['BS', 'USD'] as Currency[]).map((c) => (
            <button
              key={c}
              onClick={() => setCurrency(c)}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                currency === c
                  ? c === 'USD'
                    ? 'bg-dorado/20 text-dorado-light shadow-sm'
                    : 'bg-menta-500/20 text-menta-400 shadow-sm'
                  : 'text-white/40 hover:text-white/60'
              }`}
            >
              {c === 'BS' ? '🇻🇪 Bolívares' : '💵 Dólares'}
            </button>
          ))}
        </div>
      </div>

      {/* Amount */}
      <div>
        <p className="text-[10px] text-white/40 uppercase tracking-wider font-medium mb-1.5">Monto</p>
        <div className="flex items-center justify-center py-4 rounded-xl glass">
          <span className={`text-3xl font-bold ${currency === 'USD' ? 'text-dorado-light' : 'text-menta-400'}`}>
            {currency === 'USD' ? '$' : 'Bs'}{' '}
          </span>
          <span className="text-3xl font-bold text-white">5.00</span>
        </div>
      </div>

      {/* Note */}
      <div>
        <p className="text-[10px] text-white/40 uppercase tracking-wider font-medium mb-1.5">Nota</p>
        <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl glass text-xs text-white/60">
          Por las empanadas 🫓
        </div>
      </div>

      {/* Send button */}
      <button
        onClick={onSend}
        className="w-full py-3 rounded-2xl bg-gradient-to-r from-menta-500 to-menta-600 text-sm font-bold text-petroleo-950 hover:brightness-110 active:scale-[0.98] transition-all shadow-lg shadow-menta-500/20"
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
      <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center text-2xl mb-4">
        👨‍💻
      </div>
      <p className="text-xs text-white/50">Enviar a</p>
      <p className="text-sm font-bold text-white">@carlos</p>

      <div className="my-5 text-center">
        <p className={`text-4xl font-bold ${currency === 'USD' ? 'text-dorado-light' : 'text-menta-400'}`}>
          {currency === 'USD' ? '$' : 'Bs'} 5.00
        </p>
        <p className="text-[10px] text-white/30 mt-1">Por las empanadas 🫓</p>
      </div>

      <div className="w-full space-y-2">
        <button
          onClick={onConfirm}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-menta-500 to-menta-600 text-sm font-bold text-petroleo-950 hover:brightness-110 active:scale-[0.98] transition-all animate-pulse-menta"
        >
          Confirmar envío
        </button>
        <p className="text-center text-[10px] text-white/20">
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
      <div className="w-16 h-16 rounded-full bg-menta-500/20 flex items-center justify-center mb-4 animate-pulse-menta">
        <Check className="w-8 h-8 text-menta-400" strokeWidth={3} />
      </div>
      <p className="text-lg font-bold text-white mb-1">¡Enviado!</p>
      <p className="text-xs text-white/50 text-center">
        Tu pago a <span className="text-menta-400 font-semibold">@carlos</span> se
        procesó al instante
      </p>
      <p className="text-[10px] text-white/25 mt-4">
        Redirigiendo al muro…
      </p>
    </div>
  )
}
