import React, { useMemo, useState } from "react"

export default function ReviewForm({ api, companyId, onAdded }) {
  const [fullName, setFullName] = useState("")
  const [subject, setSubject] = useState("")
  const [text, setText] = useState("")
  const [rating, setRating] = useState(4)
  const [error, setError] = useState("")

  // Get satisfaction text based on rating
  const satisfaction = useMemo(() => {
    if (rating >= 5) return "Delighted"
    if (rating === 4) return "Satisfied"
    if (rating === 3) return "Neutral"
    if (rating === 2) return "Unsatisfied"
    return "Very unsatisfied"
  }, [rating])

  // Submit review form
  const submit = async (e) => {
    e.preventDefault()
    setError("")
    
    // Prepare review data
    const reviewData = { fullName, subject, text, rating }
    
    // Send review to API
    const response = await fetch(`${api}/api/companies/${companyId}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reviewData)
    })
    
    if (response.ok) {
      // Reset form fields
      setFullName("")
      setSubject("")
      setText("")
      setRating(4)
      // Notify parent component
      onAdded()
    } else {
      // Show error message
      const errorData = await response.json()
      setError(errorData.error || "Failed to post review")
    }
  }

  return (
    <form onSubmit={submit} className="form">
      <div className="row">
        <label>Full Name</label>
        <input placeholder="Enter" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
      </div>
      <div className="row">
        <label>Subject</label>
        <input placeholder="Enter" value={subject} onChange={(e) => setSubject(e.target.value)} required />
      </div>
      <div className="row">
        <label>Enter your Review</label>
        <textarea placeholder="Description" value={text} onChange={(e) => setText(e.target.value)} rows={4} required />
      </div>
      <div className="stars-input">
        <div className="stars">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              type="button"
              key={n}
              className={`star ${n <= rating ? "active" : ""}`}
              onClick={() => setRating(n)}
              aria-label={`Rate ${n} stars`}
            >
              ★
            </button>
          ))}
        </div>
        <div className="satisfaction">{satisfaction}</div>
      </div>
      {error && <div className="error">{error}</div>}
      <button type="submit" className="primary alt wide">
        Save
      </button>
    </form>
  )
}

