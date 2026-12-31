import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { login } from '../api/authApi'
import Alert from '../components/Alert'
import AuthLayout from '../components/AuthLayout'
import PasswordField from '../components/PasswordField'
import SubmitButton from '../components/SubmitButton'
import TextField from '../components/TextField'
import { useAuth } from '../context/AuthContext'
import { firstError, validateEmail, validateRequired } from '../utils/validation'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(location.state?.notice || '')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {
      email: validateEmail(email),
      password: validateRequired(password, 'Password'),
    }
    setFieldErrors(nextErrors)
    setError('')

    if (firstError(nextErrors)) {
      return
    }

    setLoading(true)
    try {
      const response = await login({
        email: email.trim(),
        password,
      })

      if (response?.requiresVerification) {
        navigate(`/verify-email?email=${encodeURIComponent(email.trim())}`, {
          state: { notice: response.message || 'OTP sent' },
        })
        return
      }

      if (response?.token) {
        signIn(response.token)
        navigate('/', { replace: true, state: { notice: response.message || 'Login successful' } })
        return
      }

      setError('Login did not return a token. Verify your email and try again.')
    } catch (err) {
      setError(err.userMessage || 'Unable to sign in.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Sign in to your account"
      lede="Use the email and password you registered with. If your email is not verified yet, a new OTP is sent instead of signing you in."
      heading="Welcome back"
      hint="Verified accounts receive a session token after a successful sign-in."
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
        <PasswordField
          id="password"
          label="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={fieldErrors.password}
          autoComplete="current-password"
        />
        <SubmitButton loading={loading}>Sign in</SubmitButton>
      </form>
      <div className="form-footer">
        <Link to="/forgot-password">Forgot password?</Link>
        <span>
          New here? <Link to="/register">Create an account</Link>
        </span>
      </div>
    </AuthLayout>
  )
}
