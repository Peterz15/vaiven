import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type SetStateAction,
} from 'react'
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpDown,
  ArrowUpFromLine,
  BadgeCheck,
  BatteryFull,
  Calculator,
  Check,
  ChevronDown,
  ChevronLeft,
  Clock,
  Delete,
  Divide,
  Eye,
  EyeOff,
  Heart,
  LoaderCircle,
  Lock,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  ShieldCheck,
  Signal,
  Smartphone,
  User,
  Users,
  Wallet,
  Wifi,
  X,
  type LucideIcon,
} from 'lucide-react'

/* ═══════════════════════════════════════════════════════════════════
 * Vaivén — PhoneSimulator (Monochrome Edition · ADR #7 / ADR #8)
 *
 * Interactive investor demo. All money is handled as integer minor
 * units (cents). Balances are NEVER stored: they are derived from an
 * append-only mini-ledger. Every money-moving action carries an
 * idempotencyKey, and the social wall type has no amount/currency.
 * Internal currency conversion is NOT offered: the Dual Wallet view
 * provides a bimodal BCV Reference Calculator + Split Bill tool.
 * ═══════════════════════════════════════════════════════════════════ */

/* ─────────────────────────── Types ─────────────────────────── */
type CurrencyCode = 'USD' | 'BS'
type Screen = 'home' | 'send' | 'receipt' | 'wallet'
type BimodalTab = 'calculadora' | 'split'
type NavDirection = 'forward' | 'back'
type TransferMode = 'send' | 'request'
type ActivityTab = 'mine' | 'social'
type Sheet = 'none' | 'topup' | 'qr' | 'withdraw' | 'profile'
type NavTab = 'transfers' | 'wallet' | 'social' | 'profile'
type QuickActionId = 'topup' | 'calculator' | 'qr' | 'withdraw'
type ActivityKind = 'p2p_out' | 'p2p_in' | 'request' | 'topup' | 'withdrawal'
type ActivityStatus = 'COMPLETED' | 'PENDING' | 'SUPERVISOR'
type DayGroup = 'today' | 'yesterday'
type WallVisibility = 'FRIENDS' | 'PRIVATE'
type FundingMethod = 'PAGO_MOVIL' | 'USDT'
type ToastTone = 'error' | 'info'
type DigitKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'
type KeypadKey = DigitKey | '.' | 'del'
type Balances = Record<CurrencyCode, number>

interface Contact {
  username: string
  name: string
}

interface Concept {
  emoji: string
  label: string
}

/** Append-only ledger line for the demo user's own accounts (signed delta). */
interface LedgerEntry {
  id: string
  txId: string
  currency: CurrencyCode
  deltaMinor: number
}

interface ActivityItem {
  id: string
  idempotencyKey: string
  kind: ActivityKind
  title: string
  detail: string
  time: string
  day: DayGroup
  currency: CurrencyCode
  /** Always a positive magnitude in minor units. */
  amountMinor: number
  sign: 1 | -1
  status: ActivityStatus
  /** Vaivén reference (VV-XXXXXX). */
  reference: string
  counterparty?: string
  concept?: Concept
  secondary?: string
  /** Bank / blockchain reference for top-ups (duplicates are rejected). */
  externalRef?: string
  wallVisible?: boolean
}

/** ⚠️ Business rule #4: this type intentionally has NO amount or currency. */
interface WallPost {
  id: string
  from: string
  to: string
  concept: string
  time: string
  likes: number
  liked: boolean
}

interface BankState {
  ledger: LedgerEntry[]
  activity: ActivityItem[]
  wall: WallPost[]
}

interface Transaction {
  activity: ActivityItem
  entries: { currency: CurrencyCode; deltaMinor: number }[]
  post?: WallPost
}

type ApplyResult = { ok: true; state: BankState } | { ok: false; reason: string }

interface ReceiptRow {
  label: string
  value: string
}

interface ReceiptData {
  variant: 'success' | 'pending'
  amountLabel: string
  title: string
  rows: ReceiptRow[]
}

interface PendingAction {
  tx: Transaction
  receipt: ReceiptData
  summary: string
}

interface SendDraft {
  mode: TransferMode
  recipient: string | null
  currency: CurrencyCode
  amountInput: string
  conceptId: ConceptId | null
  visibility: WallVisibility
  idempotencyKey: string
}

interface Toast {
  id: number
  message: string
  tone: ToastTone
}

/* ───────────────────────── Constants ───────────────────────── */
const DEMO_PIN = '123456'
const PROCESSING_MS = 600
const HIGHLIGHT_MS = 4000
const MAX_INTEGER_DIGITS = 9
/** Bs. cents per 1 USD → 1 USD = Bs. 236,45 (demo value, not live BCV data). */
const BCV_RATE_BS_MINOR_PER_USD = 236_45
const EXPRESS_FEE_BPS = 100
const SUPERVISOR_THRESHOLD_MINOR: Balances = { USD: 100_00, BS: 25_000_00 }
const QR_PAYER = 'erika'

const USER: Contact = { username: 'daniela', name: 'Daniela Rivas' }

const CONTACTS: readonly Contact[] = [
  { username: 'carlos', name: 'Carlos Mendoza' },
  { username: 'mariana', name: 'Mariana Pérez' },
  { username: 'aldemar', name: 'Aldemar Rojas' },
  { username: 'cesar', name: 'César Lugo' },
  { username: 'erika', name: 'Erika Salas' },
]

/** Hidden directory: only reachable through exact @username search (anti-enumeration). */
const DIRECTORY: readonly Contact[] = [
  ...CONTACTS,
  { username: 'luisa', name: 'Luisa Fernández' },
  { username: 'jose', name: 'José Gregorio Ruiz' },
  { username: 'valentina', name: 'Valentina Ortiz' },
]

const CONCEPTS = [
  { id: 'coffee', emoji: '☕', label: 'Café' },
  { id: 'food', emoji: '🍔', label: 'Comida' },
  { id: 'match', emoji: '🏓', label: 'Partida' },
  { id: 'pana', emoji: '🤝', label: 'Pana' },
] as const
type ConceptId = (typeof CONCEPTS)[number]['id']
const DEFAULT_CONCEPT: Concept = { emoji: '💸', label: 'Pago' }

const DIGIT_KEYS: readonly DigitKey[] = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
const AMOUNT_KEYPAD: readonly KeypadKey[] = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del']
const PIN_KEYPAD: readonly (DigitKey | 'del' | 'blank')[] = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'blank', '0', 'del']

const TOPUP_PRESETS: Record<CurrencyCode, readonly number[]> = {
  USD: [10_00, 25_00, 100_00],
  BS: [1_000_00, 3_500_00, 10_000_00],
}
const WITHDRAW_PRESETS: Record<CurrencyCode, readonly number[]> = {
  USD: [10_00, 25_00, 50_00, 150_00],
  BS: [1_000_00, 5_000_00, 10_000_00, 30_000_00],
}
const QR_PRESETS: Record<CurrencyCode, readonly number[]> = {
  USD: [5_00, 10_00, 20_00],
  BS: [500_00, 1_000_00, 2_500_00],
}
const CALCULATOR_PRESETS: Record<CurrencyCode, readonly number[]> = {
  USD: [10_00, 20_00, 50_00],
  BS: [100_00, 500_00, 1_000_00],
}
const SPLIT_PRESETS: readonly number[] = [2, 3, 4]

/* ────────────────────── Money helpers (integers only) ────────────────────── */
function otherCurrency(currency: CurrencyCode): CurrencyCode {
  return currency === 'USD' ? 'BS' : 'USD'
}

function currencySymbol(currency: CurrencyCode): string {
  return currency === 'USD' ? '$' : 'Bs.'
}

function groupWhole(whole: number, currency: CurrencyCode): string {
  return whole.toLocaleString(currency === 'USD' ? 'en-US' : 'es-VE')
}

function formatNumber(minor: number, currency: CurrencyCode, compact = false): string {
  const abs = Math.abs(minor)
  const whole = Math.floor(abs / 100)
  const cents = abs % 100
  const grouped = groupWhole(whole, currency)
  if (compact && cents === 0) return grouped
  return `${grouped}${currency === 'USD' ? '.' : ','}${String(cents).padStart(2, '0')}`
}

function formatMoney(minor: number, currency: CurrencyCode, compact = false): string {
  const number = formatNumber(minor, currency, compact)
  return currency === 'USD' ? `$${number}` : `Bs. ${number}`
}

const BCV_RATE_LABEL = formatNumber(BCV_RATE_BS_MINOR_PER_USD, 'BS')

/** Purely informational reference calculation at the simulated BCV rate. */
function convertReferenceMinor(amountMinor: number, from: CurrencyCode): number {
  return from === 'USD'
    ? Math.floor((amountMinor * BCV_RATE_BS_MINOR_PER_USD) / 100)
    : Math.floor((amountMinor * 100) / BCV_RATE_BS_MINOR_PER_USD)
}

function expressFee(amountMinor: number): number {
  // Integer ceil of amount × bps / 10 000.
  return Math.floor((amountMinor * EXPRESS_FEE_BPS + 9_999) / 10_000)
}

/** Converts a keypad string such as "50.5" into minor units (5050) without floats. */
function parseAmountInput(input: string): number {
  if (input === '') return 0
  const [whole = '', frac = ''] = input.split('.')
  const wholeMinor = Number(whole || '0') * 100
  const fracMinor = Number(frac.padEnd(2, '0').slice(0, 2))
  const total = wholeMinor + fracMinor
  return Number.isSafeInteger(total) ? total : 0
}

function minorToInput(minor: number): string {
  const whole = Math.floor(minor / 100)
  const cents = minor % 100
  return cents === 0 ? String(whole) : `${whole}.${String(cents).padStart(2, '0')}`
}

function isDigitKey(key: string): key is DigitKey {
  return (DIGIT_KEYS as readonly string[]).includes(key)
}

function applyKeypadInput(current: string, key: KeypadKey): string {
  if (key === 'del') return current.slice(0, -1)
  if (key === '.') {
    if (current.includes('.')) return current
    return current === '' ? '0.' : `${current}.`
  }
  const [whole = '', frac] = current.split('.')
  if (frac !== undefined) return frac.length >= 2 ? current : current + key
  if (whole === '0') return key
  if (whole.length >= MAX_INTEGER_DIGITS) return current
  return current + key
}

function sanitizeAmountText(raw: string): string {
  let result = ''
  for (const char of raw) {
    if (isDigitKey(char)) result = applyKeypadInput(result, char)
    else if (char === '.' || char === ',') result = applyKeypadInput(result, '.')
  }
  return result
}

function formatAmountInput(input: string, currency: CurrencyCode): string {
  const [whole = '', frac] = input.split('.')
  const grouped = groupWhole(Number(whole || '0'), currency)
  const decimals = frac !== undefined ? `${currency === 'USD' ? '.' : ','}${frac}` : ''
  return currency === 'USD' ? `$${grouped}${decimals}` : `Bs. ${grouped}${decimals}`
}

function deriveBalances(ledger: readonly LedgerEntry[]): Balances {
  return ledger.reduce<Balances>(
    (acc, entry) => ({ ...acc, [entry.currency]: acc[entry.currency] + entry.deltaMinor }),
    { USD: 0, BS: 0 },
  )
}

/* ─────────────────────── Identity helpers ─────────────────────── */
function randomDigits(length: number): string {
  const buffer = new Uint32Array(1)
  crypto.getRandomValues(buffer)
  return String(buffer[0] % 10 ** length).padStart(length, '0')
}

