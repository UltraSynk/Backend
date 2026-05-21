import { Check, Circle } from 'lucide-react'
import { getPasswordRuleStatus } from '@/lib/password-validation'
import { cn } from '@/lib/cn'

type PasswordRequirementsProps = {
  password: string
  visible?: boolean
}

export function PasswordRequirements({ password, visible = true }: PasswordRequirementsProps) {
  if (!visible) return null

  const rules = getPasswordRuleStatus(password)

  return (
    <ul
      className="mt-2.5 space-y-1.5 rounded-xl border border-violet/20 bg-white/40 px-3 py-2.5 backdrop-blur-sm"
      aria-live="polite"
      aria-label="Password requirements"
    >
      {rules.map((rule) => (
        <li
          key={rule.id}
          className={cn(
            'flex items-center gap-2 text-xs font-medium transition-colors',
            rule.met ? 'text-[#5a7a52]' : 'text-void/55',
          )}
        >
          {rule.met ? (
            <Check className="h-3.5 w-3.5 shrink-0 text-[#5a7a52]" strokeWidth={2.5} aria-hidden />
          ) : (
            <Circle className="h-3.5 w-3.5 shrink-0 opacity-50" strokeWidth={2} aria-hidden />
          )}
          <span>{rule.label}</span>
        </li>
      ))}
    </ul>
  )
}
