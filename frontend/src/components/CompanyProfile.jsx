import React, { useEffect, useState } from "react"
import ReviewForm from "./ReviewForm.jsx"
import ReviewList from "./ReviewList.jsx"
import Modal from "./Modal.jsx"

export default function CompanyProfile({ api, company, onBack }) {
  const [details, setDetails] = useState(company)
  const [refreshKey, setRefreshKey] = useState(0)
  const [showReview, setShowReview] = useState(false)

  // Fetch company details when company ID or refresh key changes
  useEffect(() => {
    fetch(`${api}/api/companies/${company._id}`)
      .then((response) => response.json())
      .then((data) => setDetails(data))
      .catch(() => setDetails(company)) // On error, use initial company data
  }, [company._id, api, refreshKey])

  const handleAdded = () => {
    setRefreshKey((k) => k + 1)
    setShowReview(false)
  }

  return (
    <div className="card">
      <button className="link" onClick={onBack}>
        ← Back
      </button>
      <div className="profile">
        <div className="avatar large">
          {details.logoUrl ? <img src={details.logoUrl} alt={details.name} /> : <div className="placeholder">{details.name[0]}</div>}
        </div>
        <div className="meta">
          <h2>{details.name}</h2>
          <div className="details">
            <span>{details.city}</span>
            <span>{details.location}</span>
            <span>{details.foundedOn ? new Date(details.foundedOn).toLocaleDateString() : ""}</span>
          </div>
          <p>{details.description}</p>
        </div>
        <div className="profile-actions">
          <div className="founded-mini">{details.foundedOn ? `Founded on ${new Date(details.foundedOn).toLocaleDateString()}` : ""}</div>
          <button className="primary alt" onClick={() => setShowReview(true)}>+ Add Review</button>
        </div>
      </div>
      <div className="rating-banner">
        <div className="rating">
          {details.averageRating ? `Average ★ ${Number(details.averageRating).toFixed(1)}` : "No ratings yet"}
        </div>
        <div className="count">{details.reviewCount} reviews</div>
      </div>
      {showReview && (
        <Modal title="Add Review" onClose={() => setShowReview(false)}>
          <ReviewForm api={api} companyId={company._id} onAdded={handleAdded} />
        </Modal>
      )}
      <ReviewList api={api} companyId={company._id} key={refreshKey} />
    </div>
  )
}

