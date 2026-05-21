import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { readStoredDisplayName } from '@/lib/profile-storage'

function suggestDisplayName(email: string | undefined): string {
  if (!email?.trim()) return ''
  const local = email.trim().split('@')[0]?.replace(/[._+-]+/g, ' ') ?? ''
  if (!local) return ''
  return local.replace(/\b\w/g, (ch) => ch.toUpperCase())
}

type ProfileSettingsModalProps = {
  open: boolean
  onClose: () => void
  email: string | undefined
  onSignOut: () => void
}

export function ProfileSettingsModal({ open, onClose, email, onSignOut }: ProfileSettingsModalProps) {
  const { user, updateFullName } = useAuth()
  const titleId = useId()
  const descId = useId()
  const [fullName, setFullName] = useState('')

  useEffect(() => {
    if (!open) return
    const stored = readStoredDisplayName()
    setFullName(user?.fullName?.trim() || stored || suggestDisplayName(email))
  }, [open, email, user?.fullName])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open, onClose])

  if (!open) return null

  const handleSave = async () => {
    await updateFullName(fullName)
    onClose()
  }

  const handleSignOut = () => {
    onClose()
    onSignOut()
  }

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        aria-label="Dismiss dialog"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="glass-card relative z-[101] w-full max-w-md overflow-hidden px-6 py-7 sm:px-8 sm:py-8"
      >
        <header className="flex items-start justify-between gap-4 pr-1">
          <div className="min-w-0">
            <h2 id={titleId} className="font-display text-xl font-semibold tracking-tight text-void sm:text-2xl">
              Profile settings
            </h2>
            <p id={descId} className="mt-1.5 text-sm text-void/60">
              Update your details and session actions (demo).
            </p>
          </div>
          <button
            type="button"
            className="shrink-0 rounded-lg p-1.5 text-void/50 transition hover:bg-plum/30 hover:text-void"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X className="h-5 w-5" aria-hidden strokeWidth={2} />
          </button>
        </header>

        <div className="mt-8 space-y-4">
          <label className="block">
            <span className="sr-only">Full name</span>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full name"
              autoComplete="name"
              className="w-full rounded-full border border-violet/25 bg-white/70 px-5 py-3.5 text-sm text-void shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] outline-none backdrop-blur-sm ring-0 transition placeholder:text-violet/50 focus-visible:border-plum focus-visible:ring-2 focus-visible:ring-violet/25"
            />
          </label>
          <label className="block">
            <span className="sr-only">Email</span>
            <input
              type="email"
              value={email ?? ''}
              readOnly
              tabIndex={-1}
              aria-readonly="true"
              className="w-full cursor-default rounded-full border border-violet/20 bg-white/50 px-5 py-3.5 text-sm text-void/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] outline-none"
            />
          </label>
        </div>

        <footer className="mt-10 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            className="rounded-full border border-violet/25 bg-white/60 px-6 py-2.5 text-sm font-semibold text-void transition hover:bg-white/90"
            onClick={handleSignOut}
          >
            Sign out
          </button>
          <button type="button" className="btn-primary px-6 py-2.5 text-sm" onClick={handleSave}>
            Save
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  )
}
