const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(value) {
  const email = value.trim()
  if (!email) {
    return 'Email is required'
  }
  if (!EMAIL_PATTERN.test(email)) {
    return 'Enter a valid email'
  }
  return ''
}

export function validateRequired(value, label) {
  if (!String(value ?? '').trim()) {
    return `${label} is required`
  }
  return ''
}

export function validatePassword(value, { minLength = 8, label = 'Password' } = {}) {
  if (!value) {
    return `${label} is required`
  }
  if (value.length < minLength) {
    return `${label} must be at least ${minLength} characters`
  }
  return ''
}

export function validateOtp(value) {
  if (!value) {
    return 'OTP is required'
  }
  if (!/^\d{6}$/.test(value)) {
    return 'OTP must be 6 digits'
  }
  return ''
}

export function firstError(errors) {
  return Object.values(errors).find(Boolean) || ''
}
