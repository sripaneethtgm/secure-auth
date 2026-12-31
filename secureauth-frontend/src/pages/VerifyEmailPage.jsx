import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { resendOtp, verifyEmail } from '../api/authApi'
import Alert from '../components/Alert'
import AuthLayout from '../components/AuthLayout'
import SubmitButton from '../components/SubmitButton'
import TextField from '../components/TextField'
import { useAuth } from '../context/AuthContext'
import { firstError, validateEmail, validateOtp } from '../utils/validation'

export default function VerifyEmailPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const { signIn } = useAuth()
  const initialEmail = searchParams.get('email') || ''
  const [email, setEmail] = useState(initialEmail)
  const [otp, setOtp] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(location.state?.notice || '')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)

  const canResend = useMemo(() => Boolean(email.trim()), [email])

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {
      email: validateEmail(email),
      otp: validateOtp(otp),
    }
    setFieldErrors(nextErrors)
    setError('')

    if (firstError(nextErrors)) {
      return
    }

    setLoading(true)
    try {
      const response = await verifyEmail({
        email: email.trim(),
        otp,
      })
      if (response?.token) {
        signIn(response.token)
        navigate('/', {
          replace: true,
          state: { notice: response.message || 'Login successful' },
        })
        return
      }
      setError('Verification succeeded but no token was returned.')
    } catch (err) {
      setError(err.userMessage || 'Unable to verify email.')
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    const emailError = validateEmail(email)
    setFieldErrors((current) => ({ ...current, email: emailError }))
    setError('')
    if (emailError) {
      return
    }

    setResending(true)
    try {
      const response = await resendOtp({ email: email.trim() })
      setSuccess(response.message)
    } catch (err) {
      setError(err.userMessage || 'Unable to resend OTP.')
    } finally {
      setResending(false)
    }
  }

  return (
    <AuthLayout
      title="Verify your email"
      lede="Enter the 6-digit code sent to your inbox. After a successful verification you will be signed in."
      heading="Email verification"
      hint="The code expires 10 minutes after it is generated."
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
          placeholder="6-digit code"
        />
        <SubmitButton loading={loading}>Verify email</SubmitButton>
        <button
          type="button"
          className="btn btn-secondary full"
          onClick={handleResend}
          disabled={resending || !canResend}
        >
          {resending ? 'Sending a new OTP…' : 'Resend OTP'}
        </button>
      </form>
      <div className="form-footer">
        <Link to="/login">Back to sign in</Link>
      </div>
    </AuthLayout>
  )
}
