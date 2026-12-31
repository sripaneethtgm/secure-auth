import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AppHeader() {
  const { isAuthenticated, email, signOut } = useAuth()

  return (
    <header className="site-header">
      <NavLink to="/" className="brand">
        <span className="brand-mark" aria-hidden="true">
          SA
        </span>
        SecureAuth
      </NavLink>
      <nav className="nav-links" aria-label="Primary">
        {isAuthenticated ? (
          <>
            <span className="session-chip">{email}</span>
            <button type="button" className="btn btn-secondary" onClick={signOut}>
              Sign out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Sign in</NavLink>
            <Link to="/register" className="btn">
              Create account
            </Link>
          </>
        )}
      </nav>
    </header>
  )
}
