import { BRAND_FULL } from '@/lib/brand'
import { cn } from '@/lib/cn'

type BrandProjectNameProps = {
  className?: string
  /** `heading` for page titles; `body` for supporting copy under auth forms */
  variant?: 'heading' | 'body'
}

export function BrandProjectName({ className, variant = 'body' }: BrandProjectNameProps) {
  return (
    <p
      className={cn(
        variant === 'heading'
          ? 'font-display text-lg font-semibold leading-snug tracking-tight text-void sm:text-xl'
          : 'text-center text-xs font-medium leading-relaxed text-void/75 sm:text-sm',
        className,
      )}
    >
      {BRAND_FULL}
    </p>
  )
}
