import { useCallback, useEffect, useState, type ReactNode } from 'react'
import {
  ApiError,
  fetchMeApi,
  getStoredToken,
  loginApi,
  registerApi,
  setStoredToken,
} from '../lib/api'
import type { UserProfile } from '../types/coupon'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(() =>
    Boolean(getStoredToken()),
  )

  const refreshSession = useCallback(async () => {
    const token = getStoredToken()
    if (!token) {
      setUser(null)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    try {
      const profile = await fetchMeApi()
      setUser(profile)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setStoredToken(null)
      }
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const token = getStoredToken()
    if (!token) return

    let cancelled = false
    fetchMeApi()
      .then((profile) => {
        if (!cancelled) setUser(profile)
      })
      .catch((error) => {
        if (!cancelled) {
          if (error instanceof ApiError && error.status === 401) {
            setStoredToken(null)
          }
          setUser(null)
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(
    async (payload: { email: string; password: string }) => {
      const response = await loginApi(payload)
      setStoredToken(response.token)
      setUser(response.user)
      return response.user
    },
    [],
  )

  const register = useCallback(
    async (payload: { name: string; email: string; password: string }) => {
      await registerApi(payload)
      const loginResponse = await loginApi({
        email: payload.email,
        password: payload.password,
      })
      setStoredToken(loginResponse.token)
      setUser(loginResponse.user)
      return loginResponse.user
    },
    [],
  )

  const logout = useCallback(() => {
    setStoredToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