/** Works in insecure contexts too (crypto.randomUUID requires HTTPS). */
function newIdempotencyKey(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

function generateReference(state: BankState): string {
  const taken = new Set(state.activity.map((item) => item.reference))
  let reference = `VV-${randomDigits(6)}`
  while (taken.has(reference)) reference = `VV-${randomDigits(6)}`
  return reference
}

function findContact(username: string): Contact | undefined {
  if (username === USER.username) return USER
  return DIRECTORY.find((contact) => contact.username === username)
}

function initialsOf(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
}

function conceptOf(id: ConceptId | null): Concept {
  return CONCEPTS.find((concept) => concept.id === id) ?? DEFAULT_CONCEPT
}

function conceptText(concept: Concept): string {
  return `${concept.emoji} ${concept.label}`
}

function createDraft(
  mode: TransferMode,
  recipient: string | null,
  currency: CurrencyCode,
  amountInput = '',
): SendDraft {
  return {
    mode,
    recipient,
    currency,
    amountInput,
    conceptId: null,
    visibility: 'FRIENDS',
    idempotencyKey: newIdempotencyKey(),
  }
}

/* ─────────────────────── Ledger engine (demo) ─────────────────────── */
/**
 * Pure + idempotent. A replayed idempotencyKey returns the current state
 * unchanged; any entry that would leave a negative balance rejects the
 * whole transaction (atomic: all entries or none).
 */
function applyTransaction(state: BankState, tx: Transaction): ApplyResult {
  if (state.activity.some((item) => item.idempotencyKey === tx.activity.idempotencyKey)) {
    return { ok: true, state }
  }
  if (!tx.entries.every((entry) => Number.isSafeInteger(entry.deltaMinor))) {
    return { ok: false, reason: 'Monto inválido.' }
  }
  const projected = deriveBalances(state.ledger)
  for (const entry of tx.entries) projected[entry.currency] += entry.deltaMinor
  if (projected.USD < 0 || projected.BS < 0) {
    return { ok: false, reason: 'Saldo insuficiente: la cuenta quedaría en negativo.' }
  }
  const entries: LedgerEntry[] = tx.entries.map((entry, index) => ({
    id: `${tx.activity.id}-${index}`,
    txId: tx.activity.id,
    ...entry,
  }))
  return {
    ok: true,
    state: {
      ledger: [...state.ledger, ...entries],
      activity: [tx.activity, ...state.activity],
      wall: tx.post ? [tx.post, ...state.wall] : state.wall,
    },
  }
}

/** Operator / Supervisor / payer approval. Idempotent: a settled item is a no-op. */
function settleActivity(state: BankState, id: string): BankState {
  const item = state.activity.find((entry) => entry.id === id)
  if (!item || item.status === 'COMPLETED') return state

  const credits = item.kind === 'topup' || item.kind === 'request'
  const ledger: LedgerEntry[] = credits
    ? [...state.ledger, { id: `${id}-settle`, txId: id, currency: item.currency, deltaMinor: item.amountMinor }]
    : state.ledger

  const concept = item.concept ?? DEFAULT_CONCEPT
  const detail =
    item.kind === 'topup'
      ? 'Aprobada por Operador'
      : item.kind === 'request'
        ? `Recibido · ${concept.label}`
        : 'Retiro procesado'

  const wall: WallPost[] =
    item.kind === 'request' && item.counterparty && item.wallVisible
      ? [
          {
            id: `post-${id}`,
            from: item.counterparty,
            to: USER.username,
            concept: conceptText(concept),
            time: 'Ahora',
            likes: 0,
            liked: false,
          },
          ...state.wall,
        ]
      : state.wall

  return {
    ledger,
    activity: state.activity.map((entry) =>
      entry.id === id ? { ...entry, status: 'COMPLETED', detail, time: 'Ahora' } : entry,
    ),
    wall,
  }
}

function createInitialBank(): BankState {
  const activity: ActivityItem[] = [
    {
      id: 'seed-1', idempotencyKey: 'seed-1', kind: 'p2p_out', title: '@carlos',
      detail: 'Enviado · Parrilla', concept: { emoji: '🥩', label: 'Parrilla' }, time: '9:15',
      day: 'today', currency: 'USD', amountMinor: 25_00, sign: -1, status: 'COMPLETED',
      reference: 'VV-310578', counterparty: 'carlos',
    },
    {
      id: 'seed-2', idempotencyKey: 'seed-2', kind: 'p2p_in', title: '@mariana',
      detail: 'Recibido · Pago Móvil', time: '8:02', day: 'today', currency: 'USD',
      amountMinor: 120_00, sign: 1, status: 'COMPLETED', reference: 'VV-552910', counterparty: 'mariana',
    },
    {
      id: 'seed-3', idempotencyKey: 'seed-3', kind: 'topup', title: 'Recarga Pago Móvil',
      detail: 'Banesco · Ref. 458201', time: '7:40', day: 'today', currency: 'BS',
      amountMinor: 3_500_00, sign: 1, status: 'PENDING', reference: 'VV-118204', externalRef: '458201',
    },
    {
      id: 'seed-4', idempotencyKey: 'seed-4', kind: 'p2p_in', title: '@erika',
      detail: 'Recibido · Arepas', time: '19:30', day: 'yesterday', currency: 'USD',
      amountMinor: 8_50, sign: 1, status: 'COMPLETED', reference: 'VV-904417', counterparty: 'erika',
    },
    {
      id: 'seed-5', idempotencyKey: 'seed-5', kind: 'p2p_in', title: '@aldemar',
      detail: 'Recibido · Cuenta dividida', time: '14:10', day: 'yesterday', currency: 'BS',
      amountMinor: 4_729_00, sign: 1, status: 'COMPLETED', reference: 'VV-671093', counterparty: 'aldemar',
    },
    {
      id: 'seed-6', idempotencyKey: 'seed-6', kind: 'p2p_out', title: '@cesar',
      detail: 'Enviado · Torneo', time: '11:05', day: 'yesterday', currency: 'USD',
      amountMinor: 10_00, sign: -1, status: 'COMPLETED', reference: 'VV-287346', counterparty: 'cesar',
    },
  ]

  // Opening balances + completed seed movements → USD 245.50 / Bs. 18.430,00
  const ledger: LedgerEntry[] = [
    { id: 'le-open-usd', txId: 'opening', currency: 'USD', deltaMinor: 152_00 },
    { id: 'le-open-bs', txId: 'opening', currency: 'BS', deltaMinor: 13_701_00 },
    { id: 'le-6', txId: 'seed-6', currency: 'USD', deltaMinor: -10_00 },
    { id: 'le-5', txId: 'seed-5', currency: 'BS', deltaMinor: 4_729_00 },
    { id: 'le-4', txId: 'seed-4', currency: 'USD', deltaMinor: 8_50 },
    { id: 'le-2', txId: 'seed-2', currency: 'USD', deltaMinor: 120_00 },
    { id: 'le-1', txId: 'seed-1', currency: 'USD', deltaMinor: -25_00 },
  ]

  const wall: WallPost[] = [
    { id: 'post-a', from: 'aldemar', to: 'cesar', concept: '🏓 Torneo del viernes', time: '12 min', likes: 4, liked: false },
    { id: 'post-b', from: 'mariana', to: 'erika', concept: '🍕 Pizza del jueves', time: '1 h', likes: 7, liked: true },
    { id: 'post-c', from: 'carlos', to: 'aldemar', concept: "⛽ Gasolina pa' la playa", time: '3 h', likes: 2, liked: false },
    { id: 'post-d', from: 'cesar', to: 'mariana', concept: '🎂 Vaca para la torta', time: 'Ayer', likes: 11, liked: false },
  ]

  return { ledger, activity, wall }
}

/* ─────────────────────── Fake QR (illustrative) ─────────────────────── */
function buildQrMatrix(seed: string, size = 25): boolean[][] {
  let hash = 2166136261
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 16777619) >>> 0
  }
  const next = (): number => {
    hash ^= hash << 13
    hash >>>= 0
    hash ^= hash >>> 17
    hash ^= hash << 5
    hash >>>= 0
    return hash
  }
  const matrix = Array.from({ length: size }, () => Array.from({ length: size }, () => (next() & 1) === 1))
  const drawFinder = (originX: number, originY: number): void => {
    for (let dy = -1; dy <= 7; dy += 1) {
      for (let dx = -1; dx <= 7; dx += 1) {
        const x = originX + dx
        const y = originY + dy
        if (x < 0 || y < 0 || x >= size || y >= size) continue
        const inBox = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6
        const ring = inBox && (dx === 0 || dx === 6 || dy === 0 || dy === 6)
        const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4
        matrix[y][x] = ring || core
      }
    }
  }
  drawFinder(0, 0)
  drawFinder(size - 7, 0)
  drawFinder(0, size - 7)
  return matrix
}

/* ─────────────────────── Hooks ─────────────────────── */
/** setTimeout wrapper that clears every pending timer on unmount (audit C4). */
function useSafeTimeouts(): (fn: () => void, ms: number) => void {
  const timers = useRef<Set<number>>(new Set())
  useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach((id) => window.clearTimeout(id))
      pending.clear()
    }
  }, [])
  const schedule = useRef((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id)
      fn()
    }, ms)
    timers.current.add(id)
  })
  return schedule.current
}

