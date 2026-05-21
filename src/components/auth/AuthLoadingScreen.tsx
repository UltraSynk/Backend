export function AuthLoadingScreen() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div
        className="h-9 w-9 animate-spin rounded-full border-2 border-violet/30 border-t-void"
        role="status"
        aria-label="Loading"
      />
    </div>
  )
}
