export default function AuthLayout({ title, lede, heading, hint, children }) {
  return (
    <div className="auth-layout">
      <section className="auth-copy">
        <h1>{title}</h1>
        <p className="lede">{lede}</p>
      </section>
      <section className="auth-card">
        <h2>{heading}</h2>
        {hint ? <p className="hint">{hint}</p> : null}
        {children}
      </section>
    </div>
  )
}
