import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { resetPassword } from '../api/authApi'
import Alert from '../components/Alert'
import AuthLayout from '../components/AuthLayout'
import PasswordField from '../components/PasswordField'
import SubmitButton from '../components/SubmitButton'
import TextField from '../components/TextField'
import { firstError, validateEmail, validateOtp, validatePassword } from '../utils/validation'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const [email, setEmail] = useState(searchParams.get('email') || '')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(location.state?.notice || '')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {
      email: validateEmail(email),
      otp: validateOtp(otp),
      newPassword: validatePassword(newPassword, { label: 'New password' }),
    }
    setFieldErrors(nextErrors)
    setError('')

    if (firstError(nextErrors)) {
      return
    }

    setLoading(true)
    try {
      const response = await resetPassword({
        email: email.trim(),
        otp,
        newPassword,
      })
      navigate('/login', {
        replace: true,
        state: { notice: response.message || 'Password reset successful' },
      })
    } catch (err) {
      setError(err.userMessage || 'Unable to reset password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Choose a new password"
      lede="Enter your email, the reset code, and a new password. You will sign in again after the reset completes."
      heading="Reset password"
      hint="New password must be at least 8 characters."
    >
      <Alert type="success">{success}</Alert>
      <Alert>{error}</Alert>
      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <TextField
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={fieldErrors.email}
          autoComplete="email"
        />
        <TextField
          id="otp"
          label="OTP"
          value={otp}
          onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
          error={fieldErrors.otp}
          inputMode="numeric"
          maxLength={6}
          autoComplete="one-time-code"
        />
        <PasswordField
          id="newPassword"
          label="New password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          error={fieldErrors.newPassword}
          autoComplete="new-password"
        />
        <SubmitButton loading={loading}>Reset password</SubmitButton>
      </form>
      <div className="form-footer">
        <Link to="/forgot-password">Request another OTP</Link>
        <Link to="/login">Back to sign in</Link>
      </div>
    </AuthLayout>
  )
}
