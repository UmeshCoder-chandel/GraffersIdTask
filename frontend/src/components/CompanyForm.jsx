import React, { useState } from "react"

export default function CompanyForm({ api, onAdded }) {
  const [name, setName] = useState("")
  const [location, setLocation] = useState("")
  const [city, setCity] = useState("")
  const [foundedOn, setFoundedOn] = useState("")
  const [logoUrl, setLogoUrl] = useState("")
  const [description, setDescription] = useState("")
  const [error, setError] = useState("")

  // Submit company form
  const submit = async (e) => {
    e.preventDefault()
    setError("")
    
    // Prepare company data
    const companyData = { 
      name, 
      location, 
      city, 
      foundedOn, 
      logoUrl, 
      description 
    }
    
    // Send company to API
    const response = await fetch(`${api}/api/companies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(companyData)
    })
    
    if (response.ok) {
      // Reset form fields
      setName("")
      setLocation("")
      setCity("")
      setFoundedOn("")
      setLogoUrl("")
      setDescription("")
      // Notify parent component
      onAdded()
    } else {
      // Show error message
      const errorData = await response.json()
      setError(errorData.error || "Failed to add company")
    }
  }

  return (
    <form onSubmit={submit} className="form">
      <div className="row">
        <label>Company name</label>
        <input placeholder="Enter..." value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div className="row">
        <label>Location</label>
        <div className="with-icon">
          <input placeholder="Select Location" value={location} onChange={(e) => setLocation(e.target.value)} required />
          <span className="geo">📍</span>
        </div>
      </div>
      <div className="row">
        <label>Founded on</label>
        <div className="with-icon">
          <input type="date" value={foundedOn} onChange={(e) => setFoundedOn(e.target.value)} required />
          <span className="geo">📅</span>
        </div>
      </div>
      <div className="row">
        <label>City</label>
        <input value={city} onChange={(e) => setCity(e.target.value)} required />
      </div>
      <div className="row">
        <label>Logo URL</label>
        <input value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} />
      </div>
      <div className="row">
        <label>Description</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
      </div>
      {error && <div className="error">{error}</div>}
      <button type="submit" className="primary alt wide">
        Save
      </button>
    </form>
  )
}

