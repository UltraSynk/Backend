const LOGO_SRC = '/logo.png'

/** Brand mark for sign-in / sign-up cards — centered above the headline. */
export function AuthCardLogo() {
  return (
    <div className="mb-6 flex justify-center sm:mb-8">
      <img
        src={LOGO_SRC}
        alt="UltraSynk.com"
        className="h-11 w-auto max-w-[min(100%,14rem)] object-contain object-center sm:h-[3.5rem]"
        width={1344}
        height={44}
        decoding="async"
      />
    </div>
  )
}
