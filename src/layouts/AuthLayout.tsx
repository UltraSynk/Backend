import type { ReactNode } from 'react'
import { LandingBackdrop } from '@/components/LandingBackdrop'

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <LandingBackdrop />
      <div className="relative z-10 flex min-h-screen flex-col text-ink">
        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8 sm:py-14">
          {children}
        </div>
      </div>
    </>
  )
}
