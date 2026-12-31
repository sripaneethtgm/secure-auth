function looksLikeStackTrace(value) {
  if (typeof value !== 'string') {
    return false
  }
  const text = value.trim()
  if (text.startsWith('<!') || text.includes('<html')) {
    return true
  }
  return (
    text.includes('\tat ') ||
    text.includes('Exception:') ||
    text.includes('Servlet.service') ||
    text.includes('org.springframework') ||
    text.includes('java.lang.')
  )
}

function collectValidationMessages(data) {
  if (!data || typeof data !== 'object') {
    return []
  }

  if (Array.isArray(data.errors)) {
    return data.errors
      .map((item) => {
        if (typeof item === 'string') {
          return item
        }
        return item?.defaultMessage || item?.message || item?.detail
      })
      .filter(Boolean)
  }

  if (data.fieldErrors && typeof data.fieldErrors === 'object') {
    return Object.values(data.fieldErrors).flat().filter(Boolean)
  }

  return []
}

function extractRawMessage(data) {
  if (data == null) {
    return ''
  }
  if (typeof data === 'string') {
    return data
  }
  if (typeof data !== 'object') {
    return String(data)
  }

  const validation = collectValidationMessages(data)
  if (validation.length > 0) {
    return validation[0]
  }

  return data.message || data.detail || data.error || data.title || ''
}

export function getFriendlyErrorMessage(error) {
  if (!error) {
    return 'Something went wrong. Please try again.'
  }

  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      return 'The request timed out. Please try again.'
    }
    return 'Unable to reach the server. Confirm the backend is running and try again.'
  }

  const { status, data } = error.response
  const raw = extractRawMessage(data)
  const safeBackendMessage =
    raw && !looksLikeStackTrace(raw) ? raw.trim() : ''

  if (status === 400) {
    return safeBackendMessage || 'Please check the form and try again.'
  }
  if (status === 401) {
    return safeBackendMessage || 'Invalid email or password.'
  }
  if (status === 403) {
    return 'You do not have permission to do that.'
  }
  if (status === 404) {
    return 'The requested resource was not found.'
  }
  if (status === 409) {
    return safeBackendMessage || 'That email is already registered.'
  }
  if (status >= 500) {
    return 'The server could not complete that request. Please try again in a moment.'
  }

  return safeBackendMessage || 'Something went wrong. Please try again.'
}

export function isValidationError(error) {
  return error?.response?.status === 400
}
