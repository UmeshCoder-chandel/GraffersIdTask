import React from "react"

export default function CompanyList({ items, onSelect }) {
  // Generate star rating display
  const getStars = (rating) => {
    const numRating = rating ? Number(rating) : 0
    const roundedRating = Math.round(numRating)
    return Array.from({ length: 5 }).map((_, index) => {
      return index < roundedRating ? "★" : "☆"
    }).join(" ")
  }

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return ""
    return new Date(dateString).toLocaleDateString()
  }

  return (
    <div className="card">
      <h2>Company Listing</h2>
      <ul className="list">
        {items.map((company) => {
          const rating = company.averageRating ? Number(company.averageRating) : 0
          const stars = getStars(rating)
          const reviewText = company.reviewCount 
            ? `${company.reviewCount} Reviews` 
            : "No Reviews"
          
          return (
            <li key={company._id} className="list-item company-card">
              <div className="avatar">
                {company.logoUrl ? (
                  <img src={company.logoUrl} alt={company.name} />
                ) : (
                  <div className="placeholder">{company.name[0]}</div>
                )}
              </div>
              <div className="meta">
                <div className="title">{company.name}</div>
                <div className="subtitle">{company.location}</div>
                <div className="rating-row">
                  <span className="rating-value">
                    {rating ? rating.toFixed(1) : "0.0"}
                  </span>
                  <span className="stars">{stars}</span>
                  <span className="reviews-count">{reviewText}</span>
                </div>
              </div>
              <div className="right-col">
                <div className="founded">
                  {company.foundedOn 
                    ? `Founded on ${formatDate(company.foundedOn)}` 
                    : ""}
                </div>
                <button 
                  className="detail-btn" 
                  onClick={() => onSelect(company)}
                >
                  Detail Review
                </button>
              </div>
            </li>
          )
        })}
        {items.length === 0 && (
          <li className="empty">No companies found</li>
        )}
      </ul>
    </div>
  )
}

