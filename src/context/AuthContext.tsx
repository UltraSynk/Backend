import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth'
import { auth, initFirebaseAnalytics } from '@/lib/firebase'
import { getFirebaseAuthErrorMessage } from '@/lib/firebase-auth-errors'
import { isPasswordValid, passwordValidationMessage } from '@/lib/password-validation'
import { writeStoredDisplayName } from '@/lib/profile-storage'

export type AuthUser = {
  uid: string
  email: string
  fullName?: string
}

type AuthContextValue = {
  user: AuthUser | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  signUp: (email: string, password: string, fullName: string) => Promise<{ ok: boolean; error?: string }>
  signInWithGoogle: () => Promise<{ ok: boolean; error?: string }>
  updateFullName: (fullName: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function mapFirebaseUser(fbUser: FirebaseUser): AuthUser | null {
  const email = fbUser.email?.trim().toLowerCase()
  if (!email) return null
  const fullName = fbUser.displayName?.trim() || undefined
  return { uid: fbUser.uid, email, fullName }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    void initFirebaseAnalytics()
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const mapped = mapFirebaseUser(fbUser)
        if (mapped?.fullName) writeStoredDisplayName(mapped.fullName)
        setUser(mapped)
      } else {
        setUser(null)
      }
      setLoading(false)
    })
    return unsub
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    const e = email.trim().toLowerCase()
    if (!e || !password) {
      return { ok: false, error: 'Enter your email and password.' }
    }
    try {
      await signInWithEmailAndPassword(auth, e, password)
      return { ok: true }
    } catch (err) {
      return { ok: false, error: getFirebaseAuthErrorMessage(err) }
    }
  }, [])

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    const e = email.trim().toLowerCase()
    const fn = fullName.trim()
    if (!e) {
      return { ok: false, error: 'Enter a valid email address.' }
    }
    if (fn.length < 2) {
      return { ok: false, error: 'Enter your full name (at least 2 characters).' }
    }
    if (!isPasswordValid(password)) {
      return {
        ok: false,
        error: passwordValidationMessage(password) ?? 'Password does not meet requirements.',
      }
    }
    try {
      const cred = await createUserWithEmailAndPassword(auth, e, password)
      await updateProfile(cred.user, { displayName: fn })
      writeStoredDisplayName(fn)
      return { ok: true }
    } catch (err) {
      return { ok: false, error: getFirebaseAuthErrorMessage(err) }
    }
  }, [])

  const signInWithGoogle = useCallback(async () => {
    try {
      const provider = new GoogleAuthProvider()
      provider.setCustomParameters({ prompt: 'select_account' })
      const cred = await signInWithPopup(auth, provider)
      const fn = cred.user.displayName?.trim()
      if (fn) writeStoredDisplayName(fn)
      return { ok: true }
    } catch (err) {
      return { ok: false, error: getFirebaseAuthErrorMessage(err) }
    }
  }, [])

  const updateFullName = useCallback(async (fullName: string) => {
    const fn = fullName.trim()
    writeStoredDisplayName(fn)
    const fbUser = auth.currentUser
    if (fbUser) {
      await updateProfile(fbUser, { displayName: fn || null })
    }
    setUser((prev) => (prev ? { ...prev, fullName: fn || undefined } : null))
  }, [])

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth)
  }, [])

  const value = useMemo(
    () => ({ user, loading, signIn, signUp, signInWithGoogle, updateFullName, signOut }),
    [user, loading, signIn, signUp, signInWithGoogle, updateFullName, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