/* ═══════════════════════════ Main component ═══════════════════════════ */
export default function PhoneSimulator() {
  const [bank, setBank] = useState<BankState>(createInitialBank)
  const bankRef = useRef<BankState>(bank)
  useEffect(() => {
    bankRef.current = bank
  }, [bank])

  const [screen, setScreen] = useState<Screen>('home')
  const [direction, setDirection] = useState<NavDirection>('forward')
  const [currency, setCurrency] = useState<CurrencyCode>('USD')
  const [mode, setMode] = useState<TransferMode>('send')
  const [activityTab, setActivityTab] = useState<ActivityTab>('mine')
  const [sheet, setSheet] = useState<Sheet>('none')
  const [hideBalance, setHideBalance] = useState(false)
  const [draft, setDraft] = useState<SendDraft>(() => createDraft('send', null, 'USD'))
  const [pickerOnOpen, setPickerOnOpen] = useState(false)
  const [sliderResetKey, setSliderResetKey] = useState(0)
  const [pinRequest, setPinRequest] = useState<PendingAction | null>(null)
  const [processing, setProcessing] = useState(false)
  const [receipt, setReceipt] = useState<ReceiptData | null>(null)
  const [highlightId, setHighlightId] = useState<string | null>(null)
  const [toast, setToast] = useState<Toast | null>(null)
  const [scrollSignal, setScrollSignal] = useState(0)
  const schedule = useSafeTimeouts()

  const balances = deriveBalances(bank.ledger)

  /* ── UI helpers ── */
  const go = (next: Screen, dir: NavDirection) => {
    setDirection(dir)
    setScreen(next)
  }

  const showToast = (message: string, tone: ToastTone) => {
    const id = Date.now()
    setToast({ id, message, tone })
    schedule(() => setToast((current) => (current?.id === id ? null : current)), 2600)
  }

  const flashHighlight = (id: string) => {
    setHighlightId(id)
    schedule(() => setHighlightId((current) => (current === id ? null : current)), HIGHLIGHT_MS)
  }

  /* ── Transaction pipeline: (PIN) → 600 ms processing → ledger → receipt ── */
  const runAction = (action: PendingAction) => {
    setPinRequest(null)
    setSheet('none')
    setProcessing(true)
    schedule(() => {
      const result = applyTransaction(bankRef.current, action.tx)
      setProcessing(false)
      if (!result.ok) {
        showToast(result.reason, 'error')
        setSliderResetKey((key) => key + 1)
        return
      }
      bankRef.current = result.state
      setBank(result.state)
      setReceipt(action.receipt)
      setHighlightId(action.tx.activity.id)
      go('receipt', 'forward')
    }, PROCESSING_MS)
  }

  const requestAction = (action: PendingAction, requirePin: boolean) => {
    if (requirePin) setPinRequest(action)
    else runAction(action)
  }

  /* ── Send / Request ── */
  const openSend = (
    recipient: string | null,
    nextMode: TransferMode,
    prefillMinor?: number,
    prefillCurrency?: CurrencyCode,
  ) => {
    const targetCurrency = prefillCurrency ?? currency
    const amountInput = prefillMinor && prefillMinor > 0 ? minorToInput(prefillMinor) : ''
    setCurrency(targetCurrency)
    setMode(nextMode)
    setDraft(createDraft(nextMode, recipient, targetCurrency, amountInput))
    setPickerOnOpen(recipient === null)
    setSliderResetKey((key) => key + 1)
    setSheet('none')
    go('send', 'forward')
  }

  const buildSendAction = (): PendingAction | string => {
    const contact = draft.recipient ? findContact(draft.recipient) : undefined
    if (!contact) return 'Elige un destinatario.'
    const amountMinor = parseAmountInput(draft.amountInput)
    if (amountMinor <= 0) return 'Ingresa un monto válido.'
    if (draft.mode === 'send' && amountMinor > balances[draft.currency]) return 'Saldo insuficiente.'

    const concept = conceptOf(draft.conceptId)
    const reference = generateReference(bank)
    const amountLabel = formatMoney(amountMinor, draft.currency)
    const wallVisible = draft.visibility === 'FRIENDS'
    const handle = `@${contact.username}`
    const base = {
      id: draft.idempotencyKey,
      idempotencyKey: draft.idempotencyKey,
      title: handle,
      time: 'Ahora',
      day: 'today' as const,
      currency: draft.currency,
      amountMinor,
      reference,
      counterparty: contact.username,
      concept,
      wallVisible,
    }

    if (draft.mode === 'request') {
      return {
        tx: {
          activity: { ...base, kind: 'request', detail: `Solicitud · ${concept.label}`, sign: 1, status: 'PENDING' },
          entries: [],
        },
        receipt: {
          variant: 'pending',
          amountLabel,
          title: `Solicitud enviada a ${handle}`,
          rows: [
            { label: 'De', value: `${contact.name} (${handle})` },
            { label: 'Concepto', value: conceptText(concept) },
            { label: 'Comisión P2P', value: `${formatMoney(0, draft.currency)} (Gratis)` },
            { label: 'Estado', value: 'Esperando pago' },
            { label: 'Referencia', value: reference },
          ],
        },
        summary: `Solicitarás ${amountLabel} a ${handle}`,
      }
    }

    return {
      tx: {
        activity: { ...base, kind: 'p2p_out', detail: `Enviado · ${concept.label}`, sign: -1, status: 'COMPLETED' },
        entries: [{ currency: draft.currency, deltaMinor: -amountMinor }],
        post: wallVisible
          ? {
              id: `post-${draft.idempotencyKey}`,
              from: USER.username,
              to: contact.username,
              concept: conceptText(concept),
              time: 'Ahora',
              likes: 0,
              liked: false,
            }
          : undefined,
      },
      receipt: {
        variant: 'success',
        amountLabel,
        title: `Enviado a ${handle}`,
        rows: [
          { label: 'Para', value: `${contact.name} (${handle})` },
          { label: 'Concepto', value: conceptText(concept) },
          { label: 'Comisión P2P', value: `${formatMoney(0, draft.currency)} (Gratis)` },
          { label: 'Acreditación', value: 'Al instante' },
          { label: 'Muro social', value: wallVisible ? 'Amigos · sin monto' : 'Privado' },
          { label: 'Referencia', value: reference },
        ],
      },
      summary: `Enviarás ${amountLabel} a ${handle}`,
    }
  }

  const handleSlideComplete = () => {
    const action = buildSendAction()
    if (typeof action === 'string') {
      showToast(action, 'error')
      setSliderResetKey((key) => key + 1)
      return
    }
    requestAction(action, draft.mode === 'send')
  }

  const handlePinCancel = () => {
    setPinRequest(null)
    setSliderResetKey((key) => key + 1)
  }

  const handleReceiptDone = () => {
    setReceipt(null)
    go('home', 'back')
    if (highlightId) flashHighlight(highlightId)
  }

  /* ── Bimodal Tool: Reference Calculator & Split Bill ── */
  const handleUseCalculatedAmount = (amountMinor: number, targetCurrency: CurrencyCode) => {
    if (amountMinor <= 0) {
      showToast('Ingresa un monto para continuar.', 'error')
      return
    }
    openSend(null, 'send', amountMinor, targetCurrency)
    showToast(`Monto cargado: ${formatMoney(amountMinor, targetCurrency)}`, 'info')
  }

  const handleSplitRequest = (
    targetCurrency: CurrencyCode,
    totalMinor: number,
    splitCount: number,
  ): string | null => {
    if (totalMinor <= 0) return 'Ingresa un monto total para dividir.'
    if (splitCount < 1) return 'Selecciona entre cuántas personas dividir.'
    const perPersonMinor = Math.floor(totalMinor / splitCount)
    if (perPersonMinor <= 0) return 'El monto por persona es muy pequeño.'

    setProcessing(true)
    schedule(() => {
      const current = bankRef.current
      const key = newIdempotencyKey()
      const reference = generateReference(current)
      const friend = CONTACTS[0]
      const concept: Concept = { emoji: '👥', label: `Cuenta ÷ ${splitCount}` }
      const tx: Transaction = {
        activity: {
          id: key,
          idempotencyKey: key,
          kind: 'request',
          title: `@${friend.username}`,
          detail: `Solicitud · ${concept.label}`,
          time: 'Ahora',
          day: 'today',
          currency: targetCurrency,
          amountMinor: perPersonMinor,
          sign: 1,
          status: 'PENDING',
          reference,
          counterparty: friend.username,
          concept,
          secondary: `Total ${formatMoney(totalMinor, targetCurrency)}`,
          wallVisible: true,
        },
        entries: [],
      }
      const result = applyTransaction(current, tx)
      setProcessing(false)
      if (!result.ok) {
        showToast(result.reason, 'error')
        return
      }
      bankRef.current = result.state
      setBank(result.state)
      flashHighlight(key)
      showToast('Solicitudes P2P enviadas con éxito', 'info')
    }, PROCESSING_MS)
    return null
  }

  /* ── Top-up (Pago Móvil / USDT) ── */
  const handleTopUp = (method: FundingMethod, amountMinor: number, bankReference: string): string | null => {
    if (!/^\d{6,12}$/.test(bankReference)) return 'La referencia debe tener entre 6 y 12 dígitos.'
    if (bank.activity.some((item) => item.externalRef === bankReference)) {
      return 'Referencia duplicada: ya fue registrada y se rechazó automáticamente.'
    }
    if (amountMinor <= 0) return 'Elige un monto.'
    const target: CurrencyCode = method === 'PAGO_MOVIL' ? 'BS' : 'USD'
    const key = newIdempotencyKey()
    const reference = generateReference(bank)
    const methodLabel = method === 'PAGO_MOVIL' ? 'Pago Móvil' : 'USDT (TRC-20)'
    requestAction(
      {
        tx: {
          activity: {
            id: key, idempotencyKey: key, kind: 'topup',
            title: method === 'PAGO_MOVIL' ? 'Recarga Pago Móvil' : 'Recarga USDT',
            detail: `Ref. ${bankReference}`, time: 'Ahora', day: 'today', currency: target,
            amountMinor, sign: 1, status: 'PENDING', reference, externalRef: bankReference,
          },
          entries: [], // Credited only after Operator approval.
        },
        receipt: {
          variant: 'pending',
          amountLabel: formatMoney(amountMinor, target),
          title: 'Recarga en revisión',
          rows: [
            { label: 'Método', value: methodLabel },
            { label: 'Ref. bancaria', value: bankReference },
            { label: 'Estado', value: 'En revisión por Operador' },
            { label: 'Acreditación', value: 'Al aprobarse' },
            { label: 'Referencia', value: reference },
          ],
        },
        summary: '',
      },
      false,
    )
    return null
  }

  /* ── Withdrawal (Standard / Express, four-eyes rule) ── */
  const handleWithdraw = (target: CurrencyCode, amountMinor: number, express: boolean): string | null => {
    if (amountMinor <= 0) return 'Elige un monto.'
    const fee = express ? expressFee(amountMinor) : 0
    const total = amountMinor + fee
    if (total > balances[target]) return 'Saldo insuficiente para este retiro.'
    const needsSupervisor = amountMinor > SUPERVISOR_THRESHOLD_MINOR[target]
    const key = newIdempotencyKey()
    const reference = generateReference(bank)
    const destination = target === 'BS' ? 'Pago Móvil · 0414-•••-0101' : 'USDT · TVa1…9xQ'
    requestAction(
      {
        tx: {
          activity: {
            id: key, idempotencyKey: key, kind: 'withdrawal',
            title: `Retiro · ${target === 'BS' ? 'Pago Móvil' : 'USDT'}`,
            detail: needsSupervisor ? 'Requiere Supervisor' : express ? 'Exprés · En revisión' : 'Estándar · En revisión',
            time: 'Ahora', day: 'today', currency: target, amountMinor: total, sign: -1,
            status: needsSupervisor ? 'SUPERVISOR' : 'PENDING', reference,
          },
          // Funds are reserved immediately (debited to pending withdrawals).
          entries: [{ currency: target, deltaMinor: -total }],
        },
        receipt: {
          variant: 'pending',
          amountLabel: formatMoney(amountMinor, target),
          title: needsSupervisor ? 'Retiro pendiente de Supervisor' : 'Retiro en revisión',
          rows: [
            { label: 'Destino', value: destination },
            { label: 'Velocidad', value: express ? 'Exprés (~30 min)' : 'Estándar (24 h)' },
            { label: 'Comisión', value: fee === 0 ? 'Gratis' : formatMoney(fee, target) },
            { label: 'Total reservado', value: formatMoney(total, target) },
            { label: 'Aprobación', value: needsSupervisor ? 'Supervisor (4 ojos)' : 'Operador' },
            { label: 'Referencia', value: reference },
          ],
        },
        summary: `Retirarás ${formatMoney(amountMinor, target)}`,
      },
      true,
    )
    return null
  }

  /* ── QR charge ── */
  const handleQrPayment = (target: CurrencyCode, amountMinor: number) => {
    const payer = findContact(QR_PAYER)
    if (!payer || amountMinor <= 0) {
      showToast('No se pudo simular el cobro.', 'error')
      return
    }
    const key = newIdempotencyKey()
    const reference = generateReference(bank)
    const concept: Concept = { emoji: '📲', label: 'Cobro QR' }
    requestAction(
      {
        tx: {
          activity: {
            id: key, idempotencyKey: key, kind: 'p2p_in', title: `@${payer.username}`,
            detail: 'Recibido · Cobro QR', time: 'Ahora', day: 'today', currency: target,
            amountMinor, sign: 1, status: 'COMPLETED', reference, counterparty: payer.username, concept,
          },
          entries: [{ currency: target, deltaMinor: amountMinor }],
          post: {
            id: `post-${key}`, from: payer.username, to: USER.username,
            concept: conceptText(concept), time: 'Ahora', likes: 0, liked: false,
          },
        },
        receipt: {
          variant: 'success',
          amountLabel: formatMoney(amountMinor, target),
          title: `Recibiste de @${payer.username}`,
          rows: [
            { label: 'De', value: `${payer.name} (@${payer.username})` },
            { label: 'Método', value: 'Cobro QR' },
            { label: 'Comisión P2P', value: `${formatMoney(0, target)} (Gratis)` },
            { label: 'Acreditación', value: 'Al instante' },
            { label: 'Referencia', value: reference },
          ],
        },
        summary: '',
      },
      false,
    )
  }

  /* ── Pending items: Operator / Supervisor / payer simulation ── */
  const handleSettle = (id: string) => {
    const item = bank.activity.find((entry) => entry.id === id)
    if (!item) return
    setBank((prev) => settleActivity(prev, id))
    flashHighlight(id)
    const message =
      item.kind === 'topup'
        ? 'Recarga aprobada · saldo acreditado'
        : item.kind === 'request'
          ? `${item.title} pagó tu solicitud`
          : item.status === 'SUPERVISOR'
            ? 'Supervisor aprobó el retiro (4 ojos)'
            : 'Retiro aprobado por Operador'
    showToast(message, 'info')
  }

  const handleToggleLike = (postId: string) => {
    setBank((prev) => ({
      ...prev,
      wall: prev.wall.map((post) =>
        post.id === postId
          ? { ...post, liked: !post.liked, likes: post.liked ? post.likes - 1 : post.likes + 1 }
          : post,
      ),
    }))
  }

  const handleQuickAction = (action: QuickActionId) => {
    if (action === 'calculator') go('wallet', 'forward')
    else setSheet(action)
  }

  const handleNav = (tab: NavTab) => {
    if (tab === 'profile') {
      setSheet('profile')
      return
    }
    setSheet('none')
    if (tab === 'wallet') {
      if (screen !== 'wallet') go('wallet', 'forward')
      return
    }
    setActivityTab(tab === 'social' ? 'social' : 'mine')
    if (screen !== 'home') go('home', 'back')
    if (tab === 'social') setScrollSignal((signal) => signal + 1)
  }

  const handleReset = () => {
    const fresh = createInitialBank()
    bankRef.current = fresh
    setBank(fresh)
    setCurrency('USD')
    setMode('send')
    setActivityTab('mine')
    setSheet('none')
    setHideBalance(false)
    setHighlightId(null)
    go('home', 'back')
    showToast('Demo reiniciada', 'info')
  }

  const navActive: NavTab =
    sheet === 'profile' ? 'profile' : screen === 'wallet' ? 'wallet' : activityTab === 'social' ? 'social' : 'transfers'

  /* ── Render ── */
  return (
    <div
      id="simulator"
      role="region"
      aria-label="Demo interactiva de Vaivén"
      className="relative origin-top max-[400px]:-mb-[104px] max-[400px]:scale-[0.86]"
    >
      {/* Hardware buttons */}
      <div aria-hidden="true" className="absolute -left-[3px] top-[120px] h-8 w-[3px] rounded-l bg-zinc-700" />
      <div aria-hidden="true" className="absolute -left-[3px] top-[172px] h-14 w-[3px] rounded-l bg-zinc-700" />
      <div aria-hidden="true" className="absolute -left-[3px] top-[238px] h-14 w-[3px] rounded-l bg-zinc-700" />
      <div aria-hidden="true" className="absolute -right-[3px] top-[190px] h-20 w-[3px] rounded-r bg-zinc-700" />

      {/* Phone frame */}
      <div className="relative h-[740px] w-[360px] select-none overflow-hidden rounded-[48px] border-[8px] border-zinc-800 bg-[#09090B] text-white shadow-2xl shadow-black/60">
        {/* Dynamic Island */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-2.5 z-[70] h-[26px] w-[96px] -translate-x-1/2 rounded-full bg-black"
        />

        {/* Active screen */}
        <div
          key={screen}
          className={`absolute inset-0 flex flex-col ${
            direction === 'forward' ? 'animate-vv-screen-in' : 'animate-vv-screen-back'
          }`}
        >
          {screen === 'home' && (
            <HomeScreen
              balances={balances}
              currency={currency}
              onCurrencyChange={setCurrency}
              hideBalance={hideBalance}
              onToggleHide={() => setHideBalance((hidden) => !hidden)}
              mode={mode}
              onOpenSend={openSend}
              activityTab={activityTab}
              onActivityTabChange={setActivityTab}
              activity={bank.activity}
              wall={bank.wall}
              highlightId={highlightId}
              onQuickAction={handleQuickAction}
              onSettle={handleSettle}
              onToggleLike={handleToggleLike}
              scrollSignal={scrollSignal}
            />
          )}
          {screen === 'send' && (
            <SendScreen
              draft={draft}
              onDraftChange={setDraft}
              balances={balances}
              initialPickerOpen={pickerOnOpen}
              sliderResetKey={sliderResetKey}
              onBack={() => go('home', 'back')}
              onSlideComplete={handleSlideComplete}
            />
          )}
          {screen === 'receipt' && receipt && <ReceiptScreen receipt={receipt} onDone={handleReceiptDone} />}
          {screen === 'wallet' && (
            <WalletScreen
              balances={balances}
              activeCurrency={currency}
              onCurrencyChange={setCurrency}
              hideBalance={hideBalance}
              onUseAmount={handleUseCalculatedAmount}
              onSplitRequest={handleSplitRequest}
            />
          )}
        </div>

        {(screen === 'home' || screen === 'wallet') && <FloatingNav active={navActive} onSelect={handleNav} />}

        {/* Bottom sheets */}
        {sheet === 'topup' && (
          <BottomSheet title="Recargar saldo" onClose={() => setSheet('none')}>
            <TopUpSheet onSubmit={handleTopUp} />
          </BottomSheet>
        )}
        {sheet === 'withdraw' && (
          <BottomSheet title="Retirar" onClose={() => setSheet('none')}>
            <WithdrawSheet balances={balances} initialCurrency={currency} onSubmit={handleWithdraw} />
          </BottomSheet>
        )}
        {sheet === 'qr' && (
          <BottomSheet title="Cobrar con QR" onClose={() => setSheet('none')}>
            <QrSheet currency={currency} onSimulate={handleQrPayment} />
          </BottomSheet>
        )}
        {sheet === 'profile' && (
          <BottomSheet title="Perfil" onClose={() => setSheet('none')}>
            <ProfileSheet onReset={handleReset} />
          </BottomSheet>
        )}

        {pinRequest && (
          <PinSheet summary={pinRequest.summary} onCancel={handlePinCancel} onSuccess={() => runAction(pinRequest)} />
        )}
        {processing && <ProcessingOverlay />}

        {toast && (
          <div
            key={toast.id}
            role="status"
            className={`animate-vv-pop absolute left-1/2 top-12 z-[60] max-w-[300px] -translate-x-1/2 rounded-full px-4 py-2 text-center text-[12px] font-semibold shadow-xl ${
              toast.tone === 'error' ? 'bg-red-500 text-white' : 'bg-white text-black'
            }`}
          >
            {toast.message}
          </div>
        )}

        {/* Home indicator */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 left-1/2 z-[70] h-1 w-28 -translate-x-1/2 rounded-full bg-zinc-400/70"
        />
      </div>

      {/* Decorative glow */}
      <div className="animate-float pointer-events-none absolute inset-0 -z-10 scale-75 rounded-full bg-white/10 opacity-40 blur-[80px]" />
    </div>
  )
}

/* ═══════════════════════════ Shared UI ═══════════════════════════ */
function StatusBar() {
  return (
    <div className="flex h-11 shrink-0 items-center justify-between pl-7 pr-6 pt-1 text-[13px] font-semibold text-white">
      <span>10:42</span>
      <div className="flex items-center gap-1.5" aria-hidden="true">
        <Signal className="h-3.5 w-3.5" strokeWidth={2.5} />
        <Wifi className="h-3.5 w-3.5" strokeWidth={2.5} />
        <BatteryFull className="h-4 w-4" strokeWidth={2} />
      </div>
    </div>
  )
}

function Avatar({
  username,
  size = 'md',
  tone = 'dark',
}: {
  username: string
  size?: 'sm' | 'md' | 'lg'
  tone?: 'dark' | 'light'
}) {
  const contact = findContact(username)
  const sizeClass = size === 'sm' ? 'h-8 w-8 text-[11px]' : size === 'md' ? 'h-10 w-10 text-xs' : 'h-14 w-14 text-sm'
  const toneClass =
    tone === 'dark' ? 'border border-zinc-700 bg-[#18181B] text-white' : 'bg-zinc-100 text-zinc-900'
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${sizeClass} ${toneClass}`}
    >
      {initialsOf(contact?.name ?? username)}
    </span>
  )
}

function CurrencyToggle({
  value,
  onChange,
  labels,
  theme = 'dark',
}: {
  value: CurrencyCode
  onChange: (currency: CurrencyCode) => void
  labels: Record<CurrencyCode, string>
  theme?: 'dark' | 'light'
}) {
  const options: readonly CurrencyCode[] = ['USD', 'BS']
  return (
    <div
      role="radiogroup"
      aria-label="Moneda"
      className={`flex rounded-full p-1 ${theme === 'dark' ? 'border border-zinc-800 bg-[#18181B]' : 'bg-zinc-100'}`}
    >
      {options.map((option) => {
        const active = value === option
        const activeClass = theme === 'dark' ? 'bg-white text-black' : 'bg-[#09090B] text-white'
        const idleClass = theme === 'dark' ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-zinc-900'
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option)}
            className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
              active ? activeClass : idleClass
            }`}
          >
            {labels[option]}
          </button>
        )
      })}
    </div>
  )
}

