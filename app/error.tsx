'use client'

export default function DirectoryError({ reset }: { reset: () => void }) {
  return (
    <section className="section directory-empty-state" role="alert">
      <h2>We couldn’t load this page</h2>
      <p>Please try again in a moment.</p>
      <button type="button" onClick={reset}>Try again</button>
    </section>
  )
}
