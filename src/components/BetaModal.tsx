import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { AlertCircle, ArrowRight, CheckCircle2, RefreshCw, X } from 'lucide-react'
import Button from './ui/Button'
import Skeleton from './ui/Skeleton'

interface BetaModalProps {
  open: boolean
  onClose: () => void
}

type SubmitState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; spot: number; email: string }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function BetaModal({ open, onClose }: BetaModalProps) {
  const titleId = useId()
  const emailId = useId()
  const errorId = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  const [email, setEmail] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [submitState, setSubmitState] = useState<SubmitState>({ status: 'idle' })

  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 60)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  const trimmedEmail = email.trim()
  const canSubmit = trimmedEmail.length > 0 && submitState.status !== 'loading'

  const runSubmit = () => {
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setValidationError('Escribe un correo válido (ej. tu@correo.com).')
      return
    }
    setValidationError(null)
    setSubmitState({ status: 'loading' })

    window.setTimeout(() => {
      if (trimmedEmail.toLowerCase().endsWith('@error.test')) {
        setSubmitState({
          status: 'error',
          message: 'No pudimos registrar tu solicitud. Revisa tu conexión e inténtalo de nuevo.',
        })
        return
      }
      setSubmitState({ status: 'success', spot: 1284, email: trimmedEmail })
    }, 650)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    runSubmit()
  }

  const handleClose = () => {
    onClose()
    window.setTimeout(() => {
      setValidationError(null)
      setSubmitState({ status: 'idle' })
    }, 150)
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) handleClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="animate-slide-up w-full rounded-t-3xl border border-white/10 bg-obsidian-900 p-6 pb-8 shadow-2xl shadow-black/70 sm:max-w-md sm:rounded-2xl sm:p-8"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric-400">
              Beta cerrada · Venezuela
            </p>
            <h2 id={titleId} className="mt-2 text-2xl font-extrabold tracking-tight text-cloud-100">
              Guarda tu lugar en Vaivén
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar ventana"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 text-cloud-400 transition-colors duration-150 ease-out hover:border-white/25 hover:text-cloud-100 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400"
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {/* Loading state (skeleton with real dimensions) */}
        {submitState.status === 'loading' && (
          <div aria-busy="true" aria-label="Registrando tu cupo" className="mt-6 space-y-4">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-full" />
            <p className="sr-only">Registrando tu solicitud en la beta cerrada…</p>
          </div>
        )}

        {/* Error state (recoverable with Retry) */}
        {submitState.status === 'error' && (
          <div role="alert" className="mt-6 space-y-5">
            <div className="flex items-start gap-3 rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-cloud-100">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-danger" strokeWidth={1.75} aria-hidden="true" />
              <p className="leading-relaxed">{submitState.message}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button className="w-full sm:flex-1" onClick={runSubmit}>
                <RefreshCw className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                Reintentar
              </Button>
              <Button variant="ghost" className="w-full sm:w-auto" onClick={() => setSubmitState({ status: 'idle' })}>
                Editar correo
              </Button>
            </div>
          </div>
        )}

        {/* Success state */}
        {submitState.status === 'success' && (
          <div className="mt-6 space-y-6">
            <div className="rounded-xl border border-electric-line bg-electric-tint p-5">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-electric-400">
                <CheckCircle2 className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
                Solicitud registrada
              </div>
              <p className="mt-3 text-sm leading-relaxed text-cloud-300">
                Te avisaremos a <span className="font-semibold text-cloud-100">{submitState.email}</span> cuando se
                habilite el siguiente lote de invitaciones.
              </p>
              <p className="mt-4 border-t border-white/10 pt-3 text-xs text-cloud-400">
                Turno de referencia:{' '}
                <span className="font-semibold tabular-nums text-cloud-100">
                  #{submitState.spot.toLocaleString('es-VE')}
                </span>
              </p>
            </div>
            <Button className="w-full" onClick={handleClose}>
              Volver a la landing
            </Button>
          </div>
        )}

        {/* Idle / Empty form state */}
        {submitState.status === 'idle' && (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <p className="text-sm leading-relaxed text-cloud-400">
              Abrimos cupos por lotes para grupos de amigos. Déjanos tu correo y recibe tu invitación primero.
            </p>

            <div>
              <label htmlFor={emailId} className="block text-xs font-medium uppercase tracking-[0.16em] text-cloud-300">
                Correo electrónico
              </label>
              <input
                ref={inputRef}
                id={emailId}
                type="email"
                autoComplete="email"
                placeholder="tu@correo.com"
                value={email}
                aria-invalid={validationError !== null}
                aria-describedby={validationError ? errorId : undefined}
                onChange={(event) => {
                  setEmail(event.target.value)
                  if (validationError) setValidationError(null)
                }}
                className="mt-2 block min-h-12 w-full rounded-xl border border-white/15 bg-obsidian-850 px-4 text-sm text-cloud-100 placeholder:text-obsidian-600 transition-colors duration-150 hover:border-white/25 focus:border-electric-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-500/40"
              />
              {validationError && (
                <p id={errorId} role="alert" className="mt-2 text-xs text-danger">
                  {validationError}
                </p>
              )}
            </div>

            <Button type="submit" disabled={!canSubmit} className="w-full">
              Solicitar invitación
              <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
