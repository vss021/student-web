const VARIANTS = {
  primary: 'bg-primary text-on-color hover:bg-primary-hover',
  success: 'bg-success text-on-color hover:bg-success-hover',
  danger: 'bg-danger text-on-color hover:bg-danger-hover',
  outline: 'border border-control bg-surface text-foreground hover:bg-surface-hover',
}

/** Shared by <Button> and links that look like buttons. */
export const buttonStyles = (variant = 'primary', className = '') =>
  `inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-center font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`