function FloatingNav({ active, onSelect }: { active: NavTab; onSelect: (tab: NavTab) => void }) {
  const items: readonly { tab: NavTab; icon: LucideIcon; label: string }[] = [
    { tab: 'transfers', icon: ArrowLeftRight, label: 'Transferencias' },
    { tab: 'wallet', icon: Calculator, label: 'Calculadora' },
    { tab: 'social', icon: Users, label: 'Muro Social' },
    { tab: 'profile', icon: User, label: 'Perfil' },
  ]
  return (
    <nav
      aria-label="Navegación principal"
      className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[#09090B] p-1.5 shadow-2xl shadow-black/40 ring-1 ring-white/10"
    >
      {items.map(({ tab, icon: Icon, label }) => {
        const isActive = active === tab
        return (
          <button
            key={tab}
            type="button"
            aria-label={label}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onSelect(tab)}
            className={`flex h-11 w-11 items-center justify-center rounded-full transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
              isActive ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Icon className="h-5 w-5" strokeWidth={isActive ? 2.2 : 1.8} />
          </button>
        )
      })}
    </nav>
  )
}

/* ═══════════════════════════ View 1: Home ═══════════════════════════ */
function HomeScreen({
  balances,
  currency,
  onCurrencyChange,
  hideBalance,
  onToggleHide,
  mode,
  onOpenSend,
  activityTab,
  onActivityTabChange,
  activity,
  wall,
  highlightId,
  onQuickAction,
  onSettle,
  onToggleLike,
  scrollSignal,
}: {
  balances: Balances
  currency: CurrencyCode
  onCurrencyChange: (currency: CurrencyCode) => void
  hideBalance: boolean
  onToggleHide: () => void
  mode: TransferMode
  onOpenSend: (recipient: string | null, mode: TransferMode) => void
  activityTab: ActivityTab
  onActivityTabChange: (tab: ActivityTab) => void
  activity: readonly ActivityItem[]
  wall: readonly WallPost[]
  highlightId: string | null
  onQuickAction: (action: QuickActionId) => void
  onSettle: (id: string) => void
  onToggleLike: (postId: string) => void
  scrollSignal: number
}) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const activityRef = useRef<HTMLDivElement>(null)
  const secondary = otherCurrency(currency)

  useEffect(() => {
    if (scrollSignal === 0) return
    const container = sheetRef.current
    const target = activityRef.current
    if (container && target) container.scrollTo({ top: target.offsetTop - 12, behavior: 'smooth' })
  }, [scrollSignal])

  const quickActions: readonly { id: QuickActionId; icon: LucideIcon; label: string }[] = [
    { id: 'topup', icon: Plus, label: 'Recargar' },
    { id: 'calculator', icon: ArrowLeftRight, label: 'Calcular' },
    { id: 'qr', icon: QrCode, label: 'Cobrar QR' },
    { id: 'withdraw', icon: ArrowUpFromLine, label: 'Retirar' },
  ]

  return (
    <div className="flex h-full flex-col bg-[#09090B]">
      {/* ── Dark header ── */}
      <StatusBar />
      <div className="shrink-0 px-5 pb-5">
        <div className="flex items-center justify-between">
          <h3 className="text-[26px] font-bold tracking-tight">Vaivén</h3>
          <CurrencyToggle value={currency} onChange={onCurrencyChange} labels={{ USD: '$ USD', BS: 'Bs. VES' }} />
        </div>

        <div className="mt-3 flex items-end justify-between">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">Saldo disponible</p>
            <p key={`${currency}-${balances[currency]}`} className="animate-vv-pop text-[30px] font-bold leading-tight tracking-tight">
              {hideBalance ? '••••••' : formatMoney(balances[currency], currency)}
            </p>
            <p className="truncate text-xs text-zinc-400">
              {hideBalance ? '••••' : formatMoney(balances[secondary], secondary)} · BCV {BCV_RATE_LABEL}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleHide}
            aria-label={hideBalance ? 'Mostrar saldos' : 'Ocultar saldos'}
            className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#18181B] text-zinc-300 transition hover:text-white active:scale-95"
          >
            {hideBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        {/* Send / Request split pill */}
        <div className="mt-4 grid grid-cols-2 gap-1 rounded-full bg-[#18181B] p-1">
          {(['send', 'request'] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={mode === option}
              onClick={() => onOpenSend(null, option)}
              className={`rounded-full py-2.5 text-sm font-semibold transition active:scale-[0.97] ${
                mode === option ? 'bg-white text-black' : 'bg-[#18181B] text-white hover:bg-zinc-800'
              }`}
            >
              {option === 'send' ? 'Enviar' : 'Solicitar'}
            </button>
          ))}
        </div>

        {/* Quick send carousel */}
        <p className="mb-2.5 mt-4 text-xs font-semibold text-zinc-400">
          {mode === 'send' ? 'Envío rápido' : 'Solicitud rápida'}
        </p>
        <div className="vv-no-scrollbar -mx-5 flex gap-3.5 overflow-x-auto px-5">
          <button
            type="button"
            onClick={() => onOpenSend(null, mode)}
            className="group flex w-14 shrink-0 flex-col items-center gap-1.5"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-dashed border-zinc-600 text-white transition group-hover:border-white group-active:scale-95">
              <Plus className="h-5 w-5" />
            </span>
            <span className="text-[11px] text-zinc-400">Nuevo</span>
          </button>
          {CONTACTS.map((contact) => (
            <button
              key={contact.username}
              type="button"
              onClick={() => onOpenSend(contact.username, mode)}
              aria-label={`${mode === 'send' ? 'Enviar a' : 'Solicitar a'} ${contact.name}`}
              className="group flex w-14 shrink-0 flex-col items-center gap-1.5"
            >
              <span className="transition group-hover:scale-105 group-active:scale-95">
                <Avatar username={contact.username} size="lg" />
              </span>
              <span className="w-full truncate text-center text-[11px] text-zinc-400 group-hover:text-white">
                @{contact.username}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ── White sheet ── */}
      <div
        ref={sheetRef}
        className="vv-no-scrollbar relative flex-1 overflow-y-auto rounded-t-[32px] bg-white px-5 pb-28 pt-6 text-zinc-900"
      >
        <div className="grid grid-cols-4 gap-2">
          {quickActions.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => onQuickAction(id)}
              className="group flex flex-col items-center gap-1.5"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-100 text-zinc-900 transition group-hover:bg-zinc-200 group-active:scale-95">
                <Icon className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <span className="text-[11px] font-medium text-zinc-700">{label}</span>
            </button>
          ))}
        </div>

        <div ref={activityRef} className="mt-7">
          <div className="flex items-center justify-between">
            <h4 className="text-base font-bold tracking-tight">Actividad reciente</h4>
            {activityTab === 'social' && (
              <span className="flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-[10px] font-semibold text-zinc-700">
                <Lock className="h-3 w-3" /> Montos ocultos
              </span>
            )}
          </div>

          <div role="tablist" aria-label="Filtro de actividad" className="mt-3 grid grid-cols-2 rounded-full bg-zinc-100 p-1">
            {(['mine', 'social'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activityTab === tab}
                onClick={() => onActivityTabChange(tab)}
                className={`rounded-full py-2 text-[12px] font-semibold transition ${
                  activityTab === tab ? 'bg-[#09090B] text-white' : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                {tab === 'mine' ? 'Mis Movimientos' : 'Muro Social'}
              </button>
            ))}
          </div>

          <div role="tabpanel" className="mt-4">
            {activityTab === 'mine' ? (
              <MovementList activity={activity} highlightId={highlightId} onSettle={onSettle} />
            ) : (
              <WallList wall={wall} highlightId={highlightId} onToggleLike={onToggleLike} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function statusLabel(item: ActivityItem): string {
  if (item.status === 'SUPERVISOR') return 'Supervisor'
  return item.kind === 'request' ? 'Pendiente' : 'En revisión'
}

function settleLabel(item: ActivityItem): string {
  if (item.kind === 'request') return `Simular pago de ${item.title}`
  if (item.status === 'SUPERVISOR') return 'Aprobar como Supervisor'
  return 'Simular aprobación del Operador'
}

function MovementList({
  activity,
  highlightId,
  onSettle,
}: {
  activity: readonly ActivityItem[]
  highlightId: string | null
  onSettle: (id: string) => void
}) {
  const groups: readonly { day: DayGroup; label: string }[] = [
    { day: 'today', label: 'Hoy' },
    { day: 'yesterday', label: 'Ayer' },
  ]
  return (
    <div className="space-y-4">
      {groups.map(({ day, label }) => {
        const items = activity.filter((item) => item.day === day)
        if (items.length === 0) return null
        return (
          <section key={day}>
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">{label}</p>
            <ul>
              {items.map((item) => (
                <MovementRow key={item.id} item={item} highlighted={item.id === highlightId} onSettle={onSettle} />
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

function MovementRow({
  item,
  highlighted,
  onSettle,
}: {
  item: ActivityItem
  highlighted: boolean
  onSettle: (id: string) => void
}) {
  const pending = item.status !== 'COMPLETED'
  const amountClass = pending ? 'text-zinc-400' : item.sign > 0 ? 'text-[#10B981]' : 'text-zinc-900'
  const KindIcon: LucideIcon | null =
    item.kind === 'topup' ? ArrowDownToLine : item.kind === 'withdrawal' ? ArrowUpFromLine : null

  return (
    <li
      className={`-mx-2 flex items-center gap-3 rounded-2xl px-2 py-2.5 transition-colors ${
        highlighted ? 'animate-slide-up bg-zinc-100' : ''
      }`}
    >
      {item.counterparty ? (
        <Avatar username={item.counterparty} tone="light" />
      ) : (
        <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-100">
          {KindIcon && <KindIcon className="h-4 w-4" strokeWidth={1.8} />}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold">{item.title}</p>
        <p className="truncate text-[11px] text-zinc-500">
          {item.detail} · {item.time}
        </p>
        {pending && (
          <button
            type="button"
            onClick={() => onSettle(item.id)}
            className="mt-0.5 text-[10px] font-semibold text-zinc-900 underline underline-offset-2 hover:text-zinc-600"
          >
            {settleLabel(item)}
          </button>
        )}
      </div>
      <div className="shrink-0 text-right">
        <p className={`text-[13px] font-semibold ${amountClass}`}>
          {item.sign > 0 ? '+' : '-'}
          {formatMoney(item.amountMinor, item.currency)}
        </p>
        {item.secondary && <p className="text-[10px] text-zinc-500">{item.secondary}</p>}
        {pending && (
          <span className="mt-0.5 inline-flex items-center gap-1 rounded-full border border-zinc-200 px-2 py-0.5 text-[10px] font-medium text-zinc-600">
            <Clock className="h-2.5 w-2.5" /> {statusLabel(item)}
          </span>
        )}
      </div>
    </li>
  )
}

function WallList({
  wall,
  highlightId,
  onToggleLike,
}: {
  wall: readonly WallPost[]
  highlightId: string | null
  onToggleLike: (postId: string) => void
}) {
  return (
    <div>
      <ul className="divide-y divide-zinc-100">
        {wall.map((post) => {
          const fromMe = post.from === USER.username
          const toMe = post.to === USER.username
          return (
            <li
              key={post.id}
              className={`-mx-2 flex gap-3 rounded-2xl px-2 py-3 ${
                post.id === `post-${highlightId ?? ''}` ? 'animate-slide-up bg-zinc-100' : ''
              }`}
            >
              <div className="flex shrink-0 -space-x-3">
                <span className="rounded-full ring-2 ring-white">
                  <Avatar username={post.from} size="sm" tone="light" />
                </span>
                <span className="rounded-full ring-2 ring-white">
                  <Avatar username={post.to} size="sm" tone="light" />
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] leading-snug">
                  <span className="font-semibold">{fromMe ? 'Tú' : `@${post.from}`}</span>
                  <span className="text-zinc-500">{fromMe ? ' pagaste a ' : toMe ? ' te pagó' : ' pagó a '}</span>
                  {!toMe && <span className="font-semibold">@{post.to}</span>}
                </p>
                <p className="mt-0.5 text-[13px] text-zinc-700">{post.concept}</p>
                {/* ⚠️ Business rule #4 — no amount, no currency, ever. */}
                <div className="mt-1.5 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleLike(post.id)}
                    aria-pressed={post.liked}
                    aria-label={`Me gusta (${post.likes})`}
                    className={`flex items-center gap-1 text-[11px] font-semibold transition active:scale-90 ${
                      post.liked ? 'text-red-500' : 'text-zinc-500 hover:text-zinc-900'
                    }`}
                  >
                    <Heart className="h-3.5 w-3.5" fill={post.liked ? 'currentColor' : 'none'} />
                    {post.likes}
                  </button>
                  <span className="text-[11px] text-zinc-500">{post.time}</span>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
        <ShieldCheck className="h-3.5 w-3.5" /> Los montos y la moneda nunca se muestran en el muro
      </p>
    </div>
  )
}

/* ═══════════════════════════ View 2: Send P2P ═══════════════════════════ */
function SendScreen({
  draft,
  onDraftChange,
  balances,
  initialPickerOpen,
  sliderResetKey,
  onBack,
  onSlideComplete,
}: {
  draft: SendDraft
  onDraftChange: Dispatch<SetStateAction<SendDraft>>
  balances: Balances
  initialPickerOpen: boolean
  sliderResetKey: number
  onBack: () => void
  onSlideComplete: () => void
}) {
  const [pickerOpen, setPickerOpen] = useState(initialPickerOpen)
  const contact = draft.recipient ? findContact(draft.recipient) : undefined
  const isSend = draft.mode === 'send'
  const amountMinor = parseAmountInput(draft.amountInput)
  const available = balances[draft.currency]
  const exceeds = isSend && amountMinor > available
  const canSubmit = contact !== undefined && amountMinor > 0 && !exceeds
  const display = formatAmountInput(draft.amountInput, draft.currency)
  const sizeClass = display.length > 14 ? 'text-3xl' : display.length > 10 ? 'text-4xl' : 'text-5xl'

  const sliderLabel = !contact
    ? 'Elige un destinatario'
    : amountMinor <= 0
      ? 'Ingresa un monto'
      : exceeds
        ? 'Saldo insuficiente'
        : `${isSend ? 'Desliza para enviar' : 'Desliza para solicitar'} ${formatMoney(amountMinor, draft.currency)}`

  const press = (key: KeypadKey) => {
    onDraftChange((current) => ({ ...current, amountInput: applyKeypadInput(current.amountInput, key) }))
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.target instanceof HTMLInputElement) return
    if (isDigitKey(event.key)) press(event.key)
    else if (event.key === '.' || event.key === ',') press('.')
    else if (event.key === 'Backspace') press('del')
    else return
    event.preventDefault()
  }

  return (
    <div className="flex h-full flex-col bg-[#09090B]" onKeyDown={handleKeyDown}>
      <StatusBar />

      <div className="flex items-center justify-between px-5 pt-1">
        <button
          type="button"
          onClick={onBack}
          aria-label="Volver"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#18181B] transition hover:bg-zinc-800 active:scale-95"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h3 className="text-base font-semibold">{isSend ? 'Enviar dinero' : 'Solicitar dinero'}</h3>
        <CurrencyToggle
          value={draft.currency}
          onChange={(next) => onDraftChange((current) => ({ ...current, currency: next }))}
          labels={{ USD: 'USD', BS: 'Bs' }}
        />
      </div>

      {/* Recipient pill */}
      <div className="relative px-5 pt-4">
        <button
          type="button"
          onClick={() => setPickerOpen((open) => !open)}
          aria-expanded={pickerOpen}
          className="flex w-full items-center gap-3 rounded-full border border-zinc-800 bg-[#18181B] py-1.5 pl-1.5 pr-4 text-left transition hover:border-zinc-700"
        >
          {contact ? (
            <Avatar username={contact.username} size="sm" />
          ) : (
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-dashed border-zinc-600">
              <Search className="h-3.5 w-3.5 text-zinc-400" />
            </span>
          )}
          <span className="min-w-0 flex-1 truncate text-[13px]">
            {contact ? (
              <>
                <span className="text-zinc-400">{isSend ? 'Para: ' : 'De: '}</span>
                <span className="font-semibold">{contact.name}</span>
                <span className="text-zinc-400"> (@{contact.username})</span>
              </>
            ) : (
              <span className="text-zinc-400">Elegir destinatario</span>
            )}
          </span>
          <ChevronDown className={`h-4 w-4 shrink-0 text-zinc-400 transition ${pickerOpen ? 'rotate-180' : ''}`} />
        </button>
        {pickerOpen && (
          <RecipientPicker
            selected={draft.recipient}
            onSelect={(username) => {
              onDraftChange((current) => ({ ...current, recipient: username }))
              setPickerOpen(false)
            }}
          />
        )}
      </div>

      {/* Dynamic amount */}
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-5">
        <p
          key={`${draft.amountInput}-${draft.currency}`}
          aria-live="polite"
          className={`animate-vv-pop font-bold tracking-tight ${sizeClass} ${amountMinor === 0 ? 'text-zinc-500' : 'text-white'}`}
        >
          {display}
        </p>
        <p className={`mt-2 text-center text-xs ${exceeds ? 'font-medium text-red-400' : 'text-zinc-400'}`}>
          {!isSend
            ? '0% comisión · Recibirá una notificación para pagarte'
            : exceeds
              ? `Saldo insuficiente · Disponible ${formatMoney(available, draft.currency)}`
              : `Saldo restante: ${formatMoney(available - amountMinor, draft.currency)} después de este envío (0% comisión)`}
        </p>
      </div>

      {/* Concept chips */}
      <div className="vv-no-scrollbar flex gap-2 overflow-x-auto px-5">
        {CONCEPTS.map((concept) => {
          const selected = draft.conceptId === concept.id
          return (
            <button
              key={concept.id}
              type="button"
              aria-pressed={selected}
              onClick={() =>
                onDraftChange((current) => ({ ...current, conceptId: selected ? null : concept.id }))
              }
              className={`shrink-0 rounded-full border px-3.5 py-2 text-[13px] font-medium transition active:scale-95 ${
                selected ? 'border-white bg-white text-black' : 'border-zinc-800 bg-[#18181B] text-zinc-200 hover:border-zinc-700'
              }`}
            >
              {concept.emoji} {concept.label}
            </button>
          )
        })}
      </div>

      <button
        type="button"
        onClick={() =>
          onDraftChange((current) => ({
            ...current,
            visibility: current.visibility === 'FRIENDS' ? 'PRIVATE' : 'FRIENDS',
          }))
        }
        className="mx-auto mt-2.5 flex items-center gap-1.5 text-[11px] text-zinc-400 transition hover:text-white"
      >
        {draft.visibility === 'FRIENDS' ? (
          <>
            <Users className="h-3 w-3" /> Visible para amigos en el muro · sin montos
          </>
        ) : (
          <>
            <Lock className="h-3 w-3" /> Privado · no aparece en el muro
          </>
        )}
      </button>

      {/* Keypad */}
      <div className="grid grid-cols-3 gap-1 px-6 pt-2">
        {AMOUNT_KEYPAD.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => press(key)}
            aria-label={key === 'del' ? 'Borrar' : key === '.' ? 'Punto decimal' : key}
            className="flex h-12 items-center justify-center rounded-2xl text-2xl font-medium text-white transition hover:bg-[#18181B] active:scale-95 active:bg-zinc-800"
          >
            {key === 'del' ? <Delete className="h-6 w-6" /> : key}
          </button>
        ))}
      </div>

      <div className="px-5 pb-7 pt-2">
        <SlideToConfirm key={sliderResetKey} label={sliderLabel} disabled={!canSubmit} onComplete={onSlideComplete} />
      </div>
    </div>
  )
}

function RecipientPicker({ selected, onSelect }: { selected: string | null; onSelect: (username: string) => void }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const normalized = query.trim().replace(/^@/, '').toLowerCase()

  useEffect(() => {
    // Desktop only: avoid popping the virtual keyboard on touch devices.
    if (window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus({ preventScroll: true })
  }, [])
  const exact = normalized ? DIRECTORY.find((contact) => contact.username === normalized) : undefined
  const results: readonly Contact[] = normalized ? (exact ? [exact] : []) : CONTACTS

  return (
    <div className="animate-vv-pop absolute left-5 right-5 top-full z-20 mt-2 rounded-3xl border border-zinc-800 bg-[#18181B] p-3 shadow-2xl shadow-black/60">
      <label className="flex items-center gap-2 rounded-full border border-zinc-800 bg-[#09090B] px-3 py-2">
        <Search className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => setQuery(event.target.value.replace(/[^@a-zA-Z0-9_]/g, '').slice(0, 20))}
          placeholder="Buscar @usuario exacto"
          aria-label="Buscar por @usuario exacto"
          className="w-full bg-transparent text-[13px] text-white outline-none placeholder:text-zinc-500"
        />
      </label>
      <ul className="vv-no-scrollbar mt-2 max-h-44 overflow-y-auto">
        {results.map((contact) => (
          <li key={contact.username}>
            <button
              type="button"
              onClick={() => onSelect(contact.username)}
              className="flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition hover:bg-zinc-800"
            >
              <Avatar username={contact.username} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold">{contact.name}</span>
                <span className="block text-[11px] text-zinc-400">@{contact.username}</span>
              </span>
              {selected === contact.username && <Check className="h-4 w-4 shrink-0" />}
            </button>
          </li>
        ))}
      </ul>
      {normalized && !exact && (
        <p className="px-2 py-3 text-[11px] text-zinc-400">
          Sin resultados. Por privacidad, la búsqueda es solo por @usuario exacto.
        </p>
      )}
      {!normalized && <p className="px-2 pt-1 text-[10px] text-zinc-500">Tip demo: prueba con @luisa o @jose</p>}
    </div>
  )
}

const KNOB_SIZE = 48
const TRACK_PADDING = 4

function SlideToConfirm({
  label,
  disabled,
  onComplete,
}: {
  label: string
  disabled: boolean
  onComplete: () => void
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ startX: number; moved: boolean; scale: number } | null>(null)
  const [offset, setOffset] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [completed, setCompleted] = useState(false)

  const maxOffset = (): number => {
    const track = trackRef.current
    return track ? track.offsetWidth - KNOB_SIZE - TRACK_PADDING * 2 : 0
  }

  const finish = () => {
    if (completed) return
    setCompleted(true)
    setOffset(maxOffset())
    onComplete()
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (disabled || completed) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const track = trackRef.current
    // Compensates CSS transform scale (the phone is scaled down on small screens).
    const scale = track ? track.offsetWidth / track.getBoundingClientRect().width : 1
    dragRef.current = { startX: event.clientX, moved: false, scale }
    setDragging(true)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    if (!drag) return
    const delta = (event.clientX - drag.startX) * drag.scale
    if (Math.abs(delta) > 4) drag.moved = true
    setOffset(Math.min(Math.max(delta, 0), maxOffset()))
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    dragRef.current = null
    setDragging(false)
    if (!drag) return
    const max = maxOffset()
    const delta = Math.min(Math.max((event.clientX - drag.startX) * drag.scale, 0), max)
    if (!drag.moved || delta >= max * 0.85) finish()
    else setOffset(0)
  }

  const handlePointerCancel = () => {
    dragRef.current = null
    setDragging(false)
    setOffset(0)
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    event.stopPropagation()
    if (!disabled) finish()
  }

  const max = maxOffset()
  const progress = max > 0 ? offset / max : 0

  return (
    <div
      ref={trackRef}
      className={`relative h-14 overflow-hidden rounded-full border border-zinc-800 bg-zinc-900 ${disabled ? 'opacity-70' : ''}`}
    >
      <div
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 rounded-full bg-white/10 ${dragging ? '' : 'transition-[width] duration-300'}`}
        style={{ width: offset + KNOB_SIZE + TRACK_PADDING * 2 }}
      />
      <span
        className="pointer-events-none absolute inset-0 flex items-center justify-center truncate pl-14 pr-4 text-[13px] font-semibold text-zinc-300"
        style={{ opacity: 1 - progress }}
      >
        {label}
      </span>
      <button
        type="button"
        aria-label={label}
        aria-disabled={disabled}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onKeyDown={handleKeyDown}
        className={`absolute left-1 top-1 flex h-12 w-12 touch-none items-center justify-center rounded-full shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
          disabled ? 'cursor-not-allowed bg-zinc-700 text-zinc-500' : 'cursor-grab bg-white text-black active:cursor-grabbing'
        } ${dragging ? '' : 'transition-transform duration-300'}`}
        style={{ transform: `translateX(${offset}px)` }}
      >
        {completed ? <Check className="h-5 w-5" strokeWidth={3} /> : <ArrowRight className="h-5 w-5" strokeWidth={2.5} />}
      </button>
    </div>
  )
}

/* ═══════════════════════ PIN + processing overlays ═══════════════════════ */
function PinSheet({
  summary,
  onCancel,
  onSuccess,
}: {
  summary: string
  onCancel: () => void
  onSuccess: () => void
}) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)
  const [locked, setLocked] = useState(false)
  const schedule = useSafeTimeouts()

  const submit = (value: string) => {
    setLocked(true)
    if (value === DEMO_PIN) {
      schedule(onSuccess, 180)
      return
    }
    setError(true)
    schedule(() => {
      setPin('')
      setError(false)
      setLocked(false)
    }, 650)
  }

  const press = (key: DigitKey | 'del') => {
    if (locked) return
    if (key === 'del') {
      setPin((current) => current.slice(0, -1))
      return
    }
    const next = (pin + key).slice(0, 6)
    setPin(next)
    if (next.length === 6) submit(next)
  }

  const autofill = () => {
    if (locked) return
    setLocked(true)
    setPin('')
    DEMO_PIN.split('').forEach((_, index) => {
      schedule(() => {
        setPin(DEMO_PIN.slice(0, index + 1))
        if (index === DEMO_PIN.length - 1) submit(DEMO_PIN)
      }, 90 * (index + 1))
    })
  }

  return (
    <div className="animate-fade-in absolute inset-0 z-40 flex items-end bg-black/60 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Confirmar con PIN"
        className="animate-vv-sheet-up w-full rounded-t-[32px] border-t border-zinc-800 bg-[#18181B] px-6 pb-9 pt-3"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-zinc-700" />
        <div className="flex items-start justify-between">
          <div>
            <p className="flex items-center gap-2 text-base font-semibold">
              <Lock className="h-4 w-4" /> Confirma con tu PIN
            </p>
            <p className="mt-1 text-xs text-zinc-400">{summary}</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancelar"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-800 transition hover:bg-zinc-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className={`mt-6 flex justify-center gap-3 ${error ? 'animate-vv-shake' : ''}`} aria-live="polite">
          {Array.from({ length: 6 }, (_, index) => (
            <span
              key={index}
              className={`h-3.5 w-3.5 rounded-full border transition ${
                error
                  ? 'border-red-400 bg-red-400'
                  : index < pin.length
                    ? 'border-white bg-white'
                    : 'border-zinc-600 bg-transparent'
              }`}
            />
          ))}
        </div>
        <p className={`mt-3 h-4 text-center text-[11px] ${error ? 'text-red-400' : 'text-zinc-500'}`}>
          {error ? 'PIN incorrecto, intenta de nuevo' : 'PIN demo: 1 2 3 4 5 6'}
        </p>

        <div className="mt-3 grid grid-cols-3 gap-1">
          {PIN_KEYPAD.map((key) =>
            key === 'blank' ? (
              <span key={key} />
            ) : (
              <button
                key={key}
                type="button"
                onClick={() => press(key)}
                aria-label={key === 'del' ? 'Borrar' : key}
                className="flex h-12 items-center justify-center rounded-2xl text-xl font-medium transition hover:bg-zinc-800 active:scale-95"
              >
                {key === 'del' ? <Delete className="h-5 w-5" /> : key}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          onClick={autofill}
          disabled={locked}
          className="mt-3 w-full rounded-full border border-zinc-700 py-3 text-[13px] font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98] disabled:opacity-50"
        >
          Autocompletar PIN demo
        </button>
      </div>
    </div>
  )
}

function ProcessingOverlay() {
  return (
    <div
      role="status"
      aria-live="assertive"
      className="animate-fade-in absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#09090B]/95"
    >
      <LoaderCircle className="h-10 w-10 animate-spin text-white" strokeWidth={2} />
      <p className="mt-4 text-sm font-semibold">Procesando…</p>
      <p className="mt-1 text-[11px] text-zinc-500">Registrando asientos en el libro mayor</p>
    </div>
  )
}

/* ═══════════════════════════ View 3: Receipt ═══════════════════════════ */
function ReceiptScreen({ receipt, onDone }: { receipt: ReceiptData; onDone: () => void }) {
  const pending = receipt.variant === 'pending'
  return (
    <div className="flex h-full flex-col bg-[#09090B]">
      <StatusBar />
      <div className="vv-no-scrollbar flex-1 overflow-y-auto px-6 pt-6">
        <div className="flex flex-col items-center text-center">
          <div className="animate-vv-scale-in flex h-20 w-20 items-center justify-center rounded-full bg-white text-black shadow-[0_0_0_10px_rgba(255,255,255,0.06)]">
            {pending ? (
              <Clock className="h-9 w-9" strokeWidth={2.2} />
            ) : (
              <svg
                viewBox="0 0 24 24"
                className="h-10 w-10"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12.5l4.5 4.5L19 7.5" className="animate-vv-check-draw" />
              </svg>
            )}
          </div>
          <p className="mt-6 text-4xl font-bold tracking-tight">{receipt.amountLabel}</p>
          <p className="mt-1.5 text-sm text-zinc-400">{receipt.title}</p>
        </div>

        <dl className="mt-7 divide-y divide-zinc-800 rounded-3xl border border-zinc-800 bg-[#18181B]/60 px-4">
          {receipt.rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-4 py-3">
              <dt className="shrink-0 text-[13px] text-zinc-400">{row.label}</dt>
              <dd className="truncate text-right text-[13px] font-medium text-white">{row.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 flex items-center justify-center gap-1.5 pb-2 text-[11px] text-zinc-500">
          <ShieldCheck className="h-3.5 w-3.5" /> Asiento inmutable registrado en el libro mayor
        </p>
      </div>
      <div className="px-6 pb-8 pt-3">
        <button
          type="button"
          onClick={onDone}
          className="w-full rounded-full bg-white py-4 text-[15px] font-semibold text-black transition hover:bg-zinc-200 active:scale-[0.98]"
        >
          Listo
        </button>
      </div>
    </div>
  )
}

/* ═══════════════ View 4: Billetera Dual + Bimodal (Calculadora ↔ Split Bill) ═══════════════ */
function WalletScreen({
  balances,
  activeCurrency,
  onCurrencyChange,
  hideBalance,
  onUseAmount,
  onSplitRequest,
}: {
  balances: Balances
  activeCurrency: CurrencyCode
  onCurrencyChange: (currency: CurrencyCode) => void
  hideBalance: boolean
  onUseAmount: (amountMinor: number, currency: CurrencyCode) => void
  onSplitRequest: (currency: CurrencyCode, totalMinor: number, splitCount: number) => string | null
}) {
  const [bimodalTab, setBimodalTab] = useState<BimodalTab>('calculadora')
  const [splitCount, setSplitCount] = useState(1)
  const [customSplitOpen, setCustomSplitOpen] = useState(false)
  const [input, setInput] = useState('')
  const [error, setError] = useState<string | null>(null)

  const isCalculator = bimodalTab === 'calculadora'
  const targetCurrency = otherCurrency(activeCurrency)
  const amountMinor = parseAmountInput(input)
  const equivalentMinor = convertReferenceMinor(amountMinor, activeCurrency)
  const safeDivisor = Math.max(1, splitCount)
  const perPersonMinor = Math.floor(amountMinor / safeDivisor)

  const selectCurrency = (currency: CurrencyCode) => {
    onCurrencyChange(currency)
    setInput('')
    setError(null)
  }

  const switchBimodalTab = (next: BimodalTab) => {
    setBimodalTab(next)
    setError(null)
    if (next === 'split' && splitCount < 2) setSplitCount(2)
  }

  const handlePrimaryAction = () => {
    if (isCalculator) {
      if (amountMinor <= 0) {
        setError('Ingresa un monto para continuar.')
        return
      }
      onUseAmount(amountMinor, activeCurrency)
      return
    }
    const result = onSplitRequest(activeCurrency, amountMinor, safeDivisor)
    setError(result)
    if (!result) setInput('')
  }

  const cards: readonly CurrencyCode[] = ['USD', 'BS']

  return (
    <div className="flex h-full flex-col bg-[#09090B]">
      {/* ── Fixed Dual Wallet Header (Dólares / Bolívares) ── */}
      <StatusBar />
      <div className="shrink-0 px-5 pb-6">
        <div className="flex items-center justify-between">
          <h3 className="text-[26px] font-bold tracking-tight">Billetera Dual</h3>
          <span className="rounded-full border border-zinc-800 bg-[#18181B] px-3 py-1.5 text-[10px] font-semibold text-zinc-300">
            BCV {BCV_RATE_LABEL} · demo
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {cards.map((currency) => {
            const active = currency === activeCurrency
            return (
              <button
                key={currency}
                type="button"
                aria-pressed={active}
                onClick={() => selectCurrency(currency)}
                className={`rounded-3xl border p-4 text-left transition active:scale-[0.98] ${
                  active ? 'border-white bg-[#18181B]' : 'border-zinc-800 bg-[#18181B]/50 hover:border-zinc-700'
                }`}
              >
                <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  {currency === 'USD' ? 'Dólares' : 'Bolívares'}
                </p>
                <p className="mt-1 truncate text-[17px] font-bold tracking-tight">
                  {hideBalance ? '••••' : formatMoney(balances[currency], currency)}
                </p>
                <p className="mt-0.5 text-[10px] text-zinc-500">
                  {currency === 'USD' ? 'USD · Digital' : 'VES · Pago Móvil'}
                </p>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Bimodal White Sheet (Calculadora ↔ Dividir Cuenta) ── */}
      <div className="vv-no-scrollbar flex-1 overflow-y-auto rounded-t-[32px] bg-white px-5 pb-28 pt-5 text-zinc-900">
        <div className="flex items-center justify-between">
          <h4 className="text-base font-bold tracking-tight">
            {isCalculator ? 'Calculadora de Referencia' : 'Dividir Cuenta'}
          </h4>
          <span className="text-[11px] font-medium text-zinc-500">
            {isCalculator ? 'Tasa BCV' : `÷ ${safeDivisor} ${safeDivisor === 1 ? 'persona' : 'personas'}`}
          </span>
        </div>

        {/* iOS-style Segmented Control */}
        <div
          role="tablist"
          aria-label="Herramienta de billetera"
          className="mt-3 grid grid-cols-2 rounded-full bg-zinc-100 p-1"
        >
          {(
            [
              { id: 'calculadora' as const, icon: ArrowLeftRight, label: 'Calculadora' },
              { id: 'split' as const, icon: Users, label: 'Dividir Cuenta' },
            ] as const
          ).map(({ id, icon: Icon, label }) => {
            const selected = bimodalTab === id
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => switchBimodalTab(id)}
                className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-[12px] font-semibold transition-all duration-300 ${
                  selected ? 'bg-[#09090B] text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={2} />
                {label}
              </button>
            )
          })}
        </div>

        {/* Animated Bimodal Body */}
        <div key={bimodalTab} role="tabpanel" className="animate-vv-pop mt-4 transition-all duration-300">
          {/* Upper input card */}
          <div className="rounded-3xl bg-zinc-100 p-4 transition-all duration-300">
            <div className="flex items-center justify-between text-[11px] font-medium text-zinc-500">
              <span>{isCalculator ? 'Monto a calcular' : 'Monto total a dividir'}</span>
              <span>Disponible: {formatMoney(balances[activeCurrency], activeCurrency)}</span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-2xl font-bold">{currencySymbol(activeCurrency)}</span>
              <input
                value={input}
                onChange={(event) => {
                  setInput(sanitizeAmountText(event.target.value))
                  setError(null)
                }}
                inputMode="decimal"
                placeholder="0"
                aria-label={isCalculator ? 'Monto a calcular' : 'Monto total a dividir'}
                className="w-full min-w-0 bg-transparent text-2xl font-bold outline-none placeholder:text-zinc-400"
              />
            </div>

            {/* Shortcut pills */}
            <div className="mt-3 flex flex-wrap gap-2">
              {isCalculator ? (
                <>
                  {CALCULATOR_PRESETS[activeCurrency].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setInput(minorToInput(preset))
                        setError(null)
                      }}
                      className="rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold transition hover:bg-zinc-200 active:scale-95"
                    >
                      {formatMoney(preset, activeCurrency, true)}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setInput(minorToInput(balances[activeCurrency]))
                      setError(null)
                    }}
                    className="rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold transition hover:bg-zinc-200 active:scale-95"
                  >
                    Máx
                  </button>
                </>
              ) : (
                <>
                  {SPLIT_PRESETS.map((count) => {
                    const selected = !customSplitOpen && splitCount === count
                    return (
                      <button
                        key={count}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setSplitCount(count)
                          setCustomSplitOpen(false)
                          setError(null)
                        }}
                        className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition active:scale-95 ${
                          selected
                            ? 'bg-[#09090B] text-white'
                            : 'bg-white text-zinc-900 hover:bg-zinc-200'
                        }`}
                      >
                        Entre {count}
                      </button>
                    )
                  })}
                  <button
                    type="button"
                    aria-pressed={customSplitOpen}
                    onClick={() => {
                      setCustomSplitOpen((open) => !open)
                      if (splitCount < 5) setSplitCount(5)
                      setError(null)
                    }}
                    className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition active:scale-95 ${
                      customSplitOpen
                        ? 'bg-[#09090B] text-white'
                        : 'bg-white text-zinc-900 hover:bg-zinc-200'
                    }`}
                  >
                    Personalizado{customSplitOpen ? ` (${splitCount})` : ''}
                  </button>
                </>
              )}
            </div>

            {/* Custom split stepper */}
            {!isCalculator && customSplitOpen && (
              <div className="mt-3 flex items-center justify-between rounded-2xl bg-white px-3 py-2">
                <span className="text-[11px] font-semibold text-zinc-600">Número de personas</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Restar persona"
                    onClick={() => setSplitCount((count) => Math.max(2, count - 1))}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-100 text-sm font-bold transition hover:bg-zinc-200 active:scale-90"
                  >
                    −
                  </button>
                  <span className="w-6 text-center text-[13px] font-bold">{splitCount}</span>
                  <button
                    type="button"
                    aria-label="Sumar persona"
                    onClick={() => setSplitCount((count) => Math.min(20, count + 1))}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-100 text-sm font-bold transition hover:bg-zinc-200 active:scale-90"
                  >
                    +
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Central Circular Button */}
          <div className="relative z-10 -my-3 flex justify-center">
            <button
              type="button"
              onClick={() => {
                if (isCalculator) selectCurrency(targetCurrency)
                else setSplitCount((count) => (count >= 4 ? 2 : count + 1))
              }}
              aria-label={isCalculator ? 'Invertir moneda de referencia' : 'Cambiar divisor de personas'}
              className="flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-[#09090B] text-white transition-all duration-300 active:scale-90"
            >
              {isCalculator ? <ArrowUpDown className="h-4 w-4" /> : <Divide className="h-4 w-4" />}
            </button>
          </div>

          {/* Lower Result Card */}
          <div className="rounded-3xl bg-zinc-100 p-4 transition-all duration-300">
            <div className="flex items-center justify-between text-[11px] font-medium text-zinc-500">
              <span>{isCalculator ? 'Equivale a' : 'Monto por persona'}</span>
              {!isCalculator && (
                <span>
                  {safeDivisor} {safeDivisor === 1 ? 'persona' : 'personas'} · 0% comisión
                </span>
              )}
            </div>
            <p
              key={`${bimodalTab}-${amountMinor}-${activeCurrency}-${safeDivisor}`}
              className="animate-vv-pop mt-1 truncate text-2xl font-bold"
            >
              {isCalculator
                ? formatMoney(equivalentMinor, targetCurrency)
                : formatMoney(perPersonMinor, activeCurrency)}
            </p>
          </div>

          {/* Footer Details */}
          <dl className="mt-4 space-y-2 text-[12px]">
            <InfoRow label="Tasa BCV" value={`1 USD = Bs. ${BCV_RATE_LABEL}`} />
            <InfoRow
              label="Comisión"
              value={isCalculator ? 'Gratis (Informativa)' : 'Gratis (0% P2P)'}
            />
          </dl>

          {error && <p className="mt-3 text-[12px] font-medium text-red-600">{error}</p>}

          {/* Obsidian Black Action Button */}
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="mt-5 w-full rounded-full bg-zinc-950 py-4 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-zinc-800 active:scale-[0.98]"
          >
            {isCalculator ? 'Usar este monto' : 'Solicitar a amigos'}
          </button>
        </div>
      </div>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-zinc-500">{label}</dt>
      <dd className="font-semibold text-zinc-900">{value}</dd>
    </div>
  )
}

/* ═══════════════════════════ Bottom sheets ═══════════════════════════ */
function BottomSheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="animate-fade-in absolute inset-0 z-30 flex items-end bg-black/50" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
        className="vv-no-scrollbar animate-vv-sheet-up max-h-[88%] w-full overflow-y-auto rounded-t-[32px] bg-white px-5 pb-9 pt-3 text-zinc-900"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-200" />
        <div className="mb-4 flex items-center justify-between">
          <h4 className="text-lg font-bold tracking-tight">{title}</h4>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 transition hover:bg-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function PresetChips({
  currency,
  presets,
  value,
  onChange,
}: {
  currency: CurrencyCode
  presets: readonly number[]
  value: number
  onChange: (amountMinor: number) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {presets.map((preset) => (
        <button
          key={preset}
          type="button"
          aria-pressed={value === preset}
          onClick={() => onChange(preset)}
          className={`rounded-full px-3.5 py-2 text-[12px] font-semibold transition active:scale-95 ${
            value === preset ? 'bg-[#09090B] text-white' : 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200'
          }`}
        >
          {formatMoney(preset, currency, true)}
        </button>
      ))}
    </div>
  )
}

function OptionCard({
  selected,
  onClick,
  icon: Icon,
  title,
  subtitle,
}: {
  selected: boolean
  onClick: () => void
  icon: LucideIcon
  title: string
  subtitle: string
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex flex-col items-start gap-1 rounded-2xl border p-3 text-left transition active:scale-[0.98] ${
        selected ? 'border-[#09090B] bg-zinc-50 ring-1 ring-[#09090B]' : 'border-zinc-200 hover:border-zinc-400'
      }`}
    >
      <Icon className="h-4 w-4" strokeWidth={1.8} />
      <span className="text-[13px] font-semibold">{title}</span>
      <span className="text-[11px] text-zinc-500">{subtitle}</span>
    </button>
  )
}

function SheetLabel({ children }: { children: ReactNode }) {
  return <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">{children}</p>
}

function PrimaryButton({
  children,
  onClick,
  disabled = false,
}: {
  children: ReactNode
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="mt-6 w-full rounded-full bg-[#09090B] py-4 text-[15px] font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98] disabled:bg-zinc-200 disabled:text-zinc-400"
    >
      {children}
    </button>
  )
}

function TopUpSheet({
  onSubmit,
}: {
  onSubmit: (method: FundingMethod, amountMinor: number, bankReference: string) => string | null
}) {
  const [method, setMethod] = useState<FundingMethod>('PAGO_MOVIL')
  const currency: CurrencyCode = method === 'PAGO_MOVIL' ? 'BS' : 'USD'
  const [amount, setAmount] = useState<number>(TOPUP_PRESETS.BS[1])
  const [reference, setReference] = useState('')
  const [error, setError] = useState<string | null>(null)

  const changeMethod = (next: FundingMethod) => {
    setMethod(next)
    setAmount(TOPUP_PRESETS[next === 'PAGO_MOVIL' ? 'BS' : 'USD'][1])
    setError(null)
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        <OptionCard
          selected={method === 'PAGO_MOVIL'}
          onClick={() => changeMethod('PAGO_MOVIL')}
          icon={Smartphone}
          title="Pago Móvil"
          subtitle="Bolívares · Inmediato"
        />
        <OptionCard
          selected={method === 'USDT'}
          onClick={() => changeMethod('USDT')}
          icon={Wallet}
          title="USDT"
          subtitle="Red TRC-20 · Dólares"
        />
      </div>

      <div className="mt-4 rounded-2xl bg-zinc-100 p-3.5 text-[12px] leading-relaxed text-zinc-700">
        {method === 'PAGO_MOVIL' ? (
          <>
            <p className="font-semibold text-zinc-900">Paga a Vaivén Recaudadora</p>
            <p>Banesco (0134) · 0414-555-0101 · J-50123456-7</p>
          </>
        ) : (
          <>
            <p className="font-semibold text-zinc-900">Envía USDT (TRC-20) a</p>
            <p className="font-mono text-[11px]">TVa1v3nDem0Addr3ss8kP2x9xQ</p>
          </>
        )}
        <p className="mt-1 text-[10px] text-zinc-500">Datos ilustrativos para la demo</p>
      </div>

      <SheetLabel>Monto</SheetLabel>
      <PresetChips currency={currency} presets={TOPUP_PRESETS[currency]} value={amount} onChange={setAmount} />

      <SheetLabel>Nro. de referencia</SheetLabel>
      <input
        value={reference}
        onChange={(event) => {
          setReference(event.target.value.replace(/\D/g, '').slice(0, 12))
          setError(null)
        }}
        inputMode="numeric"
        placeholder="Ej. 004512"
        aria-label="Número de referencia de la operación"
        className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-[14px] font-medium outline-none transition focus:border-[#09090B]"
      />
      <p className="mt-1.5 text-[10px] text-zinc-500">Tip demo: usa 458201 para ver el rechazo de duplicados.</p>
      {error && <p className="mt-2 text-[12px] font-medium text-red-600">{error}</p>}

      <PrimaryButton onClick={() => setError(onSubmit(method, amount, reference))} disabled={reference.length < 6}>
        Enviar comprobante
      </PrimaryButton>
      <p className="mt-3 text-center text-[11px] text-zinc-500">
        Un Operador verifica tu pago. El saldo se acredita al aprobarse.
      </p>
    </div>
  )
}

function WithdrawSheet({
  balances,
  initialCurrency,
  onSubmit,
}: {
  balances: Balances
  initialCurrency: CurrencyCode
  onSubmit: (currency: CurrencyCode, amountMinor: number, express: boolean) => string | null
}) {
  const [currency, setCurrency] = useState<CurrencyCode>(initialCurrency)
  const [amount, setAmount] = useState<number>(WITHDRAW_PRESETS[initialCurrency][0])
  const [express, setExpress] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fee = express ? expressFee(amount) : 0
  const total = amount + fee
  const exceeds = total > balances[currency]
  const needsSupervisor = amount > SUPERVISOR_THRESHOLD_MINOR[currency]

  const changeCurrency = (next: CurrencyCode) => {
    setCurrency(next)
    setAmount(WITHDRAW_PRESETS[next][0])
    setError(null)
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-[12px] text-zinc-500">
          Disponible: <span className="font-semibold text-zinc-900">{formatMoney(balances[currency], currency)}</span>
        </p>
        <CurrencyToggle value={currency} onChange={changeCurrency} labels={{ USD: 'USD', BS: 'Bs' }} theme="light" />
      </div>
      <p className="mt-2 text-[12px] text-zinc-500">
        Destino: {currency === 'BS' ? 'Pago Móvil · 0414-•••-0101' : 'USDT · TVa1…9xQ'}
      </p>

      <SheetLabel>Monto</SheetLabel>
      <PresetChips
        currency={currency}
        presets={WITHDRAW_PRESETS[currency]}
        value={amount}
        onChange={(next) => {
          setAmount(next)
          setError(null)
        }}
      />

      <SheetLabel>Velocidad</SheetLabel>
      <div className="grid grid-cols-2 gap-2">
        <OptionCard selected={!express} onClick={() => setExpress(false)} icon={Clock} title="Estándar" subtitle="Gratis · 24 h" />
        <OptionCard selected={express} onClick={() => setExpress(true)} icon={ArrowUpFromLine} title="Exprés" subtitle="1% · ~30 min" />
      </div>

      <dl className="mt-4 space-y-2 text-[12px]">
        <InfoRow label="Comisión" value={fee === 0 ? 'Gratis' : formatMoney(fee, currency)} />
        <InfoRow label="Total a reservar" value={formatMoney(total, currency)} />
      </dl>

      {needsSupervisor && (
        <p className="mt-4 flex gap-2 rounded-2xl bg-zinc-100 p-3 text-[11px] leading-relaxed text-zinc-700">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          Supera {formatMoney(SUPERVISOR_THRESHOLD_MINOR[currency], currency, true)}: requiere aprobación de un
          Supervisor (regla de cuatro ojos).
        </p>
      )}
      {(exceeds || error) && (
        <p className="mt-3 text-[12px] font-medium text-red-600">{exceeds ? 'Saldo insuficiente para este retiro.' : error}</p>
      )}

      <PrimaryButton onClick={() => setError(onSubmit(currency, amount, express))} disabled={exceeds}>
        Continuar con PIN
      </PrimaryButton>
    </div>
  )
}

function QrSheet({
  currency,
  onSimulate,
}: {
  currency: CurrencyCode
  onSimulate: (currency: CurrencyCode, amountMinor: number) => void
}) {
  const [amount, setAmount] = useState<number>(QR_PRESETS[currency][1])
  const matrix = buildQrMatrix(`vaiven:${USER.username}:${currency}:${amount}`)

  return (
    <div className="flex flex-col items-center">
      <div className="rounded-3xl border border-zinc-200 p-4">
        <svg
          viewBox={`0 0 ${matrix.length} ${matrix.length}`}
          className="h-44 w-44"
          shapeRendering="crispEdges"
          role="img"
          aria-label="Código QR de cobro (ilustrativo)"
        >
          {matrix.flatMap((row, y) =>
            row.map((on, x) => (on ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#09090B" /> : null)),
          )}
        </svg>
      </div>
      <p className="mt-3 text-[13px] font-semibold">@{USER.username}</p>
      <p key={amount} className="animate-vv-pop text-3xl font-bold tracking-tight">
        {formatMoney(amount, currency)}
      </p>
      <p className="mt-1 text-[11px] text-zinc-500">0% comisión · QR ilustrativo para la demo</p>

      <div className="mt-4">
        <PresetChips currency={currency} presets={QR_PRESETS[currency]} value={amount} onChange={setAmount} />
      </div>

      <div className="w-full">
        <PrimaryButton onClick={() => onSimulate(currency, amount)}>Simular pago de @{QR_PAYER}</PrimaryButton>
      </div>
    </div>
  )
}

function ProfileSheet({ onReset }: { onReset: () => void }) {
  const rows: readonly ReceiptRow[] = [
    { label: 'Teléfono', value: '+58 414 •••• 101' },
    { label: 'PIN transaccional', value: 'Activo · 6 dígitos' },
    { label: 'Visibilidad del muro', value: 'Amigos (por defecto)' },
    { label: 'Retiros sin Supervisor', value: `Hasta ${formatMoney(SUPERVISOR_THRESHOLD_MINOR.USD, 'USD', true)}` },
  ]
  return (
    <div>
      <div className="flex items-center gap-3">
        <Avatar username={USER.username} size="lg" tone="light" />
        <div>
          <p className="text-base font-bold">{USER.name}</p>
          <p className="text-[12px] text-zinc-500">@{USER.username}</p>
          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold">
            <BadgeCheck className="h-3 w-3" /> Identidad verificada
          </span>
        </div>
      </div>
      <dl className="mt-5 divide-y divide-zinc-100 rounded-2xl border border-zinc-200 px-4">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between py-3 text-[13px]">
            <dt className="text-zinc-500">{row.label}</dt>
            <dd className="font-semibold">{row.value}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        onClick={onReset}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-full border border-zinc-300 py-3.5 text-[14px] font-semibold transition hover:bg-zinc-100 active:scale-[0.98]"
      >
        <RotateCcw className="h-4 w-4" /> Reiniciar demo
      </button>
    </div>
  )
}
