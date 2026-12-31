import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { forgotPassword } from '../api/authApi'
import Alert from '../components/Alert'
import AuthLayout from '../components/AuthLayout'
import SubmitButton from '../components/SubmitButton'
import TextField from '../components/TextField'
import { validateEmail } from '../utils/validation'

export default function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const nextError = validateEmail(email)
    setFieldError(nextError)
    setError('')
    if (nextError) {
      return
    }

    setLoading(true)
    try {
      const response = await forgotPassword({ email: email.trim() })
      navigate(`/reset-password?email=${encodeURIComponent(email.trim())}`, {
        state: { notice: response.message },
      })
    } catch (err) {
      setError(err.userMessage || 'Unable to send a reset OTP.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Reset your password"
      lede="Enter the email for your account. If it is registered, we will send a 10-minute reset code."
      heading="Forgot password"
      hint="You will use that code on the next page to choose a new password."
    >
      <Alert>{error}</Alert>
      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <TextField
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={fieldError}
          autoComplete="email"
        />
        <SubmitButton loading={loading}>Send reset OTP</SubmitButton>
      </form>
      <div className="form-footer">
        <Link to="/login">Back to sign in</Link>
        <Link to="/reset-password">I already have an OTP</Link>
      </div>
    </AuthLayout>
  )
}
