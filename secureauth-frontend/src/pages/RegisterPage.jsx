import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../api/authApi'
import Alert from '../components/Alert'
import AuthLayout from '../components/AuthLayout'
import PasswordField from '../components/PasswordField'
import SubmitButton from '../components/SubmitButton'
import TextField from '../components/TextField'
import { firstError, validateEmail, validatePassword, validateRequired } from '../utils/validation'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {
      name: validateRequired(name, 'Name'),
      email: validateEmail(email),
      password: validatePassword(password),
    }
    setFieldErrors(nextErrors)
    setError('')
    setSuccess('')

    if (firstError(nextErrors)) {
      return
    }

    setLoading(true)
    try {
      const response = await register({
        name: name.trim(),
        email: email.trim(),
        password,
      })
      setSuccess(response.message)
      navigate(`/verify-email?email=${encodeURIComponent(email.trim())}`, {
        replace: true,
        state: { notice: response.message },
      })
    } catch (err) {
      setError(err.userMessage || 'Unable to register.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Create a SecureAuth account"
      lede="We'll email a 6-digit verification code. You can sign in after that code is confirmed."
      heading="Register"
      hint="Password must be at least 8 characters."
    >
      <Alert type="success">{success}</Alert>
      <Alert>{error}</Alert>
      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <TextField
          id="name"
          label="Name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={fieldErrors.name}
          autoComplete="name"
        />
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
          autoComplete="new-password"
        />
        <SubmitButton loading={loading}>Create account</SubmitButton>
      </form>
      <div className="form-footer">
        <span>
          Already registered? <Link to="/login">Sign in</Link>
        </span>
      </div>
    </AuthLayout>
  )
}
