import { Link, useLocation } from 'react-router-dom'
import Alert from '../components/Alert'
import { useAuth } from '../context/AuthContext'

export default function HomePage() {
  const { isAuthenticated, email, role } = useAuth()
  const location = useLocation()

  return (
    <div className="home-grid">
      <section className="page-copy">
        <h1>
          {isAuthenticated
            ? 'Welcome back!'
            : 'Welcome to SecureAuth'}
        </h1>

        <p className="lede">
          {isAuthenticated
            ? 'You have successfully signed in to your account.'
            : 'Secure access to your account with email verification and seamless password recovery.'}
        </p>
      </section>

      <section className="home-card">
        <Alert type="success">{location.state?.notice}</Alert>

        {isAuthenticated ? (
          <>
            <h2>Account overview</h2>

            <p className="hint">
              Email: <strong>{email}</strong>
            </p>

            {role && (
              <p className="hint">
                Account role: <strong>{role}</strong>
              </p>
            )}

            <p className="lede">
              You are signed in to SecureAuth.
            </p>
          </>
        ) : (
          <>
            <h2>Get started</h2>

            <p className="lede">
              Create a new account or sign in to continue.
            </p>

            <div className="home-actions">
              <Link className="btn" to="/register">
                Create account
              </Link>

              <Link className="btn btn-secondary" to="/login">
                Sign in
              </Link>
            </div>
          </>
        )}
      </section>
    </div>
  )
}