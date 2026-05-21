import { initializeApp } from 'firebase/app'
import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
}

export const firebaseApp = initializeApp(firebaseConfig)
export const auth = getAuth(firebaseApp)

let analyticsInit: Promise<Analytics | null> | null = null

/** Analytics only in supported browser environments (skipped during SSR). */
export function initFirebaseAnalytics(): Promise<Analytics | null> {
  if (analyticsInit) return analyticsInit
  analyticsInit = (async () => {
    if (typeof window === 'undefined') return null
    const supported = await isSupported()
    if (!supported) return null
    return getAnalytics(firebaseApp)
  })()
  return analyticsInit
}
