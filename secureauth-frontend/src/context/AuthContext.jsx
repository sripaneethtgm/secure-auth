import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { getStoredToken, storeToken } from '../api/client'
import { decodeJwt, isJwtExpired } from '../utils/jwt'

const AuthContext = createContext(null)

function readInitialToken() {
  const token = getStoredToken()
  if (!token || isJwtExpired(token)) {
    storeToken(null)
    return null
  }
  return token
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readInitialToken)

  const signIn = useCallback((nextToken) => {
    if (!nextToken) {
      return
    }
    storeToken(nextToken)
    setToken(nextToken)
  }, [])

  const signOut = useCallback(() => {
    storeToken(null)
    setToken(null)
  }, [])

  const value = useMemo(() => {
    const claims = decodeJwt(token)
    return {
      token,
      email: claims?.sub || '',
      role: claims?.role || '',
      isAuthenticated: Boolean(token),
      signIn,
      signOut,
    }
  }, [token, signIn, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
