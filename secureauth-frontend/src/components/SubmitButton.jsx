export default function SubmitButton({ loading, children }) {
  return (
    <button className="btn full" type="submit" disabled={loading}>
      {loading ? (
        <>
          <span className="spinner" aria-hidden="true" />
          Please wait
        </>
      ) : (
        children
      )}
    </button>
  )
}
