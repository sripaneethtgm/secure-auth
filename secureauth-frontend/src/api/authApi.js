import { apiClient } from './client'

function asMessage(data, fallback) {
  if (typeof data === 'string' && data.trim()) {
    return data
  }
  if (data && typeof data === 'object' && data.message) {
    return data.message
  }
  return fallback
}

export async function register(payload) {
  const { data } = await apiClient.post('/auth/register', payload)
  return { message: asMessage(data, 'Registration successful. Please verify your email.') }
}

export async function verifyEmail(payload) {
  const { data } = await apiClient.post('/auth/verify-email', payload)
  return data
}

export async function resendOtp(payload) {
  const { data } = await apiClient.post('/auth/resend-otp', payload)
  return { message: asMessage(data, 'A new OTP has been sent to your email') }
}

export async function login(payload) {
  const { data } = await apiClient.post('/auth/login', payload)
  return data
}

export async function forgotPassword(payload) {
  const { data } = await apiClient.post('/auth/forgot-password', payload)
  return { message: asMessage(data, 'Password reset OTP sent') }
}

export async function resetPassword(payload) {
  const { data } = await apiClient.post('/auth/reset-password', payload)
  return data
}
