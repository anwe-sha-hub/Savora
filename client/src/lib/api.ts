import axios from 'axios'
import type {
  CouponPayload,
  CouponRecord,
  UserProfile,
} from '../types/coupon'

const TOKEN_STORAGE_KEY = 'savora-auth-token'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || '/api'

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY)
    }
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
})

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export class ApiError extends Error {
  status?: number
  errors?: string[]

  constructor(message: string, status?: number, errors?: string[]) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

export function extractApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    const data = error.response?.data as
      | { message?: string; errors?: string[] }
      | undefined

    if (data?.message) {
      return new ApiError(data.message, status, data.errors)
    }

    if (error.code === 'ECONNABORTED') {
      return new ApiError(
        'The request timed out. Please try again.',
        status,
      )
    }

    if (!error.response) {
      return new ApiError(
        'Unable to reach the Savora server. Make sure the backend server is running.',
      )
    }

    return new ApiError(
      `Request failed (${status ?? 'unknown error'}).`,
      status,
    )
  }

  if (error instanceof ApiError) {
    return error
  }

  if (error instanceof Error) {
    return new ApiError(error.message)
  }

  return new ApiError('Something went wrong. Please try again.')
}

interface LoginResponse {
  message: string
  token: string
  user: UserProfile
}

interface RegisterResponse {
  message: string
  user: {
    _id: string
    name: string
    email: string
  }
}

interface MeResponse {
  user: UserProfile
}

interface CouponsListResponse {
  count: number
  coupons: CouponRecord[]
}

interface CouponMutationResponse {
  message: string
  coupon: CouponRecord
}

export async function loginApi(payload: {
  email: string
  password: string
}): Promise<LoginResponse> {
  try {
    const { data } = await apiClient.post<LoginResponse>('/auth/login', payload)
    return data
  } catch (error) {
    throw extractApiError(error)
  }
}

export async function registerApi(payload: {
  name: string
  email: string
  password: string
}): Promise<RegisterResponse> {
  try {
    const { data } = await apiClient.post<RegisterResponse>(
      '/auth/register',
      payload,
    )
    return data
  } catch (error) {
    throw extractApiError(error)
  }
}

export async function fetchMeApi(): Promise<UserProfile> {
  try {
    const { data } = await apiClient.get<MeResponse>('/auth/me')
    return data.user
  } catch (error) {
    throw extractApiError(error)
  }
}

export async function fetchCouponsApi(): Promise<CouponRecord[]> {
  try {
    const { data } = await apiClient.get<CouponsListResponse>('/coupons')
    return data.coupons
  } catch (error) {
    throw extractApiError(error)
  }
}

export async function createCouponApi(
  payload: CouponPayload,
): Promise<CouponRecord> {
  try {
    const { data } = await apiClient.post<CouponMutationResponse>(
      '/coupons',
      payload,
    )
    return data.coupon
  } catch (error) {
    throw extractApiError(error)
  }
}

export async function updateCouponApi(
  id: string,
  payload: Partial<CouponPayload>,
): Promise<CouponRecord> {
  try {
    const { data } = await apiClient.patch<CouponMutationResponse>(
      `/coupons/${id}`,
      payload,
    )
    return data.coupon
  } catch (error) {
    throw extractApiError(error)
  }
}

export async function deleteCouponApi(id: string): Promise<CouponRecord> {
  try {
    const { data } = await apiClient.delete<CouponMutationResponse>(
      `/coupons/${id}`,
    )
    return data.coupon
  } catch (error) {
    throw extractApiError(error)
  }
}
