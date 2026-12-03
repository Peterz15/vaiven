import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonVariant = 'primary' | 'ghost'
type ButtonSize = 'md' | 'sm'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  children: ReactNode
}

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap ' +
  'transition-all duration-150 ease-out active:scale-[0.98] ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 ' +
  'disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100'

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-electric-600 text-white shadow-lg shadow-electric-500/20 hover:bg-electric-700 active:bg-electric-700 ' +
    'disabled:shadow-none disabled:hover:bg-electric-600',
  ghost:
    'border border-white/15 text-cloud-100 hover:border-white/30 hover:bg-white/[0.06] active:bg-white/[0.08] ' +
    'disabled:hover:border-white/15 disabled:hover:bg-transparent',
}

const SIZES: Record<ButtonSize, string> = {
  md: 'min-h-12 px-7 text-sm',
  sm: 'min-h-10 px-5 text-sm',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={`${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`} {...rest}>
      {children}
    </button>
  )
}
