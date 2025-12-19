import React, { useEffect, useMemo, useState } from "react"

export default function ReviewList({ api, companyId }) {
  const [items, setItems] = useState([])
  const [sortBy, setSortBy] = useState("date")

  // Fetch reviews when sort option changes
  useEffect(() => {
    // Build query parameters
    const params = new URLSearchParams()
    if (sortBy === "rating" || sortBy === "likes") {
      params.set("sortBy", sortBy)
    }
    
    // Fetch reviews from API
    fetch(`${api}/api/companies/${companyId}/reviews?${params.toString()}`)
      .then((response) => response.json())
      .then((data) => setItems(data))
      .catch(() => setItems([])) // On error, set empty array
  }, [api, companyId, sortBy])

  const countLabel = useMemo(() => `Result Found: ${items.length}`, [items.length])

  // Like a review
  const like = async (reviewId) => {
    const response = await fetch(`${api}/api/reviews/${reviewId}/like`, { 
      method: "POST" 
    })
    
    if (response.ok) {
      // Update likes count in local state
      setItems((prevReviews) => 
        prevReviews.map((review) => 
          review._id === reviewId 
            ? { ...review, likes: review.likes + 1 } 
            : review
        )
      )
    }
  }

  // Share a review
  const share = async (reviewId) => {
    const response = await fetch(`${api}/api/reviews/${reviewId}/share`, { 
      method: "POST" 
    })
    
    if (response.ok) {
      // Update shares count in local state
      setItems((prevReviews) => 
        prevReviews.map((review) => 
          review._id === reviewId 
            ? { ...review, shares: review.shares + 1 } 
            : review
        )
      )
      
      // Copy share URL to clipboard
      const shareUrl = `${window.location.origin}?company=${companyId}#review-${reviewId}`
      navigator.clipboard.writeText(shareUrl)
    }
  }

  return (
    <div className="card">
      <div className="list-header">
        <h3>Reviews</h3>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="date">Newest</option>
          <option value="rating">Highest rating</option>
          <option value="likes">Most liked</option>
        </select>
      </div>
      <div className="result-note">{countLabel}</div>
      <ul className="list">
        {items.map((review) => {
          // Format date and time
          const reviewDate = new Date(review.createdAt).toLocaleDateString()
          const reviewTime = new Date(review.createdAt).toLocaleTimeString([], { 
            hour: "2-digit", 
            minute: "2-digit" 
          })
          
          // Generate star display
          const stars = Array.from({ length: 5 })
            .map((_, index) => (index < review.rating ? "★" : "☆"))
            .join(" ")
          
          return (
            <li 
              key={review._id} 
              id={`review-${review._id}`} 
              className="list-item review-item"
            >
              <div className="avatar">
                {review.fullName ? review.fullName[0] : "?"}
              </div>
              <div className="meta">
                <div className="title">{review.fullName}</div>
                <div className="subtitle">
                  {reviewDate}, {reviewTime}
                </div>
                {review.subject && <p>{review.subject}</p>}
                <p>{review.text}</p>
               
              </div>
              <div className="review-right">
                <span className="stars">{stars}</span>
              </div>
            </li>
          )
        })}
        {items.length === 0 && (
          <li className="empty">No reviews yet</li>
        )}
      </ul>
    </div>
  )
}

